import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../db';
import { UserProfile } from '../types';
import { Loader2 } from 'lucide-react';

export default function ProfileSetup({ isEditing = false }: { isEditing?: boolean }) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Partial<UserProfile>>({
    name: '',
    age: 25,
    weight: 60,
    height: 165,
    gender: 'Laki-laki',
    bloodSugar: undefined,
    cholesterol: undefined,
    uricAcid: undefined,
    bloodPressure: '',
    medicalHistory: ''
  });

  useEffect(() => {
    if (isEditing) {
      db.profile.toArray().then(profiles => {
        if (profiles.length > 0) {
          setFormData(profiles[0]);
        }
      });
    }
  }, [isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: e.target.type === 'number' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Get recommendations from backend
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile: formData })
      });
      
      const recommendations = await response.json();
      
      const fullProfile: UserProfile = {
        ...(formData as UserProfile),
        ...recommendations
      };

      await db.profile.clear();
      await db.profile.add(fullProfile);
      
      navigate('/');
    } catch (error) {
      console.error(error);
      alert('Gagal mendapatkan rekomendasi. Coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6 overflow-y-auto max-h-[90vh]">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">{isEditing ? 'Profil Saya' : 'Selamat Datang di MBG'}</h1>
          <p className="text-gray-500 text-sm mt-1">
            {isEditing ? 'Perbarui data kesehatan Anda' : 'Lengkapi profil Anda untuk rekomendasi personal.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama</label>
            <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Umur (thn)</label>
              <input required type="number" name="age" value={formData.age} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
              <select name="gender" value={formData.gender} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none">
                <option value="Laki-laki">Laki-laki</option>
                <option value="Perempuan">Perempuan</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Berat (kg)</label>
              <input required type="number" name="weight" value={formData.weight} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tinggi (cm)</label>
              <input required type="number" name="height" value={formData.height} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" />
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100">
            <h3 className="text-sm font-semibold text-gray-900 mb-3">Data Medis (Opsional tapi disarankan)</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Gula Darah</label>
                <input type="number" name="bloodSugar" value={formData.bloodSugar || ''} onChange={handleChange} placeholder="mg/dL" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Kolesterol</label>
                <input type="number" name="cholesterol" value={formData.cholesterol || ''} onChange={handleChange} placeholder="mg/dL" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Asam Urat</label>
                <input type="number" name="uricAcid" value={formData.uricAcid || ''} onChange={handleChange} placeholder="mg/dL" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Tensi</label>
                <input type="text" name="bloodPressure" value={formData.bloodPressure || ''} onChange={handleChange} placeholder="120/80" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-xs font-medium text-gray-700 mb-1">Riwayat Penyakit Lainnya</label>
              <textarea name="medicalHistory" value={formData.medicalHistory || ''} onChange={handleChange} rows={2} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"></textarea>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-3 rounded-xl transition-colors mt-6 flex items-center justify-center shadow-md shadow-indigo-200"
          >
            {loading ? (
              <><Loader2 className="animate-spin mr-2" size={20} /> Memproses AI...</>
            ) : (
              isEditing ? 'Perbarui Profil & Rekomendasi' : 'Mulai Sekarang'
            )}
          </button>
          
          {isEditing && formData.dailyCalorieTarget && (
            <div className="mt-6 space-y-4">
              <div className="bg-indigo-50 p-5 rounded-2xl border border-indigo-100">
                <h4 className="font-bold text-indigo-900 mb-3 text-sm uppercase tracking-wider">Target Harian (Dari AI)</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white p-3 rounded-xl text-center shadow-sm">
                    <p className="text-xs text-gray-500 font-medium mb-1">Kalori Maksimal</p>
                    <p className="font-black text-indigo-600 text-xl">{formData.dailyCalorieTarget} <span className="text-sm font-medium">kcal</span></p>
                  </div>
                  <div className="bg-white p-3 rounded-xl text-center shadow-sm">
                    <p className="text-xs text-gray-500 font-medium mb-1">Target Air</p>
                    <p className="font-black text-blue-500 text-xl">{formData.dailyWaterTarget} <span className="text-sm font-medium">ml</span></p>
                  </div>
                </div>
              </div>

              {formData.dietRecommendations && (
                <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm">
                  <h4 className="font-bold text-gray-900 mb-3 text-sm">Rekomendasi Diet AI</h4>
                  <ul className="list-disc list-outside ml-4 text-sm text-gray-600 space-y-2">
                    {formData.dietRecommendations.map((rec: string, i: number) => <li key={i}>{rec}</li>)}
                  </ul>
                </div>
              )}
              
              {formData.exerciseRecommendations && (
                <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-sm">
                  <h4 className="font-bold text-gray-900 mb-3 text-sm">Rekomendasi Olahraga AI</h4>
                  <ul className="list-disc list-outside ml-4 text-sm text-gray-600 space-y-2">
                    {formData.exerciseRecommendations.map((rec: string, i: number) => <li key={i}>{rec}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
