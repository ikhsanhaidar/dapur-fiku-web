import { useId } from "react";

export function Stamp({
  ringText,
  center,
  sub,
  label,
  size = 128,
}: {
  ringText: string;
  center: string;
  sub?: string;
  label: string;
  size?: number;
}) {
  const pathId = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 128 128" role="img" aria-label={label}>
      <defs>
        <path id={pathId} d="M64,64 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" />
      </defs>
      <circle cx="64" cy="64" r="62" fill="var(--cream)" stroke="var(--green)" strokeWidth="3" />
      <circle cx="64" cy="64" r="34" fill="none" stroke="var(--green)" strokeWidth="2" />
      <text fill="var(--green)" style={{ font: "600 11.5px var(--font-label)", letterSpacing: "2.6px", textTransform: "uppercase" }}>
        <textPath href={`#${pathId}`}>{ringText}</textPath>
      </text>
      <text x="64" y={sub ? 61 : 70} textAnchor="middle" fill="var(--green)" style={{ font: "800 20px var(--font-display)" }}>
        {center}
      </text>
      {sub && (
        <text x="64" y="77" textAnchor="middle" fill="var(--green)" style={{ font: "600 9px var(--font-label)", letterSpacing: "1.5px" }}>
          {sub}
        </text>
      )}
    </svg>
  );
}
