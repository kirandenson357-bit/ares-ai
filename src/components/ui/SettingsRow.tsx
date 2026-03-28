import { ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SettingsRowProps {
  icon: ReactNode;
  label: string;
  value?: string;
  border?: boolean;
}

export function SettingsRow({ icon, label, value, border = true }: SettingsRowProps) {
    return (
        <div className={cn("list-item", border && "border-b-[0.5px] border-system-gray-5")}>
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-system-gray-6 rounded-lg flex items-center justify-center">{icon}</div>
                <span className="font-bold text-[15px] tracking-tight">{label}</span>
            </div>
            <div className="flex items-center gap-2">
                <span className="text-system-secondary font-medium text-[15px]">{value}</span>
                <ChevronRight size={18} className="text-system-gray-4" />
            </div>
        </div>
    )
}
