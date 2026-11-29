"use client";

import { useSyncExternalStore } from "react";
import Snowfall from "react-snowfall";
import { useTheme } from "./ThemeProvider";

const emptySubscribe = () => () => {};

/**
 * Renders a subtle, non-interactive site-wide snowfall overlay
 * with flake colors adapted to dark and light themes.
 */
export default function SnowOverlay() {
  const { theme } = useTheme();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!isClient) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
    >
      <Snowfall
        snowflakeCount={60}
        color={
          theme === "dark"
            ? "rgba(255, 255, 255, 0.7)"
            : "rgba(100, 116, 139, 0.45)"
        }
        radius={[0.8, 2.5]}
        speed={[0.4, 1.5]}
        wind={[-0.3, 0.6]}
      />
    </div>
  );
}
