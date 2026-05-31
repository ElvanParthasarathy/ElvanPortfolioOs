import React, { useId } from "react";
import { useBattery } from "~/shared/hooks";
import { useStore } from "~/shared/stores";

const BATTERY_X = 1;
const BATTERY_Y = 7;
const BATTERY_WIDTH = 40;
const BATTERY_HEIGHT = 22;

const thunderPath =
  "M707-280l28-160H600l192-240h21l-28 160h135L728-280h-21Z";
const cutoutBoltTransform = "matrix(0.044 0 0 0.044 11.8 39.5)";
const visibleBoltTransform = "matrix(0.035 0 0 0.035 18.4 35)";

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max);
};

export default function Battery() {
  const batteryState = useBattery();
  const isDark = useStore((state) => state.dark);

  const rawId = useId();
  const clipId = `battery-clip-${rawId.replace(/:/g, "")}`;
  const maskId = `battery-mask-${rawId.replace(/:/g, "")}`;
  const level = clamp(batteryState.level, 0, 1);
  const levelPercent = Math.round(level * 100);
  const isCharging = batteryState.charging;

  const getFillColor = () => {
    if (isCharging) return "#32d86b";
    if (level < 0.2) return "#ef4444";
    if (level < 0.5) return "#f59e0b";
    return isDark ? "#ffffff" : "#161114";
  };

  const getTextColor = () => {
    if (isCharging) return isDark ? "#ffffff" : "#161114";
    return isDark ? "#161114" : "#ffffff";
  };

  const labelFontSize = levelPercent >= 100 ? 16.8 : 19.5;
  const labelX = BATTERY_X + BATTERY_WIDTH / 2;
  const labelY = BATTERY_Y + BATTERY_HEIGHT / 2 + 1.4;

  return (
    <div
      className="flex flex-row items-center"
      aria-label={`Battery ${levelPercent}%${isCharging ? ", charging" : ""}`}
      title={`Battery ${levelPercent}%${isCharging ? " - charging" : ""}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 50 36"
        width="29"
        height="21"
        className="block shrink-0"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <rect
              x={BATTERY_X}
              y={BATTERY_Y}
              width={BATTERY_WIDTH}
              height={BATTERY_HEIGHT}
              rx="8.5"
              ry="8.5"
            />
          </clipPath>
          <mask id={maskId} maskUnits="userSpaceOnUse">
            <rect width="76" height="36" fill="white" />
            {isCharging && (
              <path
                d={thunderPath}
                transform={cutoutBoltTransform}
                fill="black"
                stroke="black"
                strokeWidth="36"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            )}
          </mask>
        </defs>

        <g clipPath={`url(#${clipId})`} mask={`url(#${maskId})`}>
          <rect
            x={BATTERY_X}
            y={BATTERY_Y}
            width={BATTERY_WIDTH}
            height={BATTERY_HEIGHT}
            fill={isDark ? "rgba(255,255,255,0.42)" : "rgba(22,17,20,0.42)"}
          />
          <rect
            x={BATTERY_X}
            y={BATTERY_Y}
            width={BATTERY_WIDTH * level}
            height={BATTERY_HEIGHT}
            fill={getFillColor()}
          />
        </g>

        {!isCharging && (
          <rect
            x="43"
            y="13"
            width="3.5"
            height="10"
            rx="1.75"
            fill={isDark ? "rgba(255,255,255,0.42)" : "rgba(22,17,20,0.42)"}
          />
        )}

        <text
          x={labelX}
          y={labelY}
          fill={getTextColor()}
          fontFamily="Avenir Next, Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
          fontSize={labelFontSize}
          fontWeight="800"
          textAnchor="middle"
          dominantBaseline="middle"
          alignmentBaseline="middle"
        >
          {levelPercent}
        </text>

        {isCharging && (
          <path
            d={thunderPath}
            transform={visibleBoltTransform}
            fill={isDark ? "#ffffff" : "#f5c518"}
            stroke={isDark ? "#ffffff" : "#f5c518"}
            strokeWidth="18"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}
      </svg>
    </div>
  );
}
