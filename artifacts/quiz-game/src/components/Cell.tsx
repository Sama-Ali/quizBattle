import { useEffect, useState } from "react";
import type { Cell as CellType } from "../types/game";

const toArabicNumerals = (n: number) =>
  String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[+d]);

interface CellProps {
  cell: CellType;
  isSelected: boolean;
  onClick: (id: number) => void;
  disabled: boolean;
}

const TEAM_COLORS: Record<string, { bg: string; border: string; text: string }> = {
  white: {
    bg: "#ffffff",
    border: "#9ca3af",
    text: "#1e293b",
  },
  blue: {
    bg: "#2563eb",
    border: "#1d4ed8",
    text: "#ffffff",
  },
  green: {
    bg: "#16a34a",
    border: "#15803d",
    text: "#ffffff",
  },
};

export default function Cell({ cell, isSelected, onClick, disabled }: CellProps) {
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    if (isSelected) {
      setAnimating(true);
      const t = setTimeout(() => setAnimating(false), 400);
      return () => clearTimeout(t);
    }
  }, [isSelected]);

  const colors = TEAM_COLORS[cell.owner] ?? TEAM_COLORS.white;
  const isClaimed = cell.owner !== "white";

  return (
    <div
      className={`hex-cell ${animating ? "selected-anim" : ""}`}
      style={{
        width: "116px",
        height: "134px",
        flexShrink: 0,
      }}
      onClick={() => !disabled && !isClaimed && onClick(cell.id)}
    >
      {/* Hex shape */}
      <div
        className="hex-shape w-full h-full flex items-center justify-center transition-all duration-300"
        style={{
          background: colors.bg,
          border: `3px solid ${colors.border}`,
          boxShadow: isSelected
            ? `0 0 0 4px ${colors.border}88, 0 4px 16px rgba(0,0,0,0.18)`
            : isClaimed
            ? `0 2px 8px rgba(0,0,0,0.14)`
            : `0 2px 6px rgba(0,0,0,0.10)`,
          cursor: isClaimed || disabled ? "default" : "pointer",
          opacity: 1,
        }}
      >
        <span
          className="font-bold text-2xl select-none"
          style={{ color: colors.text }}
        >
          {toArabicNumerals(cell.id)}
        </span>
      </div>
    </div>
  );
}
