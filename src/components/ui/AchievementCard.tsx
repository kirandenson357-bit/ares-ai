import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { Check } from 'lucide-react';

interface AchievementCardProps {
  icon: string;
  title: string;
  desc: string;
  unlocked: boolean;
  progress?: number;
  target?: number;
}

export function AchievementCard({ icon, title, desc, unlocked, progress = 0, target = 1 }: AchievementCardProps) {
    const progressPercent = Math.min(100, (progress / target) * 100);

    return (
        <div className={cn(
            "ios-card p-4 space-y-3 transition-all duration-700 relative overflow-hidden group",
            unlocked ? "shadow-xl border-system-blue/20 ring-1 ring-system-blue/5" : "opacity-60"
        )}>
            {unlocked && (
                <>
                    <div className="absolute top-0 right-0 p-2 flex flex-col items-end gap-1">
                        <div className="bg-system-green text-white p-1 rounded-full shadow-lg animate-bounce">
                            <Check size={10} strokeWidth={4} />
                        </div>
                    </div>
                    {/* Background Shine */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-system-blue/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out pointer-events-none" />
                </>
            )}

            <div className="flex items-center gap-3 relative z-10">
                <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500",
                    unlocked ? "bg-gradient-to-br from-system-blue/10 to-system-indigo/10 scale-110 rotate-3" : "bg-system-gray-6 grayscale"
                )}>
                    <span className="text-2xl">{icon}</span>
                </div>
                <div className="min-w-0">
                    <p className="font-bold text-sm tracking-tight truncate leading-tight">{title}</p>
                    <p className="text-[9px] text-system-secondary font-bold leading-tight">{desc}</p>
                </div>
            </div>

            <div className="space-y-1.5 relative z-10">
                <div className="flex justify-between text-[8px] font-bold uppercase tracking-widest text-system-secondary">
                    <span className={unlocked ? "text-system-green" : ""}>{unlocked ? 'Achievement Earned' : 'Progress'}</span>
                    <span>{unlocked ? '' : `${progress}/${target}`}</span>
                </div>
                <div className="h-1.5 bg-system-gray-6 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${progressPercent}%` }}
                        transition={{ duration: 1.5, ease: "circOut" }}
                        className={cn(
                            "h-full rounded-full",
                            unlocked ? "bg-gradient-to-r from-system-green via-system-blue to-system-indigo" : "bg-system-blue/30"
                        )}
                    />
                </div>
            </div>
        </div>
    );
}
