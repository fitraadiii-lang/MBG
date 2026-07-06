import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { format, subDays, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function History() {
  const profile = useLiveQuery(() => db.profile.toArray());
  const foods = useLiveQuery(() => db.foods.toArray());
  const activities = useLiveQuery(() => db.activities.toArray());

  if (!profile || !profile[0] || !foods || !activities) return <div className="p-6 text-center text-gray-500 mt-20">Memuat data...</div>;

  const user = profile[0];

  // Generate last 7 days data
  const chartData = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(new Date(), 6 - i);
    const dateStr = format(d, 'yyyy-MM-dd');
    
    const dayFoods = foods.filter(f => f.date === dateStr);
    const dayActivities = activities.filter(a => a.date === dateStr);
    
    const consumed = dayFoods.reduce((sum, f) => sum + f.calories, 0);
    const burned = dayActivities.reduce((sum, a) => sum + a.caloriesBurned, 0);
    const net = consumed - burned;

    return {
      name: format(d, 'EEE', { locale: id }), // Sen, Sel, Rab...
      fullDate: format(d, 'd MMM yyyy', { locale: id }),
      Konsumsi: consumed,
      Terbakar: burned,
      Net: net
    };
  });

  return (
    <div className="p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Riwayat Mingguan</h1>
        <p className="text-sm text-gray-500">Pantau asupan dan pembakaran kalorimu</p>
      </header>

      <div className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 mb-6">
        <h3 className="font-bold text-gray-800 mb-4 text-sm">Tren Kalori 7 Hari Terakhir</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 5, right: 0, left: -20, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
              <Tooltip 
                cursor={{ fill: '#F3F4F6' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                labelStyle={{ fontWeight: 'bold', color: '#374151', marginBottom: '4px' }}
              />
              <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <ReferenceLine y={user.dailyCalorieTarget || 2000} stroke="#EF4444" strokeDasharray="3 3" label={{ position: 'top', value: 'Target', fill: '#EF4444', fontSize: 10 }} />
              <Bar dataKey="Konsumsi" fill="#10B981" radius={[4, 4, 0, 0]} maxBarSize={40} />
              <Bar dataKey="Terbakar" fill="#F97316" radius={[4, 4, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-gray-800 text-sm px-1">Ringkasan Hari Ini</h3>
        {foods.filter(f => f.date === format(new Date(), 'yyyy-MM-dd')).map((food, i) => (
          <div key={`food-${i}`} className="bg-white p-4 rounded-2xl flex items-center justify-between border border-gray-100 shadow-sm">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center mr-3 text-green-600 font-bold text-xs">
                {food.time}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{food.name}</p>
                <p className="text-xs text-gray-500">P:{food.protein}g • K:{food.carbs}g • L:{food.fat}g</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-green-600">+{food.calories}</p>
              <p className="text-[10px] text-gray-400 uppercase font-bold">Kkal</p>
            </div>
          </div>
        ))}

        {activities.filter(a => a.date === format(new Date(), 'yyyy-MM-dd')).map((act, i) => (
          <div key={`act-${i}`} className="bg-white p-4 rounded-2xl flex items-center justify-between border border-gray-100 shadow-sm">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-orange-50 rounded-full flex items-center justify-center mr-3 text-orange-600 font-bold text-xs">
                {act.time}
              </div>
              <div>
                <p className="font-semibold text-gray-900">{act.name}</p>
                <p className="text-xs text-gray-500">{act.durationMinutes} menit</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-orange-500">-{act.caloriesBurned}</p>
              <p className="text-[10px] text-gray-400 uppercase font-bold">Kkal</p>
            </div>
          </div>
        ))}
        
        {foods.filter(f => f.date === format(new Date(), 'yyyy-MM-dd')).length === 0 && activities.filter(a => a.date === format(new Date(), 'yyyy-MM-dd')).length === 0 && (
          <div className="text-center py-8 text-gray-400 text-sm">
            Belum ada catatan hari ini.
          </div>
        )}
      </div>
    </div>
  );
}
