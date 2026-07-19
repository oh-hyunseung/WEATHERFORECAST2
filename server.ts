import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // JSON parsing middleware
  app.use(express.json());

  // API Route
  app.get('/api/weather', async (req, res) => {
    try {
      const city = req.query.city as string || 'Seoul';
      const apiKey = process.env.WEATHER_API_KEY;

      if (!apiKey || apiKey === 'MY_WEATHER_API_KEY' || apiKey.trim() === '') {
        res.status(400).json({
          error: 'API_KEY_MISSING',
          message: 'WEATHER_API_KEY가 서버 환경 변수에 설정되어 있지 않습니다. AI Studio Secrets에서 설정해 주세요.'
        });
        return;
      }

      // We'll fetch 3 days forecast, include AQI (air quality)
      const weatherUrl = `http://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${encodeURIComponent(city)}&days=3&aqi=yes&alerts=no&lang=ko`;
      
      const response = await fetch(weatherUrl);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        res.status(response.status).json({
          error: 'WEATHER_API_ERROR',
          message: errorData.error?.message || '날씨 정보를 가져오는 데 실패했습니다.',
          code: errorData.error?.code
        });
        return;
      }

      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error('Weather API Proxy Error:', error);
      res.status(500).json({
        error: 'SERVER_ERROR',
        message: '서버 내부 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.'
      });
    }
  });

  // Vite Integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
