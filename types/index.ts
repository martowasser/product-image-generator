export interface ValidationResult {
  isValid: boolean;
  reason: string;
  productDescription?: string;
}

export interface GeneratedImages {
  frontImage: string;
  backImage: string;
}

export interface GenerationResult {
  success: boolean;
  images?: GeneratedImages;
  error?: string;
}

export interface ProcessingState {
  status: "idle" | "validating" | "generating" | "complete" | "error";
  message: string;
  progress?: number;
}


