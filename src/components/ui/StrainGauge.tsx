import { motion } from 'motion/react';

interface StrainGaugeProps {
  score: number; // 0-21
  size?: number;
  showLabel?: boolean;
}

export function StrainGauge({ score, size = 120, showLabel = true }: StrainGaugeProps) {
  const clampedScore = Math.min(21, Math.max(0, score));
  const percentage = clampedScore / 21;
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius * 0.75; // 270 degree arc
  const strokeDashoffset = circumference * (1 - percentage);

  const getColor = () => {
    if (clampedScore <= 6) return '#007AFF';   // Blue - light
    if (clampedScore <= 12) return '#34C759';  // Green - moderate
    if (clampedScore <= 17) return '#FF9500';  // Yellow - high
    return '#FF3B30';                          // Red - overreaching
  };

  const getLabel = () => {
    if (clampedScore <= 6) return 'Light';
    if (clampedScore <= 12) return 'Moderate';
    if (clampedScore <= 17) return 'High';
    return 'Overreaching';
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Background arc */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--color-system-gray-5)"
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={0}
            transform={`rotate(135, ${size / 2}, ${size / 2})`}
          />
          {/* Animated fill arc */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={getColor()}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
            transform={`rotate(135, ${size / 2}, ${size / 2})`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold tracking-tight">{clampedScore.toFixed(1)}</span>
          {showLabel && <span className="text-[8px] font-bold uppercase tracking-widest text-system-secondary">{getLabel()}</span>}
        </div>
      </div>
    </div>
  );
}
