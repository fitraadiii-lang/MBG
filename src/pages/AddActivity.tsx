import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../db';
import { format } from 'date-fns';
import { Activity as ActivityIcon, Loader2, ArrowLeft, Flame } from 'lucide-react';
import { useLiveQuery } from 'dexie-react-hooks';

export default function AddActivity() {
  const navigate = useNavigate();
  const profile = useLiveQuery(() => db.profile.toArray());
  const [activity, setActivity] = useState('');
  const [duration, setDuration] = useState<number | ''>('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ caloriesBurned: number; activityName: string } | null>(null);

  const analyzeActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !profile[0] || !activity || !duration) return;
    
    setLoading(true);
    try {
      const response = await fetch('/api/analyze-activity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          activity, 
          duration: Number(duration),
          weight: profile[0].weight
        })
      });
      const data = await response.json();
      setResult(data);
    } catch (error) {
      console.error(error);
      alert('Gagal menganalisis aktivitas. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    
    const now = new Date();
    await db.activities.add({
      date: format(now, 'yyyy-MM-dd'),
      time: format(now, 'HH:mm'),
      name: result.activityName,
      durationMinutes: Number(duration),
      caloriesBurned: result.caloriesBurned
    });
    
    navigate('/');
  };

  return (
    <div className="p-6 h-full flex flex-col bg-gray-50 min-h-screen">
      <header className="flex items-center mb-8">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-500 hover:text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-gray-900 ml-2">Catat Aktivitas</h1>
      </header>

      {!result ? (
        <div className="flex-1">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
            <div className="w-16 h-16 bg-orange-100 text-orange-500 rounded-full flex items-center justify-center mb-6 mx-auto">
              <ActivityIcon size={32} />
            </div>
            
            <form onSubmit={analyzeActivity} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Apa yang kamu lakukan?</label>
                <input 
                  required 
                  type="text" 
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  placeholder="Misal: Lari pagi di taman, berenang..." 
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white outline-none transition-all" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Berapa lama? (menit)</label>
                <input 
                  required 
                  type="number" 
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value) || '')}
                  placeholder="45" 
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:bg-white outline-none transition-all" 
                />
              </div>

              <button
                type="submit"
                disabled={loading || !activity || !duration}
                className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-orange-300 text-white font-bold py-3.5 rounded-xl transition-colors mt-4 flex items-center justify-center shadow-md shadow-orange-200"
              >
                {loading ? (
                  <><Loader2 className="animate-spin mr-2" size={20} /> Menghitung...</>
                ) : (
                  'Hitung Kalori'
                )}
              </button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 w-full text-center">
            <div className="w-20 h-20 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mb-4 mx-auto">
              <Flame size={40} />
            </div>
            
            <h2 className="text-gray-500 font-medium mb-1">Estimasi Pembakaran</h2>
            <div className="text-5xl font-black text-orange-600 mb-2">
              {result.caloriesBurned}
            </div>
            <p className="text-gray-400 font-medium mb-8">Kkal terbakar</p>
            
            <div className="bg-gray-50 rounded-xl p-4 mb-8 text-left">
              <p className="text-sm text-gray-500">Aktivitas dikenali sebagai:</p>
              <p className="font-semibold text-gray-900">{result.activityName}</p>
              <p className="text-sm text-gray-500 mt-2">Durasi: {duration} menit</p>
            </div>

            <div className="flex gap-3">
              <button 
                onClick={() => setResult(null)}
                className="flex-1 py-3.5 px-4 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
              >
                Batal
              </button>
              <button 
                onClick={handleSave}
                className="flex-[2] py-3.5 px-4 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-600 transition-colors shadow-md shadow-orange-200"
              >
                Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
