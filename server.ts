import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Route for Food Analysis
  app.post("/api/analyze-food", async (req, res) => {
    try {
      const { imageBase64, customName } = req.body;
      
      let contents: any;
      if (customName) {
        contents = `Berikan estimasi kalori (kcal), protein (g), karbohidrat (g), dan lemak (g) rata-rata untuk porsi standar dari makanan/minuman bernama: "${customName}". Berikan output dalam format JSON.`;
      } else {
        contents = [
          {
            inlineData: {
              data: imageBase64.split(',')[1],
              mimeType: imageBase64.split(';')[0].split(':')[1],
            }
          },
          "Analisis makanan/minuman dalam foto ini. Identifikasi nama, estimasi kalori (kcal), protein (g), karbohidrat (g), dan lemak (g). Berikan output dalam format JSON."
        ];
      }

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              calories: { type: Type.NUMBER },
              protein: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER },
              fat: { type: Type.NUMBER }
            },
            required: ["name", "calories", "protein", "carbs", "fat"]
          }
        }
      });
      res.json(JSON.parse(response.text || '{}'));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to analyze food" });
    }
  });

  // API Route for Drink Analysis
  app.post("/api/analyze-drink", async (req, res) => {
    try {
      const { imageBase64 } = req.body;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            inlineData: {
              data: imageBase64.split(',')[1],
              mimeType: imageBase64.split(';')[0].split(':')[1],
            }
          },
          "Analisis minuman dalam foto ini. Identifikasi estimasi volume dalam mililiter (ml). Jika tidak yakin, berikan tebakan terbaik (misal gelas standar 250ml). Berikan output dalam format JSON."
        ],
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              volumeMl: { type: Type.NUMBER }
            },
            required: ["volumeMl"]
          }
        }
      });
      res.json(JSON.parse(response.text || '{}'));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to analyze drink" });
    }
  });

  // API Route for Activity Analysis
  app.post("/api/analyze-activity", async (req, res) => {
    try {
      const { activity, duration, weight } = req.body;
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Saya memiliki berat badan ${weight} kg dan baru saja melakukan aktivitas: "${activity}" selama ${duration} menit. Hitung perkiraan kalori yang terbakar. Berikan output dalam format JSON.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              caloriesBurned: { type: Type.NUMBER },
              activityName: { type: Type.STRING }
            },
            required: ["caloriesBurned", "activityName"]
          }
        }
      });
      res.json(JSON.parse(response.text || '{}'));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to analyze activity" });
    }
  });

  // API Route for Recommendations
  app.post("/api/recommendations", async (req, res) => {
    try {
      const { profile } = req.body;
      const prompt = `Berdasarkan profil pengguna berikut:
Umur: ${profile.age} tahun
Gender: ${profile.gender || 'Tidak diketahui'}
Berat Badan: ${profile.weight} kg
Tinggi Badan: ${profile.height} cm
Gula Darah: ${profile.bloodSugar || 'Tidak diketahui'}
Kolesterol: ${profile.cholesterol || 'Tidak diketahui'}
Asam Urat: ${profile.uricAcid || 'Tidak diketahui'}
Tensi: ${profile.bloodPressure || 'Tidak diketahui'}
Riwayat Medis: ${profile.medicalHistory || 'Tidak ada'}

Hitung secara spesifik menggunakan formula medis yang valid (misal: Mifflin-St Jeor untuk kalori) untuk mendapatkan:
1. "dailyCalorieTarget": Maksimal/Target kalori harian untuk menjaga berat badan.
2. "dailyWaterTarget": Kebutuhan minimal air putih harian (dalam ml, umumnya 30-35ml per kg berat badan).

Serta berikan rekomendasi rencana diet dan olahraga yang terpersonalisasi secara singkat dan profesional dalam format JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              dailyCalorieTarget: { type: Type.NUMBER },
              dailyWaterTarget: { type: Type.NUMBER },
              dietRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
              exerciseRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["dailyCalorieTarget", "dailyWaterTarget", "dietRecommendations", "exerciseRecommendations"]
          }
        }
      });
      res.json(JSON.parse(response.text || '{}'));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to get recommendations" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
