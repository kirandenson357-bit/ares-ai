import { useState } from 'react';
import { ArrowLeft, Sparkles, Maximize2 } from 'lucide-react';
import { motion } from 'motion/react';
import { RingStat } from '../ui/RingStat';
import { AIResponse, FoodItem, Ingredient } from '../../types';

interface NutritionViewProps {
  analysisResult: AIResponse | null;
  activeScanImg: string | null;
  setCurrentView: (view: any) => void;
  setMeals: any;
  meals: FoodItem[];
  setAnalysisResult: (result: AIResponse | null) => void;
  key?: string;
}

export function NutritionView({ 
  analysisResult, 
  activeScanImg, 
  setCurrentView, 
  setMeals, 
  meals, 
  setAnalysisResult 
}: NutritionViewProps) {
    const [q, setQ] = useState(1);
    if (!analysisResult) return null;

    return (
        <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="fixed inset-0 bg-system-bg z-[200] flex flex-col pt-12">
            <div className="relative h-[45vh] w-full flex items-center justify-center px-6">
                <img src={activeScanImg || ''} alt="" className="absolute inset-0 w-full h-full object-cover blur-3xl opacity-30 grayscale" />
                <img src={activeScanImg || ''} alt="Scanned food" className="h-full aspect-[4/5] object-cover rounded-[40px] shadow-2xl z-10 scale-95" />
                
                <button onClick={() => setCurrentView('home')} className="absolute top-4 left-6 z-20 w-11 h-11 bg-black/60 backdrop-blur-xl rounded-full flex items-center justify-center text-white"><ArrowLeft /></button>
                <div className="absolute bottom-6 right-10 z-20 w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-2xl text-2xl">⚡️</div>
            </div>

            <div className="bg-system-bg rounded-t-[40px] -mt-10 relative z-20 flex-1 p-8 space-y-8 overflow-y-auto pb-safe-offset-32">
                 <div className="flex justify-between items-start">
                    <div className="space-y-1">
                        <p className="text-system-secondary text-[10px] font-bold uppercase tracking-[0.2em]">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • AI VERIFIED</p>
                        <h1 className="text-4xl font-bold leading-tight tracking-tight">{analysisResult.foodName}</h1>
                    </div>
                    <div className="flex items-center bg-system-gray-6 rounded-2xl px-4 py-2.5 gap-4 scale-110">
                        <button onClick={() => setQ(Math.max(1, q - 1))} className="text-xl font-bold opacity-30">−</button>
                        <span className="font-bold text-lg">{q}</span>
                        <button onClick={() => setQ(q + 1)} className="text-xl font-bold">+</button>
                    </div>
                 </div>

                 <div className="grid grid-cols-4 gap-3">
                    <RingStat label="Calories" val={Math.round(analysisResult.calories * q)} color="#1D1D1F" />
                    <RingStat label="Protein" val={Math.round(analysisResult.protein * q)} color="#FF3B30" />
                    <RingStat label="Carbs" val={Math.round(analysisResult.carbs * q)} color="#FF9500" />
                    <RingStat label="Fats" val={Math.round(analysisResult.fat * q)} color="#34C759" />
                 </div>

                 <div className="space-y-4">
                     <div className="flex justify-between items-center px-1">
                        <h3 className="font-bold text-lg tracking-tight">Ingredient Analysis</h3>
                        <Sparkles size={20} className="text-system-orange" />
                    </div>
                    <div className="space-y-2">
                        {analysisResult.ingredients?.map((ing: Ingredient, i: number) => (
                            <div key={i} className="flex justify-between items-center bg-white p-5 rounded-2xl shadow-sm border border-system-gray-5">
                                <div className="space-y-1">
                                    <span className="font-bold text-[15px] block">{ing.name}</span>
                                    <span className="text-[10px] text-system-secondary font-bold tracking-widest uppercase">~{Math.round(ing.calories * q)} kcal</span>
                                </div>
                                <div className="bg-system-gray-6 px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest text-system-gray">{ing.amount}</div>
                            </div>
                        ))}
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4 pb-12">
                    <button 
                      onClick={() => setCurrentView('scan')}
                      className="bg-white border border-system-gray-5 py-5 rounded-3xl font-bold tracking-tight text-lg flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-95"
                    >
                        <Maximize2 size={18} /> Re-scan
                    </button>
                    <button 
                      onClick={() => {
                        const newMeal: FoodItem = {
                            id: Math.random().toString(36).substr(2, 9),
                            name: analysisResult.foodName,
                            calories: analysisResult.calories * q,
                            protein: analysisResult.protein * q,
                            carbs: analysisResult.carbs * q,
                            fat: analysisResult.fat * q,
                            timestamp: Date.now(),
                            ingredients: analysisResult.ingredients?.map(ing => ({
                                ...ing,
                                calories: ing.calories * q,
                                protein: ing.protein * q,
                                carbs: ing.carbs * q,
                                fat: ing.fat * q
                            })),
                            imageUrl: activeScanImg || undefined
                        };
                        setMeals([newMeal, ...meals]);
                        setAnalysisResult(null);
                        setCurrentView('home');
                      }}
                      className="bg-system-text text-white py-5 rounded-3xl font-bold tracking-tight text-lg shadow-2xl shadow-black/20 transition-transform active:scale-95"
                    >
                        Confirm
                    </button>
                 </div>
            </div>
        </motion.div>
    )
}
