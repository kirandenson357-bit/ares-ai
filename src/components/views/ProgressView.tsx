import { useMemo } from 'react';
import { Flame } from 'lucide-react';
import { motion } from 'motion/react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { cn } from '../../lib/utils';
import { FoodItem, WeightEntry } from '../../types';

interface ProgressViewProps {
  weightLogs: WeightEntry[];
  goals: any;
  currentWeight: number;
  streak: number;
  meals: FoodItem[];
  key?: string;
}

export function ProgressView({ weightLogs, goals, currentWeight, streak, meals }: ProgressViewProps) {
    const chartData = weightLogs.map((log: any) => ({
        date: new Date(log.timestamp).toLocaleDateString('en-US', { month: 'short' }),
        w: log.weight
    }));

    // Daily calorie data for last 7 days
    const dailyCalData = useMemo(() => {
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date(); d.setDate(d.getDate() - i);
            const dayStr = d.toDateString();
            const dayCals = meals.filter((m: any) => new Date(m.timestamp).toDateString() === dayStr)
                .reduce((sum: number, m: any) => sum + m.calories, 0);
            days.push({
                day: d.toLocaleDateString('en-US', { weekday: 'short' }),
                cal: dayCals
            });
        }
        return days;
    }, [meals]);

    // Weekly stats
    const thisWeekCals = dailyCalData.reduce((s: number, d: any) => s + d.cal, 0);
    const thisWeekAvg = dailyCalData.filter((d: any) => d.cal > 0).length > 0
        ? Math.round(thisWeekCals / Math.max(dailyCalData.filter((d: any) => d.cal > 0).length, 1))
        : 0;

    // Previous week for comparison
    const prevWeekCals = useMemo(() => {
        let total = 0;
        for (let i = 13; i >= 7; i--) {
            const d = new Date(); d.setDate(d.getDate() - i);
            const dayStr = d.toDateString();
            total += meals.filter((m: any) => new Date(m.timestamp).toDateString() === dayStr)
                .reduce((sum: number, m: any) => sum + m.calories, 0);
        }
        return total;
    }, [meals]);

    const prevWeekAvg = prevWeekCals > 0 ? Math.round(prevWeekCals / 7) : 0;
    const trendPct = prevWeekAvg > 0 ? Math.round(((thisWeekAvg - prevWeekAvg) / prevWeekAvg) * 100) : 0;

    const totalCalories = meals.reduce((s: number, m: any) => s + m.calories, 0);
    const totalMeals = meals.length;

    return (
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-5 pt-12 space-y-6 pb-32">
            <h1 className="text-4xl font-bold tracking-tight">Progress</h1>

            <div className="grid grid-cols-2 gap-4">
                <div className="ios-card p-5 space-y-3">
                    <p className="text-system-secondary text-[11px] font-bold uppercase tracking-widest">Total Calories</p>
                    <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-bold tracking-tight">{totalCalories.toLocaleString()}</span>
                        <span className="text-system-secondary text-sm font-bold italic">kcal</span>
                    </div>
                    <p className="text-[9px] text-system-secondary font-bold uppercase tracking-widest">{totalMeals} meals logged</p>
                </div>
                <div className="ios-card p-5 flex flex-col items-center justify-center space-y-1">
                    <Flame size={40} className="text-system-orange fill-system-orange" />
                    <span className="text-3xl font-bold tracking-tight leading-none">{streak}</span>
                    <p className="text-[9px] text-system-secondary font-bold uppercase tracking-widest">Day Streak</p>
                </div>
            </div>

            {/* Daily Calorie Chart */}
            <div className="ios-card p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <h3 className="font-bold text-lg tracking-tight">Daily Calories</h3>
                    <div className="bg-system-blue/10 text-system-blue px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest">Last 7 Days</div>
                </div>
                <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={dailyCalData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="calGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#007AFF" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#007AFF" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="cal" stroke="#007AFF" strokeWidth={3} fillOpacity={1} fill="url(#calGrad)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
                {/* Day labels */}
                <div className="flex justify-between px-1">
                    {dailyCalData.map((d: any, i: number) => (
                        <span key={i} className="text-[9px] text-system-secondary font-bold uppercase tracking-widest">{d.day}</span>
                    ))}
                </div>
            </div>

            {/* Weight Trends */}
            <div className="ios-card p-6 space-y-6">
                <div className="flex justify-between items-center">
                    <h3 className="font-bold text-lg tracking-tight">Weight Trends</h3>
                    <div className="bg-system-green/10 text-system-green px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest">{currentWeight} lbs</div>
                </div>
                <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="pgrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#34C759" stopOpacity={0.4}/>
                                    <stop offset="95%" stopColor="#34C759" stopOpacity={0}/>
                                </linearGradient>
                            </defs>
                            <Area type="monotone" dataKey="w" stroke="#34C759" strokeWidth={4} fillOpacity={1} fill="url(#pgrad)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Weekly Summary */}
            <div className="ios-card p-5 flex items-center justify-between">
                <div>
                    <p className="text-system-secondary text-[11px] font-bold uppercase tracking-widest leading-none mb-1">Weekly Avg</p>
                    <p className="text-2xl font-bold tracking-tight">{thisWeekAvg > 0 ? thisWeekAvg.toLocaleString() : '—'} <span className="text-sm text-system-secondary font-bold">cal</span></p>
                </div>
                <div className="text-right">
                    {prevWeekAvg > 0 ? (
                        <>
                            <p className={cn("font-bold text-sm", trendPct >= 0 ? "text-system-green" : "text-system-red")}>{trendPct >= 0 ? '↑' : '↓'} {Math.abs(trendPct)}%</p>
                            <p className="text-[10px] text-system-secondary font-bold">vs last week</p>
                        </>
                    ) : (
                        <p className="text-[10px] text-system-secondary font-bold">Log meals to see trends</p>
                    )}
                </div>
            </div>
        </motion.div>
    )
}
