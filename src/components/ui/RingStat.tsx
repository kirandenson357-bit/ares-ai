interface RingStatProps {
  label: string;
  val: number;
  color: string;
}

export function RingStat({ label, val, color }: RingStatProps) {
    return (
        <div className="ios-card p-4 flex flex-col items-center gap-2">
            <span className="text-xl font-bold tracking-tight">{val}</span>
            <div className="w-full h-1 bg-system-gray-6 rounded-full overflow-hidden">
                <div className="h-full" style={{ backgroundColor: color, width: '70%' }} />
            </div>
            <span className="text-[8px] text-system-secondary font-bold uppercase tracking-widest">{label}</span>
        </div>
    )
}
