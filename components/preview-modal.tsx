"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { LogoTransform, createComposite, downloadImage } from "@/lib/canvas-utils";

interface PreviewModalProps {
  backgroundImage: HTMLImageElement;
  logoImage: HTMLImageElement;
  transform: LogoTransform;
  imageType: "front" | "back";
  onConfirm: () => void;
  onClose: () => void;
}

export function PreviewModal({
  backgroundImage,
  logoImage,
  transform,
  imageType,
  onConfirm,
  onClose,
}: PreviewModalProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    const url = createComposite({
      backgroundImage,
      logoImage,
      transform,
    });
    setPreviewUrl(url);
  }, [backgroundImage, logoImage, transform]);

  const handleDownload = () => {
    if (previewUrl) {
      downloadImage(previewUrl, `product-${imageType}-with-logo.png`);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Preview - {imageType === "front" ? "Front" : "Back"} View</DialogTitle>
        </DialogHeader>

        <div className="py-4">
          {previewUrl ? (
            <div className="bg-muted/30 rounded-lg overflow-hidden">
              <img
                src={previewUrl}
                alt={`Product ${imageType} preview`}
                className="w-full h-auto max-h-[60vh] object-contain"
              />
            </div>
          ) : (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-2 border-primary border-t-transparent" />
            </div>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button variant="outline" onClick={onClose}>
            Continue Editing
          </Button>
          <Button variant="outline" onClick={handleDownload}>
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
            Download
          </Button>
          <Button onClick={onConfirm}>
            Confirm & Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


