import React from "react";
import { cn } from "@/lib/utils";

interface OrnamentalBorderProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "corner" | "full" | "simple";
}

export function OrnamentalBorder({ className, variant = "simple", children, ...props }: OrnamentalBorderProps) {
  return (
    <div className={cn("relative p-1", className)} {...props}>
      {/* Top Left */}
      <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-accent rounded-tl-lg pointer-events-none opacity-60" />
      {/* Top Right */}
      <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-accent rounded-tr-lg pointer-events-none opacity-60" />
      {/* Bottom Left */}
      <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-accent rounded-bl-lg pointer-events-none opacity-60" />
      {/* Bottom Right */}
      <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-accent rounded-br-lg pointer-events-none opacity-60" />
      
      {/* Content */}
      <div className="relative z-10 border border-border/40 bg-card/50 backdrop-blur-sm rounded-lg p-4 shadow-sm">
        {children}
      </div>
    </div>
  );
}
