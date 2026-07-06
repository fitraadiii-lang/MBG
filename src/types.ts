export interface UserProfile {
  name: string;
  age: number;
  weight: number;
  height: number;
  gender: 'Laki-laki' | 'Perempuan';
  bloodSugar?: number;
  cholesterol?: number;
  uricAcid?: number;
  bloodPressure?: string;
  medicalHistory?: string;
  dailyCalorieTarget: number;
  dailyWaterTarget: number; // in ml
  dietRecommendations?: string[];
  exerciseRecommendations?: string[];
}

export interface FoodEntry {
  id?: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  imageUrl?: string;
}

export interface DrinkEntry {
  id?: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  volumeMl: number;
  imageUrl?: string;
}

export interface ActivityEntry {
  id?: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  name: string;
  durationMinutes: number;
  caloriesBurned: number;
}
