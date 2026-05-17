import express from "express";
import path from "path";
import cors from "cors";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());

// Initialize Gemini
let genAI: GoogleGenerativeAI | null = null;
const getGenAI = () => {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY as string);
  }
  return genAI;
};

// API Routes
app.post("/api/ai/hints", async (req, res) => {
  try {
    const { guess, target, history, mode, difficulty } = req.body;
    const ai = getGenAI();
    
    if (!ai) {
      return res.status(503).json({ error: "AI service not configured" });
    }

    const model = ai.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    const prompt = `
      You are the host of a futuristic, high-stakes number guessing game called "Neon Guess". 
      The player is trying to guess a secret number.
      - Secret Number: ${target}
      - Player's Guess: ${guess}
      - History of guesses: ${JSON.stringify(history)}
      - Mode: ${mode}
      - Difficulty: ${difficulty}

      Provide a short, punchy, "Neon" themed hint.
      Use "Hot" and "Cold" logic but with a futuristic twist (e.g., "Searing core", "Sub-zero void").
      Tell them if they are "High" or "Low" or "Very Close" in a clever way.
      Keep it under 30 words. No markdown formatting.
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text().trim();
    
    res.json({ hint: text });
  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: "Failed to generate AI hint" });
  }
});

app.post("/api/ai/recommendation", async (req, res) => {
  try {
    const { stats } = req.body;
    const ai = getGenAI();
    if (!ai) return res.status(503).json({ error: "AI service not configured" });

    const model = ai.getGenerativeModel({ model: "gemini-2.0-flash" });
    
    const prompt = `
      Based on these player statistics for Neon Guess:
      ${JSON.stringify(stats)}
      
      Suggest a personalized "Mission" (challenge) for the next game.
      Make it sound like a cyber-punk mission brief.
      Keep it short (1-2 sentences).
    `;

    const result = await model.generateContent(prompt);
    res.json({ recommendation: result.response.text().trim() });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate recommendation" });
  }
});

// Vite middleware for development
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
}

setupVite().then(() => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
