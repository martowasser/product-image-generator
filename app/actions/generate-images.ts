"use server";

import { imageModel } from "@/lib/gemini";
import { GenerationResult } from "@/types";

const FRONT_PROMPT = `Based on this product image, generate a NEW professional product photograph showing the FRONT view of this exact product.

Requirements:
- Pure white background (#FFFFFF)
- Professional studio lighting with soft, even illumination
- Subtle shadows for depth
- High-quality commercial product photography style
- Product should be centered and clearly visible
- The product should appear as if photographed in a professional studio
- Maintain the product's actual colors and details
- Show the front/main view perspective

Generate only the image, no text.`;

const BACK_PROMPT = `Based on this product image, generate a NEW professional product photograph showing the BACK view of this exact product.

Requirements:
- Pure white background (#FFFFFF)
- Professional studio lighting with soft, even illumination
- Subtle shadows for depth
- High-quality commercial product photography style
- Product should be centered and clearly visible
- The product should appear as if photographed in a professional studio
- Maintain the product's actual colors and details
- Show the back/rear view perspective

Generate only the image, no text.`;

async function generateSingleImage(
  base64Image: string,
  mimeType: string,
  prompt: string
): Promise<string | null> {
  try {
    const result = await imageModel.generateContent([
      {
        inlineData: {
          data: base64Image,
          mimeType: mimeType,
        },
      },
      prompt,
    ]);

    const response = result.response;
    const candidates = response.candidates;

    if (!candidates || candidates.length === 0) {
      console.error("No candidates in response");
      return null;
    }

    const parts = candidates[0].content?.parts;
    if (!parts) {
      console.error("No parts in candidate");
      return null;
    }

    // Find the image part in the response
    for (const part of parts) {
      if (part.inlineData?.data) {
        return part.inlineData.data;
      }
    }

    console.error("No image data found in response parts");
    return null;
  } catch (error) {
    console.error("Image generation error:", error);
    return null;
  }
}

export async function generateProductImages(
  base64Image: string,
  mimeType: string
): Promise<GenerationResult> {
  try {
    // Generate both images in parallel
    const [frontImage, backImage] = await Promise.all([
      generateSingleImage(base64Image, mimeType, FRONT_PROMPT),
      generateSingleImage(base64Image, mimeType, BACK_PROMPT),
    ]);

    if (!frontImage || !backImage) {
      return {
        success: false,
        error: "Failed to generate one or both images. Please try again.",
      };
    }

    return {
      success: true,
      images: {
        frontImage,
        backImage,
      },
    };
  } catch (error) {
    console.error("Generation error:", error);
    return {
      success: false,
      error:
        error instanceof Error ? error.message : "Unknown generation error",
    };
  }
}


