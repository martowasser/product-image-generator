"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { LogoTransform, getDefaultTransform } from "@/lib/canvas-utils";
import { EditorControls } from "@/components/editor-controls";

interface LogoEditorProps {
  backgroundImageSrc: string;
  onCompositeReady: (
    backgroundImg: HTMLImageElement,
    logoImg: HTMLImageElement,
    transform: LogoTransform
  ) => void;
  onBack: () => void;
}

export function LogoEditor({
  backgroundImageSrc,
  onCompositeReady,
  onBack,
}: LogoEditorProps) {
  const [logoSrc, setLogoSrc] = useState<string | null>(null);
  const [logoImage, setLogoImage] = useState<HTMLImageElement | null>(null);
  const [backgroundImage, setBackgroundImage] =
    useState<HTMLImageElement | null>(null);
  const [transform, setTransform] = useState<LogoTransform>(getDefaultTransform());
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load background image
  useEffect(() => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => setBackgroundImage(img);
    img.src = backgroundImageSrc;
  }, [backgroundImageSrc]);

  // Handle logo file upload
  const handleLogoUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const src = event.target?.result as string;
        setLogoSrc(src);

        const img = new Image();
        img.onload = () => {
          setLogoImage(img);
          // Center the logo initially
          if (containerRef.current && backgroundImage) {
            const containerRect = containerRef.current.getBoundingClientRect();
            const displayScale =
              containerRect.width / backgroundImage.naturalWidth;
            setTransform((prev) => ({
              ...prev,
              x:
                (containerRect.width / 2 - (img.naturalWidth * prev.scale) / 2) /
                displayScale,
              y:
                (containerRect.height / 2 -
                  (img.naturalHeight * prev.scale) / 2) /
                displayScale,
            }));
          }
        };
        img.src = src;
      };
      reader.readAsDataURL(file);
    },
    [backgroundImage]
  );

  // Handle paste event for logo
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith("image/")) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
              const src = event.target?.result as string;
              setLogoSrc(src);

              const img = new Image();
              img.onload = () => {
                setLogoImage(img);
                if (containerRef.current && backgroundImage) {
                  const containerRect =
                    containerRef.current.getBoundingClientRect();
                  const displayScale =
                    containerRect.width / backgroundImage.naturalWidth;
                  setTransform((prev) => ({
                    ...prev,
                    x:
                      (containerRect.width / 2 -
                        (img.naturalWidth * prev.scale) / 2) /
                      displayScale,
                    y:
                      (containerRect.height / 2 -
                        (img.naturalHeight * prev.scale) / 2) /
                      displayScale,
                  }));
                }
              };
              img.src = src;
            };
            reader.readAsDataURL(file);
          }
          break;
        }
      }
    };

    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, [backgroundImage]);

  // Calculate display dimensions
  const getDisplayDimensions = useCallback(() => {
    if (!containerRef.current || !backgroundImage) {
      return { width: 0, height: 0, scale: 1 };
    }
    const containerRect = containerRef.current.getBoundingClientRect();
    const scale = containerRect.width / backgroundImage.naturalWidth;
    return {
      width: containerRect.width,
      height: backgroundImage.naturalHeight * scale,
      scale,
    };
  }, [backgroundImage]);

  // Handle mouse down on logo
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!logoImage) return;
      e.preventDefault();
      setIsDragging(true);
      setDragStart({
        x: e.clientX - transform.x * getDisplayDimensions().scale,
        y: e.clientY - transform.y * getDisplayDimensions().scale,
      });
    },
    [logoImage, transform, getDisplayDimensions]
  );

  // Handle mouse move
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging) return;
      const displayScale = getDisplayDimensions().scale;
      setTransform((prev) => ({
        ...prev,
        x: (e.clientX - dragStart.x) / displayScale,
        y: (e.clientY - dragStart.y) / displayScale,
      }));
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, dragStart, getDisplayDimensions]);

  // Handle preview
  const handlePreview = useCallback(() => {
    if (!backgroundImage || !logoImage) return;
    onCompositeReady(backgroundImage, logoImage, transform);
  }, [backgroundImage, logoImage, transform, onCompositeReady]);

  const displayDimensions = getDisplayDimensions();

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to image selection
        </button>
        <h2 className="text-xl font-semibold">Logo Placement Editor</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Editor canvas area */}
        <div className="lg:col-span-2">
          <div
            ref={containerRef}
            className="relative bg-muted/30 rounded-lg overflow-hidden border-2 border-dashed border-muted-foreground/20"
            style={{
              aspectRatio: backgroundImage
                ? `${backgroundImage.naturalWidth} / ${backgroundImage.naturalHeight}`
                : "4/3",
            }}
          >
            {/* Background image */}
            {backgroundImage && (
              <img
                src={backgroundImageSrc}
                alt="Product"
                className="absolute inset-0 w-full h-full object-contain"
                draggable={false}
              />
            )}

            {/* Logo overlay */}
            {logoImage && logoSrc && (
              <div
                className={`absolute cursor-move ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
                style={{
                  left: transform.x * displayDimensions.scale,
                  top: transform.y * displayDimensions.scale,
                  width: logoImage.naturalWidth * transform.scale * displayDimensions.scale,
                  height: logoImage.naturalHeight * transform.scale * displayDimensions.scale,
                  transform: `rotate(${transform.rotation}deg)`,
                  opacity: transform.opacity,
                }}
                onMouseDown={handleMouseDown}
              >
                <img
                  src={logoSrc}
                  alt="Logo"
                  className="w-full h-full object-contain pointer-events-none"
                  draggable={false}
                />
                {/* Resize/rotate handles visual indicator */}
                <div className="absolute inset-0 border-2 border-primary/50 rounded pointer-events-none" />
              </div>
            )}

            {/* Upload prompt if no logo */}
            {!logoSrc && (
              <div
                className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => fileInputRef.current?.click()}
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
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                </div>
                <p className="text-lg font-medium text-foreground mb-1">
                  Upload your logo
                </p>
                <p className="text-sm text-muted-foreground">
                  Click to browse or paste from clipboard
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Controls panel */}
        <div className="space-y-6">
          {/* Logo upload button */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-3 px-4 border-2 border-dashed border-muted-foreground/30 rounded-lg hover:border-primary/50 hover:bg-muted/30 transition-colors"
            >
              {logoSrc ? "Change Logo" : "Upload Logo"}
            </button>
          </div>

          {/* Transform controls */}
          {logoImage && (
            <EditorControls
              transform={transform}
              onTransformChange={setTransform}
            />
          )}

          {/* Preview button */}
          {logoImage && (
            <button
              onClick={handlePreview}
              className="w-full py-3 px-4 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              Preview Result
            </button>
          )}
        </div>
      </div>
    </div>
  );
}


