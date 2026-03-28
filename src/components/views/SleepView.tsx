import { useState } from 'react';
import { Moon, Sun, Clock, Plus, X, Check, TrendingUp, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SleepChart } from '../ui/SleepChart';
import { SleepLog } from '../../types';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis } from 'recharts';

interface SleepViewProps {
  sleepLogs: SleepLog[];
  strainScore: number;
  selectedDate: Date;
  onAddSleep: (log: SleepLog) => void;
  onDeleteSleep: (id: string) => void;
}

function estimateSleepStages(quality: number) {
  // Estimate sleep stages from quality rating
  const base = { deep: 15, rem: 20, light: 55, awake: 10 };
  const factor = quality / 5;
  return {
    deep: Math.round(base.deep + (10 * factor)),
    rem: Math.round(base.rem + (5 * factor)),
    light: Math.round(base.light - (10 * factor)),
    awake: Math.round(base.awake - (5 * factor)),
  };
}

function calcSleepHours(bedtime: string, wakeTime: string): number {
  const [bH, bM] = bedtime.split(':').map(Number);
  const [wH, wM] = wakeTime.split(':').map(Number);
  let bedMin = bH * 60 + bM;
  let wakeMin = wH * 60 + wM;
  if (wakeMin <= bedMin) wakeMin += 24 * 60;
  return (wakeMin - bedMin) / 60;
}

export function SleepView({ sleepLogs, strainScore, selectedDate, onAddSleep, onDeleteSleep }: SleepViewProps) {
  const [showAddSleep, setShowAddSleep] = useState(false);
  const [bedtime, setBedtime] = useState('23:00');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [quality, setQuality] = useState(3);

  const todaySleep = sleepLogs.find(s => new Date(s.timestamp).toDateString() === new Date(selectedDate).toDateString());
  const sleepHours = todaySleep ? calcSleepHours(todaySleep.bedtime, todaySleep.wakeTime) : 0;
  const stages = todaySleep ? { deep: todaySleep.deepSleep, rem: todaySleep.remSleep, light: todaySleep.lightSleep, awake: todaySleep.awake } : estimateSleepStages(3);

  // Sleep Coach recommendation
  const getCoachTip = () => {
    const idealBedtime = strainScore > 14 ? '21:30' : strainScore > 8 ? '22:00' : '22:30';
    const idealHours = strainScore > 14 ? 9 : strainScore > 8 ? 8 : 7.5;
    return { bedtime: idealBedtime, hours: idealHours };
  };
  const coach = getCoachTip();

  // Weekly sleep data
  const weeklyData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - (6 - i));
    const log = sleepLogs.find(s => new Date(s.timestamp).toDateString() === d.toDateString());
    const hours = log ? calcSleepHours(log.bedtime, log.wakeTime) : 0;
    return { day: d.toLocaleDateString('en-US', { weekday: 'short' }), hours };
  });

  const handleSubmitSleep = () => {
    const sleepStages = estimateSleepStages(quality);
    // Use selectedDate but current time
    const timestamp = new Date(selectedDate);
    const now = new Date();
    timestamp.setHours(now.getHours(), now.getMinutes(), now.getSeconds());

    const log: SleepLog = {
      id: Math.random().toString(36).substr(2, 9),
      bedtime,
      wakeTime,
      quality,
      deepSleep: sleepStages.deep,
      remSleep: sleepStages.rem,
      lightSleep: sleepStages.light,
      awake: sleepStages.awake,
      timestamp: timestamp.getTime(),
    };
    onAddSleep(log);
    setShowAddSleep(false);
  };

  const qualityLabels = ['', 'Terrible', 'Poor', 'Fair', 'Good', 'Excellent'];

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-5 pt-12 space-y-6 pb-32">
      <div>
        <p className="text-system-secondary text-[11px] font-bold uppercase tracking-widest">Sleep Tracking</p>
        <h1 className="text-4xl font-bold tracking-tight mt-1">Sleep</h1>
      </div>

      {/* Today's Sleep */}
      {todaySleep ? (
        <div className="ios-card p-6 space-y-5">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-system-indigo/10 rounded-xl flex items-center justify-center">
                <Moon size={20} className="text-system-indigo" />
              </div>
              <div>
                <p className="font-bold text-sm">Last Night</p>
                <p className="text-[10px] text-system-secondary font-bold">{todaySleep.bedtime} → {todaySleep.wakeTime}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full ${i < todaySleep.quality ? 'bg-system-indigo' : 'bg-system-gray-5'}`} />
              ))}
            </div>
          </div>
          <SleepChart
            deepSleep={stages.deep}
            remSleep={stages.rem}
            lightSleep={stages.light}
            awake={stages.awake}
            totalHours={sleepHours}
          />
        </div>
      ) : (
        <div className="ios-card p-12 text-center space-y-3">
          <Moon size={40} className="text-system-gray-3 mx-auto" />
          <p className="text-system-secondary font-medium">No sleep logged today</p>
          <button
            onClick={() => setShowAddSleep(true)}
            className="bg-system-indigo text-white px-6 py-3 rounded-2xl font-bold text-sm active:scale-95 transition-transform"
          >
            Log Last Night's Sleep
          </button>
        </div>
      )}

      {/* Sleep Coach */}
      <div className="ios-card p-5 flex items-start gap-4 bg-gradient-to-br from-system-indigo/5 to-transparent">
        <div className="w-12 h-12 bg-system-indigo/10 rounded-2xl flex items-center justify-center text-2xl shrink-0">😴</div>
        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-system-indigo">Sleep Coach</p>
          <p className="text-sm font-medium text-system-secondary leading-relaxed">
            Based on your strain ({strainScore.toFixed(1)}), aim for <span className="font-bold text-system-text">{coach.hours}h</span> of sleep. Recommended bedtime: <span className="font-bold text-system-text">{coach.bedtime}</span>
          </p>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="ios-card p-5 flex flex-col items-center gap-2">
          <Clock size={22} className="text-system-indigo" />
          <span className="text-2xl font-bold tracking-tight">{sleepHours.toFixed(1)}h</span>
          <span className="text-[8px] font-bold text-system-secondary uppercase tracking-widest">Time Asleep</span>
        </div>
        <div className="ios-card p-5 flex flex-col items-center gap-2">
          <Sun size={22} className="text-system-orange" />
          <span className="text-2xl font-bold tracking-tight">{todaySleep ? qualityLabels[todaySleep.quality] : '—'}</span>
          <span className="text-[8px] font-bold text-system-secondary uppercase tracking-widest">Quality</span>
        </div>
      </div>

      {/* Weekly Sleep Trend */}
      <div className="ios-card p-6 space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary">Weekly Sleep</p>
          <TrendingUp size={16} className="text-system-indigo" />
        </div>
        <div className="h-32">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="sleepGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5856D6" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#5856D6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#8E8E93', fontWeight: 700 }} axisLine={false} tickLine={false} />
              <YAxis hide domain={[0, 12]} />
              <Area type="monotone" dataKey="hours" stroke="#5856D6" strokeWidth={2} fill="url(#sleepGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sleep History */}
      {sleepLogs.length > 0 && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold tracking-tight">Sleep History</h2>
          </div>
          <div className="space-y-3">
            {[...sleepLogs].sort((a, b) => b.timestamp - a.timestamp).map(log => {
              const date = new Date(log.timestamp);
              const isToday = date.toDateString() === new Date().toDateString();
              const duration = calcSleepHours(log.bedtime, log.wakeTime);
              
              return (
                <div key={log.id} className="ios-card p-4 flex items-center justify-between group active:scale-[0.99] transition-transform">
                  <div 
                    className="flex gap-3 items-center flex-1"
                    onClick={() => {
                      setBedtime(log.bedtime);
                      setWakeTime(log.wakeTime);
                      setQuality(log.quality);
                      setShowAddSleep(true);
                    }}
                  >
                    <div className="w-10 h-10 bg-system-indigo/10 rounded-xl flex items-center justify-center">
                      <Moon size={18} className="text-system-indigo" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">
                        {isToday ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                      <p className="text-[10px] text-system-secondary font-bold">
                        {log.bedtime} - {log.wakeTime} • {qualityLabels[log.quality]}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="font-bold text-sm">{duration.toFixed(1)}h</p>
                      <p className="text-[10px] text-system-secondary font-bold uppercase">asleep</p>
                    </div>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSleep(log.id);
                      }}
                      className="p-2 -mr-2 text-system-red hover:bg-red-50 rounded-xl transition-all active:scale-90"
                      title="Delete log"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {todaySleep && (
        <button
          onClick={() => setShowAddSleep(true)}
          className="w-full ios-card p-5 border-dashed border-2 border-system-gray-5 bg-transparent flex items-center justify-center gap-2 text-system-secondary font-bold text-sm uppercase tracking-widest active:scale-95 transition-transform"
        >
          <Plus size={18} /> Update Sleep Log
        </button>
      )}

      {/* Add Sleep Modal */}
      <AnimatePresence>
        {showAddSleep && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-xl z-[200] flex items-end justify-center">
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }} className="w-full bg-system-bg rounded-t-[40px] p-8 space-y-6 max-w-lg">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold tracking-tight">Log Sleep</h2>
                <button onClick={() => setShowAddSleep(false)} className="w-10 h-10 bg-system-gray-6 rounded-full flex items-center justify-center"><X size={20} /></button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Bedtime</p>
                  <div className="ios-card shadow-lg overflow-hidden">
                    <div className="flex items-center gap-3 px-5 py-4">
                      <Moon size={18} className="text-system-indigo shrink-0" />
                      <input type="time" value={bedtime} onChange={e => setBedtime(e.target.value)} className="flex-1 bg-transparent outline-none font-bold text-lg tracking-tight" />
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Wake Time</p>
                  <div className="ios-card shadow-lg overflow-hidden">
                    <div className="flex items-center gap-3 px-5 py-4">
                      <Sun size={18} className="text-system-orange shrink-0" />
                      <input type="time" value={wakeTime} onChange={e => setWakeTime(e.target.value)} className="flex-1 bg-transparent outline-none font-bold text-lg tracking-tight" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Sleep Quality</p>
                  <span className="text-lg font-bold tracking-tight">{qualityLabels[quality]}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={quality}
                  onChange={e => setQuality(parseInt(e.target.value))}
                  className="w-full accent-system-indigo h-2"
                />
                <div className="flex justify-between text-[9px] font-bold text-system-secondary uppercase tracking-widest">
                  <span>Terrible</span>
                  <span>Fair</span>
                  <span>Excellent</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pb-8">
                <button onClick={() => setShowAddSleep(false)} className="bg-system-gray-6 py-4 rounded-2xl font-bold text-lg tracking-tight active:scale-95 transition-transform">Cancel</button>
                <button onClick={handleSubmitSleep} className="bg-system-text text-white py-4 rounded-2xl font-bold text-lg tracking-tight active:scale-95 transition-transform shadow-xl flex items-center justify-center gap-2">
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
