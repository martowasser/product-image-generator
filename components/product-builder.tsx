"use client";

import { useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LogoEditor } from "@/components/logo-editor";
import { PreviewModal } from "@/components/preview-modal";
import { GeneratedImages } from "@/types";
import { LogoTransform, createComposite, loadImage } from "@/lib/canvas-utils";

interface ProductBuilderProps {
  images: GeneratedImages;
  onReset: () => void;
}

type EditingImage = "front" | "back" | null;

interface CompositeData {
  backgroundImg: HTMLImageElement;
  logoImg: HTMLImageElement;
  transform: LogoTransform;
  type: "front" | "back";
}

export function ProductBuilder({ images, onReset }: ProductBuilderProps) {
  const [editingImage, setEditingImage] = useState<EditingImage>(null);
  const [compositeData, setCompositeData] = useState<CompositeData | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [completedEdits, setCompletedEdits] = useState<{
    front?: string;
    back?: string;
  }>({});

  const frontImageSrc = `data:image/png;base64,${images.frontImage}`;
  const backImageSrc = `data:image/png;base64,${images.backImage}`;

  const handleSelectImage = useCallback((type: "front" | "back") => {
    setEditingImage(type);
  }, []);

  const handleBackToSelection = useCallback(() => {
    setEditingImage(null);
  }, []);

  const handleCompositeReady = useCallback(
    (
      backgroundImg: HTMLImageElement,
      logoImg: HTMLImageElement,
      transform: LogoTransform
    ) => {
      if (!editingImage) return;
      setCompositeData({
        backgroundImg,
        logoImg,
        transform,
        type: editingImage,
      });
      setShowPreview(true);
    },
    [editingImage]
  );

  const handleConfirmComposite = useCallback(() => {
    if (!compositeData) return;

    const compositeUrl = createComposite({
      backgroundImage: compositeData.backgroundImg,
      logoImage: compositeData.logoImg,
      transform: compositeData.transform,
    });

    setCompletedEdits((prev) => ({
      ...prev,
      [compositeData.type]: compositeUrl,
    }));

    setShowPreview(false);
    setCompositeData(null);
    setEditingImage(null);
  }, [compositeData]);

  const handleClosePreview = useCallback(() => {
    setShowPreview(false);
  }, []);

  // If editing an image, show the logo editor
  if (editingImage) {
    const imageSrc =
      completedEdits[editingImage] ||
      (editingImage === "front" ? frontImageSrc : backImageSrc);

    return (
      <>
        <LogoEditor
          backgroundImageSrc={imageSrc}
          onCompositeReady={handleCompositeReady}
          onBack={handleBackToSelection}
        />
        {showPreview && compositeData && (
          <PreviewModal
            backgroundImage={compositeData.backgroundImg}
            logoImage={compositeData.logoImg}
            transform={compositeData.transform}
            imageType={compositeData.type}
            onConfirm={handleConfirmComposite}
            onClose={handleClosePreview}
          />
        )}
      </>
    );
  }

  // Image selection view
  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Product Builder
        </h2>
        <p className="text-muted-foreground">
          Select an image to add your logo
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Front View Card */}
        <Card
          className={`overflow-hidden cursor-pointer transition-all hover:ring-2 hover:ring-primary/50 ${
            completedEdits.front ? "ring-2 ring-green-500/50" : ""
          }`}
          onClick={() => handleSelectImage("front")}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-medium flex items-center justify-between">
              Front View
              {completedEdits.front && (
                <span className="text-xs bg-green-500/20 text-green-600 px-2 py-1 rounded-full">
                  Logo Added
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="relative bg-white rounded-lg overflow-hidden">
              <img
                src={completedEdits.front || frontImageSrc}
                alt="Product front view"
                className="w-full h-48 object-contain"
              />
              <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center">
                <span className="opacity-0 hover:opacity-100 text-white bg-black/50 px-4 py-2 rounded-lg transition-opacity">
                  {completedEdits.front ? "Edit Logo" : "Add Logo"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Back View Card */}
        <Card
          className={`overflow-hidden cursor-pointer transition-all hover:ring-2 hover:ring-primary/50 ${
            completedEdits.back ? "ring-2 ring-green-500/50" : ""
          }`}
          onClick={() => handleSelectImage("back")}
        >
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-medium flex items-center justify-between">
              Back View
              {completedEdits.back && (
                <span className="text-xs bg-green-500/20 text-green-600 px-2 py-1 rounded-full">
                  Logo Added
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="relative bg-white rounded-lg overflow-hidden">
              <img
                src={completedEdits.back || backImageSrc}
                alt="Product back view"
                className="w-full h-48 object-contain"
              />
              <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition-colors flex items-center justify-center">
                <span className="opacity-0 hover:opacity-100 text-white bg-black/50 px-4 py-2 rounded-lg transition-opacity">
                  {completedEdits.back ? "Edit Logo" : "Add Logo"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        {(completedEdits.front || completedEdits.back) && (
          <DownloadButtons
            frontImage={completedEdits.front}
            backImage={completedEdits.back}
          />
        )}
        <button
          onClick={onReset}
          className="px-6 py-3 text-muted-foreground hover:text-foreground border border-muted-foreground/20 rounded-lg hover:bg-muted/30 transition-colors"
        >
          Start Over with New Product
        </button>
      </div>
    </div>
  );
}

// Separate component for download buttons
function DownloadButtons({
  frontImage,
  backImage,
}: {
  frontImage?: string;
  backImage?: string;
}) {
  const handleDownload = (dataUrl: string, filename: string) => {
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex gap-2">
      {frontImage && (
        <button
          onClick={() => handleDownload(frontImage, "product-front-with-logo.png")}
          className="px-4 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Download Front
        </button>
      )}
      {backImage && (
        <button
          onClick={() => handleDownload(backImage, "product-back-with-logo.png")}
          className="px-4 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors flex items-center gap-2"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
            />
          </svg>
          Download Back
        </button>
      )}
    </div>
  );
}


