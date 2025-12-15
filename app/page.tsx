"use client";

import { useState, useCallback } from "react";
import { ImageUploader } from "@/components/image-uploader";
import { ProductBuilder } from "@/components/product-builder";
import { ProcessingStatus } from "@/components/processing-status";
import { validateImage } from "@/app/actions/validate-image";
import { generateProductImages } from "@/app/actions/generate-images";
import { ProcessingState, GeneratedImages } from "@/types";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [processingState, setProcessingState] = useState<ProcessingState>({
    status: "idle",
    message: "",
  });
  const [generatedImages, setGeneratedImages] =
    useState<GeneratedImages | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleImageSelect = useCallback(
    async (file: File, base64: string, mimeType: string) => {
      setErrorMessage(null);
      setGeneratedImages(null);

      // Step 1: Validate the image
      setProcessingState({
        status: "validating",
        message: "Validating your product image...",
      });

      const validationResult = await validateImage(base64, mimeType);

      if (!validationResult.isValid) {
        setProcessingState({
          status: "error",
          message: "Invalid image",
        });
        setErrorMessage(
          validationResult.reason ||
            "This doesn't appear to be a valid product image."
        );
        return;
      }

      // Step 2: Generate the images
      setProcessingState({
        status: "generating",
        message: `Generating studio shots for: ${validationResult.productDescription || "your product"}`,
      });

      const generationResult = await generateProductImages(base64, mimeType);

      if (!generationResult.success || !generationResult.images) {
        setProcessingState({
          status: "error",
          message: "Generation failed",
        });
        setErrorMessage(
          generationResult.error ||
            "Failed to generate images. Please try again."
        );
        return;
      }

      // Step 3: Show product builder
      setGeneratedImages(generationResult.images);
      setProcessingState({
        status: "complete",
        message: "Images generated successfully!",
      });
    },
    []
  );

  const handleReset = useCallback(() => {
    setProcessingState({
      status: "idle",
      message: "",
    });
    setGeneratedImages(null);
    setErrorMessage(null);
  }, []);

  const isProcessing =
    processingState.status === "validating" ||
    processingState.status === "generating";

  return (
    <main className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-3 tracking-tight">
            Product Image Studio
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            {processingState.status === "complete" && generatedImages
              ? "Add your logo to the generated product images"
              : "Upload a product image and get professional front and back views with studio lighting and white background"}
          </p>
        </div>

        {/* Main content */}
        <div className={processingState.status === "complete" && generatedImages ? "max-w-5xl mx-auto" : "max-w-4xl mx-auto"}>
          {processingState.status === "complete" && generatedImages ? (
            <ProductBuilder images={generatedImages} onReset={handleReset} />
          ) : isProcessing ? (
            <ProcessingStatus state={processingState} />
          ) : (
            <div className="space-y-6">
              <ImageUploader
                onImageSelect={handleImageSelect}
                isProcessing={isProcessing}
              />

              {/* Error display */}
              {errorMessage && (
                <div className="max-w-xl mx-auto">
                  <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                    <div className="flex items-start gap-3">
                      <svg
                        className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      <div>
                        <p className="text-sm font-medium text-destructive">
                          {processingState.message}
                        </p>
                        <p className="text-sm text-destructive/80 mt-1">
                          {errorMessage}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-4"
                      onClick={handleReset}
                    >
                      Try Again
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="text-center mt-16 text-sm text-muted-foreground">
          <p>Powered by Gemini 2.0 Flash (Nano Banana)</p>
        </div>
      </div>
    </main>
  );
}
