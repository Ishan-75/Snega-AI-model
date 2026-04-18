import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatConfidence(score: number) {
  return `${Math.round(score)}%`;
}

export function getEmotionColor(emotion: string) {
  switch (emotion.toLowerCase()) {
    case 'depressed': return 'text-blue-500 bg-blue-50 border-blue-200';
    case 'anxious': return 'text-amber-500 bg-amber-50 border-amber-200';
    case 'normal': return 'text-emerald-500 bg-emerald-50 border-emerald-200';
    default: return 'text-slate-500 bg-slate-50 border-slate-200';
  }
}
