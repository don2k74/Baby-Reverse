import { GoogleGenAI } from "@google/genai";
import { blobToBase64 } from "../utils/audioUtils";

const MODEL_NAME = "gemini-2.5-flash";

export const translateBabyTalk = async (audioBlob: Blob): Promise<string> => {
  try {
    // We need the API key from environment
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API Key not found");
    }

    const ai = new GoogleGenAI({ apiKey });
    const base64Audio = await blobToBase64(audioBlob);

    const prompt = `
      You are a whimsical and funny 'Baby Translator'. 
      Listen to the audio provided, which contains baby sounds/babbling.
      
      Your task:
      1. Analyze the tone, pitch, and rhythm.
      2. Provide a creative, funny, or surprisingly profound translation of what the baby is "saying".
      3. Keep the response short (under 30 words) and shareable for social media.
      4. Add a few emojis.
      
      Format the output as a direct translation in quotes.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: audioBlob.type.includes('wav') ? 'audio/wav' : 'audio/mp3', // Adjust based on input, usually audio/webm or wav
              data: base64Audio
            }
          },
          { text: prompt }
        ]
      }
    });

    return response.text || "Could not translate the baby language right now! 🍼";

  } catch (error) {
    console.error("Gemini Translation Error:", error);
    return "The baby signals are too cryptic even for AI! Try again. 🛸";
  }
};