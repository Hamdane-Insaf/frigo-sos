import fridgeImage from "../../assets/onboarding/fridge.png";
import cookingImage from "../../assets/onboarding/cooking.png";
import passportImage from "../../assets/onboarding/passport.png";

export interface OnboardingSlide {
  id: number;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

export const onboardingSlides: OnboardingSlide[] = [
  {
    id: 1,
    title: "Tout commence dans ton frigo.",
    description:
      "Photographie ou liste ce que tu as. On s’occupe de trouver quoi en faire.",
    image: fridgeImage,
    imageAlt: "Un réfrigérateur entouré d’ingrédients frais",
  },
  {
    id: 2,
    title: "Des recettes à ta façon.",
    description:
      "Ton temps, ton budget, tes envies : chaque suggestion s’y adapte.",
    image: cookingImage,
    imageAlt: "Une poêle accompagnée d’ingrédients et d’un fouet",
  },
  {
    id: 3,
    title: "Le monde entier dans ton assiette.",
    description:
      "Du tajine au rice bowl, voyage sans quitter ta cuisine.",
    image: passportImage,
    imageAlt: "Un passeport culinaire entouré de timbres gastronomiques",
  },
];