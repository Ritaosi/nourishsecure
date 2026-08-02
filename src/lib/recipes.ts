export interface Recipe {
  slug: string;
  title: string;
  minutes: number;
  costLabel: string;
  image: string;
  tags: string[];
  ingredients: string[];
}

// Editorial content, not user-generated — kept as static data rather than a
// database table. Swap for a CMS/table later if recipes need to be
// admin-editable without a redeploy.
export const RECIPES: Recipe[] = [
  {
    slug: "roasted-root-veg-traybake",
    title: "Roasted root-veg traybake",
    minutes: 35,
    costLabel: "~$2.40",
    image: "https://picsum.photos/seed/root-veg-traybake/480/360",
    tags: ["One-pan", "Budget"],
    ingredients: ["potato", "carrot", "onion", "olive oil"],
  },
  {
    slug: "apple-oat-breakfast-bowls",
    title: "Apple & oat breakfast bowls",
    minutes: 10,
    costLabel: "~$0.90",
    image: "https://picsum.photos/seed/apple-oat-bowls/480/360",
    tags: ["No-cook", "Breakfast"],
    ingredients: ["apple", "oats", "milk", "cinnamon"],
  },
  {
    slug: "garlicky-greens-and-beans",
    title: "Garlicky greens & beans",
    minutes: 20,
    costLabel: "~$1.60",
    image: "https://picsum.photos/seed/greens-and-beans/480/360",
    tags: ["Vegetarian", "High-protein"],
    ingredients: ["greens", "beans", "garlic", "onion"],
  },
  {
    slug: "day-old-bread-panzanella",
    title: "Day-old bread panzanella",
    minutes: 15,
    costLabel: "~$1.30",
    image: "https://picsum.photos/seed/bread-panzanella/480/360",
    tags: ["Quick", "Zero-waste"],
    ingredients: ["bread", "tomato", "onion", "olive oil"],
  },
  {
    slug: "rice-and-beans-skillet",
    title: "One-skillet rice & beans",
    minutes: 25,
    costLabel: "~$1.10",
    image: "https://picsum.photos/seed/rice-and-beans/480/360",
    tags: ["Budget", "Vegetarian"],
    ingredients: ["rice", "beans", "onion", "garlic"],
  },
  {
    slug: "banana-freezer-oats",
    title: "Banana freezer oat cups",
    minutes: 15,
    costLabel: "~$0.70",
    image: "https://picsum.photos/seed/banana-oat-cups/480/360",
    tags: ["Make-ahead", "Breakfast"],
    ingredients: ["banana", "oats", "milk", "honey"],
  },
];

/** Ranks recipes by how many of the given pantry ingredients they use. */
export function suggestRecipes(pantryIngredients: string[], limit = 6): Recipe[] {
  const have = new Set(pantryIngredients.map((i) => i.trim().toLowerCase()).filter(Boolean));
  if (have.size === 0) return RECIPES.slice(0, limit);

  return [...RECIPES]
    .map((r) => ({ recipe: r, matches: r.ingredients.filter((i) => have.has(i)).length }))
    .filter((r) => r.matches > 0)
    .sort((a, b) => b.matches - a.matches)
    .slice(0, limit)
    .map((r) => r.recipe);
}
