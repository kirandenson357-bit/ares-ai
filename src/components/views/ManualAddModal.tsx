import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { motion } from 'motion/react';
import { FoodItem } from '../../types';

interface ManualAddModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (meal: FoodItem) => void;
    selectedDate: Date;
}

export function ManualAddModal({ isOpen, onClose, onAdd, selectedDate }: ManualAddModalProps) {
    const [name, setName] = useState('');
    const [cals, setCals] = useState('');
    const [p, setP] = useState('');
    const [c, setC] = useState('');
    const [f, setF] = useState('');

    const handleAdd = () => {
        if (!name || !cals) return;
        
        const timestamp = new Date(selectedDate);
        const now = new Date();
        timestamp.setHours(now.getHours(), now.getMinutes(), now.getSeconds());

        onAdd({
            id: Math.random().toString(36).substr(2, 9),
            name,
            calories: parseInt(cals) || 0,
            protein: parseInt(p) || 0,
            carbs: parseInt(c) || 0,
            fat: parseInt(f) || 0,
            timestamp: timestamp.getTime()
        });
        onClose();
        setName(''); setCals(''); setP(''); setC(''); setF('');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xl z-[200] flex items-end sm:items-center justify-center p-4" onClick={onClose}>
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} onClick={e => e.stopPropagation()} className="bg-system-bg w-full max-w-lg rounded-t-[3rem] sm:rounded-[3rem] p-8 pb-12 sm:pb-8 space-y-6 shadow-2xl">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-bold tracking-tight">Quick Add Meal</h2>
                    <button onClick={onClose} className="w-10 h-10 bg-system-gray-6 rounded-full flex items-center justify-center"><X size={20} /></button>
                </div>

                <div className="space-y-4">
                    <div className="ios-card shadow-sm p-4 border border-system-gray-5">
                       <input type="text" placeholder="Meal Name (e.g. Greek Salad)" value={name} onChange={e => setName(e.target.value)} className="w-full bg-transparent outline-none font-bold text-lg" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div className="ios-card shadow-sm p-4 border border-system-gray-5 space-y-1">
                            <span className="text-[10px] font-bold uppercase text-system-secondary">Calories</span>
                            <div className="flex items-center gap-2">
                                <input type="number" inputMode="numeric" placeholder="0" value={cals} onChange={e => setCals(e.target.value)} className="w-full bg-transparent outline-none font-bold text-xl" />
                                <span className="text-xs text-system-secondary">kcal</span>
                            </div>
                        </div>
                        <div className="ios-card shadow-sm p-4 border border-system-gray-5 space-y-1">
                            <span className="text-[10px] font-bold uppercase text-system-red">Protein</span>
                            <div className="flex items-center gap-2">
                                <input type="number" inputMode="numeric" placeholder="0" value={p} onChange={e => setP(e.target.value)} className="w-full bg-transparent outline-none font-bold text-xl text-system-red" />
                                <span className="text-xs text-system-secondary">g</span>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="ios-card shadow-sm p-4 border border-system-gray-5 space-y-1">
                            <span className="text-[10px] font-bold uppercase text-system-orange">Carbs</span>
                            <div className="flex items-center gap-2">
                                <input type="number" inputMode="numeric" placeholder="0" value={c} onChange={e => setC(e.target.value)} className="w-full bg-transparent outline-none font-bold text-xl text-system-orange" />
                                <span className="text-xs text-system-secondary">g</span>
                            </div>
                        </div>
                        <div className="ios-card shadow-sm p-4 border border-system-gray-5 space-y-1">
                            <span className="text-[10px] font-bold uppercase text-system-green">Fat</span>
                            <div className="flex items-center gap-2">
                                <input type="number" inputMode="numeric" placeholder="0" value={f} onChange={e => setF(e.target.value)} className="w-full bg-transparent outline-none font-bold text-xl text-system-green" />
                                <span className="text-xs text-system-secondary">g</span>
                            </div>
                        </div>
                    </div>
                </div>

                <button onClick={handleAdd} disabled={!name || !cals} className="w-full bg-system-text text-white py-5 rounded-3xl font-bold text-xl tracking-tight shadow-xl disabled:opacity-20 transition-all active:scale-[0.98]">
                    Log Meal
                </button>
            </motion.div>
        </div>
    )
}
