import { useMemo, useRef, useEffect } from 'react';
import { Flame, ChevronRight, Plus, Trash2, TrendingUp, Activity, Moon, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { MiniStat } from '../ui/MiniStat';
import { ActivityRings } from '../ui/ActivityRings';
import { cn } from '../../lib/utils';
import { FoodItem, SleepLog } from '../../types';

interface HomeViewProps {
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  stats: any;
  goals: any;
  filteredMeals: FoodItem[];
  streak: number;
  steps: number | null;
  setCurrentView: (view: any) => void;
  setCoachingTab: (tab: any) => void;
  onDeleteMeal: (id: string) => void;
  strainScore?: number;
  recoveryScore?: number;
  sleepScore?: number;
  sleepLogs?: SleepLog[];
  onShowManualAdd: () => void;
  key?: string;
}

export function HomeView({ 
  selectedDate, 
  setSelectedDate, 
  stats, 
  goals, 
  filteredMeals, 
  streak, 
  steps,
  setCurrentView,
  setCoachingTab,
  onDeleteMeal,
  strainScore = 0,
  recoveryScore = 0,
  sleepScore = 0,
  sleepLogs = [],
  onShowManualAdd,
}: HomeViewProps) {
  const weekDates = useMemo(() => {
    const dates = [];
    const baseDate = new Date();
    for (let i = -14; i <= 14; i++) {
        const d = new Date(baseDate);
        d.setDate(d.getDate() + i);
        dates.push(d);
    }
    return dates;
  }, []);

  const headerLabel = useMemo(() => {
    const today = new Date();
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1);
    if (selectedDate.toDateString() === today.toDateString()) return 'Today';
    if (selectedDate.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
  }, [selectedDate]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
        const activeItem = scrollRef.current.querySelector('[data-active="true"]');
        if (activeItem) {
            activeItem.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    }
  }, [selectedDate]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="p-5 pt-12 space-y-8 pb-32">
      <div className="flex justify-between items-end">
        <div>
            <p className="text-system-secondary text-[11px] font-bold uppercase tracking-widest">{selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
            <h1 className="text-4xl font-bold tracking-tight mt-1">{headerLabel}</h1>
        </div>
        <div className="flex items-center gap-2">
            <div className="bg-white rounded-full px-4 py-2 flex items-center gap-2 shadow-sm border border-system-gray-5">
                <Flame size={18} className="text-system-orange fill-system-orange" />
                <span className="font-bold text-sm">{streak}</span>
            </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex gap-4 overflow-x-auto no-scrollbar py-4 px-2 -mx-2 snap-x">
        {weekDates.map((date, i) => {
            const isActive = date.toDateString() === selectedDate.toDateString();
            const isToday = date.toDateString() === new Date().toDateString();
            return (
                <button 
                  key={i} 
                  onClick={() => setSelectedDate(date)} 
                  data-active={isActive}
                  className={cn("flex flex-col items-center gap-2 min-w-[50px] transition-all snap-center", isActive ? "scale-110" : "opacity-40")}
                >
                    <span className="text-[10px] font-bold uppercase tracking-widest">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                    <div className={cn("w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold border-2", isActive ? "border-system-green bg-white text-system-text shadow-lg" : isToday ? "border-system-blue text-system-blue" : "border-transparent text-system-secondary")}>
                        {date.getDate()}
                    </div>
                </button>
            )
        })}
      </div>

      {/* WHOOP Overview Cards */}
      <div className="grid grid-cols-3 gap-3">
        <button onClick={() => { setCoachingTab('strain'); setCurrentView('coaching'); }} className="ios-card p-4 flex flex-col items-center gap-2 active:scale-95 transition-transform">
          <div className="w-10 h-10 bg-system-blue/10 rounded-xl flex items-center justify-center">
            <Activity size={20} className="text-system-blue" />
          </div>
          <span className="text-xl font-bold tracking-tight">{strainScore.toFixed(1)}</span>
          <span className="text-[8px] font-bold text-system-secondary uppercase tracking-widest">Strain</span>
        </button>
        <button onClick={() => { setCoachingTab('recovery'); setCurrentView('coaching'); }} className="ios-card p-4 flex flex-col items-center gap-2 active:scale-95 transition-transform">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${recoveryScore >= 67 ? 'bg-green-500/10' : recoveryScore >= 34 ? 'bg-orange-500/10' : 'bg-red-500/10'}`}>
            <Zap size={20} className={recoveryScore >= 67 ? 'text-green-500' : recoveryScore >= 34 ? 'text-orange-500' : 'text-red-500'} />
          </div>
          <span className="text-xl font-bold tracking-tight" style={{ color: recoveryScore >= 67 ? '#34C759' : recoveryScore >= 34 ? '#FF9500' : '#FF3B30' }}>{recoveryScore}%</span>
          <span className="text-[8px] font-bold text-system-secondary uppercase tracking-widest">Recovery</span>
        </button>
        <button onClick={() => { setCoachingTab('sleep'); setCurrentView('coaching'); }} className="ios-card p-4 flex flex-col items-center gap-2 active:scale-95 transition-transform">
          <div className="w-10 h-10 bg-system-indigo/10 rounded-xl flex items-center justify-center">
            <Moon size={20} className="text-system-indigo" />
          </div>
          <span className="text-xl font-bold tracking-tight">{sleepScore}%</span>
          <span className="text-[8px] font-bold text-system-secondary uppercase tracking-widest">Sleep</span>
        </button>
      </div>

      {/* Hero Activity Card */}
      <div className="ios-card p-8 flex items-center justify-between relative">
        <div className="space-y-4">
            <div className="space-y-1">
                <p className="text-5xl font-bold tracking-tight">{stats.calories} <span className="text-xl text-system-secondary font-bold">/ {goals.calories}</span></p>
                <p className="text-system-secondary font-bold text-sm tracking-tight">Calories consumed</p>
            </div>
            <div className="flex gap-4">
                <MiniStat label="P" val={stats.protein} color="bg-system-red" />
                <MiniStat label="C" val={stats.carbs} color="bg-system-orange" />
                <MiniStat label="F" val={stats.fat} color="bg-system-green" />
            </div>
        </div>
        <ActivityRings size={110} stroke={12} stats={stats} goals={goals} />
      </div>

      {/* Google Fit Steps Card */}
      {steps !== null && (
        <div className="ios-card p-6 flex items-center justify-between bg-gradient-to-br from-system-blue/5 to-transparent border-system-blue/20">
            <div className="space-y-1">
                <p className="text-[10px] font-bold text-system-blue uppercase tracking-widest">Google Fit Activity</p>
                <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold tracking-tight">{steps.toLocaleString()}</span>
                    <span className="text-sm font-bold text-system-secondary">steps today</span>
                </div>
            </div>
            <div className="w-12 h-12 bg-system-blue/10 rounded-2xl flex items-center justify-center">
                <TrendingUp size={24} className="text-system-blue" />
            </div>
        </div>
      )}

      <div className="space-y-4">
        <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold tracking-tight">Activity Log</h2>
            <button onClick={() => setCurrentView('progress')} className="text-system-blue text-sm font-bold flex items-center gap-1 active:opacity-50 transition-opacity">Details <ChevronRight size={14} /></button>
        </div>
        <div className="space-y-3">
          {filteredMeals.length === 0 ? (
            <div className="ios-card p-12 text-center text-system-secondary font-medium">No meals logged for this day.</div>
          ) : (
            filteredMeals.map((meal: any) => (
                <div key={meal.id} className="ios-card p-4 flex gap-4 items-center active:scale-[0.98] transition-transform group">
                    <div className="w-24 h-24 bg-system-gray-6 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center">
                        {meal.imageUrl ? <img src={meal.imageUrl} className="w-full h-full object-cover" /> : <Flame className="text-system-gray-4" size={32} />}
                    </div>
                    <div className="flex-1 space-y-2">
                        <div className="flex justify-between">
                            <h3 className="font-bold text-lg leading-tight tracking-tight">{meal.name}</h3>
                            <div className="flex items-center gap-3">
                                <span className="text-[10px] text-system-secondary font-bold">{new Date(meal.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                <button 
                                    onClick={(e) => { 
                                        e.stopPropagation(); 
                                        if (window.confirm(`Delete "${meal.name}"?`)) {
                                            onDeleteMeal(meal.id);
                                        }
                                    }}
                                    className="p-2 -m-2 text-system-red active:scale-75 transition-transform"
                                >
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 text-system-text font-bold">
                             <span className="text-xl tracking-tight">{meal.calories}</span>
                             <span className="text-[10px] text-system-secondary uppercase">kcal</span>
                        </div>
                        <div className="flex gap-3 text-[10px] font-bold uppercase tracking-widest">
                            <span className="text-system-red">🥩 {meal.protein}g</span>
                            <span className="text-system-orange">🌾 {meal.carbs}g</span>
                            <span className="text-system-green">🥑 {meal.fat}g</span>
                        </div>
                    </div>
                </div>
            ))
          )}
          
          <button 
            onClick={onShowManualAdd}
            className="w-full ios-card p-5 border-dashed border-2 border-system-gray-5 bg-transparent flex items-center justify-center gap-2 text-system-secondary font-bold text-sm uppercase tracking-widest active:scale-[0.98] transition-transform"
          >
            <Plus size={18} /> Quick Add Meal
          </button>
        </div>
      </div>
    </motion.div>
  );
}
