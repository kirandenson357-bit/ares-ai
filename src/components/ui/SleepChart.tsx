import { motion } from 'motion/react';

interface SleepChartProps {
  deepSleep: number;  // percentage
  remSleep: number;
  lightSleep: number;
  awake: number;
  totalHours: number;
  targetHours?: number;
}

export function SleepChart({ deepSleep, remSleep, lightSleep, awake, totalHours, targetHours = 8 }: SleepChartProps) {
  const performance = Math.min(100, Math.round((totalHours / targetHours) * 100));

  const stages = [
    { label: 'Deep', percent: deepSleep, color: '#5856D6' },
    { label: 'REM', percent: remSleep, color: '#007AFF' },
    { label: 'Light', percent: lightSleep, color: '#34C759' },
    { label: 'Awake', percent: awake, color: '#FF9500' },
  ];

  return (
    <div className="space-y-4">
      {/* Stacked bar */}
      <div className="h-8 rounded-2xl overflow-hidden flex bg-system-gray-5">
        {stages.map((stage, i) => (
          <motion.div
            key={stage.label}
            initial={{ width: 0 }}
            animate={{ width: `${stage.percent}%` }}
            transition={{ duration: 0.8, delay: 0.1 * i, ease: 'easeOut' }}
            className="h-full flex items-center justify-center"
            style={{ backgroundColor: stage.color }}
          >
            {stage.percent >= 15 && (
              <span className="text-[9px] font-bold text-white/90 uppercase tracking-widest">{stage.percent}%</span>
            )}
          </motion.div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex justify-between px-1">
        {stages.map(stage => (
          <div key={stage.label} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: stage.color }} />
            <span className="text-[10px] font-bold text-system-secondary">{stage.label}</span>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="flex justify-between items-center">
        <div>
          <p className="text-2xl font-bold tracking-tight">{totalHours.toFixed(1)}h</p>
          <p className="text-[10px] font-bold text-system-secondary uppercase tracking-widest">Total Sleep</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold tracking-tight" style={{ color: performance >= 85 ? '#34C759' : performance >= 70 ? '#FF9500' : '#FF3B30' }}>
            {performance}%
          </p>
          <p className="text-[10px] font-bold text-system-secondary uppercase tracking-widest">Performance</p>
        </div>
      </div>
    </div>
  );
}
