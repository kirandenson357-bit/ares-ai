import { useState, useMemo } from 'react';
import { Plus, X, Check, Calendar, Heart, TrendingUp, AlertCircle, BarChart2, Activity, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, LineChart, Line } from 'recharts';
import { CycleLog } from '../../types';

interface CycleViewProps {
  cycleLogs: CycleLog[];
  recoveryScore: number;
  selectedDate: Date;
  onAddCycle: (log: CycleLog) => void;
  onDeleteLog: (id: string) => void;
}

const SYMPTOMS = ['Cramps', 'Bloating', 'Fatigue', 'Headache', 'Mood Swings', 'Back Pain', 'Breast Tenderness', 'Acne'];

const PHASE_INFO = {
  menstrual: { name: 'Menstrual', color: '#FF3B30', emoji: '🔴', tip: 'Focus on rest and light movement. Your body needs recovery during this phase.', days: 'Days 1-5' },
  follicular: { name: 'Follicular', color: '#34C759', emoji: '🟢', tip: 'Energy is rising! Great time for high-intensity training and new challenges.', days: 'Days 6-13' },
  ovulatory: { name: 'Ovulatory', color: '#007AFF', emoji: '🔵', tip: 'Peak energy and strength. Push for personal records and competitive events.', days: 'Days 14-16' },
  luteal: { name: 'Luteal', color: '#FF9500', emoji: '🟡', tip: 'Energy starts to decline. Shift to moderate workouts and prioritize sleep.', days: 'Days 17-28' },
};

export function CycleView({ cycleLogs, recoveryScore, selectedDate, onAddCycle, onDeleteLog }: CycleViewProps) {
  const [showAddCycle, setShowAddCycle] = useState(false);
  const [startDate, setStartDate] = useState(new Date(selectedDate).toISOString().split('T')[0]);
  const [cycleLength, setCycleLength] = useState('28');
  const [periodLength, setPeriodLength] = useState('5');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [flow, setFlow] = useState<'light' | 'medium' | 'heavy'>('medium');

  const latestCycle = cycleLogs[0];

  // Calculate current phase
  const currentPhase = useMemo(() => {
    if (!latestCycle) return null;
    const start = new Date(latestCycle.startDate);
    const today = new Date();
    const daysSinceStart = Math.floor((today.getTime() - start.getTime()) / 86400000);
    const dayInCycle = (daysSinceStart % latestCycle.cycleLength) + 1;
    const pl = latestCycle.periodLength;
    const cl = latestCycle.cycleLength;

    if (dayInCycle <= pl) return { ...PHASE_INFO.menstrual, currentDay: dayInCycle, totalDays: pl };
    if (dayInCycle <= 13) return { ...PHASE_INFO.follicular, currentDay: dayInCycle - pl, totalDays: 13 - pl };
    if (dayInCycle <= 16) return { ...PHASE_INFO.ovulatory, currentDay: dayInCycle - 13, totalDays: 3 };
    return { ...PHASE_INFO.luteal, currentDay: dayInCycle - 16, totalDays: cl - 16 };
  }, [latestCycle]);

  // Predict next period
  const nextPeriod = useMemo(() => {
    if (!latestCycle) return null;
    const start = new Date(latestCycle.startDate);
    const today = new Date();
    const daysSinceStart = Math.floor((today.getTime() - start.getTime()) / 86400000);
    const cyclesElapsed = Math.floor(daysSinceStart / latestCycle.cycleLength);
    const nextStart = new Date(start);
    nextStart.setDate(nextStart.getDate() + (cyclesElapsed + 1) * latestCycle.cycleLength);
    const daysUntil = Math.ceil((nextStart.getTime() - today.getTime()) / 86400000);
    return { date: nextStart, daysUntil };
  }, [latestCycle]);

  // Cycle timeline visualization
  const cycleTimeline = useMemo(() => {
    if (!latestCycle) return [];
    const cl = latestCycle.cycleLength;
    const pl = latestCycle.periodLength;
    return [
      { phase: 'menstrual', start: 0, width: (pl / cl) * 100 },
      { phase: 'follicular', start: (pl / cl) * 100, width: ((13 - pl) / cl) * 100 },
      { phase: 'ovulatory', start: (13 / cl) * 100, width: (3 / cl) * 100 },
      { phase: 'luteal', start: (16 / cl) * 100, width: ((cl - 16) / cl) * 100 },
    ];
  }, [latestCycle]);

  const currentDayInCycle = useMemo(() => {
    if (!latestCycle) return 0;
    const start = new Date(latestCycle.startDate);
    const today = new Date();
    const daysSinceStart = Math.floor((today.getTime() - start.getTime()) / 86400000);
    return (daysSinceStart % latestCycle.cycleLength) + 1;
  }, [latestCycle]);

  const cycleLengthHistory = useMemo(() => {
    return cycleLogs.slice(0, 6).reverse().map((log, i) => ({
      name: `Cycle ${cycleLogs.length - i}`,
      days: log.cycleLength,
      period: log.periodLength,
    }));
  }, [cycleLogs]);

  const symptomCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    cycleLogs.forEach(log => {
      log.symptoms.forEach(s => {
        counts[s] = (counts[s] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [cycleLogs]);

  const toggleSymptom = (s: string) => {
    setSelectedSymptoms(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const handleSubmit = () => {
    const log: CycleLog = {
      id: Math.random().toString(36).substr(2, 9),
      startDate,
      cycleLength: parseInt(cycleLength) || 28,
      periodLength: parseInt(periodLength) || 5,
      symptoms: selectedSymptoms,
      flow,
      timestamp: Date.now(),
    };
    onAddCycle(log);
    setShowAddCycle(false);
    setSelectedSymptoms([]);
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-5 pt-12 space-y-6 pb-32">
      <div>
        <p className="text-system-secondary text-[11px] font-bold uppercase tracking-widest">Hormonal Health</p>
        <h1 className="text-4xl font-bold tracking-tight mt-1">Cycle</h1>
      </div>

      {currentPhase ? (
        <>
          {/* Current Phase Hero */}
          <div className="ios-card p-6 space-y-5">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary">Current Phase</p>
                <p className="text-3xl font-bold tracking-tight mt-1" style={{ color: currentPhase.color }}>{currentPhase.name}</p>
              </div>
              <div className="text-right space-y-1">
                <span className="text-4xl">{currentPhase.emoji}</span>
                <p className="text-[10px] font-bold text-system-secondary uppercase tracking-widest">Day {currentDayInCycle}</p>
              </div>
            </div>

            {/* Cycle Timeline Bar */}
            <div className="space-y-2">
              <div className="h-3 rounded-full overflow-hidden flex relative">
                {cycleTimeline.map((seg) => (
                  <div
                    key={seg.phase}
                    className="h-full"
                    style={{
                      width: `${seg.width}%`,
                      backgroundColor: PHASE_INFO[seg.phase as keyof typeof PHASE_INFO].color,
                      opacity: currentPhase.name === PHASE_INFO[seg.phase as keyof typeof PHASE_INFO].name ? 1 : 0.25,
                    }}
                  />
                ))}
                {/* Current position indicator */}
                <div
                  className="absolute top-0 h-full w-0.5 bg-white shadow-lg"
                  style={{ left: `${((currentDayInCycle - 1) / (latestCycle?.cycleLength || 28)) * 100}%` }}
                />
              </div>
              <div className="flex justify-between text-[8px] font-bold uppercase tracking-widest text-system-secondary">
                <span>Day 1</span>
                <span>Day {latestCycle?.cycleLength || 28}</span>
              </div>
            </div>
          </div>

          {/* Phase Coaching */}
          <div className="ios-card p-5 flex items-start gap-4 bg-gradient-to-br from-pink-500/5 to-transparent">
            <div className="w-12 h-12 bg-pink-500/10 rounded-2xl flex items-center justify-center text-2xl shrink-0">{currentPhase.emoji}</div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-widest" style={{ color: currentPhase.color }}>Cycle Coach</p>
              <p className="text-sm font-medium text-system-secondary leading-relaxed">{currentPhase.tip}</p>
            </div>
          </div>

          {/* Next Period Prediction */}
          {nextPeriod && (
            <div className="ios-card p-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                  <Calendar size={20} className="text-red-500" />
                </div>
                <div>
                  <p className="font-bold text-sm">Next Period</p>
                  <p className="text-[10px] text-system-secondary font-bold">
                    {nextPeriod.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-bold tracking-tight">{nextPeriod.daysUntil}</p>
                <p className="text-[8px] font-bold text-system-secondary uppercase tracking-widest">days away</p>
              </div>
            </div>
          )}

          {/* Phase Legend */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold tracking-tight">Cycle Phases</h2>
            <div className="grid grid-cols-2 gap-3">
              {Object.entries(PHASE_INFO).map(([key, phase]) => (
                <div key={key} className={`ios-card p-4 space-y-2 ${currentPhase.name === phase.name ? 'ring-2' : ''}`} style={currentPhase.name === phase.name ? { ringColor: phase.color } : {}}>
                  <div className="flex items-center gap-2">
                    <span>{phase.emoji}</span>
                    <span className="font-bold text-sm">{phase.name}</span>
                  </div>
                  <p className="text-[10px] font-bold text-system-secondary">{phase.days}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Visual Insights Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
                <BarChart2 size={20} className="text-red-500" />
                Cycle Insights
            </h2>

            {/* Cycle Length History Chart */}
            {cycleLogs.length > 1 && (
                <div className="ios-card p-6 space-y-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary">Cycle History (Last 6)</p>
                    <div className="h-[180px] w-full mt-2">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={cycleLengthHistory}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 8, fontWeight: 700 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 8, fontWeight: 700 }} />
                                <Tooltip 
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                                    cursor={{ fill: '#F3F4F6' }}
                                />
                                <Bar dataKey="days" fill="#FF3B30" radius={[4, 4, 0, 0]} barSize={20} />
                                <Bar dataKey="period" fill="#FF9500" radius={[4, 4, 0, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Symptom Frequency Chart */}
            {symptomCounts.length > 0 && (
                <div className="ios-card p-6 space-y-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary flex items-center gap-2">
                        <Activity size={12} /> Common Symptoms
                    </p>
                    <div className="h-[160px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={symptomCounts} layout="vertical" margin={{ left: 0, right: 30 }}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800 }} width={80} />
                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none' }} />
                                <Bar dataKey="value" fill="#FF2D55" radius={[0, 4, 4, 0]} barSize={12} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}
          </div>

          {/* Cycle History Table */}
          {cycleLogs.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xl font-bold tracking-tight">Cycle History</h2>
              <div className="ios-card overflow-hidden divide-y divide-system-gray-5">
                {cycleLogs.map(log => (
                  <div key={log.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                        <Calendar size={18} className="text-red-500" />
                      </div>
                      <div>
                        <p className="font-bold text-sm">{new Date(log.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                      <p className="text-[10px] text-system-secondary font-bold">{log.periodLength} days period</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-bold">{log.cycleLength} days</p>
                    </div>
                    <button 
                      onClick={() => onDeleteLog(log.id)}
                      className="p-2 -mr-2 text-system-red hover:bg-red-50 rounded-xl transition-all active:scale-90"
                      title="Delete cycle log"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="ios-card p-12 text-center space-y-3">
          <Heart size={40} className="text-system-gray-3 mx-auto" />
          <p className="text-system-secondary font-medium">No cycle data logged yet</p>
          <button
            onClick={() => setShowAddCycle(true)}
            className="bg-system-red text-white px-6 py-3 rounded-2xl font-bold text-sm active:scale-95 transition-transform"
          >
            Start Tracking Cycle
          </button>
        </div>
      )}

      <button
        onClick={() => setShowAddCycle(true)}
        className="w-full ios-card p-5 border-dashed border-2 border-system-gray-5 bg-transparent flex items-center justify-center gap-2 text-system-secondary font-bold text-sm uppercase tracking-widest active:scale-95 transition-transform"
      >
        <Plus size={18} /> {latestCycle ? 'Log New Cycle' : 'Start Tracking'}
      </button>

      {/* Add Cycle Modal */}
      <AnimatePresence>
        {showAddCycle && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-xl z-[200] flex items-end justify-center">
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }} className="w-full bg-system-bg rounded-t-[40px] p-8 space-y-5 max-w-lg max-h-[85vh] overflow-y-auto">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold tracking-tight">Log Cycle</h2>
                <button onClick={() => setShowAddCycle(false)} className="w-10 h-10 bg-system-gray-6 rounded-full flex items-center justify-center"><X size={20} /></button>
              </div>

              {/* Start Date */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Period Start Date</p>
                <div className="ios-card shadow-lg overflow-hidden">
                  <div className="flex items-center gap-3 px-5 py-4">
                    <Calendar size={18} className="text-red-500 shrink-0" />
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="flex-1 bg-transparent outline-none font-bold text-lg tracking-tight" />
                  </div>
                </div>
              </div>

              {/* Cycle & Period Length */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Cycle Length</p>
                  <div className="ios-card shadow-lg overflow-hidden">
                    <div className="flex items-center gap-2 px-5 py-4">
                      <input type="number" value={cycleLength} onChange={e => setCycleLength(e.target.value)} className="flex-1 bg-transparent outline-none font-bold text-lg tracking-tight w-full" />
                      <span className="text-system-secondary font-bold text-sm">days</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Period Length</p>
                  <div className="ios-card shadow-lg overflow-hidden">
                    <div className="flex items-center gap-2 px-5 py-4">
                      <input type="number" value={periodLength} onChange={e => setPeriodLength(e.target.value)} className="flex-1 bg-transparent outline-none font-bold text-lg tracking-tight w-full" />
                      <span className="text-system-secondary font-bold text-sm">days</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Flow */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Flow Intensity</p>
                <div className="flex gap-2">
                  {(['light', 'medium', 'heavy'] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setFlow(f)}
                      className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${flow === f ? 'bg-system-text text-white' : 'bg-system-gray-6 text-system-secondary'}`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Symptoms */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Symptoms</p>
                <div className="flex flex-wrap gap-2">
                  {SYMPTOMS.map(s => (
                    <button
                      key={s}
                      onClick={() => toggleSymptom(s)}
                      className={`px-3 py-2 rounded-full text-xs font-bold transition-all ${selectedSymptoms.includes(s) ? 'bg-red-500 text-white' : 'bg-system-gray-6 text-system-secondary'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pb-8">
                <button onClick={() => setShowAddCycle(false)} className="bg-system-gray-6 py-4 rounded-2xl font-bold text-lg tracking-tight active:scale-95 transition-transform">Cancel</button>
                <button onClick={handleSubmit} className="bg-system-text text-white py-4 rounded-2xl font-bold text-lg tracking-tight active:scale-95 transition-transform shadow-xl flex items-center justify-center gap-2">
                  <Check size={20} /> Save
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
