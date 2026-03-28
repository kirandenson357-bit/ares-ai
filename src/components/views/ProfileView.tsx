import { useState } from 'react';
import { 
  Flame, 
  Target, 
  Award, 
  Zap, 
  User, 
  Download, 
  Share2, 
  LogOut, 
  Check, 
  X,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toPng, toBlob } from 'html-to-image';
import { useRef } from 'react';
import { SettingsRow } from '../ui/SettingsRow';
import { AchievementCard } from '../ui/AchievementCard';
import { ShareRing } from '../ui/ShareRing';
import { FoodItem } from '../../types';

interface ProfileViewProps {
  userProfile: any;
  setUserProfile: (profile: any) => void;
  streak: number;
  steps: number | null;
  meals: FoodItem[];
  waterLogs: any[];
  currentWeight: number;
  goals: any;
  setGoals: (goals: any) => void;
  sleepLogs: any[];
  handleLogout: () => void;
  key?: string;
}

export function ProfileView({ 
  userProfile, 
  setUserProfile, 
  streak, 
  steps,
  meals, 
  waterLogs, 
  currentWeight, 
  goals, 
  setGoals, 
  handleLogout,
  sleepLogs
}: ProfileViewProps) {
    const totalMeals = meals.length;
    const totalCalories = meals.reduce((sum: number, m: any) => sum + m.calories, 0);
    const daysActive = new Set(meals.map((m: any) => new Date(m.timestamp).toDateString())).size;

    const accomplishments = [
        totalMeals >= 1,
        streak >= 3,
        sleepLogs.length > 0,
        streak >= 7,
        totalMeals >= 100,
        streak >= 30
    ];

    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState(userProfile.name || '');
    const [editEmail, setEditEmail] = useState(userProfile.email || '');
    const [showToast, setShowToast] = useState('');
    const [showShareCard, setShowShareCard] = useState(false);
    const shareCardRef = useRef<HTMLDivElement>(null);
    

    const handleSaveProfile = () => {
        const updated = { ...userProfile, name: editName, email: editEmail };
        setUserProfile(updated);
        localStorage.setItem('ares-ai-profile', JSON.stringify(updated));
        setIsEditing(false);
        setShowToast('Profile updated!');
        setTimeout(() => setShowToast(''), 2000);
    };

    const handleExportData = () => {
        const data = {
            profile: userProfile,
            meals,
            waterLogs,
            weightLogs: currentWeight,
            goals
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ares-ai-export-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
    };

    const handleShareProfile = () => {
        setShowShareCard(true);
    };

    const handleDownloadCard = async () => {
        if (!shareCardRef.current) return;
        try {
            setShowToast('Generating image...');
            const dataUrl = await toPng(shareCardRef.current, { cacheBust: true, pixelRatio: 2 });
            const link = document.createElement('a');
            link.download = `ares-ai-progress-${new Date().toISOString().split('T')[0]}.png`;
            link.href = dataUrl;
            link.click();
            setShowToast('Saved to downloads!');
            setTimeout(() => setShowToast(''), 2000);
        } catch (err) {
            console.error('Download failed:', err);
            setShowToast('Download error');
            setTimeout(() => setShowToast(''), 3000);
        }
    };

    const handleShareCard = async () => {
        if (!shareCardRef.current) return;
        try {
            setShowToast('Preparing share...');
            const blob = await toBlob(shareCardRef.current, { cacheBust: true, pixelRatio: 2 });
            if (!blob) throw new Error('Failed to generate image');

            const file = new File([blob], `ares-progress-${new Date().toISOString().split('T')[0]}.png`, { type: 'image/png' });

            if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: 'My Ares AI Progress',
                    text: `Check out my progress on Ares AI! 🔥 My current streak is ${streak} days.`,
                });
                setShowShareCard(false);
            } else {
                // If can't share (likely HTTP), fallback to download
                handleDownloadCard();
                setShowToast('Share not supported - Saved to Downloads');
            }
        } catch (err) {
            console.error('Share failed:', err);
            setShowToast('Share error');
            setTimeout(() => setShowToast(''), 3000);
        }
    };

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-5 pt-12 space-y-8 pb-32">
            {/* Toast */}
            <AnimatePresence>
                {showToast && (
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="fixed top-12 left-1/2 -translate-x-1/2 z-[300] bg-system-text text-white px-6 py-3 rounded-2xl font-bold text-sm shadow-2xl flex items-center gap-2">
                        <Check size={16} /> {showToast}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Profile Header */}
            <div className="flex flex-col items-center space-y-5">
                <div className="relative">
                    <div className="w-24 h-24 bg-gradient-to-br from-system-blue to-system-indigo rounded-full flex items-center justify-center shadow-2xl shadow-system-blue/30 relative z-10">
                        <span className="text-white text-4xl font-bold">{userProfile.name?.[0]?.toUpperCase() || 'U'}</span>
                    </div>
                </div>
                <div className="text-center space-y-1">
                    <h1 className="text-3xl font-bold tracking-tight">{userProfile.name || 'User'}</h1>
                    
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-3 gap-3">
                <div className="ios-card p-5 flex flex-col items-center gap-2">
                    <Flame size={24} className="text-system-orange" />
                    <span className="text-2xl font-bold tracking-tight">{streak}</span>
                    <span className="text-[8px] text-system-secondary font-bold uppercase tracking-widest">Streak</span>
                </div>
                <div className="ios-card p-5 flex flex-col items-center gap-2">
                    <Target size={24} className="text-system-blue" />
                    <span className="text-2xl font-bold tracking-tight">{totalMeals}</span>
                    <span className="text-[8px] text-system-secondary font-bold uppercase tracking-widest">Meals</span>
                </div>
                <div className="ios-card p-5 flex flex-col items-center gap-2">
                    <Award size={24} className="text-system-green" />
                    <span className="text-2xl font-bold tracking-tight">{daysActive}</span>
                    <span className="text-[8px] text-system-secondary font-bold uppercase tracking-widest">Days</span>
                </div>
            </div>


            {/* Achievements */}
            <div className="space-y-4">
                <div className="flex justify-between items-end px-1">
                    <h2 className="text-xl font-bold tracking-tight">Achievements</h2>
                    <span className="text-[10px] font-bold text-system-secondary uppercase tracking-widest">{Math.round((accomplishments.filter(Boolean).length / accomplishments.length) * 100)}% Overall</span>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <AchievementCard icon="🍱" title="First Meal" desc="Log your first meal" unlocked={totalMeals >= 1} progress={Math.min(totalMeals, 1)} target={1} />
                    <AchievementCard icon="🔥" title="First Streak" desc="Log 3 days in a row" unlocked={streak >= 3} progress={streak} target={3} />
                    <AchievementCard icon="🌙" title="Night Owl" desc="Log sleep logs" unlocked={sleepLogs.length > 0} progress={sleepLogs.length > 0 ? 1 : 0} target={1} />
                    <AchievementCard icon="⚡" title="Dedicated" desc="7-day streak" unlocked={streak >= 7} progress={streak} target={7} />
                    <AchievementCard icon="💯" title="Century" desc="Log 100 meals" unlocked={totalMeals >= 100} progress={totalMeals} target={100} />
                </div>
            </div>

            {/* Actions */}
            <div className="space-y-2">
                <p className="px-4 text-[11px] font-bold text-system-secondary uppercase tracking-widest">Account</p>
                <div className="inset-grouped-list shadow-lg">
                    <button onClick={() => { setEditName(userProfile.name); setEditEmail(userProfile.email); setIsEditing(true); }} className="w-full">
                        <SettingsRow icon={<User size={20} className="text-system-blue" />} label="Edit Profile" />
                    </button>
                    <button onClick={handleExportData} className="w-full">
                        <SettingsRow icon={<Download size={20} className="text-system-green" />} label="Export Data" />
                    </button>
                    <button onClick={handleShareProfile} className="w-full">
                        <SettingsRow icon={<Share2 size={20} className="text-system-indigo" />} label="Share Profile" border={false} />
                    </button>
                </div>
            </div>

            <button onClick={handleLogout} className="w-full ios-card p-4 text-red-500 font-bold text-center flex items-center justify-center gap-2 active:scale-95 transition-transform shadow-sm">
                <LogOut size={18} /> Sign Out
            </button>


            {/* Edit Profile Modal */}
            <AnimatePresence>
                {isEditing && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-xl z-[200] flex items-end justify-center">
                        <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }} className="w-full bg-system-bg rounded-t-[40px] p-8 space-y-6 max-w-lg">
                            <div className="flex justify-between items-center">
                                <h2 className="text-2xl font-bold tracking-tight">Edit Profile</h2>
                                <button onClick={() => setIsEditing(false)} className="w-10 h-10 bg-system-gray-6 rounded-full flex items-center justify-center"><X size={20} /></button>
                            </div>

                            <div className="ios-card shadow-lg overflow-hidden">
                                <div className="flex items-center gap-3 px-5 py-4 border-b border-system-gray-5/50">
                                    <User size={20} className="text-system-gray shrink-0" />
                                    <input type="text" placeholder="Full Name" value={editName} onChange={e => setEditName(e.target.value)} className="flex-1 bg-transparent outline-none font-medium placeholder:text-system-gray-3 text-[15px]" />
                                </div>
                                <div className="flex items-center gap-3 px-5 py-4">
                                    <Mail size={20} className="text-system-gray shrink-0" />
                                    <input type="email" placeholder="Email" value={editEmail} onChange={e => setEditEmail(e.target.value)} className="flex-1 bg-transparent outline-none font-medium placeholder:text-system-gray-3 text-[15px]" />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pb-8">
                                <button onClick={() => setIsEditing(false)} className="bg-system-gray-6 py-4 rounded-2xl font-bold text-lg tracking-tight active:scale-95 transition-transform">Cancel</button>
                                <button onClick={handleSaveProfile} className="bg-system-text text-white py-4 rounded-2xl font-bold text-lg tracking-tight active:scale-95 transition-transform shadow-xl">Save</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Share Card Modal */}
            <AnimatePresence>
                {showShareCard && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-2xl z-[200] flex items-center justify-center p-6" onClick={() => setShowShareCard(false)}>
                        <motion.div
                            initial={{ scale: 0.5, y: 80 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.8, y: 80, opacity: 0 }}
                            transition={{ type: 'spring', damping: 22, stiffness: 220 }}
                            onClick={e => e.stopPropagation()}
                            className="w-full max-w-sm relative"
                        >
                            <div ref={shareCardRef} className="ios-card shadow-2xl overflow-hidden relative">
                                <div className="h-1.5 w-full bg-gradient-to-r from-system-red via-system-orange via-system-green to-system-blue" />
                                <div className="p-8 space-y-8">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-system-blue to-system-indigo flex items-center justify-center shadow-lg shadow-system-blue/20">
                                            <span className="text-white text-xl font-bold">{userProfile.name?.[0]?.toUpperCase() || 'U'}</span>
                                        </div>
                                        <div>
                                            <h2 className="text-2xl font-bold tracking-tight">Your Progress</h2>
                                            <p className="text-system-secondary text-[10px] font-bold uppercase tracking-[0.2em]">{userProfile.name} • Ares AI</p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4">
                                        <ShareRing label="Calories" value={totalCalories.toLocaleString()} unit="kcal" percent={Math.min(totalCalories / (goals.calories * 7), 1)} color="var(--color-system-red)" delay={0.3} />
                                        <ShareRing label="Streak" value={String(streak)} unit="days" percent={Math.min(streak / 30, 1)} color="var(--color-system-orange)" delay={0.5} />
                                        <ShareRing label="Workout" value={String(Math.round(totalMeals * 12))} unit="min" percent={Math.min((totalMeals * 12) / 300, 1)} color="var(--color-system-green)" delay={0.7} />
                                    </div>
                                    <div className="flex items-center justify-between pt-2">
                                        <div className="flex gap-2">
                                            <div className="w-10 h-10 rounded-2xl bg-system-gray-6 flex items-center justify-center"><Flame size={18} className="text-system-orange" /></div>
                                            <div className="w-10 h-10 rounded-2xl bg-system-gray-6 flex items-center justify-center"><Target size={18} className="text-system-blue" /></div>
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={handleDownloadCard} title="Download Image" className="w-11 h-11 rounded-2xl bg-system-gray-6 flex items-center justify-center text-system-secondary active:scale-95 transition-transform"><Download size={20} /></button>
                                            <button onClick={handleShareCard} title="Share Progress" className="w-11 h-11 rounded-2xl bg-system-gray-6 flex items-center justify-center text-system-secondary active:scale-95 transition-transform overflow-hidden shadow-sm">
                                                <img src="/logo.png" alt="Ares AI" className="w-full h-full object-cover" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}
