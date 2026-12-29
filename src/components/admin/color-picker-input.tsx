"use client";

import { BRAND_COLOR_SWATCHES } from "@/lib/brand-colors";
import { cn } from "@/lib/cn";

export function ColorPickerInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-wine-900/15 bg-white p-1"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input"
        />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {BRAND_COLOR_SWATCHES.map((swatch) => (
          <button
            key={swatch.value}
            type="button"
            title={swatch.label}
            onClick={() => onChange(swatch.value)}
            className={cn(
              "h-6 w-6 rounded-full border transition-transform hover:scale-110",
              value.toLowerCase() === swatch.value.toLowerCase()
                ? "border-wine-700 ring-2 ring-wine-700/30"
                : "border-wine-900/15",
            )}
            style={{ backgroundColor: swatch.value }}
          />
        ))}
      </div>
    </div>
  );
}
