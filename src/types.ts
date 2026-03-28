export interface Ingredient {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  amount: string;
}

export interface FoodItem {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  timestamp: number;
  ingredients?: Ingredient[];
  imageUrl?: string;
  explanation?: string;
}

export interface WeightEntry {
  id: string;
  weight: number;
  timestamp: number;
}

export interface DailyStats {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface AIResponse {
  foodName: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  explanation: string;
  ingredients?: Ingredient[];
}

export interface SleepLog {
  id: string;
  bedtime: string;   // ISO time string e.g. "23:00"
  wakeTime: string;  // ISO time string e.g. "07:00"
  quality: number;   // 1-5 scale
  deepSleep: number; // percentage
  remSleep: number;  // percentage
  lightSleep: number; // percentage
  awake: number;     // percentage
  timestamp: number;
}

export interface WorkoutLog {
  id: string;
  type: string;      // e.g. "Running", "Weights", "HIIT"
  duration: number;  // minutes
  intensity: number; // 1-10 scale
  caloriesBurned: number;
  timestamp: number;
}

export interface RecoveryData {
  score: number;     // 0-100
  status: 'green' | 'yellow' | 'red';
  sleepScore: number;
  nutritionScore: number;
  strainBalance: number;
  timestamp: number;
}

export interface JournalEntry {
  id: string;
  timestamp: number;
  behaviors: string[];      // e.g. ["Caffeine", "Alcohol", "Meditation"]
  mood: number;             // 1-5 scale
  energyLevel: number;      // 1-5 scale
  stressLevel: number;      // 1-5 scale
  notes: string;
}

export interface CycleLog {
  id: string;
  startDate: string;        // ISO date string
  cycleLength: number;      // days (typical 28)
  periodLength: number;     // days (typical 5)
  symptoms: string[];       // e.g. ["Cramps", "Bloating", "Fatigue"]
  flow: 'light' | 'medium' | 'heavy';
  timestamp: number;
}

export interface HealthVitals {
  id: string;
  hrv: number;              // Heart Rate Variability (ms)
  rhr: number;              // Resting Heart Rate (bpm)
  respiratoryRate: number;  // (rpm)
  bloodOxygen: number;      // (%)
  skinTemp: number;         // (celsius)
  timestamp: number;
}
