"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyCaptionButtonProps {
  text: string;
}

export function CopyCaptionButton({ text }: CopyCaptionButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#E5E2DC] bg-[#F7F5F0] px-3 py-1 font-mono text-[10px] tracking-wider text-[#141413] uppercase transition-colors hover:border-[#141413]"
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-[#E86A33]" />
          <span className="text-[#E86A33]">Copied</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3" />
          <span>Copy Caption</span>
        </>
      )}
    </button>
  );
}
