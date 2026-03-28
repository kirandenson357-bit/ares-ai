import { useState, useRef, useEffect } from 'react';
import { X, CameraOff, Maximize2, Zap, TrendingUp, Search, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { ScanBubble } from '../ui/ScanBubble';
import { cn } from '../../lib/utils';

interface ScanViewProps {
  setCurrentView: (view: any) => void;
  handleAddMeal: (file: File) => void;
  key?: string;
}

export function ScanView({ setCurrentView, handleAddMeal }: ScanViewProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [hasError, setHasError] = useState(false);
    const [isCapturing, setIsCapturing] = useState(false);

    useEffect(() => {
        let activeStream: MediaStream | null = null;
        async function startCamera() {
            try {
                const s = await navigator.mediaDevices.getUserMedia({ 
                    video: { facingMode: 'environment', width: { ideal: 1080 }, height: { ideal: 1920 } }, 
                    audio: false 
                });
                activeStream = s;
                if (videoRef.current) {
                    videoRef.current.srcObject = s;
                }
                setStream(s);
            } catch (err) {
                console.error("Camera access error:", err);
                setHasError(true);
            }
        }
        startCamera();
        return () => {
            if (activeStream) {
                activeStream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const captureFrame = () => {
        if (!videoRef.current || !canvasRef.current || isCapturing) return;
        setIsCapturing(true);

        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            canvas.toBlob((blob) => {
                if (blob) {
                    const file = new File([blob], "scan.jpg", { type: "image/jpeg" });
                    handleAddMeal(file);
                }
                setIsCapturing(false);
            }, 'image/jpeg', 0.8);
        }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-[#000] z-[100] flex flex-col text-white">
            <div className="flex-1 relative overflow-hidden flex items-center justify-center">
                {/* Live Video Feed */}
                {!hasError ? (
                    <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        muted 
                        className="absolute inset-0 w-full h-full object-cover grayscale-[0.2]"
                    />
                ) : (
                    <div className="absolute inset-0 bg-system-gray-6 flex flex-col items-center justify-center p-12 text-center space-y-4">
                        <CameraOff size={48} className="text-system-gray-3" />
                        <p className="text-system-gray-2 font-bold text-lg">Camera access restricted</p>
                        <p className="text-system-secondary text-sm">Please use the library or ensure you're on a secure (HTTPS) connection.</p>
                    </div>
                )}

                {/* Canvas for capture (hidden) */}
                <canvas ref={canvasRef} className="hidden" />
                
                {/* Overlay UI */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 z-10" />
                
                <div className="relative z-20 w-full px-6 flex flex-col h-full pt-12">
                    <div className="flex justify-between items-center">
                        <button onClick={() => setCurrentView('home')} className="w-11 h-11 bg-white/10 backdrop-blur-3xl rounded-full flex items-center justify-center"><X size={20} strokeWidth={3} /></button>
                        <div className="flex flex-col items-center">
                             <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-xl overflow-hidden border border-white/20 shadow-2xl">
                                    <img src="/logo.png" alt="Ares" className="w-full h-full object-cover" />
                                </div>
                             </div>
                             <span className="text-[10px] font-bold text-white/60 uppercase tracking-[0.2em] mt-2">Live Scanner v3.0</span>
                        </div>
                        <button className="w-11 h-11 bg-white/10 backdrop-blur-3xl rounded-full flex items-center justify-center font-serif text-lg">?</button>
                    </div>

                    <div className="flex-1 relative flex items-center justify-center">
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-72 h-72 border-2 border-white/40 rounded-[40px] relative">
                            {/* Scanning corners */}
                            <div className="absolute -top-1 -left-1 w-10 h-10 border-t-4 border-l-4 border-white rounded-tl-[1.8rem]" />
                            <div className="absolute -top-1 -right-1 w-10 h-10 border-t-4 border-r-4 border-white rounded-tr-[1.8rem]" />
                            <div className="absolute -bottom-1 -left-1 w-10 h-10 border-b-4 border-l-4 border-white rounded-bl-[1.8rem]" />
                            <div className="absolute -bottom-1 -right-1 w-10 h-10 border-b-4 border-r-4 border-white rounded-br-[1.8rem]" />
                            
                            {/* Animated Scanning Line */}
                            <motion.div 
                                animate={{ top: ['10%', '90%', '10%'] }} 
                                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                className="absolute left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_15px_white]" 
                            />

                            <ScanBubble top="15%" left="-25%" label="Broccoli" />
                            <ScanBubble top="55%" left="-35%" label="Chicken Breast" />
                            <ScanBubble top="25%" left="85%" label="Brown Rice" />
                            <ScanBubble top="75%" left="75%" label="Avocado" />
                        </motion.div>
                    </div>
                </div>
            </div>

            <div className="h-72 bg-black/80 backdrop-blur-3xl p-8 flex flex-col items-center gap-10 z-30">
                <div className="flex gap-4 w-full justify-center">
                    {['Food', 'Barcode'].map((t, i) => (
                        <button key={i} className={cn("px-6 py-3 rounded-2xl flex flex-col items-center gap-1.5 transition-all text-[10px] font-bold uppercase tracking-widest", i === 0 ? "bg-white text-black" : "bg-white/10 text-white/40")}>
                            {i === 0 && <Maximize2 size={16} />}
                            {i === 1 && <span className="text-lg">|||</span>}
                            {t}
                        </button>
                    ))}
                    <label htmlFor="root-library-input" className="px-6 py-3 rounded-2xl flex flex-col items-center gap-1.5 transition-all text-[10px] font-bold uppercase tracking-widest bg-white/10 text-white/40 cursor-pointer active:scale-95">
                        <Search size={16} />
                        Library
                    </label>
                </div>

                <div className="flex items-center justify-between w-full px-12">
                    <button className="text-white/30"><Zap size={28} /></button>
                    <button 
                        onClick={captureFrame} 
                        disabled={isCapturing || hasError}
                        className="w-24 h-24 bg-white rounded-full flex items-center justify-center p-1.5 shadow-[0_0_40px_rgba(255,255,255,0.4)] active:scale-90 transition-transform disabled:opacity-50"
                    >
                        <div className="w-full h-full border-4 border-black/10 rounded-full flex items-center justify-center">
                            {isCapturing && <Loader2 className="animate-spin text-black" size={32} />}
                        </div>
                    </button>
                    <button className="text-white/30"><TrendingUp size={28} /></button>
                </div>
            </div>
        </motion.div>
    );
}
