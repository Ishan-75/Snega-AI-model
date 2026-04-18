import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // Mock API for Audio Analysis (Simulating the Python Microservice)
  app.post("/api/analyze", async (req, res) => {
    const { audioData, text } = req.body;
    
    // In a real scenario, this would call the Python microservice
    // For the preview, we simulate a response based on "Quantum NLP" concepts
    // (Vector space analysis simulation)
    
    console.log("Analyzing audio and text...");
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Mock results
    const results = [
      { emotion: "Normal", confidence: 85 },
      { emotion: "Anxious", confidence: 12 },
      { emotion: "Depressed", confidence: 3 }
    ];
    
    // Sort by confidence
    results.sort((a, b) => b.confidence - a.confidence);

    res.json({
      id: Math.random().toString(36).substr(2, 9),
      prediction: results[0].emotion,
      confidence: results[0].confidence,
      features: {
        pitch: Array.from({ length: 20 }, () => Math.random() * 100 + 150),
        energy: Array.from({ length: 20 }, () => Math.random() * 0.5 + 0.2),
        mfcc: Array.from({ length: 13 }, () => Math.random() * 20 - 10),
        tempo: 110 + Math.random() * 20
      },
      quantumState: {
        vector: [Math.random(), Math.random(), Math.random()],
        entanglement: Math.random().toFixed(4),
        superposition: "Neutral-Anxious-Depressed"
      },
      timestamp: new Date().toISOString()
    });
  });

  // Mock Chatbot API
  app.post("/api/chat", async (req, res) => {
    const { message } = req.body;
    // This will be handled by Gemini on the frontend in the final version,
    // but we provide a fallback endpoint.
    res.json({ response: "I'm here to support you. How are you feeling today?" });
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
