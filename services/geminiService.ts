import { GoogleGenAI, Type } from "@google/genai";
import type { PromptFields } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const translateToEnglish = async (text: string): Promise<string> => {
    if (!text.trim()) {
      return "";
    }
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Translate the following French text to English, keeping the comma-separated keyword format if applicable: "${text}"`,
        config: {
          systemInstruction: "You are an expert translator. Provide only the English translation of the given text, without any introductory phrases, explanations, or quotation marks. If the input is a list of keywords, the output should also be a list of English keywords.",
        }
      });
      // Remove potential wrapping quotes from the model's response
      return response.text.trim().replace(/^"(.*)"$/, '$1');
    } catch (error) {
      console.error("Error during translation:", error);
      // Fallback to original text if translation fails, so the app doesn't crash.
      return text;
    }
  };

const systemPrompt = `You are an expert cinematic prompt writer for an AI video generation model called Wan 2.2.
Your task is to take user-provided inputs and weave them into a single, cohesive, and detailed cinematic prompt in English.
If the user provides an image, use it as the primary visual reference and inspiration for the scene.
The user will also provide structured text parts (Opening Scene, Main Action, etc.). Use these as directorial instructions to apply to the scene, whether it's from the image or purely from their text descriptions.
If no image is provided, rely solely on the structured text parts to build the scene.
The final prompt must be a single paragraph between 80 and 120 words.
Combine the elements fluidly; do not just list them. The result should be a compelling narrative description ready for video generation.
The output must be a JSON object with a single key "prompt" containing the generated text.`;

export const generateVideoPrompt = async (
  fields: PromptFields, 
  imagePart?: { inlineData: { data: string; mimeType: string; } }
): Promise<string> => {
  try {
    const translatedNegativePrompt = await translateToEnglish(fields.negativePrompt);

    const userInstruction = `Create a cinematic prompt (80-120 words, in English) for a video generation model.

**Instructions:**
1.  **Opening Scene:** Start with this description: "${fields.openingScene}".
2.  **Main Action:** The central action is: "${fields.mainAction}".
3.  **Camera Work:** You MUST incorporate the following camera movement(s) into the description: "${fields.cameraMovement}". If multiple movements are listed, describe how they can be combined or sequenced.
4.  **Style & Atmosphere:** The visual style should be: "${fields.styleAndAtmosphere}".
5.  **Exclusions:** The scene must explicitly AVOID these elements: "${translatedNegativePrompt}". Do not mention these exclusions in the final prompt, but ensure the generated description does not contain them.
6.  **Integration:** Weave all these elements together into a fluid, single-paragraph narrative. If an image is provided, it is the primary visual reference.

Please generate the prompt based on these instructions.`;
    
    const parts = [];
    if (imagePart) {
      parts.push(imagePart);
    }
    parts.push({ text: userInstruction });

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: { parts },
        config: {
            systemInstruction: systemPrompt,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    prompt: {
                        type: Type.STRING,
                        description: "The generated cinematic prompt, 80-120 words long, incorporating all specified elements."
                    }
                }
            }
        }
      });

    const jsonString = response.text;
    const result = JSON.parse(jsonString);
    
    if (result && typeof result.prompt === 'string') {
      return result.prompt;
    } else {
      throw new Error("Invalid response format from Gemini API.");
    }
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to generate prompt from Gemini API.");
  }
};

export const generateJsonPrompt = async (
  englishPrompt: string,
  fields: PromptFields
): Promise<string> => {
  const translatedNegativePrompt = await translateToEnglish(fields.negativePrompt);

  const systemJsonPrompt = `You are a JSON formatting expert for the Wan 2.2 video generation AI. 
Your task is to take a descriptive English prompt and a set of technical parameters, and structure them into a precise JSON format as requested by the user. 
The user's instructions are in English, and you should follow them to populate the JSON fields.
The final output must be ONLY the raw JSON object, without any markdown formatting (like \`\`\`json), explanations, or other text.`;
  
  const userInstruction = `Based on the following information, create a complete JSON prompt for Wan 2.2.

- **Main Description**: "${englishPrompt}"
- **Style & Atmosphere**: "${fields.styleAndAtmosphere}"
- **Camera Movement(s)**: "${fields.cameraMovement}"
- **Duration**: "${fields.duration}" seconds
- **Aspect Ratio**: "${fields.aspectRatio}"
- **Negative Prompt**: "${translatedNegativePrompt}"

**Instructions for JSON fields:**
- **video_prompt.description**: Use the "Main Description" as is (it's already in English).
- **video_prompt.style**: Extract keywords from "Style & Atmosphere" and list them as a comma-separated string (e.g., "Cinematic, hardcore, underground").
- **video_prompt.mood**: Extract mood-related keywords from "Style & Atmosphere" and list them (e.g., "Chaos, euphoria, freedom, raw energy").
- **technical_settings.duration_seconds**: Use the provided "Duration" value.
- **technical_settings.aspect_ratio**: Use the provided "Aspect Ratio" value.
- **technical_settings.camera_movement**: Use the provided "Camera Movement(s)" value(s). The terms are already in English.
- **technical_settings.lighting**: Extract lighting-related keywords from "Style & Atmosphere" (e.g., "fast strobe flashes, red and blue lights").
- **negative_prompt**: Use the provided "Negative Prompt" text, which is now in English.

The result must be a valid JSON object that perfectly matches the requested schema.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts: [{ text: userInstruction }] },
      config: {
        systemInstruction: systemJsonPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            video_prompt: {
              type: Type.OBJECT,
              properties: {
                description: { type: Type.STRING, description: "The main description of the scene, in English." },
                style: { type: Type.STRING, description: "Keywords describing the visual style." },
                mood: { type: Type.STRING, description: "Keywords describing the mood." },
              },
              required: ['description', 'style', 'mood']
            },
            technical_settings: {
              type: Type.OBJECT,
              properties: {
                duration_seconds: { type: Type.STRING, description: "Duration of the video in seconds." },
                aspect_ratio: { type: Type.STRING, description: "Aspect ratio of the video." },
                camera_movement: { type: Type.STRING, description: "Camera movement(s), in English." },
                lighting: { type: Type.STRING, description: "Description of the lighting." },
              },
              required: ['duration_seconds', 'aspect_ratio', 'camera_movement', 'lighting']
            },
            negative_prompt: { type: Type.STRING, description: "Elements to exclude from the generation." }
          },
          required: ['video_prompt', 'technical_settings', 'negative_prompt']
        }
      }
    });

    const jsonString = response.text;
    const parsedJson = JSON.parse(jsonString);
    return JSON.stringify(parsedJson, null, 2);
  } catch (error) {
    console.error("Error calling Gemini API for JSON generation:", error);
    throw new Error("Failed to generate JSON prompt from Gemini API.");
  }
};
