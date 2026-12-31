// The major foods and the meal patterns. Weights are raw or as sold, so shopping and nutrition use the same number.
// [key, name, USDA id, group, tags, grams in a normal portion, rounding step, aisle, buy]
// buy: "wt" by weight, or [unit, plural, grams each]
const F = (key, name, id, role, tags, g, step, aisle, buy) => ({ key, name, id, role, tags: tags.split(" "), g, step, aisle, buy });
export const FOODS = [
  F("chicken", "Chicken breast", 171077, "p", "meat bowl tray stir pasta wrap salad plate soup", 150, 10, "Meat and fish", "wt"),
  F("thigh", "Chicken thighs", 173627, "p", "meat bowl tray stir wrap plate soup", 150, 10, "Meat and fish", "wt"),
  F("turkey", "Ground turkey", 172850, "p", "ground bowl pasta wrap chili spud", 140, 10, "Meat and fish", "wt"),
  F("beef", "Lean ground beef", 174030, "p", "ground bowl pasta wrap chili spud", 130, 10, "Meat and fish", "wt"),
  F("steak", "Sirloin steak", 174055, "p", "meat bowl stir wrap salad plate", 150, 10, "Meat and fish", "wt"),
  F("pork", "Pork tenderloin", 168249, "p", "meat bowl tray stir plate", 150, 10, "Meat and fish", "wt"),
  F("salmon", "Salmon", 173686, "p", "fish bowl tray salad plate", 150, 10, "Meat and fish", "wt"),
  F("cod", "Cod", 171955, "p", "fish tray wrap plate", 180, 10, "Meat and fish", "wt"),
  F("shrimp", "Shrimp", 175179, "p", "fish bowl stir pasta wrap salad", 160, 10, "Meat and fish", "wt"),
  F("tuna", "Canned tuna", 173709, "p", "canned salad sand spud pastacold", 110, 5, "Pantry", ["can (5 oz)", "cans (5 oz)", 113]),
  F("eggs", "Eggs", 171287, "p", "egg", 100, 50, "Dairy and eggs", ["egg", "eggs", 50]),
  F("tofu", "Firm tofu", 172475, "p", "tofu bowl tray stir scram", 180, 10, "Produce", "wt"),
  F("yogurt", "Greek yogurt", 170894, "p", "yog", 200, 10, "Dairy and eggs", "wt"),
  F("cottage", "Cottage cheese", 172182, "p", "yog spud", 200, 10, "Dairy and eggs", "wt"),
  F("blackbeans", "Black beans", 175188, "p", "bean bowl wrap chili spud salad", 170, 10, "Pantry", ["can (15 oz)", "cans (15 oz)", 425]),
  F("chickpeas", "Chickpeas", 173801, "p", "bean bowl salad soup tray", 150, 10, "Pantry", ["can (15 oz)", "cans (15 oz)", 254]),
  F("lentils", "Lentils", 172420, "p", "lentil soup pasta", 65, 5, "Pantry", "wt"),
  F("rice", "White rice", 168877, "c", "grain", 75, 5, "Pantry", "wt"),
  F("brownrice", "Brown rice", 169703, "c", "grain", 75, 5, "Pantry", "wt"),
  F("quinoa", "Quinoa", 168874, "c", "grain", 70, 5, "Pantry", "wt"),
  F("pasta", "Pasta", 169736, "c", "noodle", 85, 5, "Pantry", "wt"),
  F("potato", "Potatoes", 170026, "c", "tuber", 280, 10, "Produce", "wt"),
  F("sweetpotato", "Sweet potatoes", 168482, "c", "tuber", 260, 10, "Produce", "wt"),
  F("oats", "Oats", 173904, "c", "oats", 55, 5, "Pantry", "wt"),
  F("bread", "Whole wheat bread", 172688, "c", "bread", 64, 32, "Bakery", ["slice", "slices", 32]),
  F("tortilla", "Flour tortillas", 175037, "c", "wrapper", 98, 49, "Bakery", ["tortilla (8 inch)", "tortillas (8 inch)", 49]),
  F("corntortilla", "Corn tortillas", 175036, "c", "wrapper", 72, 24, "Bakery", ["corn tortilla", "corn tortillas", 24]),
  F("broccoli", "Broccoli", 170379, "v", "roast fry side", 120, 10, "Produce", "wt"),
  F("spinach", "Spinach", 168462, "v", "leaf wilt egg", 50, 5, "Produce", "wt"),
  F("tomato", "Tomatoes", 170457, "v", "raw egg sauce", 120, 10, "Produce", ["tomato", "tomatoes", 123]),
  F("pepper", "Bell peppers", 170108, "v", "raw roast fry egg", 90, 10, "Produce", ["pepper", "peppers", 119]),
  F("onion", "Onions", 170000, "v", "roast fry egg base", 50, 5, "Produce", ["onion", "onions", 110]),
  F("carrot", "Carrots", 170393, "v", "raw roast fry base", 80, 10, "Produce", "wt"),
  F("cucumber", "Cucumber", 168409, "v", "raw", 100, 10, "Produce", ["cucumber", "cucumbers", 301]),
  F("mushroom", "Mushrooms", 169251, "v", "fry egg roast", 80, 10, "Produce", "wt"),
  F("zucchini", "Zucchini", 169291, "v", "roast fry side", 120, 10, "Produce", ["zucchini", "zucchini", 196]),
  F("greenbeans", "Green beans", 169961, "v", "roast fry side", 110, 10, "Produce", "wt"),
  F("asparagus", "Asparagus", 168389, "v", "roast side", 120, 10, "Produce", "wt"),
  F("cauliflower", "Cauliflower", 169986, "v", "roast side", 120, 10, "Produce", "wt"),
  F("romaine", "Romaine", 169247, "v", "leaf", 90, 10, "Produce", "wt"),
  F("kale", "Kale", 168421, "v", "leaf wilt", 60, 5, "Produce", "wt"),
  F("banana", "Bananas", 173944, "r", "fruit pb", 118, 59, "Produce", ["banana", "bananas", 118]),
  F("apple", "Apples", 171688, "r", "fruit pb", 182, 91, "Produce", ["apple", "apples", 182]),
  F("blueberry", "Blueberries", 171711, "r", "fruit berry", 100, 10, "Produce", "wt"),
  F("strawberry", "Strawberries", 167762, "r", "fruit berry", 140, 10, "Produce", "wt"),
  F("orange", "Oranges", 169097, "r", "fruit", 131, 131, "Produce", ["orange", "oranges", 131]),
  F("avocado", "Avocado", 171706, "x", "top", 68, 34, "Produce", ["avocado", "avocados", 136]),
  F("oil", "Olive oil", 171413, "x", "oil", 10, 1, "Pantry", "wt"),
  F("almonds", "Almonds", 170567, "x", "nut", 25, 5, "Pantry", "wt"),
  F("pb", "Peanut butter", 172470, "x", "spread", 32, 8, "Pantry", "wt"),
  F("cheddar", "Cheddar", 173414, "x", "cheese", 28, 7, "Dairy and eggs", "wt"),
  F("mozzarella", "Mozzarella", 170847, "x", "cheese", 28, 7, "Dairy and eggs", "wt"),
  F("feta", "Feta", 173420, "x", "cheese", 28, 7, "Dairy and eggs", "wt"),
  F("milk", "Milk, 2%", 171267, "x", "milk", 180, 10, "Dairy and eggs", "wt"),
];
export const GROUPS = [["p", "Protein"], ["c", "Carbs"], ["v", "Vegetables"], ["r", "Fruit"], ["x", "Fats and dairy"]];
export const ROLE_TAGS = { p: "bowl tray stir wrap salad plate mine", c: "grain tuber mine", v: "raw roast fry side egg mine", r: "fruit mine", x: "top nut mine" };
export const DEFAULT = "chicken salmon beef eggs yogurt blackbeans rice potato oats tortilla pasta broccoli spinach tomato pepper onion banana blueberry avocado oil almonds cheddar".split(" ");

const low = (f) => f.name.charAt(0).toLowerCase() + f.name.slice(1).replace(/, 2%/, "");
const cookP = (f) => {
  const n = low(f), t = f.tags;
  if (t.includes("canned") || t.includes("bean")) return `Drain and rinse the ${n}, then warm through for 3 minutes.`;
  if (t.includes("lentil")) return "Simmer the lentils in plenty of water for 20 to 25 minutes until soft, then drain.";
  if (t.includes("egg")) return "Cook the eggs until the whites and yolks are set.";
  if (t.includes("tofu")) return "Press the tofu dry, cube it and brown it in a hot pan for 8 to 10 minutes.";
  if (t.includes("ground")) return `Brown the ${n} for 7 to 9 minutes, breaking it up, until it reaches ${f.key === "turkey" ? 165 : 160} F.`;
  if (f.key === "shrimp") return "Cook the shrimp for 2 to 3 minutes a side until pink and firm.";
  if (t.includes("fish")) return `Cook the ${n} for 4 to 5 minutes a side until it flakes and reaches 145 F.`;
  if (f.key === "chicken" || f.key === "thigh") return `Season the ${n} and cook for 6 to 8 minutes a side until the center reaches 165 F.`;
  if (t.includes("meat")) return `Season the ${n} and cook to at least 145 F in the center, then rest it for 3 minutes.`;
  return `Cook the ${n} as the package says.`;
};
const cookC = (f) => ({ rice: "Rinse the rice and simmer it, covered, in twice its volume of water for 15 minutes.", brownrice: "Simmer the brown rice, covered, in two and a half times its volume of water for 40 minutes.", quinoa: "Rinse the quinoa and simmer it, covered, in twice its volume of water for 15 minutes.", potato: "Cube the potatoes and boil for 12 to 15 minutes until soft.", sweetpotato: "Cube the sweet potatoes and boil for 10 to 12 minutes until soft." })[f.key] || `Cook the ${low(f)} as the package says.`;
const names = (...a) => { a = a.filter(Boolean).map(low); return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1); };
const cookV = (...a) => { a = a.filter(Boolean); const w = a.filter((f) => f.tags.includes("leaf") || f.tags.includes("raw") && !f.tags.includes("fry")), h = a.filter((f) => !w.includes(f)); return [h.length && `Cook the ${names(...h)} for 5 to 7 minutes until just tender.`, w.length && `Wash and chop the ${names(...w)}.`].filter(Boolean); };
const C = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fat = (f) => (f.o ? "in the olive oil" : "in a nonstick pan");
// s: slot, tags it accepts, share of the normal portion, "?" when the meal works without it
const S = (k, tags, x = 1, opt) => ({ k, tags: tags.split(" "), x, opt: opt === "?" });

export const MEALS = [
  { id: "oat", at: "b", min: 8, slots: [S("c", "oats"), S("p", "yog", 0.6, "?"), S("r", "fruit"), S("n", "nut spread", 1, "?"), S("m", "milk", 1, "?")], name: (f) => `Oatmeal with ${names(f.r, f.n)}`, steps: (f) => [`Simmer the oats in ${f.m ? "the milk plus the same amount of water" : "twice their volume of water"} for 5 minutes.`, `Top with the ${names(f.r, f.n, f.p)}.`] },
  { id: "yog", at: "bs", min: 5, slots: [S("p", "yog"), S("r", "fruit"), S("n", "nut", 0.8, "?"), S("c", "oats", 0.6, "?")], name: (f) => `${f.p.name} with ${names(f.r, f.n)}`, steps: (f) => [`Spoon the ${low(f.p)} into a bowl.`, `Top with the ${names(f.r, f.n)}${f.c ? " and dry toasted oats" : ""}.`] },
  { id: "omelet", at: "b", min: 12, slots: [S("p", "egg", 1.5), S("v", "egg", 0.7), S("w", "egg", 0.5, "?"), S("h", "cheese", 1, "?"), S("c", "bread tuber", 0.8, "?"), S("o", "oil", 0.5, "?")], name: (f) => `Omelet with ${names(f.v, f.w, f.h)}`, steps: (f) => [`Chop the ${names(f.v, f.w)} and soften ${fat(f)} for 3 to 4 minutes.`, "Beat the eggs, pour them in and cook on medium until set.", ...(f.h ? [`Add the ${low(f.h)} and fold.`] : []), ...(f.c ? [f.c.tags.includes("bread") ? "Serve with toast." : `${cookC(f.c)} Serve on the side.`] : [])] },
  { id: "btaco", at: "b", min: 12, slots: [S("p", "egg", 1.5), S("c", "wrapper"), S("b", "bean", 0.5, "?"), S("v", "egg raw", 0.6, "?"), S("x", "top cheese", 0.7, "?")], name: (f) => `Breakfast tacos with ${names(f.b, f.v, f.x) || "eggs"}`, steps: (f) => ["Scramble the eggs on medium until set.", `Warm the tortillas${f.b ? " and the drained beans" : ""}.`, `Fill with the eggs${f.v || f.x ? ` and the ${names(f.v, f.x)}` : ""}.`] },
  { id: "toast", at: "bs", min: 6, slots: [S("c", "bread"), S("x", "spread top"), S("r", "pb", 0.5, "?"), S("p", "egg", 1, "?")], name: (f) => `Toast with ${names(f.x, f.x.key === "avocado" ? null : f.r, f.x.key === "avocado" ? f.p : null)}`, steps: (f) => ["Toast the bread.", `Spread on the ${low(f.x)}.`, f.x.key === "avocado" ? (f.p ? "Top with the eggs, cooked until set." : "Season and serve.") : f.r ? `Top with sliced ${low(f.r)}.` : "Serve."], fix: (f) => { if (f.x.key === "avocado") f.r = null; else f.p = null; } },
  { id: "scram", at: "b", min: 15, slots: [S("p", "scram"), S("v", "egg", 0.7), S("w", "wilt", 1, "?"), S("c", "tuber bread", 0.8, "?"), S("o", "oil", 0.8, "?")], name: (f) => `Tofu scramble with ${names(f.v, f.w)}`, steps: (f) => [`Crumble the tofu and brown it ${fat(f)} for 6 minutes.`, `Add the ${names(f.v, f.w)} and cook for 4 minutes.`, ...(f.c ? [f.c.tags.includes("bread") ? "Serve with toast." : `${cookC(f.c)} Serve alongside.`] : [])] },
  { id: "bowl", at: "ld", min: 25, slots: [S("p", "bowl"), S("c", "grain"), S("v", "fry side raw"), S("w", "leaf raw fry", 0.7, "?"), S("x", "top cheese", 0.8, "?"), S("o", "oil", 0.8, "?")], name: (f) => `${f.p.name} and ${low(f.c)} bowl with ${names(f.v, f.w)}`, steps: (f) => [cookC(f.c), cookP(f.p), ...cookV(f.v, f.w), `Build the bowl${f.x ? ` and top with the ${low(f.x)}` : ""}.`] },
  { id: "tray", at: "d", min: 40, slots: [S("p", "tray"), S("c", "tuber"), S("v", "roast"), S("w", "roast", 0.6, "?"), S("o", "oil", 1.2, "?")], name: (f) => `Tray-baked ${low(f.p)} with ${names(f.c, f.v, f.w)}`, steps: (f) => ["Heat the oven to 425 F.", `Cube the ${low(f.c)}, toss with ${f.o ? "half the olive oil" : "a pinch of salt"} and roast for 15 minutes.`, `Add the ${names(f.p, f.v, f.w)}${f.o ? " and the rest of the oil" : ""}. Roast for 15 to 20 minutes more.`, f.p.tags.includes("fish") ? "The fish is ready at 145 F." : f.p.key === "pork" ? "The pork is ready at 145 F. Rest it for 3 minutes." : f.p.tags.includes("meat") ? "The chicken is ready at 165 F in the center." : "Serve hot."] },
  { id: "stir", at: "ld", min: 20, slots: [S("p", "stir"), S("c", "grain noodle"), S("v", "fry"), S("w", "fry", 0.7, "?"), S("o", "oil", 1.2, "?")], name: (f) => `${f.p.name} stir-fry with ${names(f.v, f.w)} and ${low(f.c)}`, steps: (f) => [f.c.key === "pasta" ? "Boil the pasta until tender, then drain." : cookC(f.c), `Slice the ${low(f.p)} thin and stir-fry ${fat(f)} until cooked through${f.p.key === "tofu" ? "" : f.p.key.match(/chicken|thigh/) ? " (165 F)" : " (145 F)"}. Set aside.`, `Stir-fry the ${names(f.v, f.w)} for 4 to 5 minutes.`, "Put it all back in the pan. Season with garlic, ginger and soy sauce if you like."] },
  { id: "pasta", at: "ld", min: 25, slots: [S("p", "pasta"), S("c", "noodle"), S("v", "sauce", 1.4), S("w", "wilt fry", 0.8, "?"), S("h", "cheese", 0.8, "?"), S("o", "oil", 0.8, "?")], name: (f) => `Pasta with ${names(f.p, f.v, f.w)}`, steps: (f) => ["Boil the pasta until tender. Keep a cup of the water.", cookP(f.p), `Add the chopped ${names(f.v, f.w)} and simmer for 8 minutes with a splash of pasta water.`, `Toss with the pasta${f.h ? ` and the ${low(f.h)}` : ""}.`] },
  { id: "taco", at: "ld", min: 20, slots: [S("p", "wrap"), S("c", "wrapper", 1.2), S("v", "raw", 0.7), S("w", "leaf", 0.5, "?"), S("x", "top cheese", 1, "?")], name: (f) => `${f.p.name} tacos with ${names(f.v, f.w, f.x)}`, steps: (f) => [cookP(f.p), "Season with cumin, chili and lime if you like.", `Chop the ${names(f.v, f.w)}.`, `Warm the tortillas and fill them${f.x ? `. Top with the ${low(f.x)}` : ""}.`] },
  { id: "salad", at: "l", min: 15, slots: [S("p", "salad"), S("w", "leaf", 1.2), S("v", "raw"), S("c", "tuber bread grain", 0.7, "?"), S("x", "top cheese nut", 1, "?"), S("o", "oil", 1.2, "?")], name: (f) => `${f.p.name} salad with ${names(f.w, f.v, f.x)}`, steps: (f) => [f.p.key === "tuna" ? "Drain the tuna." : cookP(f.p), `Chop the ${names(f.w, f.v)}.`, `Toss with ${f.o ? "the olive oil and " : ""}lemon or vinegar, then add the ${names(f.p, f.x)}.`, ...(f.c ? [f.c.tags.includes("bread") ? "Serve with the bread." : `${cookC(f.c)} Serve on the side.`] : [])] },
  { id: "chili", at: "ld", min: 40, slots: [S("p", "chili", 0.8), S("b", "bean", 0.7, "?"), S("v", "sauce", 1.8), S("w", "base", 1, "?"), S("c", "grain tuber", 0.8, "?"), S("h", "cheese", 0.7, "?")], name: (f) => `${f.b ? f.p.name + " and " + low(f.b) : f.p.name} chili${f.c ? ` over ${low(f.c)}` : ""}`, steps: (f) => [f.p.tags.includes("bean") ? `Soften the ${low(f.w || f.v)} for 5 minutes.` : cookP(f.p), `Add the chopped ${names(f.v, f.w)}${f.b ? ", the drained beans" : ""}, chili powder and cumin. Simmer for 25 minutes.`, ...(f.c ? [cookC(f.c)] : []), `Serve${f.h ? ` topped with the ${low(f.h)}` : ""}.`], fix: (f) => { if (f.b === f.p) f.b = null; } },
  { id: "soup", at: "ld", min: 35, slots: [S("p", "soup"), S("v", "base sauce", 1.2), S("w", "wilt", 1, "?"), S("c", "bread tuber", 1, "?"), S("o", "oil", 1, "?")], name: (f) => `${f.p.name} soup with ${names(f.v, f.w)}`, steps: (f) => [`Soften the chopped ${low(f.v)} ${f.o ? "in the olive oil" : "in a splash of water"} for 5 minutes.`, `Add the ${low(f.p)} and 3 cups of water or broth. Simmer for 25 minutes${f.p.tags.includes("meat") ? " until the chicken reaches 165 F" : " until soft"}.`, ...(f.w ? [`Stir in the ${low(f.w)} for 2 minutes.`] : []), ...(f.c ? [f.c.tags.includes("bread") ? "Serve with the bread." : `${cookC(f.c)} Stir them in.`] : [])] },
  { id: "plate", at: "d", min: 30, slots: [S("p", "plate"), S("c", "tuber grain"), S("v", "side fry"), S("o", "oil", 1, "?")], name: (f) => `${f.p.name} with ${names(f.c, f.v)}`, steps: (f) => [cookC(f.c), cookP(f.p), ...cookV(f.v), `Plate it${f.o ? " and finish with the olive oil" : ""}.`] },
  { id: "spud", at: "ld", min: 50, slots: [S("c", "tuber", 1.1), S("p", "spud"), S("v", "side raw", 0.8), S("h", "cheese", 1, "?")], name: (f) => `Loaded ${low(f.c)} with ${names(f.p, f.v)}`, steps: (f) => ["Prick the potatoes and bake at 425 F for 45 minutes, or microwave for 8 to 10.", f.p.key === "cottage" ? "Season the cottage cheese with pepper." : cookP(f.p), ...cookV(f.v), `Split the potatoes and fill them${f.h ? `. Top with the ${low(f.h)}` : ""}.`] },
  { id: "sand", at: "l", min: 10, slots: [S("p", "sand egg"), S("c", "bread"), S("v", "raw", 0.5), S("w", "leaf", 0.4, "?"), S("x", "top cheese", 0.8, "?")], name: (f) => `${f.p.name === "Eggs" ? "Egg" : f.p.name === "Canned tuna" ? "Tuna" : f.p.name} sandwich with ${names(f.v, f.w, f.x)}`, steps: (f) => [f.p.key === "eggs" ? "Boil the eggs for 10 minutes, cool, peel and mash." : "Drain and mash the tuna.", `Slice the ${names(f.v, f.w, f.x)}.`, "Season and build the sandwich."] },
  { id: "boiled", at: "s", min: 12, slots: [S("p", "egg"), S("r", "fruit")], name: (f) => `Boiled eggs and ${low(f.r)}`, steps: () => ["Boil the eggs for 10 minutes, then cool and peel.", "Serve with the fruit."] },
  { id: "fnut", at: "s", min: 2, slots: [S("r", "fruit"), S("n", "nut spread")], name: (f) => `${f.r.name} with ${low(f.n)}`, steps: () => ["Wash and slice the fruit.", "Serve together."] },
];
