import { cn } from '../../lib/utils';

interface MiniStatProps {
  label: string;
  val: number;
  color: string;
}

export function MiniStat({ label, val, color }: MiniStatProps) {
    return (
        <div className="flex items-center gap-1.5">
            <div className={cn("w-2 h-2 rounded-full", color)} />
            <span className="text-[10px] font-bold">{val}g <span className="opacity-30">{label}</span></span>
        </div>
    )
}
