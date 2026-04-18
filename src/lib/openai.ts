import { GoogleGenerativeAI } from "@google/generative-ai";

// 🔑 paste your Gemini key here
const genAI = new GoogleGenerativeAI("AIzaSyDDOC_QQPfk9HLjhR96bJbApVtPijneW0g");

type HistoryItem = {
  role: "user" | "model";
  content: string;
};

export async function getChatResponse(
  message: string,
  history: HistoryItem[]
) {
  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-pro",
    });

    const chat = model.startChat({
      history: history.map((m) => ({
        role: m.role,
        parts: [{ text: m.content }],
      })),
    });

    const result = await chat.sendMessage(message);
    const text = result.response.text();

    // fake emotion + confidence (same as before)
    const emotion = detectEmotion(message);
    const confidence = Math.floor(Math.random() * 20) + 75;

    return {
      text: text || "No response",
      emotion,
      confidence,
    };
  } catch (err: any) {
    console.error("Gemini Error:", err);
    throw new Error("Failed to get response from Gemini");
  }
}

// simple emotion detection
function detectEmotion(input: string): string {
  const msg = input.toLowerCase();

  if (msg.includes("sad") || msg.includes("depressed")) return "Sad";
  if (msg.includes("anxious") || msg.includes("worried")) return "Anxious";
  if (msg.includes("stress")) return "Stressed";
  if (msg.includes("happy") || msg.includes("good")) return "Hopeful";

  return "Neutral";
}