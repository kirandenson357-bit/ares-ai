import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, TrendingDown, TrendingUp, Activity, Moon, Utensils, Award, Clock, Settings, Check } from 'lucide-react';
import { cn } from '../../lib/utils';
import { SleepLog, WorkoutLog, FoodItem } from '../../types';

interface HealthspanViewProps {
  chronologicalAge: number;
  sleepLogs: SleepLog[];
  workoutLogs: WorkoutLog[];
  meals: FoodItem[];
  recoveryScore: number;
  streak: number;
}

export function HealthspanView({ chronologicalAge, sleepLogs, workoutLogs, meals, recoveryScore, streak }: HealthspanViewProps) {
  const [targetLifespan, setTargetLifespan] = useState(() => {
    const saved = localStorage.getItem('ares-lifespan-target');
    return saved ? parseInt(saved) : 80;
  });
  const [isEditingTarget, setIsEditingTarget] = useState(false);

  // Calculate biological age from health data
  const healthMetrics = useMemo(() => {
    const last30Days = Date.now() - 30 * 86400000;
    const recentSleep = sleepLogs.filter(s => s.timestamp > last30Days);
    const recentWorkouts = workoutLogs.filter(w => w.timestamp > last30Days);
    const recentMeals = meals.filter(m => m.timestamp > last30Days);

    // Sleep consistency score (0-100)
    const avgSleepQuality = recentSleep.length > 0
      ? recentSleep.reduce((sum, s) => sum + s.quality, 0) / recentSleep.length
      : 2.5;
    const sleepConsistency = Math.round((avgSleepQuality / 5) * 100);

    // Activity score (0-100)
    const workoutsPerWeek = (recentWorkouts.length / 30) * 7;
    const activityScore = Math.min(100, Math.round(workoutsPerWeek * 20));

    // Nutrition score (0-100)
    const avgProtein = recentMeals.length > 0
      ? recentMeals.reduce((sum, m) => sum + m.protein, 0) / Math.max(1, recentMeals.length / 30)
      : 0;
    const nutritionConsistency = Math.min(100, Math.round((avgProtein / 150) * 100));

    // Recovery trend (0-100)
    const recoveryTrend = recoveryScore;

    // Composite health score
    const healthScore = Math.round(
      sleepConsistency * 0.3 + activityScore * 0.25 + nutritionConsistency * 0.2 + recoveryTrend * 0.25
    );

    // Biological age offset: -5 to +5 years from chronological
    const ageOffset = ((100 - healthScore) / 100) * 10 - 5;
    const biologicalAge = Math.max(18, Math.round((chronologicalAge + ageOffset) * 10) / 10);

    // Pace of aging: < 1 = aging slower, > 1 = aging faster
    const paceOfAging = Math.round((1 + (ageOffset / 10)) * 100) / 100;

    // Lifespan Countdown Logic
    const avgSleepQualityValue = recentSleep.length > 0
      ? recentSleep.reduce((sum, s) => sum + s.quality, 0) / recentSleep.length
      : 3;
    // Estimate hours from quality (e.g. 5 = 9h, 1 = 5h)
    const avgSleepHours = 4 + avgSleepQualityValue; 
    
    const totalDaysRemaining = Math.max(0, (targetLifespan - chronologicalAge) * 365.25);
    const awakeFactor = (24 - avgSleepHours) / 24;
    const awakeDaysRemaining = Math.round(totalDaysRemaining * awakeFactor);
    const lifeLivedPercent = Math.min(100, (chronologicalAge / targetLifespan) * 100);

    return { 
      sleepConsistency, 
      activityScore, 
      nutritionConsistency, 
      recoveryTrend, 
      healthScore, 
      biologicalAge, 
      paceOfAging,
      awakeDaysRemaining,
      lifeLivedPercent,
      avgSleepHours
    };
  }, [sleepLogs, workoutLogs, meals, recoveryScore, chronologicalAge, targetLifespan]);

  const isYounger = healthMetrics.biologicalAge < chronologicalAge;
  const ageDiff = Math.abs(chronologicalAge - healthMetrics.biologicalAge).toFixed(1);

  const indicators = [
    { label: 'Sleep Quality', score: healthMetrics.sleepConsistency, icon: <Moon size={18} className="text-system-indigo" />, color: '#5856D6' },
    { label: 'Activity Level', score: healthMetrics.activityScore, icon: <Activity size={18} className="text-system-blue" />, color: '#007AFF' },
    { label: 'Nutrition', score: healthMetrics.nutritionConsistency, icon: <Utensils size={18} className="text-system-green" />, color: '#34C759' },
    { label: 'Recovery Trend', score: healthMetrics.recoveryTrend, icon: <Heart size={18} className="text-system-red" />, color: '#FF3B30' },
  ];

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-5 pt-12 space-y-6 pb-32">
      <div>
        <p className="text-system-secondary text-[11px] font-bold uppercase tracking-widest">Longevity</p>
        <h1 className="text-4xl font-bold tracking-tight mt-1">Healthspan</h1>
      </div>

      {/* Biological Age Hero */}
      <div className="ios-card p-8 text-center space-y-4">
        <div className="flex items-center justify-center gap-8">
          <div className="space-y-1">
            <p className="text-6xl font-bold tracking-tight" style={{ color: isYounger ? '#34C759' : '#FF3B30' }}>
              {healthMetrics.biologicalAge}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary">Ares Age</p>
          </div>
          <div className="w-px h-16 bg-system-gray-5" />
          <div className="space-y-1">
            <p className="text-4xl font-bold tracking-tight text-system-secondary">{chronologicalAge}</p>
            <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary">Actual Age</p>
          </div>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold ${isYounger ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-500'}`}
        >
          {isYounger ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
          {isYounger ? `${ageDiff} years younger` : `${ageDiff} years older`}
        </motion.div>
      </div>

      {/* Lifespan Countdown Section */}
      <div className="ios-card overflow-hidden">
        <div className="p-6 space-y-6">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary">Longevity Motivation</p>
              <h2 className="text-2xl font-bold tracking-tight">The Awake Clock</h2>
            </div>
            <button 
                onClick={() => setIsEditingTarget(!isEditingTarget)}
                className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-all", isEditingTarget ? "bg-system-blue text-white" : "bg-system-blue/10 text-system-blue")}
            >
              <Settings size={20} className={isEditingTarget ? "animate-spin-slow" : ""} />
            </button>
          </div>

          <div className="relative">
            <AnimatePresence mode="wait">
                {isEditingTarget ? (
                    <motion.div 
                        key="edit"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-4"
                    >
                        <div className="space-y-2">
                             <p className="text-[10px] font-bold uppercase tracking-widest text-system-blue">Set Target Age</p>
                             <div className="flex items-center gap-4">
                                <input 
                                    type="number" 
                                    value={targetLifespan}
                                    onChange={(e) => {
                                        const val = parseInt(e.target.value);
                                        setTargetLifespan(val);
                                        localStorage.setItem('ares-lifespan-target', val.toString());
                                    }}
                                    className="text-5xl font-bold tracking-tight w-32 bg-system-gray-6 rounded-2xl p-2 outline-none"
                                />
                                <span className="text-2xl font-bold text-system-secondary">Years</span>
                             </div>
                        </div>
                        <button 
                            onClick={() => setIsEditingTarget(false)}
                            className="bg-system-text text-white px-6 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
                        >
                            <Check size={16} /> Update Goal
                        </button>
                    </motion.div>
                ) : (
                    <motion.div 
                        key="view"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                    >
                        <div className="flex items-baseline gap-2">
                            <p className="text-6xl font-bold tracking-tight tabular-nums text-system-text">
                                {healthMetrics.awakeDaysRemaining.toLocaleString()}
                            </p>
                            <div className="flex flex-col">
                                <span className="text-xs font-bold text-system-blue uppercase tracking-tight">Days</span>
                                <div className="flex items-center gap-1">
                                <div className="w-1.5 h-1.5 rounded-full bg-system-green animate-pulse" />
                                <span className="text-[8px] font-bold text-system-secondary uppercase tracking-widest">Live</span>
                                </div>
                            </div>
                        </div>
                        <p className="text-[11px] font-bold text-system-secondary mt-1">Estimated active awake days remaining</p>
                    </motion.div>
                )}
            </AnimatePresence>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-end">
              <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary">Life Journey</p>
              <p className="text-sm font-bold tracking-tight"><span className="text-system-blue">{Math.round(healthMetrics.lifeLivedPercent)}%</span> <span className="text-system-secondary">lived</span></p>
            </div>
            <div className="h-3 bg-system-gray-6 rounded-full overflow-hidden p-0.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${healthMetrics.lifeLivedPercent}%` }}
                transition={{ duration: 1.5, ease: "circOut" }}
                className="h-full bg-gradient-to-r from-system-blue to-system-indigo rounded-full relative"
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse opacity-50" />
              </motion.div>
            </div>
            <div className="flex justify-between text-[8px] font-bold uppercase tracking-widest text-system-secondary">
              <span>Birth</span>
              <span>{targetLifespan} Years</span>
            </div>
          </div>
        </div>
        
        <div className="bg-system-gray-6 p-4">
          <p className="text-[10px] text-system-secondary font-medium leading-relaxed italic text-center">
            "Your time is limited, don't waste it living someone else's life."
          </p>
        </div>
      </div>

      {/* Pace of Aging */}
      <div className="ios-card p-6 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary">Pace of Aging</p>
          <p className="text-3xl font-bold tracking-tight">
            {healthMetrics.paceOfAging.toFixed(2)}x
          </p>
          <p className="text-[11px] text-system-secondary font-medium">
            {healthMetrics.paceOfAging < 1 ? 'Aging slower than average 🎉' : healthMetrics.paceOfAging === 1 ? 'Aging at average rate' : 'Aging faster than average'}
          </p>
        </div>
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${healthMetrics.paceOfAging < 1 ? 'bg-green-500/10' : 'bg-orange-500/10'}`}>
          <Award size={28} className={healthMetrics.paceOfAging < 1 ? 'text-green-500' : 'text-orange-500'} />
        </div>
      </div>

      {/* Health Indicators */}
      <div className="space-y-3">
        <h2 className="text-xl font-bold tracking-tight">Health Indicators</h2>
        <div className="ios-card overflow-hidden divide-y divide-system-gray-5">
          {indicators.map(ind => (
            <div key={ind.label} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-system-gray-6 rounded-xl flex items-center justify-center">{ind.icon}</div>
                <span className="font-bold text-sm">{ind.label}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-24 h-2 bg-system-gray-5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${ind.score}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: ind.color }}
                  />
                </div>
                <span className="font-bold text-sm w-10 text-right">{ind.score}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Streak Impact */}
      <div className="ios-card p-5 flex items-start gap-4 bg-gradient-to-br from-green-500/5 to-transparent">
        <div className="w-12 h-12 bg-green-500/10 rounded-2xl flex items-center justify-center text-2xl shrink-0">🔥</div>
        <div className="space-y-1">
          <p className="font-bold text-sm tracking-tight">Consistency Matters</p>
          <p className="text-[12px] font-medium text-system-secondary leading-relaxed">
            Your {streak}-day tracking streak is positively impacting your Ares Age. Keep logging to see continued improvement.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
