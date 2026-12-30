const names = [
  "Tomate", "Tomate cerise", "Tomate séchée", "Tofu", "Tortilla",
  "Pomme", "Pomme de terre", "Poivron", "Poulet", "Poisson", "Poire",
  "Poireau", "Pois chiche", "Poivre", "Potiron", "Poulet rôti",
  "Œuf", "Épinard", "Épices", "Échalote", "Épeautre",
  "Courgette", "Concombre", "Coriandre", "Couscous", "Coco", "Courge",
  "Ail", "Agneau", "Abricot", "Amande", "Ananas", "Anchois", "Avocat",
  "Aubergine", "Avoine", "Asperge", "Artichaut", "Arachide",
  "Banane", "Basilic", "Beurre", "Betterave", "Bœuf", "Brocoli", "Boulgour",
  "Cannelle", "Carotte", "Céleri", "Champignon", "Cheddar", "Chocolat",
  "Chou", "Chou-fleur", "Citron", "Citron confit", "Crème fraîche", "Crevette",
  "Cumin", "Curcuma", "Datte", "Dinde", "Eau", "Farine", "Feta", "Fève",
  "Fraise", "Fromage", "Fromage blanc", "Gingembre", "Haricot vert",
  "Haricot rouge", "Harissa", "Huile d’olive", "Huile de tournesol",
  "Kefta", "Lait", "Lait de coco", "Laitue", "Lentille", "Levure", "Maïs",
  "Menthe", "Miel", "Mozzarella", "Moutarde", "Noix", "Noisette", "Oignon",
  "Oignon rouge", "Olive", "Orange", "Origan", "Pain", "Paprika", "Parmesan",
  "Pâtes", "Persil", "Petit pois", "Piment", "Quinoa", "Riz", "Safran",
  "Salade", "Sardine", "Saumon", "Sauce soja", "Sel", "Semoule", "Sésame",
  "Sucre", "Thon", "Thym", "Vermicelles", "Vinaigre", "Yaourt",
];

export function searchKey(value: string) {
  return value.trim().toLowerCase().normalize("NFD")
    .replace(/\p{M}/gu, "").replace(/œ/g, "oe").replace(/’/g, "'")
    .replace(/\s+/g, " ");
}

const dictionary = names.map(name => ({ name, key: searchKey(name) }));

// Seuls les pluriels connus sont regroupés.
const aliases = new Map<string, string>();
for (const { key } of dictionary) {
  if (!key.includes(" ") && !/[sxz]$/.test(key)) aliases.set(key + "s", key);
}
for (const [plural, singular] of [
  ["pommes de terre", "pomme de terre"], ["tomates cerises", "tomate cerise"],
  ["tomates cerise", "tomate cerise"], ["tomates sechees", "tomate sechee"],
  ["poireaux", "poireau"], ["pois chiches", "pois chiche"],
  ["haricots verts", "haricot vert"], ["oignons rouges", "oignon rouge"],
  ["epice", "epices"], ["petits pois", "petit pois"],
]) aliases.set(plural, singular);

export function ingredientKey(value: string) {
  const key = searchKey(value);
  return aliases.get(key) ?? key;
}

export function suggestIngredients(value: string, excluded: string[]) {
  const prefix = searchKey(value);
  if (prefix.length < 2) return [];
  const used = new Set(excluded.map(ingredientKey));
  return dictionary.filter(({ key }) =>
    key.startsWith(prefix) && !used.has(key)
  ).slice(0, 5).map(({ name }) => name);
}
