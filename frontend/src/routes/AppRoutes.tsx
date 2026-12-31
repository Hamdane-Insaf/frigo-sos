import { NotebookView, NotebookRecipeView } from "../views/Notebook/NotebookView";
import { useState } from "react";

import { Routes, Route, Navigate } from "react-router-dom";

import { MobileLayout } from "../components/layout/MobileLayout/MobileLayout";

import { PlaceholderView } from "../views/PlaceholderView";
import { OnboardingView } from "../views/Onboarding/OnboardingView";
import { HomeView } from "../views/Home/HomeView";
import { ExplorerView } from "../views/Explorer/ExplorerView";
import { RecipeDetailsView } from "../views/RecipeDetails/RecipeDetailsView";
import { FridgeView } from "../views/Fridge/FridgeView";

import {
  hasCompletedOnboarding,
  completeOnboarding,
} from "../storage/onboardingStorage";

export function AppRoutes() {
  const [onboardingCompleted, setOnboardingCompleted] = useState(
    hasCompletedOnboarding,
  );

  const handleOnboardingComplete = () => {
    completeOnboarding();
    setOnboardingCompleted(true);
  };

  return (
    <Routes>
      <Route
        path="/onboarding"
        element={
          onboardingCompleted ? (
            <Navigate to="/" replace />
          ) : (
            <OnboardingView onComplete={handleOnboardingComplete} />
          )
        }
      />

      <Route
        element={
          onboardingCompleted ? (
            <MobileLayout />
          ) : (
            <Navigate to="/onboarding" replace />
          )
        }
      >
        <Route index element={<HomeView />} />

        <Route path="explorer" element={<ExplorerView />} />

        <Route path="recettes/:recipeId" element={<RecipeDetailsView />} />

        <Route path="frigo" element={<FridgeView />} />

        <Route path="carnet" element={<NotebookView />} />
        <Route path="carnet/:kind/:entryId" element={<NotebookRecipeView />} />

        <Route path="profil" element={<PlaceholderView title="Profil" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
