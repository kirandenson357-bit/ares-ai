# Ares AI - Intelligent Health & Performance Tracker

Ares AI is a high-performance web application designed for comprehensive health monitoring, nutrition tracking, and AI-driven coaching. Built with React and TypeScript, it offers a premium, Apple-inspired interface with deep insights into your physical well-being.

## 🚀 Key Features

- **AI Nutrition Scanner**: Take photos of your meals for instant calorie and macronutrient estimation powered by Google Gemini.
- **Health Coaching**: Get personalized insights on strain, recovery, and sleep from the built-in AI health coach.
- **Biometric Integration**: Seamlessly syncs with Google Fit for step and activity tracking.
- **Comprehensive Insights**: Track your strain, recovery scores, and sleep quality with interactive visualizations.
- **Privacy First**: Local-first storage ensures your personal health data remains on your device.

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Vanilla CSS, TailwindCSS (for utility layering), Motion (for animations)
- **Backend**: Node.js, Express (for OAuth and API proxying)
- **AI**: Google Generative AI (Gemini 1.5 Flash)
- **Data Visuals**: Recharts

## 📦 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- A Google Cloud Project (for Google Fit OAuth)
- A Google AI Studio API Key (for Gemini)

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/your-username/ares-ai.git
   cd ares-ai
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables. Create a `.env` file in the root directory:
   ```env
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   GEMINI_API_KEY=your_gemini_api_key
   SESSION_SECRET=your_secure_session_secret
   APP_URL=http://localhost:3000
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

## 🏗 Build for Production

To create an optimized production build:

```bash
npm run build
```

The output will be in the `dist/` folder, ready for deployment.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

*Built with passion for health and performance.*
