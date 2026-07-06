import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { Link } from 'react-router-dom';
import { Activity, Apple, Droplets, Utensils, Flame, Bell } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export default function Dashboard() {
  const profile = useLiveQuery(() => db.profile.toArray());
  const today = format(new Date(), 'yyyy-MM-dd');
  
  const foods = useLiveQuery(() => db.foods.where('date').equals(today).toArray());
  const drinks = useLiveQuery(() => db.drinks.where('date').equals(today).toArray());
  const activities = useLiveQuery(() => db.activities.where('date').equals(today).toArray());

  if (!profile || !profile[0]) return null;

  const user = profile[0];
  const calorieTarget = user.dailyCalorieTarget || 2000;
  const waterTarget = user.dailyWaterTarget || 2000;

  const consumedCalories = foods?.reduce((sum, f) => sum + f.calories, 0) || 0;
  const burnedCalories = activities?.reduce((sum, a) => sum + a.caloriesBurned, 0) || 0;
  const netCalories = consumedCalories - burnedCalories;
  
  const consumedWater = drinks?.reduce((sum, d) => sum + d.volumeMl, 0) || 0;

  const calPercentage = Math.min((consumedCalories / calorieTarget) * 100, 100) || 0;
  const waterPercentage = Math.min((consumedWater / waterTarget) * 100, 100) || 0;

  const formatNumber = (num: number) => Math.round(num || 0).toLocaleString('id-ID');

  return (
    <div className="p-6">
      <header className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-gray-500 text-sm font-medium">Halo, {user.name.split(' ')[0]}</h2>
          <h1 className="text-xl font-bold text-gray-900">{format(new Date(), 'EEEE, d MMM', { locale: id })}</h1>
        </div>
        <button className="relative p-2 bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200">
          <Bell size={20} />
          {waterPercentage < 50 && <span className="absolute top-0 right-0 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>}
        </button>
      </header>

      {/* Main Rings/Summary */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 mb-6 flex items-center justify-between">
        <div className="w-1/2">
          <h3 className="text-gray-500 text-xs uppercase font-semibold tracking-wider mb-1">Sisa Kalori</h3>
          <div className="text-3xl font-bold text-gray-900 mb-1">
            {formatNumber(calorieTarget - netCalories)} <span className="text-base font-medium text-gray-500">kcal</span>
          </div>
          <p className="text-xs text-gray-500 mb-3 border-b border-gray-100 pb-2">dari maksimal <span className="font-bold text-gray-700">{formatNumber(calorieTarget)}</span> kcal</p>
          <div className="flex items-center text-sm">
            <span className="text-orange-500 flex items-center font-medium"><Flame size={16} className="mr-1"/> {formatNumber(burnedCalories)}</span>
            <span className="mx-2 text-gray-300">|</span>
            <span className="text-green-600 flex items-center font-medium"><Apple size={16} className="mr-1"/> {formatNumber(consumedCalories)}</span>
          </div>
        </div>
        
        <div className="w-24 h-24 relative flex-shrink-0 flex flex-col items-center justify-center">
          <svg className="w-full h-full transform -rotate-90 absolute inset-0" viewBox="0 0 36 36">
            <path className="text-gray-100" strokeWidth="4" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
            <path className="text-green-500 transition-all duration-1000 ease-out" strokeDasharray={`${calPercentage}, 100`} strokeWidth="4" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
          </svg>
          <div className="relative z-10 flex flex-col items-center justify-center">
            <span className="text-xl font-bold text-gray-800 leading-none">{Math.round(calPercentage)}%</span>
            <span className="text-[10px] text-gray-500 font-semibold mt-1 uppercase tracking-wide">Terpenuhi</span>
          </div>
        </div>
      </div>

      {/* Hydration */}
      <div className="bg-blue-50 rounded-2xl p-5 mb-8 relative overflow-hidden">
        <div className="absolute -right-4 -bottom-4 text-blue-200 opacity-50">
          <Droplets size={100} />
        </div>
        <div className="flex justify-between items-end mb-3">
          <div>
            <h3 className="text-blue-800 font-semibold mb-1 flex items-center"><Droplets size={18} className="mr-1"/> Hidrasi Harian</h3>
            <p className="text-blue-600 text-sm font-medium">{formatNumber(consumedWater)} / {formatNumber(waterTarget)} ml</p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-bold text-blue-800 leading-none">{Math.round(waterPercentage)}%</span>
            <p className="text-[10px] text-blue-600 font-semibold uppercase tracking-wide mt-1">Terpenuhi</p>
          </div>
        </div>
        <div className="w-full bg-blue-200 rounded-full h-2.5 relative z-10">
          <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${waterPercentage}%` }}></div>
        </div>
      </div>

      {/* Quick Actions */}
      <h3 className="text-lg font-bold text-gray-900 mb-4">Catat Cepat</h3>
      <div className="grid grid-cols-3 gap-4">
        <Link to="/add-food" className="flex flex-col items-center bg-green-50 hover:bg-green-100 p-4 rounded-2xl transition-colors">
          <div className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center mb-2 shadow-sm">
            <Utensils size={24} />
          </div>
          <span className="text-xs font-semibold text-green-800">Makanan</span>
        </Link>
        <Link to="/add-drink" className="flex flex-col items-center bg-blue-50 hover:bg-blue-100 p-4 rounded-2xl transition-colors">
          <div className="w-12 h-12 bg-blue-500 text-white rounded-full flex items-center justify-center mb-2 shadow-sm">
            <Droplets size={24} />
          </div>
          <span className="text-xs font-semibold text-blue-800">Minuman</span>
        </Link>
        <Link to="/add-activity" className="flex flex-col items-center bg-orange-50 hover:bg-orange-100 p-4 rounded-2xl transition-colors">
          <div className="w-12 h-12 bg-orange-500 text-white rounded-full flex items-center justify-center mb-2 shadow-sm">
            <Activity size={24} />
          </div>
          <span className="text-xs font-semibold text-orange-800">Aktivitas</span>
        </Link>
      </div>
      
      {/* Diet Plan Teaser */}
      {user.dietRecommendations && user.dietRecommendations.length > 0 && (
        <div className="mt-8 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-5 text-white shadow-md">
          <h3 className="font-bold mb-2">Rencana Nutrisi AI</h3>
          <p className="text-sm text-indigo-100 mb-3">{user.dietRecommendations[0]}</p>
          <Link to="/profile" className="text-xs font-semibold bg-white/20 px-3 py-1.5 rounded-lg hover:bg-white/30 transition-colors inline-block">
            Lihat Rekomendasi Lengkap
          </Link>
        </div>
      )}
    </div>
  );
}
