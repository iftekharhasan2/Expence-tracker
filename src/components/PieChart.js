import React from "react";
import Svg, { Path, G } from "react-native-svg";

function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function slicePath(cx, cy, r, startAngle, endAngle) {
  // SVG arcs can't draw a full 360° — clamp to 359.99 for single-slice case
  const clampedEnd = endAngle - startAngle >= 360 ? startAngle + 359.99 : endAngle;
  const s = polarToCartesian(cx, cy, r, startAngle);
  const e = polarToCartesian(cx, cy, r, clampedEnd);
  const large = clampedEnd - startAngle > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y} Z`;
}

export default function PieChart({ data, size = 200 }) {
  if (!data || data.length === 0) return null;
  const cx = size / 2, cy = size / 2, r = size / 2 - 8;
  const total = data.reduce((s, d) => s + d.value, 0);
  let current = 0;
  const slices = data.map((d) => {
    const start = current;
    const sweep = (d.value / total) * 360;
    current += sweep;
    return { ...d, start, end: current };
  });

  return (
    <Svg width={size} height={size}>
      <G>
        {slices.map((s, i) => (
          <Path
            key={i}
            d={slicePath(cx, cy, r, s.start, s.end)}
            fill={s.color}
            stroke="#0F172A"
            strokeWidth={2}
          />
        ))}
      </G>
    </Svg>
  );
}
