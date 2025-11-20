import { GoogleGenAI, Type, Schema, Chat } from "@google/genai";
import { StudyMode, Flashcard, QuizQuestion, SummaryData } from "../types";

// Initialize the client
// NOTE: We strictly use process.env.API_KEY as per system instructions
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash';

/**
 * Helper to define the response schema based on the selected mode.
 */
const getSchemaForMode = (mode: StudyMode): Schema => {
  switch (mode) {
    case StudyMode.FLASHCARDS:
      return {
        type: Type.OBJECT,
        properties: {
          flashcards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                front: { type: Type.STRING, description: "The question or term on the front of the card" },
                back: { type: Type.STRING, description: "The answer or definition on the back of the card" }
              },
              required: ["front", "back"]
            }
          }
        },
        required: ["flashcards"]
      };

    case StudyMode.QUIZ:
      return {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING },
                  description: "Provide exactly 4 options"
                },
                correctIndex: { type: Type.INTEGER, description: "The zero-based index of the correct option" },
                explanation: { type: Type.STRING, description: "Why this is the correct answer" }
              },
              required: ["question", "options", "correctIndex", "explanation"]
            }
          }
        },
        required: ["questions"]
      };

    case StudyMode.SUMMARY:
      return {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "A concise title for the material" },
          summary: { type: Type.STRING, description: "A comprehensive summary of the content" },
          keyPoints: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "List of 3-5 distinct key takeaways"
          }
        },
        required: ["title", "summary", "keyPoints"]
      };
      
    default:
      return { type: Type.OBJECT, properties: {} };
  }
};

/**
 * Helper to get system instructions based on mode.
 */
const getPromptForMode = (mode: StudyMode): string => {
  switch (mode) {
    case StudyMode.FLASHCARDS:
      return "Analyze the provided image and generate 5-10 high-quality active recall flashcards. Focus on key definitions, dates, formulas, or concepts.";
    case StudyMode.QUIZ:
      return "Create a multiple-choice quiz with 5 questions based on the image content. Ensure options are plausible but only one is strictly correct.";
    case StudyMode.SUMMARY:
      return "Summarize the educational content in the image. Be professional, academic, and concise.";
    default:
      return "Analyze the image.";
  }
};

/**
 * Clean Base64 string and extract MIME type safely.
 */
const processBase64 = (base64Image: string) => {
  const mimeMatch = base64Image.match(/^data:(image\/\w+);base64,/);
  const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  
  // Robustly remove the data URL prefix
  const base64Data = base64Image.includes('base64,') 
    ? base64Image.split('base64,')[1] 
    : base64Image;

  return { mimeType, base64Data };
};

export const generateStudyContent = async (base64Image: string, mode: StudyMode) => {
  try {
    if (!process.env.API_KEY) throw new Error("API Key is missing. Please check your settings.");

    const { mimeType, base64Data } = processBase64(base64Image);
    const schema = getSchemaForMode(mode);
    const prompt = getPromptForMode(mode);

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType, data: base64Data } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.4, 
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response generated from AI.");

    // Clean markdown code blocks if present
    const cleanText = text.replace(/```json|```/g, '').trim();
    const json = JSON.parse(cleanText);
    
    // Normalize return based on structure
    if (mode === StudyMode.FLASHCARDS) return json.flashcards;
    if (mode === StudyMode.QUIZ) return json.questions;
    return json;

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate content");
  }
};

/**
 * Creates a chat session initialized with the image context.
 */
export const createChatSession = async (base64Image: string): Promise<Chat> => {
  try {
    if (!process.env.API_KEY) throw new Error("API Key is missing");

    // 1. Initialize the chat with a specific persona
    const chat = ai.chats.create({
      model: MODEL_NAME,
      config: {
        systemInstruction: "You are a helpful and knowledgeable study assistant. The user has uploaded a study material (image). Your goal is to answer their questions, clarify doubts, and help them understand the content deeply. Be encouraging, concise, and accurate."
      }
    });

    // 2. Prepare the image data
    const { mimeType, base64Data } = processBase64(base64Image);

    // 3. Send the image as the hidden first message to set context
    await chat.sendMessage({
      message: [
        { inlineData: { mimeType: mimeType, data: base64Data } },
        { text: "Here is the study material. Please analyze it and confirm you are ready to answer questions about it." }
      ]
    });

    return chat;
  } catch (error: any) {
    console.error("Chat Initialization Error:", error);
    
    if (error.message?.includes('API key')) {
      throw new Error("Invalid API key. Please check your configuration.");
    } else if (error.message?.includes('429')) {
      throw new Error("API quota exceeded. Please try again later.");
    }
    
    throw error;
  }
};