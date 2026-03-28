import { useState, type FormEvent } from 'react';
import { User, Mail, Lock, Eye, EyeOff, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LoginViewProps {
  onLogin: (name: string, email: string) => void;
}

export function LoginView({ onLogin }: LoginViewProps) {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [error, setError] = useState('');

    const validateEmail = (email: string) => {
        return String(email)
          .toLowerCase()
          .match(
            /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
          );
    };
    
    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setError('');
        
        if (!validateEmail(email)) {
            setError('Please enter a valid email address.');
            return;
        }
        
        if (email && password) {
            onLogin(name || email.split('@')[0], email);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            const response = await fetch('/api/auth/google/url');
            const { url } = await response.json();
            window.location.href = url;
        } catch (error) {
            console.error('Failed to get Google OAuth URL:', error);
        }
    };

    return (
        <div className="min-h-screen bg-system-bg flex flex-col items-center justify-center p-8 relative overflow-hidden">
            {/* Decorative Blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-system-blue/10 rounded-full blur-3xl" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-system-orange/10 rounded-full blur-3xl" />

            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="relative z-10 w-full max-w-sm space-y-10">
                {/* Logo */}
                <div className="text-center space-y-3">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }} className="w-20 h-20 rounded-[2rem] overflow-hidden mx-auto shadow-2xl flex items-center justify-center">
                        <img src="/logo.png" alt="Ares AI Logo" className="w-full h-full object-cover" />
                    </motion.div>
                    <p className="text-system-secondary font-medium text-sm">Your intelligent nutrition companion</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <AnimatePresence>
                        {error && (
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="bg-system-red/10 border border-system-red/20 rounded-2xl p-4 flex items-start gap-3">
                                <div className="w-5 h-5 rounded-full bg-system-red flex items-center justify-center shrink-0 mt-0.5"><Zap size={10} className="text-white fill-white" /></div>
                                <p className="text-system-red text-xs font-bold leading-tight">{error}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {isSignUp && (
                        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                            <div className="ios-card shadow-lg overflow-hidden">
                                <div className="flex items-center gap-3 px-5 py-4">
                                    <User size={20} className="text-system-gray shrink-0" />
                                    <input type="text" placeholder="Full Name" value={name} onChange={e => setName(e.target.value)} className="flex-1 bg-transparent outline-none font-medium placeholder:text-system-gray-3 text-[15px]" />
                                </div>
                            </div>
                        </motion.div>
                    )}

                    <div className="ios-card shadow-lg overflow-hidden">
                        <div className="flex items-center gap-3 px-5 py-4 border-b border-system-gray-5/50">
                            <Mail size={20} className="text-system-gray shrink-0" />
                            <input type="email" placeholder="Email Address" value={email} onChange={e => setEmail(e.target.value)} className="flex-1 bg-transparent outline-none font-medium placeholder:text-system-gray-3 text-[15px]" required />
                        </div>
                        <div className="flex items-center gap-3 px-5 py-4">
                            <Lock size={20} className="text-system-gray shrink-0" />
                            <input type={showPassword ? 'text' : 'password'} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} className="flex-1 bg-transparent outline-none font-medium placeholder:text-system-gray-3 text-[15px]" required />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="text-system-gray">
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {!isSignUp && (
                        <div className="text-right">
                            <button type="button" className="text-system-blue text-sm font-bold">Forgot Password?</button>
                        </div>
                    )}

                    <button 
                        type="submit" 
                        className="w-full bg-system-text text-white py-4 rounded-2xl font-bold text-lg tracking-tight shadow-2xl shadow-black/10 active:scale-95 transition-transform"
                    >
                        {isSignUp ? 'Create Account' : 'Sign In'}
                    </button>
                </form>

                {/* Divider */}
                <div className="flex items-center gap-4">
                    <div className="flex-1 h-[0.5px] bg-system-gray-4" />
                    <span className="text-system-secondary text-[10px] font-bold uppercase tracking-widest">or continue with</span>
                    <div className="flex-1 h-[0.5px] bg-system-gray-4" />
                </div>

                {/* Social Buttons */}
                <div className="grid grid-cols-3 gap-3">
                    <button onClick={handleGoogleLogin} type="button" className="ios-card py-4 flex items-center justify-center shadow-sm active:scale-95 transition-transform">
                        <svg width="20" height="20" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                    </button>
                    <button type="button" className="ios-card py-4 flex items-center justify-center shadow-sm active:scale-95 transition-transform">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/></svg>
                    </button>
                    <button type="button" className="ios-card py-4 flex items-center justify-center shadow-sm active:scale-95 transition-transform">
                        <Mail size={20} />
                    </button>
                </div>

                {/* Toggle */}
                <div className="text-center">
                    <button onClick={() => setIsSignUp(!isSignUp)} className="text-system-secondary text-sm font-medium">
                        {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                        <span className="text-system-blue font-bold">{isSignUp ? 'Sign In' : 'Sign Up'}</span>
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
