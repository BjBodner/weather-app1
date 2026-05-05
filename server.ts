import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

// Setup for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Custom API route for the weather
  app.get("/api/weather", async (req, res) => {
    const apiKey = process.env.OPENWEATHER_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ 
        error: "מפתח ה-API של OpenWeather חסר. אנא הוסף אותו בהגדרות הסודות (Secrets)." 
      });
    }

    try {
      // 281184 is the city ID for Jerusalem. We specify units=metric for Celsius and lang=he for Hebrew.
      const url = `https://api.openweathermap.org/data/2.5/weather?id=281184&appid=${apiKey}&units=metric&lang=he`;
      const response = await fetch(url);
      
      if (!response.ok) {
        const errorData: any = await response.json();
        return res.status(response.status).json({ 
          error: errorData.message || "שגיאה במשיכת נתוני מזג האוויר." 
        });
      }
      
      const data = await response.json();
      res.json(data);
    } catch (error) {
      console.error("Error fetching weather:", error);
      res.status(500).json({ error: "שגיאה בשרת. לא ניתן לקבל נתונים." });
    }
  });

  // Vite integration for development vs production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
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
