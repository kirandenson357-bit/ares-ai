import { Flame } from 'lucide-react';

interface ActivityRingsProps {
  size: number;
  stroke: number;
  stats: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  goals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

export function ActivityRings({ size, stroke, stats, goals }: ActivityRingsProps) {
    const r1 = (size / 2) - (stroke / 2);
    const r2 = r1 - stroke - 2;
    const r3 = r2 - stroke - 2;
    const c1 = 2 * Math.PI * r1;
    const c2 = 2 * Math.PI * r2;
    const c3 = 2 * Math.PI * r3;

    const p1 = Math.min(stats.calories / goals.calories, 1);
    const p2 = Math.min(stats.protein / goals.protein, 1);
    const p3 = Math.min(stats.carbs / goals.carbs, 1);

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="transform -rotate-90">
                {/* Backgrounds */}
                <circle cx={size/2} cy={size/2} r={r1} stroke="#F2F2F7" strokeWidth={stroke} fill="none" />
                <circle cx={size/2} cy={size/2} r={r2} stroke="#F2F2F7" strokeWidth={stroke} fill="none" />
                <circle cx={size/2} cy={size/2} r={r3} stroke="#F2F2F7" strokeWidth={stroke} fill="none" />
                
                {/* Fills */}
                <circle cx={size/2} cy={size/2} r={r1} stroke="#FF3B30" strokeWidth={stroke} fill="none" strokeDasharray={c1} strokeDashoffset={c1 * (1 - p1)} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
                <circle cx={size/2} cy={size/2} r={r2} stroke="#FF9500" strokeWidth={stroke} fill="none" strokeDasharray={c2} strokeDashoffset={c2 * (1 - p2)} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
                <circle cx={size/2} cy={size/2} r={r3} stroke="#34C759" strokeWidth={stroke} fill="none" strokeDasharray={c3} strokeDashoffset={c3 * (1 - p3)} strokeLinecap="round" className="transition-all duration-1000 ease-out" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center opacity-10"><Flame size={24} /></div>
        </div>
    )
}
