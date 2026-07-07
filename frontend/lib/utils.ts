import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** 合并 className，去重 tailwind 冲突类。 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
