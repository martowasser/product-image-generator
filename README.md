---
name: Product Image Generator
overview: Build a Next.js application where users upload a product image, validate it using Gemini Vision, then generate professional front and back perspective images using Gemini 2.5 Flash Image (Nano Banana Pro).
todos:
  - id: setup-nextjs
    content: Initialize Next.js 14 with TypeScript, Tailwind, and shadcn/ui
    status: completed
  - id: gemini-client
    content: Set up Google Gen AI SDK client with model configurations
    status: completed
  - id: upload-component
    content: Create image upload component with drag-and-drop and preview
    status: completed
  - id: validation-action
    content: Implement Gemini vision validation server action
    status: completed
  - id: generation-action
    content: Implement Gemini image generation server action for front/back views
    status: completed
  - id: results-display
    content: Build results page displaying generated front/back images with download
    status: completed
---

# Product Image Generator

## Architecture Overview

```mermaid
flowchart TD
    Upload[User Uploads Image] --> Validate[Gemini Vision Validation]
    Validate -->|Invalid| Error[Show Error Message]
    Validate -->|Valid Product| Generate[Gemini 2.5 Flash Image Generation]
    Generate --> Front[Front Perspective Image]
    Generate --> Back[Back Perspective Image]
    Front --> Display[Display Results Page]
    Back --> Display
```

## Tech Stack

- **Framework**: Next.js 14 (App Router + Server Actions)
- **UI**: shadcn/ui components + Tailwind CSS
- **AI SDK**: `@google/generative-ai` (Google Gen AI SDK)
- **Validation**: Gemini 2.5 Flash (vision capabilities)
- **Image Generation**: Gemini 2.5 Flash Image (`gemini-2.5-flash-preview-05-20` with image generation enabled)

## Project Structure

```
product-builder-poc/
├── app/
│   ├── page.tsx                 # Main upload page
│   ├── layout.tsx               # Root layout
│   ├── globals.css              # Global styles
│   └── actions/
│       ├── validate-image.ts    # Gemini vision validation
│       └── generate-images.ts   # Gemini image generation
├── components/
│   ├── ui/                      # shadcn components
│   ├── image-uploader.tsx       # Drag & drop upload component
│   └── image-results.tsx        # Generated images display
├── lib/
│   └── gemini.ts                # Google Gen AI client config
└── types/
    └── index.ts                 # TypeScript types
```

## Implementation Details

### Gemini API Integration

```typescript
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

// For validation (vision)
const visionModel = genAI.getGenerativeModel({ 
  model: "gemini-2.5-flash-preview-05-20" 
});

// For image generation
const imageModel = genAI.getGenerativeModel({ 
  model: "gemini-2.5-flash-preview-05-20",
  generationConfig: { responseModalities: ["image", "text"] }
});
```

### Image Generation Prompts

**Front Perspective:**

```
Based on this product image, generate a professional product photograph 
showing the FRONT view of this exact product. Use a pure white background, 
professional studio lighting with soft shadows, high-quality commercial 
product photography style. The product should be centered and clearly visible.
```

**Back Perspective:**

```
Based on this product image, generate a professional product photograph 
showing the BACK view of this exact product. Use a pure white background, 
professional studio lighting with soft shadows, high-quality commercial 
product photography style. The product should be centered and clearly visible.
```

### Validation Logic

Use Gemini's vision capabilities to analyze the uploaded image:

- Check if image contains a recognizable, tangible product
- Reject abstract images, screenshots, text-only images, or inappropriate content
- Return structured response with `isValid` boolean and `reason` string

## Implementation Steps

### 1. Project Setup

- Initialize Next.js 14 with TypeScript
- Install dependencies: `@google/generative-ai`, shadcn/ui
- Configure environment variables

### 2. Gemini Client Setup

- Create `lib/gemini.ts` with model configurations
- Handle API key validation
- Set up proper error handling for API calls

### 3. Image Upload UI

- Drag-and-drop zone using shadcn Card
- Client-side preview with FileReader
- File validation (type: jpg/png/webp, max size: 10MB)
- Loading states during processing

### 4. Validation Server Action

- Convert uploaded file to base64
- Send to Gemini with vision prompt
- Parse response for validity determination
- Return structured validation result

### 5. Image Generation Server Action

- Accept validated image as input
- Generate front perspective image
- Generate back perspective image
- Return both images as base64 or URLs

### 6. Results Display

- Two-column grid showing front/back images
- Download buttons for each
- "Upload Another" button to restart flow

## Environment Variables

```env
GEMINI_API_KEY=your_google_ai_api_key
```

Get your API key from [Google AI Studio](https://aistudio.google.com/apikey)

## UI Design

Simple, clean interface with:

- Centered upload card on homepage
- Progress indicator during validation/generation
- Side-by-side image comparison on results
- Minimal color palette (white background, subtle accents)