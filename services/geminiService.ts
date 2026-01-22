
import { GoogleGenAI, Type } from "@google/genai";
import { Question, QuestionType } from "../types";

const API_KEY = process.env.API_KEY || "";

export const generateQuestions = async (topic: string, count: number = 5): Promise<Question[]> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate an educational assessment with ${count} questions about: "${topic}". 
    Ensure a mix of difficulty levels. Provide clear explanations for correct answers.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "The question text" },
            type: { type: Type.STRING, description: "The type of question: 'multiple-choice', 'text', or 'boolean'" },
            options: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  text: { type: Type.STRING }
                },
                required: ["id", "text"]
              }
            },
            correctAnswer: { type: Type.STRING, description: "The ID of the correct option or the correct text/boolean value" },
            explanation: { type: Type.STRING, description: "Why this answer is correct" }
          },
          required: ["text", "type", "correctAnswer"]
        }
      }
    }
  });

  try {
    const rawJson = JSON.parse(response.text || "[]");
    return rawJson.map((q: any, index: number) => ({
      ...q,
      id: `q-${Date.now()}-${index}`
    }));
  } catch (error) {
    console.error("Failed to parse AI response:", error);
    return [];
  }
};

export const analyzeResults = async (assessmentTitle: string, userAnswers: any[], questions: Question[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  const prompt = `
    Analyze the following assessment results for "${assessmentTitle}".
    Questions and Correct Answers: ${JSON.stringify(questions)}
    User Responses: ${JSON.stringify(userAnswers)}
    
    Provide a concise summary of the performance, identify strong areas, and suggest specific topics for improvement.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt
  });

  return response.text || "No analysis available.";
};
