import { createContext, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from "react";

export type Theme = "light" | "dark";
/** What somebody asked for. Until they ask, Orchard looks the way their computer does, and changes when it does. */
export type Choice = Theme | "system";

interface ThemeContextType {
  /** What is on the screen now. */
  theme: Theme;
  choice: Choice;
  setChoice: (choice: Choice) => void;
  toggleTheme: () => void;
}

// index.html reads the same key and sets the same class before the first paint.
const KEY = "eden-theme";
const night = () => window.matchMedia("(prefers-color-scheme: dark)");

function stored(): Choice {
  try {
    const kept = localStorage.getItem(KEY);
    return kept === "light" || kept === "dark" ? kept : "system";
  } catch {
    return "system";
  }
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [choice, choose] = useState<Choice>(stored);
  const [system, setSystem] = useState<Theme>(() => (night().matches ? "dark" : "light"));
  const theme = choice === "system" ? system : choice;

  useEffect(() => {
    const query = night();
    const follow = () => setSystem(query.matches ? "dark" : "light");
    // Another tab of Orchard made the choice.
    const heard = (e: StorageEvent) => (e.key === KEY || e.key === null) && choose(stored());
    follow();
    query.addEventListener("change", follow);
    window.addEventListener("storage", heard);
    return () => {
      query.removeEventListener("change", follow);
      window.removeEventListener("storage", heard);
    };
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("light", theme === "light");
    root.classList.toggle("dark", theme === "dark");
    // The browser's own bar takes the page's colour.
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", getComputedStyle(root).getPropertyValue("--paper").trim());
  }, [theme]);

  const setChoice = (next: Choice) => {
    try {
      if (next === "system") localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
    } catch {
      // Storage is blocked: the choice lasts as long as the page.
    }
    choose(next);
  };
  // Back to what the computer has means following it again.
  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setChoice(next === system ? "system" : next);
  };

  return <ThemeContext.Provider value={{ theme, choice, setChoice, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
}
