import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../db';
import { format } from 'date-fns';
import { Camera, Upload, Loader2, ArrowLeft } from 'lucide-react';
import { FoodEntry } from '../types';

export default function AddFood() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileUploadRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Partial<FoodEntry> | null>(null);

  const handleImageCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        analyzeFood(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const [isEditingName, setIsEditingName] = useState(false);
  const [customName, setCustomName] = useState('');

  const analyzeFood = async (base64: string, nameToAnalyze?: string) => {
    setLoading(true);
    try {
      const response = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64, customName: nameToAnalyze })
      });
      const data = await response.json();
      setResult(data);
      if (data.name) setCustomName(data.name);
      setIsEditingName(false);
    } catch (error) {
      console.error(error);
      alert('Gagal menganalisis. Coba lagi.');
      if (!nameToAnalyze) setImagePreview(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReanalyze = () => {
    if (customName.trim() && imagePreview) {
      analyzeFood(imagePreview, customName);
    }
  };

  const handleSave = async () => {
    if (!result || !result.name) return;
    
    const now = new Date();
    await db.foods.add({
      date: format(now, 'yyyy-MM-dd'),
      time: format(now, 'HH:mm'),
      name: result.name,
      calories: result.calories || 0,
      protein: result.protein || 0,
      carbs: result.carbs || 0,
      fat: result.fat || 0,
      imageUrl: imagePreview || undefined
    });
    
    navigate('/');
  };

  return (
    <div className="p-6 h-full flex flex-col bg-gray-50 min-h-screen">
      <header className="flex items-center mb-6">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-500 hover:text-gray-900">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold text-gray-900 ml-2">Catat Makanan</h1>
      </header>

      {!imagePreview ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-6">
          <div className="w-full max-w-xs space-y-4">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-8 bg-white border-2 border-dashed border-gray-300 rounded-3xl flex flex-col items-center justify-center text-gray-500 hover:bg-green-50 hover:border-green-300 hover:text-green-600 transition-colors"
            >
              <Camera size={48} className="mb-4" />
              <span className="font-medium text-center">Buka Kamera</span>
            </button>
            <button 
              onClick={() => fileUploadRef.current?.click()}
              className="w-full py-6 bg-white border-2 border-dashed border-gray-300 rounded-3xl flex flex-col items-center justify-center text-gray-500 hover:bg-green-50 hover:border-green-300 hover:text-green-600 transition-colors"
            >
              <Upload size={32} className="mb-2" />
              <span className="font-medium text-center text-sm">Upload dari Galeri</span>
            </button>
            <input 
              type="file" 
              accept="image/*" 
              capture="environment"
              className="hidden" 
              ref={fileInputRef}
              onChange={handleImageCapture}
            />
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileUploadRef}
              onChange={handleImageCapture}
            />
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          <div className="w-full h-64 bg-black rounded-2xl overflow-hidden mb-6 relative shadow-lg">
            <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            {loading && (
              <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white backdrop-blur-sm">
                <Loader2 className="animate-spin mb-3" size={32} />
                <p className="font-medium text-sm">AI Sedang Menganalisis...</p>
              </div>
            )}
          </div>

          {result && !loading && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex-1">
              {!isEditingName ? (
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-gray-900">{result.name}</h2>
                  <button 
                    onClick={() => setIsEditingName(true)}
                    className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors"
                  >
                    Koreksi Nama
                  </button>
                </div>
              ) : (
                <div className="mb-4 flex flex-col gap-2">
                  <label className="text-sm font-semibold text-gray-700">Nama Makanan yang Benar:</label>
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                      placeholder="Misal: Nasi Goreng Spesial"
                    />
                    <button 
                      onClick={handleReanalyze}
                      className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      Hitung Ulang
                    </button>
                  </div>
                  <button 
                    onClick={() => {
                      setIsEditingName(false);
                      setCustomName(result.name || '');
                    }}
                    className="text-xs text-gray-500 hover:text-gray-700 self-start mt-1 font-medium"
                  >
                    Batal
                  </button>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-orange-50 rounded-xl p-4">
                  <div className="text-orange-500 text-xs font-bold uppercase tracking-wider mb-1">Kalori</div>
                  <div className="text-2xl font-black text-orange-700">{result.calories} <span className="text-sm font-medium">kcal</span></div>
                </div>
                <div className="bg-blue-50 rounded-xl p-4">
                  <div className="text-blue-500 text-xs font-bold uppercase tracking-wider mb-1">Protein</div>
                  <div className="text-2xl font-black text-blue-700">{result.protein} <span className="text-sm font-medium">g</span></div>
                </div>
                <div className="bg-green-50 rounded-xl p-4">
                  <div className="text-green-500 text-xs font-bold uppercase tracking-wider mb-1">Karbo</div>
                  <div className="text-2xl font-black text-green-700">{result.carbs} <span className="text-sm font-medium">g</span></div>
                </div>
                <div className="bg-yellow-50 rounded-xl p-4">
                  <div className="text-yellow-600 text-xs font-bold uppercase tracking-wider mb-1">Lemak</div>
                  <div className="text-2xl font-black text-yellow-800">{result.fat} <span className="text-sm font-medium">g</span></div>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  onClick={() => setImagePreview(null)}
                  className="flex-1 py-3.5 px-4 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Ulangi
                </button>
                <button 
                  onClick={handleSave}
                  className="flex-[2] py-3.5 px-4 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 transition-colors shadow-md shadow-green-200"
                >
                  Simpan Catatan
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
