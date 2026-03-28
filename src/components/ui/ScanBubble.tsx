import { motion } from 'motion/react';

interface ScanBubbleProps {
  top: string;
  left: string;
  label: string;
}

export function ScanBubble({ top, left, label }: ScanBubbleProps) {
    return (
        <motion.div 
          initial={{ scale: 0, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }} 
          transition={{ delay: 0.5 }} 
          className="absolute bg-white text-black px-4 py-2 rounded-2xl shadow-2xl flex items-center gap-2" 
          style={{ top, left }}
        >
            <div className="w-1.5 h-1.5 bg-system-blue rounded-full animate-pulse" />
            <span className="text-[11px] font-bold tracking-tight whitespace-nowrap">{label}</span>
        </motion.div>
    )
}
