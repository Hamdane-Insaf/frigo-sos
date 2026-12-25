import { Outlet } from "react-router-dom";

import { BottomNav } from "../BottomNav/BottomNav";

import "./MobileLayout.css";

export function MobileLayout() {
  return (
    <div className="mobile-layout">
      <main className="mobile-layout__content">
        <Outlet />
      </main>

      <BottomNav />
    </div>
  );
}
