import { useState } from 'react';
import { Plus, Dumbbell, Timer, Flame, TrendingUp, X, Check, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { StrainGauge } from '../ui/StrainGauge';
import { WorkoutLog } from '../../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from 'recharts';

interface StrainViewProps {
  strainScore: number;
  recoveryScore: number;
  workoutLogs: WorkoutLog[];
  steps: number | null;
  selectedDate: Date;
  onAddWorkout: (workout: WorkoutLog) => void;
  onDeleteWorkout: (id: string) => void;
}

const WORKOUT_TYPES = ['Running', 'Cycling', 'Weights', 'HIIT', 'Swimming', 'Yoga', 'Walking', 'Sports'];

export function StrainView({ strainScore, recoveryScore, workoutLogs, steps, selectedDate, onAddWorkout, onDeleteWorkout }: StrainViewProps) {
  const [showAddWorkout, setShowAddWorkout] = useState(false);
  const [workoutType, setWorkoutType] = useState('Running');
  const [duration, setDuration] = useState('30');
  const [intensity, setIntensity] = useState(5);

  const todayWorkouts = workoutLogs.filter(w => new Date(w.timestamp).toDateString() === new Date(selectedDate).toDateString());
  const totalCalsBurned = todayWorkouts.reduce((sum, w) => sum + w.caloriesBurned, 0);

  // Weekly strain data for chart
  const weeklyStrain = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - (6 - i));
    const dayWorkouts = workoutLogs.filter(w => new Date(w.timestamp).toDateString() === d.toDateString());
    const dayStrain = dayWorkouts.reduce((sum, w) => (w.duration * w.intensity) / 30, 0);
    return {
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      strain: Math.min(21, dayStrain + (i === 6 ? strainScore : 0)),
    };
  });

  const getCoachTip = () => {
    if (recoveryScore >= 67) return { tip: 'Your recovery is high. Push for a challenging workout today!', emoji: '💪' };
    if (recoveryScore >= 34) return { tip: 'Moderate recovery. Consider a medium-intensity session.', emoji: '⚡' };
    return { tip: 'Recovery is low. Prioritize rest or light activity today.', emoji: '🧘' };
  };

  const coach = getCoachTip();

  const handleSubmitWorkout = () => {
    const dur = parseInt(duration) || 30;
    const calsBurned = Math.round(dur * intensity * 1.2);
    
    // Use selectedDate but current time
    const timestamp = new Date(selectedDate);
    const now = new Date();
    timestamp.setHours(now.getHours(), now.getMinutes(), now.getSeconds());

    const workout: WorkoutLog = {
      id: Math.random().toString(36).substr(2, 9),
      type: workoutType,
      duration: dur,
      intensity,
      caloriesBurned: calsBurned,
      timestamp: timestamp.getTime(),
    };
    onAddWorkout(workout);
    setShowAddWorkout(false);
    setDuration('30');
    setIntensity(5);
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-5 pt-12 space-y-6 pb-32">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-system-secondary text-[11px] font-bold uppercase tracking-widest">Daily Strain</p>
          <h1 className="text-4xl font-bold tracking-tight mt-1">Strain</h1>
        </div>
      </div>

      {/* Hero Strain Gauge */}
      <div className="ios-card p-8 flex flex-col items-center">
        <StrainGauge score={strainScore} size={160} />
        <p className="text-system-secondary text-xs font-medium mt-4">Strain measures your total cardiovascular load</p>
      </div>

      {/* Strain Coach */}
      <div className="ios-card p-5 flex items-start gap-4 bg-gradient-to-br from-system-blue/5 to-transparent">
        <div className="w-12 h-12 bg-system-blue/10 rounded-2xl flex items-center justify-center text-2xl shrink-0">{coach.emoji}</div>
        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-system-blue">Strain Coach</p>
          <p className="text-sm font-medium text-system-secondary leading-relaxed">{coach.tip}</p>
        </div>
      </div>

      {/* Today's Activity */}
      <div className="space-y-3">
        <h2 className="text-xl font-bold tracking-tight">Today's Activity</h2>
        <div className="grid grid-cols-3 gap-3">
          <div className="ios-card p-4 flex flex-col items-center gap-1">
            <Dumbbell size={20} className="text-system-indigo" />
            <span className="text-xl font-bold tracking-tight">{todayWorkouts.length}</span>
            <span className="text-[8px] font-bold text-system-secondary uppercase tracking-widest">Workouts</span>
          </div>
          <div className="ios-card p-4 flex flex-col items-center gap-1">
            <Flame size={20} className="text-system-orange" />
            <span className="text-xl font-bold tracking-tight">{totalCalsBurned}</span>
            <span className="text-[8px] font-bold text-system-secondary uppercase tracking-widest">Cal Burned</span>
          </div>
          <div className="ios-card p-4 flex flex-col items-center gap-1">
            <Timer size={20} className="text-system-green" />
            <span className="text-xl font-bold tracking-tight">{todayWorkouts.reduce((s, w) => s + w.duration, 0)}</span>
            <span className="text-[8px] font-bold text-system-secondary uppercase tracking-widest">Minutes</span>
          </div>
        </div>
      </div>

      {/* Weekly Trend */}
      <div className="ios-card p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary">Weekly Strain Trend</p>
          <TrendingUp size={16} className="text-system-blue" />
        </div>
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyStrain}>
              <defs>
                <linearGradient id="strainGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#007AFF" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#007AFF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#8E8E93', fontWeight: 700 }} axisLine={false} tickLine={false} />
              <YAxis hide domain={[0, 21]} />
              <Area type="monotone" dataKey="strain" stroke="#007AFF" strokeWidth={2} fill="url(#strainGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Workout History */}
      {todayWorkouts.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-bold tracking-tight">Workouts</h2>
          {todayWorkouts.map(w => (
            <div key={w.id} className="ios-card p-4 flex items-center justify-between group">
              <div className="flex gap-3 items-center">
                <div className="w-10 h-10 bg-system-indigo/10 rounded-xl flex items-center justify-center">
                  <Dumbbell size={18} className="text-system-indigo" />
                </div>
                <div>
                  <p className="font-bold text-sm">{w.type}</p>
                  <p className="text-[10px] text-system-secondary font-bold">{w.duration} min • Intensity {w.intensity}/10</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold text-sm">{w.caloriesBurned}</p>
                  <p className="text-[10px] text-system-secondary font-bold uppercase">cal</p>
                </div>
                <button 
                  onClick={() => onDeleteWorkout(w.id)}
                  className="p-2 -mr-2 text-system-red hover:bg-red-50 rounded-xl transition-all active:scale-90"
                  title="Delete workout"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Workout FAB */}
      <button
        onClick={() => setShowAddWorkout(true)}
        className="w-full ios-card p-5 border-dashed border-2 border-system-gray-5 bg-transparent flex items-center justify-center gap-2 text-system-secondary font-bold text-sm uppercase tracking-widest active:scale-[0.98] transition-transform"
      >
        <Plus size={18} /> Log Workout
      </button>

      {/* Add Workout Modal */}
      <AnimatePresence>
        {showAddWorkout && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-xl z-[200] flex items-end justify-center">
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }} className="w-full bg-system-bg rounded-t-[40px] p-8 space-y-6 max-w-lg">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold tracking-tight">Log Workout</h2>
                <button onClick={() => setShowAddWorkout(false)} className="w-10 h-10 bg-system-gray-6 rounded-full flex items-center justify-center"><X size={20} /></button>
              </div>

              {/* Workout Type */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Type</p>
                <div className="flex flex-wrap gap-2">
                  {WORKOUT_TYPES.map(t => (
                    <button
                      key={t}
                      onClick={() => setWorkoutType(t)}
                      className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${workoutType === t ? 'bg-system-text text-white' : 'bg-system-gray-6 text-system-secondary'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Duration */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Duration (min)</p>
                <div className="ios-card shadow-lg overflow-hidden">
                  <div className="flex items-center gap-3 px-5 py-4">
                    <Timer size={20} className="text-system-gray shrink-0" />
                    <input type="number" inputMode="numeric" value={duration} onChange={e => setDuration(e.target.value)} className="flex-1 bg-transparent outline-none font-bold text-xl tracking-tight" />
                    <span className="text-system-secondary font-bold text-sm">min</span>
                  </div>
                </div>
              </div>

              {/* Intensity */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Intensity</p>
                  <span className="text-xl font-bold tracking-tight">{intensity}/10</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={intensity}
                  onChange={e => setIntensity(parseInt(e.target.value))}
                  className="w-full accent-system-blue h-2"
                />
                <div className="flex justify-between text-[9px] font-bold text-system-secondary uppercase tracking-widest">
                  <span>Light</span>
                  <span>Moderate</span>
                  <span>Max Effort</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pb-8">
                <button onClick={() => setShowAddWorkout(false)} className="bg-system-gray-6 py-4 rounded-2xl font-bold text-lg tracking-tight active:scale-95 transition-transform">Cancel</button>
                <button onClick={handleSubmitWorkout} className="bg-system-text text-white py-4 rounded-2xl font-bold text-lg tracking-tight active:scale-95 transition-transform shadow-xl flex items-center justify-center gap-2">
                  <Check size={20} /> Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
