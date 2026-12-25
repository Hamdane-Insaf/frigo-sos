export const homeTips = [
  "Râpe tes tomates au lieu de les couper : la sauce de ton tajine sera plus fondante.",

  "Utilise les tiges de persil pour parfumer tes soupes et tes sauces.",

  "Ajoute un filet de citron en fin de préparation pour relever les saveurs de ton plat.",

  "Pense à utiliser en priorité les ingrédients dont la date limite approche.",

  "Prépare tous tes ingrédients avant de commencer à cuisiner : tu gagneras du temps.",
];

export function getDailyTip(): string {
  const today = new Date();

  const dayNumber = Math.floor(
    Date.UTC(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    ) / 86_400_000
  );

  return homeTips[dayNumber % homeTips.length];
}