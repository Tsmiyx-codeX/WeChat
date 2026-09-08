import { useEffect, useState } from "react";
import { Colors } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

type ThemeMode = "light" | "dark";

let currentTheme: ThemeMode | null = null;

const listeners = new Set<() => void>();

export function setThemeMode(theme: ThemeMode) {
  currentTheme = theme;

  listeners.forEach((listener) => listener());
}

export function useTheme() {
  const systemScheme = useColorScheme();

  const [themeMode, setThemeModeState] = useState<ThemeMode>(
    currentTheme ??
      (systemScheme === "dark" ? "dark" : "light")
  );

  useEffect(() => {
    const listener = () => {
      setThemeModeState(
        currentTheme ??
          (systemScheme === "dark" ? "dark" : "light")
      );
    };

    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  }, [systemScheme]);

  return {
    ...Colors[themeMode],
    themeMode,
  };
}