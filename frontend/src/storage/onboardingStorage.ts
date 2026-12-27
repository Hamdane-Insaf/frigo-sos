const ONBOARDING_KEY = "frigo-sos:onboarding-completed";

export function hasCompletedOnboarding(): boolean {
  try {
    return localStorage.getItem(ONBOARDING_KEY) === "true";
  } catch {
    return false;
  }
}

export function completeOnboarding(): void {
  try {
    localStorage.setItem(ONBOARDING_KEY, "true");
  } catch {
    // L'application reste utilisable si le stockage est indisponible.
  }
}