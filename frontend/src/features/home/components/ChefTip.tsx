import { useEffect, useState } from "react";

import { getDailyAdvice } from "../../../api/advice.api";

import type { DailyAdvice } from "../../../api/advice.api";

import { getDailyTip } from "../homeTips";

import "./ChefTip.css";

export function ChefTip() {
  const [advice, setAdvice] = useState<DailyAdvice | null>(null);

  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    getDailyAdvice("fr", controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setAdvice(data);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setHasError(true);
        }
      });

    return () => controller.abort();
  }, []);

  const displayedTip =
    advice?.texte ??
    (hasError ? getDailyTip() : "Le chef prépare son conseil...");

  return (
    <aside
      className="chef-tip"
      aria-labelledby="chef-tip-title"
      aria-busy={!advice && !hasError}
    >
      <div className="chef-tip__mascot">
        <img src="/icons/pwa-192x192.png" alt="" />
      </div>

      <div className="chef-tip__content">
        <h2 id="chef-tip-title">Le conseil du chef</h2>

        <p aria-live="polite">{displayedTip}</p>

        {hasError && <small>Conseil local de secours</small>}
      </div>
    </aside>
  );
}
