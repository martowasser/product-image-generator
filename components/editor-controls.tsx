"use client";

import { Slider } from "@/components/ui/slider";
import { LogoTransform } from "@/lib/canvas-utils";

interface EditorControlsProps {
  transform: LogoTransform;
  onTransformChange: (transform: LogoTransform) => void;
}

export function EditorControls({
  transform,
  onTransformChange,
}: EditorControlsProps) {
  const updateTransform = (key: keyof LogoTransform, value: number) => {
    onTransformChange({ ...transform, [key]: value });
  };

  return (
    <div className="space-y-6 p-4 bg-card rounded-lg border">
      <h3 className="font-medium text-foreground">Adjust Logo</h3>

      {/* Size */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm text-muted-foreground">Size</label>
          <span className="text-sm font-mono text-muted-foreground">
            {Math.round(transform.scale * 100)}%
          </span>
        </div>
        <Slider
          value={[transform.scale]}
          onValueChange={([value]) => updateTransform("scale", value)}
          min={0.05}
          max={2}
          step={0.01}
          className="w-full"
        />
      </div>

      {/* Rotation */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm text-muted-foreground">Rotation</label>
          <span className="text-sm font-mono text-muted-foreground">
            {Math.round(transform.rotation)}°
          </span>
        </div>
        <Slider
          value={[transform.rotation]}
          onValueChange={([value]) => updateTransform("rotation", value)}
          min={0}
          max={360}
          step={1}
          className="w-full"
        />
      </div>

      {/* Opacity */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm text-muted-foreground">Opacity</label>
          <span className="text-sm font-mono text-muted-foreground">
            {Math.round(transform.opacity * 100)}%
          </span>
        </div>
        <Slider
          value={[transform.opacity]}
          onValueChange={([value]) => updateTransform("opacity", value)}
          min={0.1}
          max={1}
          step={0.01}
          className="w-full"
        />
      </div>

      {/* Reset button */}
      <button
        onClick={() =>
          onTransformChange({
            ...transform,
            scale: 0.3,
            rotation: 0,
            opacity: 1,
          })
        }
        className="w-full py-2 text-sm text-muted-foreground hover:text-foreground border border-muted-foreground/20 rounded-lg hover:bg-muted/30 transition-colors"
      >
        Reset to Default
      </button>
    </div>
  );
}


