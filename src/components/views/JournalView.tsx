import { useState, useMemo } from 'react';
import { Plus, X, Check, BookOpen, Smile, Zap, Brain, Coffee, Wine, Dumbbell, Leaf, Moon as MoonIcon, Calendar, TrendingUp, BarChart2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar, Cell } from 'recharts';
import { JournalEntry } from '../../types';

interface JournalViewProps {
  journalEntries: JournalEntry[];
  recoveryScore: number;
  selectedDate: Date;
  onAddEntry: (entry: JournalEntry) => void;
  onDeleteEntry: (id: string) => void;
}

const BEHAVIOR_OPTIONS = [
  { label: 'Caffeine', icon: '☕' },
  { label: 'Alcohol', icon: '🍷' },
  { label: 'Meditation', icon: '🧘' },
  { label: 'Cold Exposure', icon: '🧊' },
  { label: 'Stretching', icon: '🤸' },
  { label: 'Late Meal', icon: '🍽️' },
  { label: 'Screen Time', icon: '📱' },
  { label: 'Supplements', icon: '💊' },
  { label: 'Hydration', icon: '💧' },
  { label: 'Outdoors', icon: '🌳' },
  { label: 'Reading', icon: '📖' },
  { label: 'Social Time', icon: '👥' },
];

export function JournalView({ journalEntries, recoveryScore, selectedDate, onAddEntry, onDeleteEntry }: JournalViewProps) {
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [selectedBehaviors, setSelectedBehaviors] = useState<string[]>([]);
  const [mood, setMood] = useState(3);
  const [energy, setEnergy] = useState(3);
  const [stress, setStress] = useState(3);
  const [notes, setNotes] = useState('');

  const todayEntry = journalEntries.find(e => new Date(e.timestamp).toDateString() === new Date(selectedDate).toDateString());

  // Generate insights from logged behaviors
  const insights = useMemo(() => {
    if (journalEntries.length < 3) return [];

    const behaviorImpact: { behavior: string; avgRecovery: number; count: number }[] = [];
    
    // Simple correlation: behaviors logged on days with high vs low recovery
    const behaviorCounts: Record<string, { totalMood: number; count: number }> = {};
    journalEntries.forEach(e => {
      e.behaviors.forEach(b => {
        if (!behaviorCounts[b]) behaviorCounts[b] = { totalMood: 0, count: 0 };
        behaviorCounts[b].totalMood += e.mood;
        behaviorCounts[b].count += 1;
      });
    });

    Object.entries(behaviorCounts).forEach(([behavior, data]) => {
      if (data.count >= 2) {
        behaviorImpact.push({
          behavior,
          avgRecovery: Math.round((data.totalMood / data.count) * 20),
          count: data.count,
        });
      }
    });

    return behaviorImpact
      .sort((a, b) => b.avgRecovery - a.avgRecovery)
      .slice(0, 4);
  }, [journalEntries]);

  // Data for Trend Charts
  const trendData = useMemo(() => {
    const last14Days = Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (13 - i));
      const entry = journalEntries.find(e => new Date(e.timestamp).toDateString() === d.toDateString());
      return {
        date: d.toLocaleDateString('en-US', { day: 'numeric', month: 'short' }),
        mood: entry?.mood || null,
        energy: entry?.energyLevel || null,
      };
    });
    return last14Days;
  }, [journalEntries]);

  const behaviorFrequency = useMemo(() => {
    const counts: Record<string, number> = {};
    journalEntries.forEach(e => {
      e.behaviors.forEach(b => {
        counts[b] = (counts[b] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [journalEntries]);

  const toggleBehavior = (b: string) => {
    setSelectedBehaviors(prev => prev.includes(b) ? prev.filter(x => x !== b) : [...prev, b]);
  };

  const handleSubmit = () => {
    const entry: JournalEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      behaviors: selectedBehaviors,
      mood,
      energyLevel: energy,
      stressLevel: stress,
      notes,
    };
    onAddEntry(entry);
    setShowAddEntry(false);
    setSelectedBehaviors([]);
    setMood(3);
    setEnergy(3);
    setStress(3);
    setNotes('');
  };

  const moodLabels = ['', '😫', '😕', '😐', '😊', '🤩'];
  const energyLabels = ['', 'Depleted', 'Low', 'Moderate', 'High', 'Supercharged'];

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="p-5 pt-12 space-y-6 pb-32">
      <div>
        <p className="text-system-secondary text-[11px] font-bold uppercase tracking-widest">Daily Behaviors</p>
        <h1 className="text-4xl font-bold tracking-tight mt-1">Journal</h1>
      </div>

      {/* Today's Status */}
      {todayEntry ? (
        <div className="ios-card p-6 space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary">Today's Journal</p>
            <span className="text-3xl">{moodLabels[todayEntry.mood]}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {todayEntry.behaviors.map(b => (
              <span key={b} className="px-3 py-1.5 bg-system-gray-6 rounded-full text-xs font-bold">{b}</span>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center p-3 bg-system-gray-6 rounded-xl">
              <span className="text-lg">{moodLabels[todayEntry.mood]}</span>
              <p className="text-[8px] font-bold uppercase tracking-widest text-system-secondary mt-1">Mood</p>
            </div>
            <div className="text-center p-3 bg-system-gray-6 rounded-xl">
              <span className="text-sm font-bold">{todayEntry.energyLevel}/5</span>
              <p className="text-[8px] font-bold uppercase tracking-widest text-system-secondary mt-1">Energy</p>
            </div>
            <div className="text-center p-3 bg-system-gray-6 rounded-xl">
              <span className="text-sm font-bold">{todayEntry.stressLevel}/5</span>
              <p className="text-[8px] font-bold uppercase tracking-widest text-system-secondary mt-1">Stress</p>
            </div>
          </div>
          {todayEntry.notes && (
            <p className="text-sm text-system-secondary font-medium italic">"{todayEntry.notes}"</p>
          )}
        </div>
      ) : (
        <div className="ios-card p-12 text-center space-y-3">
          <BookOpen size={40} className="text-system-gray-3 mx-auto" />
          <p className="text-system-secondary font-medium">No journal entry today</p>
          <button
            onClick={() => setShowAddEntry(true)}
            className="bg-system-blue text-white px-6 py-3 rounded-2xl font-bold text-sm active:scale-95 transition-transform"
          >
            Log Today's Behaviors
          </button>
        </div>
      )}

      {/* Visual Insights Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <TrendingUp size={20} className="text-system-blue" />
            Trends & Insights
        </h2>

        {/* Mood/Energy Trend Chart */}
        <div className="ios-card p-6 space-y-4">
            <div className="flex justify-between items-center">
                <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary">Mood & Energy (14 Days)</p>
                <div className="flex gap-4 text-[8px] font-bold uppercase tracking-widest">
                    <span className="flex items-center gap-1.5 text-system-indigo"><div className="w-2 h-2 rounded-full bg-system-indigo" /> Mood</span>
                    <span className="flex items-center gap-1.5 text-system-orange"><div className="w-2 h-2 rounded-full bg-system-orange" /> Energy</span>
                </div>
            </div>
            <div className="h-[180px] w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" opacity={0.5} />
                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 8, fontWeight: 700 }} />
                        <YAxis hide domain={[0, 5]} />
                        <Tooltip 
                            contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                            itemStyle={{ fontSize: '10px' }}
                        />
                        <Line type="monotone" dataKey="mood" stroke="#5856D6" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} connectNulls />
                        <Line type="monotone" dataKey="energy" stroke="#FF9500" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} connectNulls />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>

        {/* Behavior Frequency Chart */}
        {behaviorFrequency.length > 0 && (
            <div className="ios-card p-6 space-y-4">
                <p className="text-[10px] font-bold uppercase tracking-widest text-system-secondary flex items-center gap-2">
                    <BarChart2 size={12} /> Favorite Behaviors
                </p>
                <div className="h-[160px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={behaviorFrequency} layout="vertical" margin={{ left: 0, right: 30 }}>
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 9, fontWeight: 800 }} width={80} />
                            <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '12px', border: 'none' }} />
                            <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={12}>
                                {behaviorFrequency.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index === 0 ? '#007AFF' : index === 1 ? '#34C759' : '#AF52DE'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        )}
      </div>

      {/* Insights */}
      {insights.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xl font-bold tracking-tight">Behavior Insights</h2>
          <div className="ios-card overflow-hidden divide-y divide-system-gray-5">
            {insights.map(insight => (
              <div key={insight.behavior} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-system-gray-6 rounded-xl flex items-center justify-center text-lg">
                    {BEHAVIOR_OPTIONS.find(b => b.label === insight.behavior)?.icon || '📊'}
                  </div>
                  <div>
                    <span className="font-bold text-sm">{insight.behavior}</span>
                    <p className="text-[10px] text-system-secondary font-bold">Logged {insight.count} times</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-sm font-bold ${insight.avgRecovery >= 70 ? 'text-green-500' : insight.avgRecovery >= 50 ? 'text-orange-500' : 'text-red-500'}`}>
                    {insight.avgRecovery >= 70 ? '↑' : insight.avgRecovery >= 50 ? '→' : '↓'} {insight.avgRecovery}%
                  </span>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[10px] text-system-secondary font-medium text-center">Insights are generated after logging behaviors consistently</p>
        </div>
      )}

      {/* Recent History */}
      {journalEntries.length > 0 && (
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold tracking-tight text-gradient-hero">Journal History</h2>
            <p className="text-[10px] font-bold text-system-secondary uppercase tracking-widest">{journalEntries.length} entries</p>
          </div>
          <div className="space-y-2 max-h-[400px] overflow-y-auto no-scrollbar pr-1">
            {journalEntries.map(entry => (
              <motion.div 
                whileHover={{ scale: 0.99 }}
                key={entry.id} 
                className="ios-card p-4 flex items-center justify-between active:scale-[0.98] transition-transform"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-system-gray-6 rounded-2xl flex items-center justify-center text-2xl shadow-inner">
                    {moodLabels[entry.mood]}
                  </div>
                  <div>
                    <p className="font-bold text-sm tracking-tight">{new Date(entry.timestamp).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                    <div className="flex flex-wrap gap-1 mt-0.5">
                        {entry.behaviors.slice(0, 3).map(b => (
                            <span key={b} className="text-[8px] font-bold text-system-secondary px-1.5 py-0.5 bg-system-gray-6 rounded-md">
                                {BEHAVIOR_OPTIONS.find(bo => bo.label === b)?.icon} {b}
                            </span>
                        ))}
                        {entry.behaviors.length > 3 && (
                            <span className="text-[8px] font-bold text-system-secondary">+ {entry.behaviors.length - 3}</span>
                        )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="flex items-center gap-1.5 justify-end">
                      <Zap size={10} className="text-system-orange fill-system-orange" />
                      <p className="text-xs font-bold">{entry.energyLevel}/5</p>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteEntry(entry.id);
                    }}
                    className="p-2 -mr-2 text-system-red hover:bg-red-50 rounded-xl transition-all active:scale-90"
                    title="Delete journal entry"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {todayEntry && (
        <button
          onClick={() => setShowAddEntry(true)}
          className="w-full ios-card p-5 border-dashed border-2 border-system-gray-5 bg-transparent flex items-center justify-center gap-2 text-system-secondary font-bold text-sm uppercase tracking-widest active:scale-95 transition-transform"
        >
          <Plus size={18} /> Update Journal
        </button>
      )}

      {/* Add Entry Modal */}
      <AnimatePresence>
        {showAddEntry && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/40 backdrop-blur-xl z-[200] flex items-end justify-center">
            <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 25 }} className="w-full bg-system-bg rounded-t-[40px] p-8 space-y-5 max-w-lg max-h-[85vh] overflow-y-auto">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold tracking-tight">Daily Journal</h2>
                <button onClick={() => setShowAddEntry(false)} className="w-10 h-10 bg-system-gray-6 rounded-full flex items-center justify-center"><X size={20} /></button>
              </div>

              {/* Behaviors */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">What did you do today?</p>
                <div className="flex flex-wrap gap-2">
                  {BEHAVIOR_OPTIONS.map(b => (
                    <button
                      key={b.label}
                      onClick={() => toggleBehavior(b.label)}
                      className={`px-3 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all ${selectedBehaviors.includes(b.label) ? 'bg-system-text text-white' : 'bg-system-gray-6 text-system-secondary'}`}
                    >
                      <span>{b.icon}</span> {b.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Mood */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Mood</p>
                  <span className="text-2xl">{moodLabels[mood]}</span>
                </div>
                <input type="range" min={1} max={5} value={mood} onChange={e => setMood(parseInt(e.target.value))} className="w-full accent-system-blue h-2" />
              </div>

              {/* Energy */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Energy Level</p>
                  <span className="text-xs font-bold">{energyLabels[energy]}</span>
                </div>
                <input type="range" min={1} max={5} value={energy} onChange={e => setEnergy(parseInt(e.target.value))} className="w-full accent-system-orange h-2" />
              </div>

              {/* Stress */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Stress Level</p>
                  <span className="text-xs font-bold">{stress}/5</span>
                </div>
                <input type="range" min={1} max={5} value={stress} onChange={e => setStress(parseInt(e.target.value))} className="w-full accent-system-red h-2" />
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <p className="text-[11px] font-bold text-system-secondary uppercase tracking-widest">Notes (optional)</p>
                <textarea
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="How was your day?"
                  className="w-full ios-card shadow-lg p-4 text-sm font-medium resize-none h-20 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4 pb-8">
                <button onClick={() => setShowAddEntry(false)} className="bg-system-gray-6 py-4 rounded-2xl font-bold text-lg tracking-tight active:scale-95 transition-transform">Cancel</button>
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
