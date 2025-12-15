"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ImageUploaderProps {
  onImageSelect: (file: File, base64: string, mimeType: string) => void;
  isProcessing: boolean;
}

export function ImageUploader({
  onImageSelect,
  isProcessing,
}: ImageUploaderProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      setError(null);

      // Validate file type
      const validTypes = ["image/jpeg", "image/png", "image/webp"];
      if (!validTypes.includes(file.type)) {
        setError("Please upload a JPG, PNG, or WebP image");
        return;
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        setError("Image must be less than 10MB");
        return;
      }

      // Read file as base64
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setPreview(result);

        // Extract base64 data (remove data URL prefix)
        const base64 = result.split(",")[1];
        onImageSelect(file, base64, file.type);
      };
      reader.onerror = () => {
        setError("Failed to read the image file");
      };
      reader.readAsDataURL(file);
    },
    [onImageSelect]
  );

  // Handle paste events
  const handlePaste = useCallback(
    (e: ClipboardEvent) => {
      if (isProcessing || preview) return;

      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith("image/")) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) {
            processFile(file);
          }
          break;
        }
      }
    },
    [processFile, isProcessing, preview]
  );

  // Add global paste listener
  useEffect(() => {
    document.addEventListener("paste", handlePaste);
    return () => {
      document.removeEventListener("paste", handlePaste);
    };
  }, [handlePaste]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        processFile(files[0]);
      }
    },
    [processFile]
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        processFile(files[0]);
      }
    },
    [processFile]
  );

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const clearImage = useCallback(() => {
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  return (
    <div className="w-full max-w-xl mx-auto">
      <Card
        className={`relative overflow-hidden transition-all duration-300 ${
          isDragging
            ? "border-primary border-2 bg-primary/5"
            : "border-dashed border-2 border-muted-foreground/25 hover:border-muted-foreground/50"
        } ${isProcessing ? "opacity-50 pointer-events-none" : ""}`}
      >
        <CardContent className="p-0">
          {preview ? (
            <div className="relative">
              <img
                src={preview}
                alt="Product preview"
                className="w-full h-64 object-contain bg-muted/30"
              />
              {!isProcessing && (
                <Button
                  variant="secondary"
                  size="sm"
                  className="absolute top-3 right-3"
                  onClick={clearImage}
                >
                  Change Image
                </Button>
              )}
            </div>
          ) : (
            <div
              className="flex flex-col items-center justify-center h-64 cursor-pointer p-8"
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={handleClick}
            >
              <div className="w-16 h-16 mb-4 rounded-full bg-muted flex items-center justify-center">
                <svg
                  className="w-8 h-8 text-muted-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <p className="text-lg font-medium text-foreground mb-1">
                Upload your product image
              </p>
              <p className="text-sm text-muted-foreground text-center">
                Drag and drop, click to browse, or paste from clipboard
              </p>
              <p className="text-xs text-muted-foreground mt-2">
                JPG, PNG, or WebP (max 10MB)
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {error && (
        <p className="text-sm text-destructive mt-3 text-center">{error}</p>
      )}

      <Input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}

