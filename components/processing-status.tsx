"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { ProcessingState } from "@/types";

interface ProcessingStatusProps {
  state: ProcessingState;
}

export function ProcessingStatus({ state }: ProcessingStatusProps) {
  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="flex flex-col items-center justify-center p-8 space-y-6">
        {/* Animated loading indicator */}
        <div className="relative">
          <div className="w-16 h-16 rounded-full border-4 border-muted animate-pulse" />
          <div className="absolute inset-0 flex items-center justify-center">
            {state.status === "validating" && (
              <svg
                className="w-8 h-8 text-primary animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            )}
            {state.status === "generating" && (
              <svg
                className="w-8 h-8 text-primary"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            )}
          </div>
        </div>

        {/* Status message */}
        <div className="text-center space-y-2">
          <p className="text-lg font-medium text-foreground">{state.message}</p>
          {state.status === "validating" && (
            <p className="text-sm text-muted-foreground">
              Analyzing your product image...
            </p>
          )}
          {state.status === "generating" && (
            <p className="text-sm text-muted-foreground">
              Creating professional studio shots...
            </p>
          )}
        </div>

        {/* Skeleton preview for generation */}
        {state.status === "generating" && (
          <div className="grid grid-cols-2 gap-4 w-full mt-4">
            <div className="space-y-2">
              <Skeleton className="w-full h-32 rounded-lg" />
              <Skeleton className="w-20 h-4 mx-auto" />
            </div>
            <div className="space-y-2">
              <Skeleton className="w-full h-32 rounded-lg" />
              <Skeleton className="w-20 h-4 mx-auto" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


