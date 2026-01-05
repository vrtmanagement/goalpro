
import { GoogleGenAI, Type } from "@google/genai";
import { TaskStatus } from "../types";

export class GeminiService {
  static async generateProjectTasks(
    projectName: string, 
    description: string, 
    count: number = 5, 
    targetStatus: TaskStatus = 'todo'
  ) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Project Name: ${projectName}\nDescription: ${description}\n\nGenerate exactly ${count} essential tasks to execute this project. Each task should be relevant to a high-performance entrepreneur. Set the status of all generated tasks to '${targetStatus}'.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                status: { type: Type.STRING, description: `Must be exactly '${targetStatus}'` },
                priority: { type: Type.STRING, description: "Must be 'low', 'medium', or 'high'" },
                description: { type: Type.STRING }
              },
              required: ["title", "status", "priority"]
            }
          }
        }
      });
      return JSON.parse(response.text || '[]');
    } catch (error) {
      console.error("Gemini Project Generation Error:", error);
      return [];
    }
  }

  static async getPlanningAdvice(prompt: string, context: string) {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: `Context: ${context}\n\nTask: ${prompt}`,
        config: {
          thinkingConfig: { thinkingBudget: 32768 },
          systemInstruction: "You are a world-class executive productivity coach. Help the user refine their yearly, monthly, and weekly goals. Be concise, strategic, and focused on high-impact results."
        }
      });
      return response.text;
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "Unable to get advice right now. Please try again later.";
    }
  }
}
