import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";

interface FrontBarProps {
  onHome?: () => void;
  action?: { label: string; run: () => void };
}

export function FrontBar({ onHome, action }: FrontBarProps) {
  const { theme, toggleTheme } = useTheme();
  const Next = theme === "light" ? Moon : Sun;
  return (
    <header className="front-bar">
      {onHome ? (
        <button type="button" className="wordmark" onClick={onHome} aria-label="Orchard, back to the front page">
          Orchard
        </button>
      ) : (
        <span className="wordmark">Orchard</span>
      )}
      <div className="front-bar-end">
        <button type="button" className="front-theme" onClick={toggleTheme} aria-label={theme === "light" ? "Use dark mode" : "Use light mode"} data-testid="button-front-theme">
          <Next aria-hidden="true" />
        </button>
        {action && (
          <button type="button" className="front-link" onClick={action.run} data-testid="button-sign-in">
            {action.label}
          </button>
        )}
      </div>
    </header>
  );
}
