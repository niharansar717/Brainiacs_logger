import { GoogleGenAI } from "@google/genai";

export const generateAIResponse = async (prompt: string, context: string = ''): Promise<string> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key missing. Please configure process.env.API_KEY.");
    return "Telemetry error. API Key configuration missing.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Using gemini-2.5-flash for speed and efficiency as per guidelines for basic text tasks
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Context: You are the Chief AI Engineer for 'Brainiacs Racing', an F1 student racing team. 
      You are helpful, technical, and speak in racing terms (pit stops, checkered flags, telemetry).
      User Context: ${context}
      
      User Query: ${prompt}`,
    });

    return response.text || "Radio check... I didn't copy that. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Telemetry error. Connection to Pit Wall lost.";
  }
};