import { motion } from 'motion/react';
import { RecoveryBadge } from '../ui/RecoveryBadge';
import { Heart, Moon, Utensils, Activity, TrendingUp } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from 'recharts';

interface RecoveryViewProps {
  recoveryScore: number;
  sleepScore: number;
  nutritionScore: number;
  strainBalance: number;
  weeklyRecovery: number[];
}

export function RecoveryView({ recoveryScore, sleepScore, nutritionScore, strainBalance, weeklyRecovery }: RecoveryViewProps) {
  const getStatus = (score: number) => {
    if (score >= 67) return 'green';
    if (score >= 34) return 'yellow';
    return 'red';
  };

  const status = getStatus(recoveryScore);

  const recommendation = status === 'green'
    ? { title: 'Push Hard Today', msg: 'Your body is fully recovered. This is an ideal day for high-intensity training or competition.', icon: '🔥' }
    : status === 'yellow'
    ? { title: 'Train Smart', msg: 'Moderate recovery. Focus on technique work or steady-state cardio. Avoid max effort.', icon: '⚡' }
    : { title: 'Prioritize Rest', msg: 'Your body needs recovery. Consider stretching, yoga, or a complete rest day.', icon: '🧘' };

  const factors = [
    { label: 'Sleep', score: sleepScore, icon: <Moon size={18} className="text-system-indigo" />, color: '#5856D6' },
    { label: 'Nutrition', score: nutritionScore, icon: <Utensils size={18} className="text-system-green" />, color: '#34C759' },
    { label: 'Strain Balance', score: strainBalance, icon: <Activity size={18} className="text-system-blue" />, color: '#007AFF' },
  ];

  const weeklyData = weeklyRecovery.map((score, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return { day: d.toLocaleDateString('en-US', { weekday: 'short' }), recovery: score };
  });

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-5 pt-12 space-y-6 pb-32">
      <div>
        <p className="text-system-secondary text-[11px] font-bold uppercase tracking-widest">Daily Recovery</p>
        <h1 className="text-4xl font-bold tracking-tight mt-1">Recovery</h1>
      </div>

      {/* Hero Recovery Badge */}
      <div className="ios-card p-8 flex flex-col items-center">
        <RecoveryBadge score={recoveryScore} size="lg" />
      </div>

      {/* Recommendation */}
      <div className={`ios-card p-5 flex items-start gap-4 ${status === 'green' ? 'bg-gradient-to-br from-green-500/5 to-transparent' : status === 'yellow' ? 'bg-gradient-to-br from-orange-500/5 to-transparent' : 'bg-gradient-to-br from-red-500/5 to-transparent'}`}>
        <div className="w-12 h-12 bg-system-gray-6 rounded-2xl flex items-center justify-center text-2xl shrink-0">{recommendation.icon}</div>
        <div className="space-y-1">
          <p className="font-bold text-sm tracking-tight">{recommendation.title}</p>
          <p className="text-[12px] font-medium text-system-secondary leading-relaxed">{recommendation.msg}</p>
        </div>
      </div>

      {/* Contributing Factors */}
      <div className="space-y-3">
        <h2 className="text-xl font-bold tracking-tight">Contributing Factors</h2>
        <div className="ios-card overflow-hidden divide-y divide-system-gray-5">
          {factors.map(f => (
            <div key={f.label} className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-system-gray-6 rounded-xl flex items-center justify-center">{f.icon}</div>
                <span className="font-bold text-sm">{f.label}</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-24 h-2 bg-system-gray-5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${f.score}%` }}
                    transition={{ duration: 1, delay: 0.3 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: f.color }}
                  />
                </div>
                <span className="font-bold text-sm w-10 text-right">{f.score}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly Recovery Trend */}
      <div className="ios-card p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary">Weekly Recovery</p>
          <TrendingUp size={16} className="text-system-green" />
        </div>
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="recoveryGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34C759" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#34C759" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#8E8E93', fontWeight: 700 }} axisLine={false} tickLine={false} />
              <YAxis hide domain={[0, 100]} />
              <Area type="monotone" dataKey="recovery" stroke="#34C759" strokeWidth={2} fill="url(#recoveryGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
}
