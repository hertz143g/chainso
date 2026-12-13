import { useEffect, useState, type ReactNode } from "react";

// Day cycle and atmosphere markup from CHAINSO LOVE AppFrame.tsx.
type SunPhase = "dawn" | "day" | "sunset" | "night";

function getSunPhase(date = new Date()): SunPhase {
  const hour = date.getHours();

  if (hour >= 5 && hour < 10) return "dawn";
  if (hour >= 10 && hour < 17) return "day";
  if (hour >= 17 && hour < 22) return "sunset";
  return "night";
}

function ThemeAtmosphere() {
  return (
    <div className="theme-ornaments theme-ornaments-sun" aria-hidden="true">
      <span className="theme-blob sun-cycle-orb" />
      <span className="theme-blob sun-cycle-haze sun-cycle-haze-a" />
      <span className="theme-blob sun-cycle-haze sun-cycle-haze-b" />
    </div>
  );
}

export function LoveFrame({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState(getSunPhase);

  useEffect(() => {
    const timer = window.setInterval(() => setPhase(getSunPhase()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className={`app-frame app-theme-sun-cycle app-phase-${phase}`}>
      <ThemeAtmosphere />
      <div className="core-shell theme-screen">{children}</div>
    </div>
  );
}
