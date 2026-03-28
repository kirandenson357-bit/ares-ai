import { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface NavLinkProps {
  icon: ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}

export function NavLink({ icon, label, active, onClick }: NavLinkProps) {
  return (
    <button 
      onClick={onClick} 
      className={cn(
        "flex flex-col items-center gap-1 transition-colors", 
        active ? "text-system-blue" : "text-system-gray"
      )}
    >
      {icon}
      <span className="text-[10px] font-bold tracking-tight uppercase">{label}</span>
    </button>
  );
}
