import { useState, useRef, useEffect, useMemo } from 'react';
import { Plus, Home, TrendingUp, User, Loader2, Sparkles, Plus as PlusIcon, Activity } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { FoodItem, AIResponse, WeightEntry, SleepLog, WorkoutLog, JournalEntry, CycleLog } from './types';
import { estimateCalories } from './services/gemini';
import { HomeView } from './components/views/HomeView';
import { ProgressView } from './components/views/ProgressView';
import { ScanView } from './components/views/ScanView';
import { NutritionView } from './components/views/NutritionView';
import { ProfileView } from './components/views/ProfileView';
import { LoginView } from './components/views/LoginView';
import { ManualAddModal } from './components/views/ManualAddModal';
import { StrainView } from './components/views/StrainView';
import { RecoveryView } from './components/views/RecoveryView';
import { SleepView } from './components/views/SleepView';
import { HealthspanView } from './components/views/HealthspanView';
import { JournalView } from './components/views/JournalView';
import { CycleView } from './components/views/CycleView';
import { NavLink } from './components/ui/NavLink';

type View = 'home' | 'progress' | 'scan' | 'nutrition' | 'profile' | 'coaching';
type CoachingTab = 'strain' | 'recovery' | 'sleep' | 'healthspan' | 'journal' | 'cycle';

interface UserProfile {
  name: string;
  email: string;
  avatar?: string;
  joinDate: number;
  age?: number;
}

export default function App() {
  // Auth State
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('ares-ai-auth') === 'true' || localStorage.getItem('calorie-ai-auth') === 'true';
  });
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('ares-ai-profile') || localStorage.getItem('calorie-ai-profile');
    return saved ? JSON.parse(saved) : { name: '', email: '', joinDate: Date.now(), age: 25 };
  });

  const handleLogin = (name: string, email: string) => {
    const profile = { name, email, joinDate: Date.now(), age: 25 };
    setUserProfile(profile);
    setIsLoggedIn(true);
    localStorage.setItem('ares-ai-auth', 'true');
    localStorage.setItem('ares-ai-profile', JSON.stringify(profile));
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('ares-ai-auth');
    localStorage.removeItem('ares-ai-profile');
    // Also clean up old branding keys if they exist
    localStorage.removeItem('calorie-ai-auth');
    localStorage.removeItem('calorie-ai-profile');
  };

  const [currentView, setCurrentView] = useState<View>('home');
  const [coachingTab, setCoachingTab] = useState<CoachingTab>('strain');
  const [selectedDate, setSelectedDate] = useState(new Date());
  
  // Goals State
  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('ares-ai-goals') || localStorage.getItem('calorie-ai-goals');
    return saved ? JSON.parse(saved) : {
      calories: 2500,
      protein: 150,
      carbs: 250,
      fat: 80,
      water: 2000,
      weight: 140
    };
  });

  // Data State
  const [meals, setMeals] = useState<FoodItem[]>(() => {
    const saved = localStorage.getItem('ares-ai-meals') || localStorage.getItem('calorie-ai-meals');
    return saved ? JSON.parse(saved) : [];
  });

  const [waterLogs] = useState<{ id: string, amount: number, timestamp: number }[]>(() => {
    const saved = localStorage.getItem('ares-ai-water') || localStorage.getItem('calorie-ai-water');
    return saved ? JSON.parse(saved) : [];
  });

  const [weightLogs] = useState<WeightEntry[]>(() => {
    const saved = localStorage.getItem('ares-ai-weight') || localStorage.getItem('calorie-ai-weight');
    return saved ? JSON.parse(saved) : [
      { id: '1', weight: 138, timestamp: Date.now() - 86400000 * 30 * 5 },
      { id: '2', weight: 136, timestamp: Date.now() - 86400000 * 30 * 4 },
      { id: '3', weight: 135, timestamp: Date.now() - 86400000 * 30 * 3 },
      { id: '4', weight: 133, timestamp: Date.now() - 86400000 * 30 * 2 },
      { id: '5', weight: 132.1, timestamp: Date.now() }
    ];
  });

  const [steps, setSteps] = useState<number | null>(null);

  // WHOOP Data State
  const [workoutLogs, setWorkoutLogs] = useState<WorkoutLog[]>(() => {
    const saved = localStorage.getItem('ares-ai-workouts') || localStorage.getItem('calorie-ai-workouts');
    return saved ? JSON.parse(saved) : [];
  });

  const [sleepLogs, setSleepLogs] = useState<SleepLog[]>(() => {
    const saved = localStorage.getItem('ares-ai-sleep') || localStorage.getItem('calorie-ai-sleep');
    return saved ? JSON.parse(saved) : [];
  });

  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() => {
    const saved = localStorage.getItem('ares-ai-journal') || localStorage.getItem('calorie-ai-journal');
    if (saved) return JSON.parse(saved);
    
    // Mock 14 days of journal entries
    const mockEntries: JournalEntry[] = [];
    const behaviors = ['Caffeine', 'Meditation', 'Hydration', 'Outdoors', 'Reading', 'Supplements'];
    for (let i = 0; i < 14; i++) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        mockEntries.push({
            id: Math.random().toString(36).substr(2, 9),
            timestamp: d.getTime(),
            behaviors: behaviors.filter(() => Math.random() > 0.5),
            mood: Math.floor(Math.random() * 3) + 3, // 3-5
            energyLevel: Math.floor(Math.random() * 3) + 3,
            stressLevel: Math.floor(Math.random() * 3) + 1,
            notes: i % 3 === 0 ? "Feeling productive and focused today." : ""
        });
    }
    return mockEntries;
  });

  const [cycleLogs, setCycleLogs] = useState<CycleLog[]>(() => {
    const saved = localStorage.getItem('ares-ai-cycle') || localStorage.getItem('calorie-ai-cycle');
    if (saved) return JSON.parse(saved);

    // Mock 3 months of cycle history
    const mockLogs: CycleLog[] = [];
    const today = new Date();
    for (let i = 0; i < 3; i++) {
        const d = new Date(today);
        d.setDate(d.getDate() - (i * 28) - 10);
        mockLogs.push({
            id: Math.random().toString(36).substr(2, 9),
            startDate: d.toISOString().split('T')[0],
            cycleLength: 28,
            periodLength: 5,
            symptoms: ['Cramps', 'Fatigue'],
            flow: 'medium',
            timestamp: d.getTime()
        });
    }
    return mockLogs;
  });

  // Sync all data
  useEffect(() => {
    localStorage.setItem('ares-ai-goals', JSON.stringify(goals));
    localStorage.setItem('ares-ai-meals', JSON.stringify(meals));
    localStorage.setItem('ares-ai-water', JSON.stringify(waterLogs));
    localStorage.setItem('ares-ai-weight', JSON.stringify(weightLogs));
    localStorage.setItem('ares-ai-workouts', JSON.stringify(workoutLogs));
    localStorage.setItem('ares-ai-sleep', JSON.stringify(sleepLogs));
    localStorage.setItem('ares-ai-journal', JSON.stringify(journalEntries));
    localStorage.setItem('ares-ai-cycle', JSON.stringify(cycleLogs));
  }, [goals, meals, waterLogs, weightLogs, workoutLogs, sleepLogs, journalEntries, cycleLogs]);

  useEffect(() => {
    const handleOAuthSuccess = (event: MessageEvent) => {
      if (event.data.type === 'OAUTH_AUTH_SUCCESS') {
        fetchSteps(selectedDate);
      }
    };
    window.addEventListener('message', handleOAuthSuccess);
    return () => window.removeEventListener('message', handleOAuthSuccess);
  }, [selectedDate]);

  const fetchSteps = async (date: Date) => {
    try {
      const dateStr = date.toISOString().split('T')[0];
      const response = await fetch(`/api/health/google-fit?date=${dateStr}`);
      if (response.ok) {
        const data = await response.json();
        setSteps(data.steps);
      }
    } catch (e) {
      console.error('Failed to fetch steps:', e);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchSteps(selectedDate);
    }
  }, [isLoggedIn, selectedDate]);

  // UI State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AIResponse | null>(null);
  const [activeScanImg, setActiveScanImg] = useState<string | null>(null);
  const [isManualAddOpen, setIsManualAddOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Derived
  const filteredMeals = useMemo(() => meals.filter(m => new Date(m.timestamp).toDateString() === selectedDate.toDateString()), [meals, selectedDate]);
  const stats = useMemo(() => filteredMeals.reduce((acc, m) => ({
    calories: acc.calories + m.calories,
    protein: acc.protein + m.protein,
    carbs: acc.carbs + m.carbs,
    fat: acc.fat + m.fat,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 }), [filteredMeals]);

  const streak = useMemo(() => {
    const allActivityTimestamps = [
      ...meals.map(m => m.timestamp),
      ...workoutLogs.map(w => w.timestamp),
      ...sleepLogs.map(s => s.timestamp),
      ...journalEntries.map(j => j.timestamp),
      ...waterLogs.map(w => w.timestamp)
    ];

    if (allActivityTimestamps.length === 0) return 0;

    const activeDates = new Set(allActivityTimestamps.map(ts => new Date(ts).toDateString()));
    let count = 0;
    let d = new Date();
    const todayStr = d.toDateString();
    
    // Check if there's activity today or yesterday to determine if streak is active
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    const isActiveToday = activeDates.has(todayStr);
    const isActiveYesterday = activeDates.has(yesterdayStr);

    if (!isActiveToday && !isActiveYesterday) return 0;

    // Start counting from today or yesterday depending on when the latest activity was
    let currentCheck = isActiveToday ? new Date() : yesterday;
    
    while (activeDates.has(currentCheck.toDateString())) {
      count++;
      currentCheck.setDate(currentCheck.getDate() - 1);
    }
    
    return count;
  }, [meals, workoutLogs, sleepLogs, journalEntries, waterLogs]);

  const currentWeight = weightLogs[weightLogs.length - 1]?.weight || 0;

  // === WHOOP Score Calculations ===
  const strainScore = useMemo(() => {
    const dateStr = selectedDate.toDateString();
    const todayWorkouts = workoutLogs.filter(w => new Date(w.timestamp).toDateString() === dateStr);
    const workoutStrain = todayWorkouts.reduce((sum, w) => sum + (w.duration * w.intensity) / 30, 0);
    const stepStrain = (steps || 0) / 5000;
    return Math.min(21, workoutStrain + stepStrain);
  }, [workoutLogs, steps, selectedDate]);

  const sleepScore = useMemo(() => {
    const dateStr = selectedDate.toDateString();
    const todaySleep = sleepLogs.find(s => new Date(s.timestamp).toDateString() === dateStr);
    if (!todaySleep) return 40;
    const hours = (() => {
      const [bH, bM] = todaySleep.bedtime.split(':').map(Number);
      const [wH, wM] = todaySleep.wakeTime.split(':').map(Number);
      let bedMin = bH * 60 + bM;
      let wakeMin = wH * 60 + wM;
      if (wakeMin <= bedMin) wakeMin += 24 * 60;
      return (wakeMin - bedMin) / 60;
    })();
    return Math.min(100, Math.round((hours / 8) * 60 + todaySleep.quality * 8));
  }, [sleepLogs, selectedDate]);

  const nutritionScore = useMemo(() => {
    const dateStr = selectedDate.toDateString();
    const todayMeals = meals.filter(m => new Date(m.timestamp).toDateString() === dateStr);
    if (todayMeals.length === 0) return 30;
    const totalCals = todayMeals.reduce((sum, m) => sum + m.calories, 0);
    const calScore = Math.min(100, (totalCals / goals.calories) * 100);
    const totalProtein = todayMeals.reduce((sum, m) => sum + m.protein, 0);
    const proteinScore = Math.min(100, (totalProtein / goals.protein) * 100);
    return Math.round((calScore + proteinScore) / 2);
  }, [meals, goals, selectedDate]);

  const strainBalanceScore = useMemo(() => {
    // Balance = not too much, not too little strain relative to recovery
    if (strainScore <= 10) return Math.round(70 + strainScore * 3);
    return Math.round(100 - (strainScore - 10) * 5);
  }, [strainScore]);

  const recoveryScore = useMemo(() => {
    return Math.min(100, Math.round((sleepScore * 0.5 + nutritionScore * 0.25 + strainBalanceScore * 0.25)));
  }, [sleepScore, nutritionScore, strainBalanceScore]);

  const weeklyRecovery = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const daySleep = sleepLogs.find(s => new Date(s.timestamp).toDateString() === d.toDateString());
      const dayMeals = meals.filter(m => new Date(m.timestamp).toDateString() === d.toDateString());
      const ss = daySleep ? Math.min(100, Math.round((7 / 8) * 60 + (daySleep.quality || 3) * 8)) : 40;
      const ns = dayMeals.length > 0 ? Math.min(100, Math.round((dayMeals.reduce((s, m) => s + m.calories, 0) / goals.calories) * 70 + 30)) : 30;
      return Math.min(100, Math.round(ss * 0.5 + ns * 0.25 + 60 * 0.25));
    });
  }, [sleepLogs, meals, goals]);

  // Handlers
  const handleAddMeal = async (file: File) => {
    setIsAnalyzing(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = e.target?.result as string;
        const data = base64.split(',')[1];
        const mimeType = base64.split(',')[0].split(':')[1].split(';')[0];
        const result = await estimateCalories({ data, mimeType });
        
        const timestamp = new Date(selectedDate);
        const now = new Date();
        timestamp.setHours(now.getHours(), now.getMinutes(), now.getSeconds());

        const newMeal: FoodItem = {
          id: Math.random().toString(36).substr(2, 9),
          name: result.foodName,
          calories: result.calories,
          protein: result.protein,
          carbs: result.carbs,
          fat: result.fat,
          timestamp: timestamp.getTime(),
          imageUrl: base64,
          explanation: result.explanation,
          ingredients: result.ingredients
        };
        setMeals(prev => [newMeal, ...prev]);
        setIsAnalyzing(false);
        setCurrentView('home');
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setIsAnalyzing(false);
    }
  };

  const onManualAddMeal = (meal: FoodItem) => {
    const timestamp = new Date(selectedDate);
    const now = new Date();
    timestamp.setHours(now.getHours(), now.getMinutes(), now.getSeconds());
    setMeals(prev => [{...meal, timestamp: timestamp.getTime()}, ...prev]);
  };

  const handleAddWorkout = (workout: WorkoutLog) => {
    setWorkoutLogs(prev => [workout, ...prev]);
  };

  const handleDeleteWorkout = (id: string) => {
    setWorkoutLogs(prev => prev.filter(w => w.id !== id));
  };

  const handleAddSleep = (log: SleepLog) => {
    setSleepLogs(prev => {
      const filtered = prev.filter(s => new Date(s.timestamp).toDateString() !== new Date(log.timestamp).toDateString());
      return [log, ...filtered];
    });
  };

  const handleDeleteSleep = (id: string) => {
    setSleepLogs(prev => prev.filter(s => s.id !== id));
  };

  const handleAddJournal = (entry: JournalEntry) => {
    setJournalEntries(prev => {
      const filtered = prev.filter(e => new Date(e.timestamp).toDateString() !== new Date(entry.timestamp).toDateString());
      return [entry, ...filtered];
    });
  };

  const handleAddCycle = (log: CycleLog) => {
    setCycleLogs(prev => [log, ...prev]);
  };

  const handleDeleteJournal = (id: string) => {
    setJournalEntries(prev => prev.filter(e => e.id !== id));
  };

  const handleDeleteCycle = (id: string) => {
    setCycleLogs(prev => prev.filter(c => c.id !== id));
  };

  if (!isLoggedIn) {
    return <LoginView onLogin={handleLogin} />;
  }

  return (
    <div className="bg-system-bg min-h-screen font-sans text-system-text selection:bg-system-blue/20">
      <AnimatePresence mode="wait">
        {currentView === 'home' && (
          <HomeView 
            key="home" 
            {...{selectedDate, setSelectedDate, stats, goals, filteredMeals, streak, steps, setCurrentView, setCoachingTab, strainScore, recoveryScore, sleepScore, sleepLogs}} 
            onDeleteMeal={(id: string) => setMeals(prev => prev.filter(m => m.id !== id))} 
            onShowManualAdd={() => setIsManualAddOpen(true)}
          />
        )}
        {currentView === 'progress' && (
          <ProgressView 
            key="progress" 
            {...{weightLogs, goals, currentWeight, streak, meals}} 
          />
        )}
        {currentView === 'scan' && (
          <ScanView 
            key="scan" 
            {...{setCurrentView, handleAddMeal}} 
          />
        )}
        {currentView === 'nutrition' && (
          <NutritionView 
            key="nutrition" 
            {...{analysisResult, activeScanImg, setCurrentView, setMeals, meals, setAnalysisResult}} 
          />
        )}
        {currentView === 'profile' && (
          <ProfileView 
            key="profile" 
            {...{userProfile, setUserProfile, streak, steps, meals, waterLogs, currentWeight, goals, setGoals, handleLogout, sleepLogs}} 
          />
        )}
        {currentView === 'coaching' && (
          <div key="coaching">
            {/* Coaching Sub-tabs - Scrollable container */}
            <div className="fixed top-0 left-0 right-0 z-50 bg-system-bg/80 backdrop-blur-xl pt-12 pb-3 px-5">
              <div className="flex gap-2 bg-system-gray-6 rounded-2xl p-1 overflow-x-auto no-scrollbar scroll-smooth">
                {(['strain', 'recovery', 'sleep', 'healthspan', 'journal', 'cycle'] as CoachingTab[]).map(tab => (
                  <button
                    key={tab}
                    onClick={() => setCoachingTab(tab)}
                    className={`flex-none px-5 py-3 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${coachingTab === tab ? 'bg-white text-system-text shadow-sm' : 'text-system-secondary'}`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
            <div className="pt-16">
              <AnimatePresence mode="wait">
                {coachingTab === 'strain' && (
                  <div key="strain">
                    <StrainView
                      strainScore={strainScore}
                      recoveryScore={recoveryScore}
                      workoutLogs={workoutLogs}
                      steps={steps}
                      selectedDate={selectedDate}
                      onAddWorkout={handleAddWorkout}
                      onDeleteWorkout={handleDeleteWorkout}
                    />
                  </div>
                )}
                {coachingTab === 'recovery' && (
                  <div key="recovery">
                    <RecoveryView
                      recoveryScore={recoveryScore}
                      sleepScore={sleepScore}
                      nutritionScore={nutritionScore}
                      strainBalance={strainBalanceScore}
                      weeklyRecovery={weeklyRecovery}
                    />
                  </div>
                )}
                {coachingTab === 'sleep' && (
                  <div key="sleep">
                    <SleepView
                      sleepLogs={sleepLogs}
                      strainScore={strainScore}
                      selectedDate={selectedDate}
                      onAddSleep={handleAddSleep}
                      onDeleteSleep={handleDeleteSleep}
                    />
                  </div>
                )}
                {coachingTab === 'healthspan' && (
                  <div key="healthspan">
                    <HealthspanView
                      chronologicalAge={userProfile.age || 25}
                      sleepLogs={sleepLogs}
                      workoutLogs={workoutLogs}
                      meals={meals}
                      recoveryScore={recoveryScore}
                      streak={streak}
                    />
                  </div>
                )}
                {coachingTab === 'journal' && (
                  <div key="journal">
                    <JournalView
                      journalEntries={journalEntries}
                      recoveryScore={recoveryScore}
                      selectedDate={selectedDate}
                      onAddEntry={handleAddJournal}
                      onDeleteEntry={handleDeleteJournal}
                    />
                  </div>
                )}
                {coachingTab === 'cycle' && (
                  <div key="cycle">
                    <CycleView
                      cycleLogs={cycleLogs}
                      recoveryScore={recoveryScore}
                      selectedDate={selectedDate}
                      onAddCycle={handleAddCycle}
                      onDeleteLog={handleDeleteCycle}
                    />
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Bottom Nav */}
      {currentView !== 'scan' && currentView !== 'nutrition' && (
        <>
          <nav className="fixed bottom-0 left-0 right-0 glass-nav h-20 px-6 flex items-center justify-between z-40 pb-safe">
            <NavLink icon={<Home size={22} strokeWidth={2.5} />} label="Home" active={currentView === 'home'} onClick={() => setCurrentView('home')} />
            <NavLink icon={<Activity size={22} strokeWidth={2.5} />} label="Coaching" active={currentView === 'coaching'} onClick={() => setCurrentView('coaching')} />
            <NavLink icon={<User size={22} strokeWidth={2.5} />} label="Me" active={currentView === 'profile'} onClick={() => setCurrentView('profile')} />
          </nav>
          
          <div className="fixed bottom-28 right-6 z-50">
            <label 
              htmlFor="root-camera-input"
              className="w-16 h-16 bg-system-text text-white rounded-full flex items-center justify-center shadow-2xl active:scale-90 transition-transform cursor-pointer"
            >
              <PlusIcon size={32} strokeWidth={3} />
            </label>
          </div>
        </>
      )}

      {isAnalyzing && (
        <div className="fixed inset-0 bg-white/60 backdrop-blur-2xl z-[100] flex flex-col items-center justify-center space-y-6">
            <div className="relative">
                <Loader2 className="animate-spin text-system-blue" size={48} strokeWidth={3} />
                <Sparkles className="absolute -top-4 -right-4 text-system-orange animate-pulse" />
            </div>
            <p className="font-bold text-xl tracking-tight">Reading Nutrition Data...</p>
        </div>
      )}

      <ManualAddModal 
        isOpen={isManualAddOpen} 
        onClose={() => setIsManualAddOpen(false)} 
        onAdd={onManualAddMeal} 
        selectedDate={selectedDate} 
      />

      {/* Root-level file inputs */}
      <input 
        id="root-camera-input" 
        type="file" 
        className="hidden" 
        accept="image/*" 
        capture="environment" 
        onChange={(e) => {
          if (e.target.files?.[0]) handleAddMeal(e.target.files[0]);
          e.target.value = '';
        }}
      />
      <input 
        id="root-library-input" 
        type="file" 
        className="hidden" 
        accept="image/*" 
        onChange={(e) => {
          if (e.target.files?.[0]) handleAddMeal(e.target.files[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}
