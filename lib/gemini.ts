import {
  GoogleGenerativeAI,
  GenerationConfig,
} from "@google/generative-ai";

if (!process.env.GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable is not set");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// For validation (vision) - uses text model with image input
export const visionModel = genAI.getGenerativeModel({
  model: "gemini-2.0-flash",
});

// Extended config type to include responseModalities (supported by API but not yet in SDK types)
interface ExtendedGenerationConfig extends GenerationConfig {
  responseModalities?: string[];
}

// For image generation - requires responseModalities config
// Using gemini-2.0-flash-exp which supports native image generation
export const imageModel = genAI.getGenerativeModel({
  model: "gemini-2.0-flash-exp",
  generationConfig: {
    responseModalities: ["image", "text"],
  } as ExtendedGenerationConfig,
});

export { genAI };

