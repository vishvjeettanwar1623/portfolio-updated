"use client";

import { useEffect } from "react";

const AWAY_TITLE = "Waiting !!!";

export function TabTitleWatcher() {
  useEffect(() => {
    const initialTitle = document.title;

    const showAway = () => {
      document.title = AWAY_TITLE;
    };

    const showHome = () => {
      document.title = initialTitle;
    };

    const handleVisibility = () => {
      if (document.hidden || document.visibilityState === "hidden") {
        showAway();
      } else {
        showHome();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", showAway);
    window.addEventListener("focus", showHome);

    // Handle initial hidden state on mount
    if (document.hidden) showAway();

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", showAway);
      window.removeEventListener("focus", showHome);
      showHome();
    };
  }, []);

  return null;
}

export default TabTitleWatcher;
