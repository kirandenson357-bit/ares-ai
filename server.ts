import express from "express";
import { createServer as createViteServer } from "vite";
import session from "express-session";
import cookieParser from "cookie-parser";
import { OAuth2Client } from "google-auth-library";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || "calorie-ai-secret",
  resave: false,
  saveUninitialized: true,
  cookie: { 
    secure: process.env.NODE_ENV === "production", 
    sameSite: process.env.NODE_ENV === "production" ? 'none' : 'lax',
    httpOnly: true 
  }
}));

const oauth2Client = new OAuth2Client(
  process.env.GOOGLE_CLIENT_ID || "NO_CLIENT_ID",
  process.env.GOOGLE_CLIENT_SECRET || "NO_CLIENT_SECRET",
  `${process.env.APP_URL || "http://localhost:3000"}/auth/google/callback`
);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Google OAuth URL
app.get("/api/auth/google/url", (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    console.warn("Ares AI: Google OAuth credentials missing. Using Mock Auth.");
    return res.json({ url: "/auth/google/mock-callback" });
  }

  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: [
      "https://www.googleapis.com/auth/fitness.activity.read",
      "https://www.googleapis.com/auth/userinfo.profile",
      "https://www.googleapis.com/auth/userinfo.email"
    ],
    prompt: "consent"
  });
  res.json({ url });
});

// Mock OAuth Callback for Testing Mode
app.get("/auth/google/mock-callback", (req, res) => {
  (req.session as any).tokens = { access_token: "mock-token" };
  res.send(`
    <html>
      <body style="background: #000; color: #fff; font-family: sans-serif; display: flex; align-items: center; justify-content: center; height: 100vh;">
        <div style="text-align: center;">
          <h2 style="color: #deff00;">Mock Auth Success!</h2>
          <p>This is Ares AI Testing Mode.</p>
          <script>
            setTimeout(() => {
              if (window.opener) {
                window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', provider: 'google' }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            }, 1000);
          </script>
        </div>
      </body>
    </html>
  `);
});

// Google OAuth Callback
app.get("/auth/google/callback", async (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(500).send("Google OAuth credentials not configured");
  }

  const { code } = req.query;
  try {
    const { tokens } = await oauth2Client.getToken(code as string);
    // Store tokens in session (in a real app, store in DB)
    (req.session as any).tokens = tokens;
    
    res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS', provider: 'google' }, '*');
              window.close();
            } else {
              window.location.href = '/';
            }
          </script>
          <p>Authentication successful. This window should close automatically.</p>
        </body>
      </html>
    `);
  } catch (error) {
    console.error("OAuth error:", error);
    res.status(500).send("Authentication failed");
  }
});

// Fetch Google Fit Steps
app.get("/api/health/google-fit", async (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    // Return mock steps for testing mode
    return res.json({ steps: 8542 });
  }

  const { date } = req.query;
  const tokens = (req.session as any).tokens;
  if (!tokens) {
    return res.status(401).json({ error: "Not connected to Google Fit" });
  }

  oauth2Client.setCredentials(tokens);

  try {
    const targetDate = date ? new Date(date as string) : new Date();
    const startTimeMillis = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()).getTime();
    const endTimeMillis = date ? startTimeMillis + 86400000 : new Date().getTime();

    const response = await oauth2Client.request({
      url: "https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate",
      method: "POST",
      data: {
        aggregateBy: [{
          dataTypeName: "com.google.step_count.delta",
          dataSourceId: "derived:com.google.step_count.delta:com.google.android.gms:estimated_steps"
        }],
        bucketByTime: { durationMillis: 86400000 },
        startTimeMillis,
        endTimeMillis
      }
    });

    const data = response.data as any;
    let steps = 0;
    if (data.bucket) {
      for (const bucket of data.bucket) {
        if (bucket.dataset) {
          for (const dataset of bucket.dataset) {
            if (dataset.point) {
              for (const point of dataset.point) {
                if (point.value) {
                  for (const value of point.value) {
                    if (typeof value.intVal === 'number') {
                      steps += value.intVal;
                    }
                  }
                }
              }
            }
          }
        }
      }
    }

    res.json({ steps });
  } catch (error) {
    console.error("Google Fit API error:", error);
    res.status(500).json({ error: "Failed to fetch Google Fit data" });
  }
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
