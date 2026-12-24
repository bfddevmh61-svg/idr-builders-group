import { MapPin } from "lucide-react";
import type { BlockButton } from "@/lib/blocks";
import { SmartLink } from "./smart-link";

/** First button uses `primary`, the others `secondary`. */
export function ButtonRow({ buttons, primary, secondary, className = "" }: {
  buttons: BlockButton[];
  primary: string;
  secondary: string;
  className?: string;
}) {
  if (!buttons.length) return null;
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {buttons.map((button, i) => (
        <SmartLink key={button.href + button.label} href={button.href} className={i === 0 ? primary : secondary}>
          {button.href.startsWith("https://www.google.com/maps") && <MapPin className="h-4 w-4" aria-hidden />}
          {button.label}
        </SmartLink>
      ))}
    </div>
  );
}
