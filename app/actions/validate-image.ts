"use server";

import { visionModel } from "@/lib/gemini";
import { ValidationResult } from "@/types";

const VALIDATION_PROMPT = `Analyze this image and determine if it contains a valid, recognizable physical product that could be photographed for e-commerce or commercial purposes.

A VALID product is:
- A tangible, physical object (electronics, furniture, clothing, accessories, appliances, tools, toys, food items, cosmetics, etc.)
- Something that could realistically be sold in a store or online marketplace
- Clearly visible and identifiable in the image

An INVALID image is:
- Screenshots or digital content
- Abstract art or patterns
- Text-only images or documents
- Blurry or unrecognizable images
- Landscapes, nature scenes, or architecture without a product focus
- People without a clear product context
- Inappropriate or offensive content

Respond in the following JSON format only, with no additional text:
{
  "isValid": true or false,
  "reason": "Brief explanation of why the image is valid or invalid",
  "productDescription": "If valid, a brief description of the product (e.g., 'black wireless headphones', 'wooden coffee table'). If invalid, leave empty."
}`;

export async function validateImage(
  base64Image: string,
  mimeType: string
): Promise<ValidationResult> {
  try {
    const result = await visionModel.generateContent([
      {
        inlineData: {
          data: base64Image,
          mimeType: mimeType,
        },
      },
      VALIDATION_PROMPT,
    ]);

    const response = result.response;
    const text = response.text();

    // Parse the JSON response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {
        isValid: false,
        reason: "Failed to parse validation response",
      };
    }

    const parsed = JSON.parse(jsonMatch[0]) as ValidationResult;
    return parsed;
  } catch (error) {
    console.error("Validation error:", error);
    return {
      isValid: false,
      reason:
        error instanceof Error ? error.message : "Unknown validation error",
    };
  }
}


