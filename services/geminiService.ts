import { GoogleGenAI } from "@google/genai";

// Fix: Initialize GoogleGenAI client according to guidelines, using process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getChatbotResponse = async (message: string): Promise<string> => {
  // Fix: Removed check for API key, assuming it is provided by the environment as per guidelines.
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `You are a helpful assistant for a task management app called TaskMaster AI. Keep your answers concise and friendly. User question: "${message}"`,
    });
    return response.text;
  } catch (error) {
    console.error("Error fetching chatbot response:", error);
    return "Sorry, I'm having trouble connecting to the AI service right now.";
  }
};


export const generateTaskDescription = async (title: string): Promise<string> => {
  // Fix: Removed check for API key, assuming it is provided by the environment as per guidelines.
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: `Generate a detailed, professional task description for the following task title: "${title}". The description should be a single paragraph, clear, actionable, and ready to be used in a task management system. Do not include the title in the response.`,
        config: {
            temperature: 0.7,
            maxOutputTokens: 250,
        }
    });
    return response.text;
  } catch (error)
  {
    console.error("Error generating task description:", error);
    return "Failed to generate description. Please check the console for more details.";
  }
};
