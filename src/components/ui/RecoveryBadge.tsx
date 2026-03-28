import { motion } from 'motion/react';

interface RecoveryBadgeProps {
  score: number; // 0-100
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export function RecoveryBadge({ score, size = 'lg', showLabel = true }: RecoveryBadgeProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(score)));

  const getStatus = () => {
    if (clamped >= 67) return { label: 'Green', color: '#34C759', bg: 'bg-green-500/10', border: 'border-green-500/20', msg: 'Ready to perform' };
    if (clamped >= 34) return { label: 'Yellow', color: '#FF9500', bg: 'bg-orange-500/10', border: 'border-orange-500/20', msg: 'Moderate readiness' };
    return { label: 'Red', color: '#FF3B30', bg: 'bg-red-500/10', border: 'border-red-500/20', msg: 'Rest recommended' };
  };

  const status = getStatus();

  const sizeClasses = {
    sm: 'w-16 h-16 text-lg',
    md: 'w-24 h-24 text-3xl',
    lg: 'w-32 h-32 text-5xl',
  };

  const radius = size === 'lg' ? 56 : size === 'md' ? 40 : 24;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - clamped / 100);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative">
        <svg width={radius * 2 + 16} height={radius * 2 + 16} className="transform -rotate-90">
          <circle
            cx={radius + 8}
            cy={radius + 8}
            r={radius}
            fill="none"
            stroke="var(--color-system-gray-5)"
            strokeWidth={size === 'sm' ? 4 : 6}
          />
          <motion.circle
            cx={radius + 8}
            cy={radius + 8}
            r={radius}
            fill="none"
            stroke={status.color}
            strokeWidth={size === 'sm' ? 4 : 6}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: 'easeOut', delay: 0.2 }}
          />
        </svg>
        <div className={`absolute inset-0 flex flex-col items-center justify-center`}>
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
            className={`${sizeClasses[size]} flex items-center justify-center font-bold tracking-tight`}
            style={{ color: status.color }}
          >
            {clamped}%
          </motion.span>
        </div>
      </div>
      {showLabel && (
        <div className="text-center space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: status.color }}>{status.label}</p>
          <p className="text-[11px] font-medium text-system-secondary">{status.msg}</p>
        </div>
      )}
    </div>
  );
}
