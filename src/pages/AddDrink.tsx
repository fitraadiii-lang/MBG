import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../db';
import { format } from 'date-fns';
import { Camera, Upload, Loader2, ArrowLeft } from 'lucide-react';
import { DrinkEntry } from '../types';

export default function AddDrink() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fileUploadRef = useRef<HTMLInputElement>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [volume, setVolume] = useState<number>(0);
  const [analyzed, setAnalyzed] = useState(false);

  const handleImageCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        analyzeDrink(base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeDrink = async (base64: string) => {
    setLoading(true);
    setAnalyzed(false);
    try {
      const response = await fetch('/api/analyze-drink', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: base64 })
      });
      const data = await response.json();
      if (data.volumeMl) {
        setVolume(data.volumeMl);
      }
      setAnalyzed(true);
    } catch (error) {
      console.error(error);
      alert('Gagal menganalisis foto. Coba lagi.');
      setImagePreview(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (volume <= 0) return;
    
    const now = new Date();
    await db.drinks.add({
      date: format(now, 'yyyy-MM-dd'),
      time: format(now, 'HH:mm'),
      volumeMl: volume,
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
        <h1 className="text-xl font-bold text-gray-900 ml-2">Catat Minuman</h1>
      </header>

      {!imagePreview ? (
        <div className="flex-1 flex flex-col items-center justify-center space-y-6">
          <div className="w-full max-w-xs space-y-4">
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-8 bg-white border-2 border-dashed border-gray-300 rounded-3xl flex flex-col items-center justify-center text-gray-500 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-colors"
            >
              <Camera size={48} className="mb-4" />
              <span className="font-medium text-center">Buka Kamera</span>
            </button>
            <button 
              onClick={() => fileUploadRef.current?.click()}
              className="w-full py-6 bg-white border-2 border-dashed border-gray-300 rounded-3xl flex flex-col items-center justify-center text-gray-500 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-colors"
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
                <p className="font-medium text-sm">AI Sedang Mengestimasi...</p>
              </div>
            )}
          </div>

          {analyzed && !loading && (
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex-1 flex flex-col justify-center">
              <h2 className="text-center text-gray-500 text-sm font-bold uppercase tracking-wider mb-2">Estimasi Volume</h2>
              
              <div className="flex items-center justify-center mb-6">
                <input 
                  type="number" 
                  value={volume}
                  onChange={(e) => setVolume(Number(e.target.value))}
                  className="text-5xl font-black text-blue-600 w-32 text-center bg-blue-50 py-2 rounded-xl border-2 border-transparent focus:border-blue-400 outline-none transition-colors"
                />
                <span className="text-2xl font-bold text-gray-400 ml-3">ml</span>
              </div>
              
              <p className="text-center text-xs text-gray-400 mb-6 px-4">
                Ketuk angka di atas untuk mengoreksi jumlah ml.
              </p>

              <div className="bg-orange-50 rounded-xl p-4 mb-8 text-center border border-orange-100">
                <p className="text-xs text-orange-800 font-medium">
                  <span className="font-bold">Tips:</span> Minum minuman manis atau berkalori (seperti teh manis, boba, kopi susu)? Sebaiknya gunakan menu <span className="font-bold">Catat Makanan</span> agar kalorinya ikut terhitung.
                </p>
              </div>

              <div className="flex gap-3 mt-auto">
                <button 
                  onClick={() => setImagePreview(null)}
                  className="flex-1 py-3.5 px-4 bg-gray-100 text-gray-700 font-semibold rounded-xl hover:bg-gray-200 transition-colors"
                >
                  Ulangi
                </button>
                <button 
                  onClick={handleSave}
                  className="flex-[2] py-3.5 px-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors shadow-md shadow-blue-200"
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
