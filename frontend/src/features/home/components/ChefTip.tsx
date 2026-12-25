import { getDailyTip } from "../homeTips";

import "./ChefTip.css";

export function ChefTip() {
  return (
    <aside className="chef-tip" aria-labelledby="chef-tip-title">
      <div className="chef-tip__mascot">
        <img src="/icons/pwa-192x192.png" alt="" />
      </div>

      <div className="chef-tip__content">
        <h2 id="chef-tip-title">Le conseil du chef</h2>

        <p>{getDailyTip()}</p>
      </div>
    </aside>
  );
}
