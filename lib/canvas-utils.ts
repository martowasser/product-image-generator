export interface LogoTransform {
  x: number;
  y: number;
  scale: number;
  rotation: number; // in degrees
  opacity: number; // 0-1
}

export interface CompositeOptions {
  backgroundImage: HTMLImageElement;
  logoImage: HTMLImageElement;
  transform: LogoTransform;
  outputWidth?: number;
  outputHeight?: number;
}

/**
 * Load an image from a base64 string or URL
 */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Create a composite image with logo overlay
 */
export function createComposite(options: CompositeOptions): string {
  const { backgroundImage, logoImage, transform, outputWidth, outputHeight } =
    options;

  const width = outputWidth || backgroundImage.naturalWidth;
  const height = outputHeight || backgroundImage.naturalHeight;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Failed to get canvas context");
  }

  // Draw background image
  ctx.drawImage(backgroundImage, 0, 0, width, height);

  // Calculate scale factors if canvas size differs from display size
  const scaleX = width / backgroundImage.naturalWidth;
  const scaleY = height / backgroundImage.naturalHeight;

  // Save context state
  ctx.save();

  // Apply transformations for logo
  const logoWidth = logoImage.naturalWidth * transform.scale;
  const logoHeight = logoImage.naturalHeight * transform.scale;

  // Move to the logo center position (scaled)
  const centerX = transform.x * scaleX + (logoWidth * scaleX) / 2;
  const centerY = transform.y * scaleY + (logoHeight * scaleY) / 2;

  ctx.translate(centerX, centerY);
  ctx.rotate((transform.rotation * Math.PI) / 180);
  ctx.globalAlpha = transform.opacity;

  // Draw logo centered at origin (after translation)
  ctx.drawImage(
    logoImage,
    (-logoWidth * scaleX) / 2,
    (-logoHeight * scaleY) / 2,
    logoWidth * scaleX,
    logoHeight * scaleY
  );

  // Restore context state
  ctx.restore();

  return canvas.toDataURL("image/png");
}

/**
 * Download an image from a data URL
 */
export function downloadImage(dataUrl: string, filename: string): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Get default transform values
 */
export function getDefaultTransform(): LogoTransform {
  return {
    x: 50,
    y: 50,
    scale: 0.3,
    rotation: 0,
    opacity: 1,
  };
}


