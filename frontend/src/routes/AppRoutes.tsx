import { Routes, Route, Navigate } from "react-router-dom";

import { MobileLayout } from "../components/layout/MobileLayout/MobileLayout";
import { PlaceholderView } from "../views/PlaceholderView";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MobileLayout />}>
        <Route index element={<PlaceholderView title="Accueil" />} />

        <Route path="explorer" element={<PlaceholderView title="Explorer" />} />

        <Route path="frigo" element={<PlaceholderView title="Mon frigo" />} />

        <Route path="carnet" element={<PlaceholderView title="Mon carnet" />} />

        <Route path="profil" element={<PlaceholderView title="Profil" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
