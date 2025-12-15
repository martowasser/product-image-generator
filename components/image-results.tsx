"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GeneratedImages } from "@/types";

interface ImageResultsProps {
  images: GeneratedImages;
  onReset: () => void;
}

export function ImageResults({ images, onReset }: ImageResultsProps) {
  const downloadImage = (base64: string, filename: string) => {
    const link = document.createElement("a");
    link.href = `data:image/png;base64,${base64}`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-foreground mb-2">
          Generated Product Images
        </h2>
        <p className="text-muted-foreground">
          Professional studio shots with white background
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Front View */}
        <Card className="overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-medium">Front View</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="relative bg-white rounded-lg overflow-hidden mb-4">
              <img
                src={`data:image/png;base64,${images.frontImage}`}
                alt="Product front view"
                className="w-full h-64 object-contain"
              />
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => downloadImage(images.frontImage, "product-front.png")}
            >
              <svg
                className="w-4 h-4 mr-2"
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
              Download Front View
            </Button>
          </CardContent>
        </Card>

        {/* Back View */}
        <Card className="overflow-hidden">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-medium">Back View</CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="relative bg-white rounded-lg overflow-hidden mb-4">
              <img
                src={`data:image/png;base64,${images.backImage}`}
                alt="Product back view"
                className="w-full h-64 object-contain"
              />
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => downloadImage(images.backImage, "product-back.png")}
            >
              <svg
                className="w-4 h-4 mr-2"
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
              Download Back View
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center">
        <Button onClick={onReset} variant="secondary" size="lg">
          Upload Another Product
        </Button>
      </div>
    </div>
  );
}


