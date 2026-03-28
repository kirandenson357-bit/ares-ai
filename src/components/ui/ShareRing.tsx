import { motion } from 'motion/react';

interface ShareRingProps {
  label: string;
  value: string;
  unit: string;
  percent: number;
  color: string;
  delay: number;
}

export function ShareRing({ label, value, unit, percent, color, delay }: ShareRingProps) {
    const size = 72;
    const stroke = 6;
    const r = (size / 2) - (stroke / 2);
    const c = 2 * Math.PI * r;
    const offset = c * (1 - Math.min(percent, 1));

    return (
        <div className="flex flex-col items-center gap-1">
            <div className="relative" style={{ width: size, height: size }}>
                <svg width={size} height={size} className="transform -rotate-90">
                    <circle cx={size/2} cy={size/2} r={r} stroke="#F2F2F7" strokeWidth={stroke} fill="none" />
                    <motion.circle
                        cx={size/2} cy={size/2} r={r}
                        stroke={color}
                        strokeWidth={stroke}
                        fill="none"
                        strokeDasharray={c}
                        strokeLinecap="round"
                        initial={{ strokeDashoffset: c }}
                        animate={{ strokeDashoffset: offset }}
                        transition={{ duration: 1.2, delay, ease: 'easeOut' }}
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-sm font-bold tracking-tight leading-none">{value}</span>
                    <span className="text-[7px] text-system-secondary font-bold uppercase tracking-widest">{unit}</span>
                </div>
            </div>
            <span className="text-[9px] text-system-secondary font-bold uppercase tracking-widest">{label}</span>
        </div>
    );
}
