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
  F("lamb", "Ground lamb", 174370, "p", "ground bowl wrap spud", 120, 10, "Meat and fish", "wt"),
  F("salmon", "Salmon", 173686, "p", "fish bowl tray salad plate", 150, 10, "Meat and fish", "wt"),
  F("cod", "Cod", 171955, "p", "fish tray wrap plate", 180, 10, "Meat and fish", "wt"),
  F("shrimp", "Shrimp", 175179, "p", "fish bowl stir pasta wrap salad", 160, 10, "Meat and fish", "wt"),
  F("tuna", "Canned tuna", 173709, "p", "canned salad sand spud pastacold", 110, 5, "Pantry", ["can (5 oz)", "cans (5 oz)", 113]),
  F("tilapia", "Tilapia", 175176, "p", "fish tray wrap plate", 170, 10, "Meat and fish", "wt"),
  F("trout", "Rainbow trout", 173717, "p", "fish tray salad plate", 150, 10, "Meat and fish", "wt"),
  F("deli", "Sliced turkey", 172941, "p", "deli salad sand wrap", 110, 10, "Meat and fish", "wt"),
  F("eggs", "Eggs", 171287, "p", "egg", 100, 50, "Dairy and eggs", ["egg", "eggs", 50]),
  F("tofu", "Firm tofu", 172475, "p", "tofu bowl tray stir scram", 180, 10, "Produce", "wt"),
  F("yogurt", "Greek yogurt", 170894, "p", "yog", 200, 10, "Dairy and eggs", "wt"),
  F("cottage", "Cottage cheese", 172182, "p", "yog spud", 200, 10, "Dairy and eggs", "wt"),
  F("blackbeans", "Black beans", 175188, "p", "bean bowl wrap chili spud salad", 170, 10, "Pantry", ["can (15 oz)", "cans (15 oz)", 425]),
  F("chickpeas", "Chickpeas", 173801, "p", "bean bowl salad soup tray", 150, 10, "Pantry", ["can (15 oz)", "cans (15 oz)", 254]),
  F("lentils", "Lentils", 172420, "p", "lentil soup pasta", 65, 5, "Pantry", "wt"),
  F("tempeh", "Tempeh", 174272, "p", "tofu bowl tray stir", 120, 10, "Produce", "wt"),
  F("rice", "White rice", 168877, "c", "grain", 75, 5, "Pantry", "wt"),
  F("brownrice", "Brown rice", 169703, "c", "grain", 75, 5, "Pantry", "wt"),
  F("quinoa", "Quinoa", 168874, "c", "grain", 70, 5, "Pantry", "wt"),
  F("couscous", "Couscous", 169699, "c", "grain", 70, 5, "Pantry", "wt"),
  F("pasta", "Pasta", 169736, "c", "noodle", 85, 5, "Pantry", "wt"),
  F("ricenoodle", "Rice noodles", 169742, "c", "ricenoodle", 75, 5, "Pantry", "wt"),
  F("potato", "Potatoes", 170026, "c", "tuber", 280, 10, "Produce", "wt"),
  F("sweetpotato", "Sweet potatoes", 168482, "c", "tuber", 260, 10, "Produce", "wt"),
  F("oats", "Oats", 173904, "c", "oats", 55, 5, "Pantry", "wt"),
  F("bread", "Whole wheat bread", 172688, "c", "bread", 64, 32, "Bakery", ["slice", "slices", 32]),
  F("muffin", "English muffins", 175063, "c", "bread", 57, 57, "Bakery", ["muffin", "muffins", 57]),
  F("tortilla", "Flour tortillas", 175037, "c", "wrapper", 98, 49, "Bakery", ["tortilla (8 inch)", "tortillas (8 inch)", 49]),
  F("corntortilla", "Corn tortillas", 175036, "c", "wrapper", 72, 24, "Bakery", ["corn tortilla", "corn tortillas", 24]),
  F("pita", "Whole wheat pita", 174916, "c", "wrapper", 64, 64, "Bakery", ["pita", "pitas", 64]),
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
  F("cabbage", "Cabbage", 169975, "v", "raw fry", 100, 10, "Produce", "wt"),
  F("brussels", "Brussels sprouts", 170383, "v", "roast side", 110, 10, "Produce", "wt"),
  F("eggplant", "Eggplant", 169228, "v", "roast", 130, 10, "Produce", "wt"),
  F("peas", "Frozen peas", 170016, "v", "fry side", 80, 10, "Produce", "wt"),
  F("corn", "Frozen corn", 168398, "v", "fry side", 80, 10, "Produce", "wt"),
  F("celery", "Celery", 169988, "v", "raw base", 80, 10, "Produce", "wt"),
  F("banana", "Bananas", 173944, "r", "fruit pb", 118, 59, "Produce", ["banana", "bananas", 118]),
  F("apple", "Apples", 171688, "r", "fruit pb", 182, 91, "Produce", ["apple", "apples", 182]),
  F("blueberry", "Blueberries", 171711, "r", "fruit berry", 100, 10, "Produce", "wt"),
  F("strawberry", "Strawberries", 167762, "r", "fruit berry", 140, 10, "Produce", "wt"),
  F("orange", "Oranges", 169097, "r", "fruit", 131, 131, "Produce", ["orange", "oranges", 131]),
  F("pineapple", "Pineapple", 169124, "r", "fruit", 140, 10, "Produce", "wt"),
  F("mango", "Mango", 169910, "r", "fruit", 140, 10, "Produce", "wt"),
  F("peach", "Peaches", 169928, "r", "fruit pb", 150, 75, "Produce", ["peach", "peaches", 150]),
  F("pear", "Pears", 169118, "r", "fruit pb", 178, 89, "Produce", ["pear", "pears", 178]),
  F("grapes", "Grapes", 174683, "r", "fruit", 120, 10, "Produce", "wt"),
  F("raspberry", "Raspberries", 167755, "r", "fruit berry", 110, 10, "Produce", "wt"),
  F("avocado", "Avocado", 171706, "x", "top", 68, 34, "Produce", ["avocado", "avocados", 136]),
  F("oil", "Olive oil", 171413, "x", "oil", 10, 1, "Pantry", "wt"),
  F("almonds", "Almonds", 170567, "x", "nut", 25, 5, "Pantry", "wt"),
  F("walnuts", "Walnuts", 170187, "x", "nut", 25, 5, "Pantry", "wt"),
  F("chia", "Chia seeds", 170554, "x", "nut", 15, 5, "Pantry", "wt"),
  F("pb", "Peanut butter", 172470, "x", "spread", 32, 8, "Pantry", "wt"),
  F("cheddar", "Cheddar", 173414, "x", "cheese", 28, 7, "Dairy and eggs", "wt"),
  F("mozzarella", "Mozzarella", 170847, "x", "cheese", 28, 7, "Dairy and eggs", "wt"),
  F("feta", "Feta", 173420, "x", "cheese", 28, 7, "Dairy and eggs", "wt"),
  F("milk", "Milk, 2%", 171267, "x", "milk", 180, 10, "Dairy and eggs", "wt"),
];

// Sauces and fresh flavorings. They are not picked one by one: a flavor below brings its own. spoon: [grams, one, many]
const Z = (key, name, id, aisle, buy, spoon) => ({ key: "z-" + key, name, id, role: "s", tags: [], g: 0, step: 1, aisle, buy, spoon });
const TSP = (g) => [g, "tsp", "tsp"];
export const SAUCES = [
  Z("garlic", "Garlic", 169230, "Produce", ["head", "heads", 40], [3, "clove", "cloves"]), Z("ginger", "Fresh ginger", 169231, "Produce", ["small piece", "small pieces", 50], TSP(2)),
  Z("lemon", "Lemon juice", 167747, "Produce", ["lemon", "lemons", 45], TSP(5)), Z("lime", "Lime juice", 168156, "Produce", ["lime", "limes", 30], TSP(5)),
  Z("cilantro", "Cilantro", 169997, "Produce", ["bunch", "bunches", 40], [1, "sprig", "sprigs"]), Z("basil", "Fresh basil", 172232, "Produce", ["bunch", "bunches", 30], [0.5, "leaf", "leaves"]),
  Z("soy", "Soy sauce, low sodium", 172473, "Pantry", ["bottle", "bottles", 300], TSP(6)), Z("teriyaki", "Teriyaki sauce, low sodium", 172890, "Pantry", ["bottle", "bottles", 300], TSP(6)),
  Z("bbq", "Barbecue sauce", 174523, "Pantry", ["bottle", "bottles", 500], TSP(6)), Z("hot", "Hot sauce", 174527, "Pantry", ["bottle", "bottles", 150], TSP(5)),
  Z("salsa", "Salsa", 174524, "Pantry", ["jar", "jars", 450], TSP(5.4)), Z("marinara", "Marinara sauce, low sodium", 171597, "Pantry", ["jar", "jars", 680], TSP(5.4)),
  Z("pesto", "Basil pesto", 171579, "Pantry", ["jar", "jars", 180], TSP(5)), Z("hummus", "Hummus", 174289, "Produce", ["tub", "tubs", 280], TSP(5)),
  Z("coconut", "Coconut milk", 170173, "Pantry", ["can", "cans", 400], TSP(5)), Z("olives", "Olives", 169094, "Pantry", ["jar", "jars", 170], [4, "olive", "olives"]),
  Z("mustard", "Mustard", 172234, "Pantry", ["bottle", "bottles", 225], TSP(5)), Z("balsamic", "Balsamic vinegar", 172241, "Pantry", ["bottle", "bottles", 250], TSP(5.3)),
  Z("parmesan", "Parmesan", 171247, "Dairy and eggs", ["tub", "tubs", 140], TSP(1.7)), Z("honey", "Honey", 169640, "Pantry", ["bottle", "bottles", 340], TSP(7)),
  Z("curry", "Curry powder", 170924, "Pantry", ["jar", "jars", 45], TSP(2)), Z("chili", "Chili powder", 171319, "Pantry", ["jar", "jars", 65], TSP(2.7)),
  Z("paprika", "Smoked paprika", 171329, "Pantry", ["jar", "jars", 50], TSP(2.3)), Z("cinnamon", "Cinnamon", 171320, "Pantry", ["jar", "jars", 60], TSP(2.6)),
  Z("cocoa", "Cocoa powder", 169593, "Pantry", ["box", "boxes", 220], TSP(1.8)), Z("peanut", "Peanut butter", 172470, "Pantry", ["jar", "jars", 450], TSP(5.3)),
];
// A flavor: name, grams of each sauce for one plate, what it suits (m meat, f fish, b beans and tofu, e eggs, s sweet), when it goes in, and what to do
const L = (id, name, z, on, when, how) => ({ id, name, z, on, when, how });
export const FLAVORS = [
  L("lemon", "Lemon herb", { lemon: 15, garlic: 6 }, "mfb", "first", "Mix the lemon juice, crushed garlic and a pinch of dried oregano. Coat the IT and leave it for 10 minutes."),
  L("parm", "Garlic parmesan", { garlic: 6, parmesan: 10 }, "mfbe", "last", "Toss with the crushed garlic and parmesan while hot."),
  L("chililime", "Chili lime", { lime: 15, chili: 3 }, "mfb", "first", "Rub the IT with the chili powder and lime juice."),
  L("teriyaki", "Teriyaki", { teriyaki: 30, ginger: 4 }, "mfb", "last", "Bubble the teriyaki sauce and grated ginger in a small pan for 1 minute and spoon it over."),
  L("gingersoy", "Ginger soy", { soy: 12, ginger: 6, garlic: 6 }, "mfb", "last", "Stir in the soy sauce, grated ginger and crushed garlic and heat for 1 minute."),
  L("curry", "Coconut curry", { curry: 4, coconut: 50, garlic: 3 }, "mfb", "last", "Warm the curry powder and crushed garlic in the pan for 30 seconds, add the coconut milk, simmer for 3 minutes and spoon it over."),
  L("bbq", "Barbecue", { bbq: 30 }, "mb", "last", "Warm the barbecue sauce and spoon it over."),
  L("pesto", "Pesto", { pesto: 14 }, "mfe", "last", "Spoon the pesto over just before you eat."),
  L("greek", "Greek", { lemon: 10, olives: 24, garlic: 3 }, "mfb", "last", "Finish with the lemon juice, crushed garlic, sliced olives and a pinch of oregano."),
  L("honeymustard", "Honey mustard", { honey: 7, mustard: 15 }, "mf", "last", "Whisk the honey and mustard and spoon over."),
  L("balsamic", "Balsamic", { balsamic: 16, garlic: 3, basil: 3 }, "mb", "last", "Add the balsamic vinegar and crushed garlic, bubble for 1 minute, and top with torn basil."),
  L("salsa", "Salsa", { salsa: 60, lime: 5, cilantro: 3 }, "mfbe", "last", "Spoon the salsa over, squeeze on the lime and scatter the cilantro."),
  L("cajun", "Cajun", { paprika: 2.3, garlic: 3, lemon: 5 }, "mfb", "first", "Rub the IT with the paprika, crushed garlic, a pinch of cayenne and thyme, and the lemon juice."),
  L("buffalo", "Buffalo", { hot: 15, garlic: 3 }, "mb", "last", "Mix the hot sauce and crushed garlic and spoon it over."),
  L("tandoori", "Tandoori", { curry: 3, paprika: 2.3, lemon: 10, ginger: 4 }, "mfb", "first", "Mix the curry powder, paprika, lemon juice and grated ginger. Coat the IT and leave it for 10 minutes."),
  L("italian", "Italian", { marinara: 90, basil: 3 }, "mfbe", "last", "Warm the marinara sauce, spoon it over and add torn basil."),
  L("satay", "Peanut lime", { peanut: 12, soy: 8, lime: 10 }, "mb", "last", "Whisk the peanut butter, soy sauce and lime juice with a splash of hot water and spoon over."),
  L("hummus", "Mediterranean", { hummus: 40, lemon: 8, paprika: 1 }, "mb", "last", "Serve with the hummus, lemon juice and a dusting of paprika."),
  L("cinnamon", "Cinnamon", { cinnamon: 1.3 }, "s", "last", "Dust with the cinnamon."),
  L("honey", "Honey", { honey: 7 }, "s", "last", "Drizzle with the honey."),
  L("cocoa", "Cocoa", { cocoa: 5 }, "s", "last", "Stir the cocoa powder in well."),
  L("lemonsweet", "Lemon", { lemon: 8, honey: 4 }, "s", "last", "Stir in the lemon juice and honey."),
  L("vanilla", "Vanilla", {}, "s", "last", "Add a few drops of vanilla."),
];
export const GROUPS = [["p", "Protein"], ["c", "Carbs"], ["v", "Vegetables"], ["r", "Fruit"], ["x", "Fats and dairy"]];
export const ROLE_TAGS = { p: "bowl tray stir wrap salad plate mine", c: "grain tuber mine", v: "raw roast fry side egg mine", r: "fruit mine", x: "top nut mine" };
export const DEFAULT = "chicken salmon beef eggs yogurt blackbeans rice potato oats tortilla pasta broccoli spinach tomato pepper onion banana blueberry avocado oil almonds cheddar".split(" ");

const SHORT = { corn: "corn", peas: "peas", chicken: "chicken", thigh: "chicken thighs", turkey: "ground turkey", beef: "beef", steak: "steak", pork: "pork", lamb: "lamb", trout: "trout", tuna: "tuna", tofu: "tofu", yogurt: "Greek yogurt", muffin: "English muffins", pita: "pita", bread: "bread", oil: "olive oil", brussels: "Brussels sprouts" };
export const low = (f) => SHORT[f.key] || f.name.charAt(0).toLowerCase() + f.name.slice(1).replace(/, 2%/, "");
const cookP = (f) => {
  const n = low(f), t = f.tags;
  if (t.includes("canned") || t.includes("bean")) return `Drain and rinse the ${n}, then warm through for 3 minutes.`;
  if (t.includes("deli")) return "Slice the turkey into strips.";
  if (t.includes("lentil")) return "Simmer the lentils in plenty of water for 20 to 25 minutes until soft, then drain.";
  if (t.includes("egg")) return "Cook the eggs until the whites and yolks are set.";
  if (t.includes("tofu")) return `Press the ${n} dry, cube it and brown it in a hot pan for 8 to 10 minutes.`;
  if (t.includes("ground")) return `Brown the ${n} for 7 to 9 minutes, breaking it up, until it reaches ${f.key === "turkey" ? 165 : 160} F.`;
  if (f.key === "shrimp") return "Cook the shrimp for 2 to 3 minutes a side until pink and firm.";
  if (t.includes("fish")) return `Cook the ${n} for 4 to 5 minutes a side until it flakes and reaches 145 F.`;
  if (f.key === "chicken" || f.key === "thigh") return `Season the ${n} and cook for 6 to 8 minutes a side until the center reaches 165 F.`;
  if (t.includes("meat")) return `Season the ${n} and cook to at least 145 F in the center, then rest it for 3 minutes.`;
  return `Cook the ${n} as the package says.`;
};
const cookC = (f) => ({ rice: "Rinse the rice and simmer it, covered, in twice its volume of water for 15 minutes.", brownrice: "Simmer the brown rice, covered, in two and a half times its volume of water for 40 minutes.", quinoa: "Rinse the quinoa and simmer it, covered, in twice its volume of water for 15 minutes.", potato: "Cube the potatoes and boil for 12 to 15 minutes until soft.", couscous: "Pour the same volume of boiling water over the couscous, cover for 5 minutes and fluff it.", ricenoodle: "Soak the rice noodles in boiling water for 6 to 8 minutes, then drain.", pasta: "Boil the pasta until tender, then drain.", sweetpotato: "Cube the sweet potatoes and boil for 10 to 12 minutes until soft." })[f.key] || `Cook the ${low(f)} as the package says.`;
// "potato hash", not "potatoes hash"
export const one = (f) => { const n = low(f); return /^(brussels|green beans|asparagus|swiss)/i.test(n) ? n : n.replace(/ies$/, "y").replace(/(tomato|potato|peach|radish)es$/, "$1").replace(/([^s])s$/, "$1"); };
const ones = (...a) => { a = a.filter(Boolean).map(one); return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1); };
const names = (...a) => { a = a.filter(Boolean).map(low); return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a.at(-1); };
const cookV = (...a) => { a = a.filter(Boolean); const w = a.filter((f) => f.tags.includes("leaf") || f.tags.includes("raw") && !f.tags.includes("fry")), h = a.filter((f) => !w.includes(f)); return [h.length && `Cook the ${names(...h)} for 5 to 7 minutes until just tender.`, w.length && `Wash and chop the ${names(...w)}.`].filter(Boolean); };
const C = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const fat = (f) => (f.o ? "in the olive oil" : "in a nonstick pan");
// s: slot, tags it accepts, share of the normal portion, "?" when the meal works without it
const S = (k, tags, x = 1, opt) => ({ k, tags: tags.split(" "), x, opt: opt === "?" });

// Which flavors make sense for a kind of dish. "any" leaves out the few that need a sauce pan full of pasta.
export const SUITS = { any: "lemon parm chililime teriyaki gingersoy curry bbq pesto greek honeymustard balsamic salsa cajun buffalo tandoori italian satay hummus", salad: "lemon chililime gingersoy pesto greek honeymustard balsamic salsa cajun buffalo tandoori satay hummus", fries: "lemon parm chililime bbq pesto honeymustard cajun buffalo", grill: "lemon chililime teriyaki bbq pesto greek honeymustard cajun tandoori satay hummus", fish: "lemon parm chililime teriyaki gingersoy curry pesto greek salsa cajun tandoori italian honeymustard", asian: "teriyaki gingersoy curry satay", mex: "chililime salsa bbq buffalo cajun", mexegg: "salsa", egg: "parm pesto salsa italian", smoky: "cajun salsa parm bbq", pasta: "pesto italian parm lemon cajun balsamic", soup: "curry lemon chililime italian cajun gingersoy", chowder: "cajun curry", bake: "parm buffalo bbq italian salsa pesto cajun", stew: "italian curry balsamic cajun", burger: "bbq honeymustard buffalo cajun salsa", yog: "greek tandoori cajun chililime" };

export const MEALS = [
  { id: "oat", sweet: 1, at: "b", min: 8, slots: [S("c", "oats"), S("p", "yog", 0.6, "?"), S("r", "fruit"), S("n", "nut spread", 1, "?"), S("m", "milk", 1, "?")], name: (f) => `Oatmeal with ${names(f.r, f.n)}`, steps: (f) => [`Simmer the oats in ${f.m ? "the milk plus the same amount of water" : "twice their volume of water"} for 5 minutes.`, `Top with the ${names(f.r, f.n, f.p)}.`] },
  { id: "yog", sweet: 1, at: "bs", min: 5, slots: [S("p", "yog"), S("r", "fruit"), S("n", "nut", 0.8, "?"), S("c", "oats", 0.6, "?")], name: (f) => `${C(low(f.p))} with ${names(f.r, f.n)}`, steps: (f) => [`Spoon the ${low(f.p)} into a bowl.`, `Top with the ${names(f.r, f.n)}${f.c ? " and dry toasted oats" : ""}.`] },
  { id: "omelet", hot: "egg", at: "b", min: 12, slots: [S("p", "egg", 1.5), S("v", "egg", 0.7), S("w", "egg", 0.5, "?"), S("h", "cheese", 1, "?"), S("c", "bread tuber", 0.8, "?"), S("o", "oil", 0.5, "?")], name: (f) => `Omelet with ${names(f.v, f.w, f.h)}`, steps: (f) => [`Chop the ${names(f.v, f.w)} and soften ${fat(f)} for 3 to 4 minutes.`, "Beat the eggs, pour them in and cook on medium until set.", ...(f.h ? [`Add the ${low(f.h)} and fold.`] : []), ...(f.c ? [f.c.tags.includes("bread") ? "Serve with toast." : `${cookC(f.c)} Serve on the side.`] : [])] },
  { id: "btaco", hot: "mexegg", at: "b", min: 12, slots: [S("p", "egg", 1.5), S("c", "wrapper"), S("b", "bean", 0.5, "?"), S("v", "egg raw", 0.6, "?"), S("x", "top cheese", 0.7, "?")], name: (f) => `Breakfast tacos with ${names(f.b, f.v, f.x) || "eggs"}`, steps: (f) => ["Scramble the eggs on medium until set.", `Warm the tortillas${f.b ? " and the drained beans" : ""}.`, `Fill with the eggs${f.v || f.x ? ` and the ${names(f.v, f.x)}` : ""}.`] },
  { id: "toast", at: "bs", min: 6, slots: [S("c", "bread"), S("x", "spread top"), S("r", "pb", 0.5, "?"), S("p", "egg", 1, "?")], name: (f) => `Toast with ${names(f.x, f.x.key === "avocado" ? null : f.r, f.x.key === "avocado" ? f.p : null)}`, steps: (f) => ["Toast the bread.", `Spread on the ${low(f.x)}.`, f.x.key === "avocado" ? (f.p ? "Top with the eggs, cooked until set." : "Season and serve.") : f.r ? `Top with sliced ${low(f.r)}.` : "Serve."], fix: (f) => { if (f.x.key === "avocado") f.r = null; else f.p = null; } },
  { id: "scram", hot: "smoky", at: "b", min: 15, slots: [S("p", "scram"), S("v", "egg", 0.7), S("w", "wilt", 1, "?"), S("c", "tuber bread", 0.8, "?"), S("o", "oil", 0.8, "?")], name: (f) => `Tofu scramble with ${names(f.v, f.w)}`, steps: (f) => [`Crumble the tofu and brown it ${fat(f)} for 6 minutes.`, `Add the ${names(f.v, f.w)} and cook for 4 minutes.`, ...(f.c ? [f.c.tags.includes("bread") ? "Serve with toast." : `${cookC(f.c)} Serve alongside.`] : [])] },
  { id: "bowl", hot: "any", at: "ld", min: 25, slots: [S("p", "bowl"), S("c", "grain"), S("v", "fry side raw"), S("w", "leaf raw fry", 0.7, "?"), S("x", "top cheese", 0.8, "?"), S("o", "oil", 0.8, "?")], name: (f) => `${C(one(f.p))} and ${low(f.c)} bowl with ${names(f.v, f.w)}`, steps: (f) => [cookC(f.c), cookP(f.p), ...cookV(f.v, f.w), `Build the bowl${f.x ? ` and top with the ${low(f.x)}` : ""}.`] },
  { id: "tray", hot: "any", at: "d", min: 40, slots: [S("p", "tray"), S("c", "tuber"), S("v", "roast"), S("w", "roast", 0.6, "?"), S("o", "oil", 1.2, "?")], name: (f) => `Tray-baked ${low(f.p)} with ${names(f.c, f.v, f.w)}`, steps: (f) => ["Heat the oven to 425 F.", `Cube the ${low(f.c)}, toss with ${f.o ? "half the olive oil" : "a pinch of salt"} and roast for 15 minutes.`, `Add the ${names(f.p, f.v, f.w)}${f.o ? " and the rest of the oil" : ""}. Roast for 15 to 20 minutes more.`, f.p.tags.includes("fish") ? "The fish is ready at 145 F." : f.p.key === "pork" ? "The pork is ready at 145 F. Rest it for 3 minutes." : f.p.key === "chicken" || f.p.key === "thigh" ? "The chicken is ready at 165 F in the center." : "Serve hot."] },
  { id: "stir", hot: "asian", at: "ld", min: 20, slots: [S("p", "stir"), S("c", "grain noodle ricenoodle"), S("v", "fry"), S("w", "fry", 0.7, "?"), S("o", "oil", 1.2, "?")], name: (f) => `${C(one(f.p))} stir-fry with ${names(f.v, f.w, f.c)}`, steps: (f) => [f.c.key === "pasta" ? "Boil the pasta until tender, then drain." : cookC(f.c), `Slice the ${low(f.p)} thin and stir-fry ${fat(f)} until cooked through${f.p.key === "tofu" ? "" : f.p.key.match(/chicken|thigh/) ? " (165 F)" : " (145 F)"}. Set aside.`, `Stir-fry the ${names(f.v, f.w)} for 4 to 5 minutes.`, "Put it all back in the pan and toss."] },
  { id: "pasta", hot: "pasta", at: "ld", min: 25, slots: [S("p", "pasta"), S("c", "noodle"), S("v", "sauce", 1.4), S("w", "wilt fry", 0.8, "?"), S("h", "cheese", 0.8, "?"), S("o", "oil", 0.8, "?")], name: (f) => `Pasta with ${names(f.p, f.v, f.w)}`, steps: (f) => ["Boil the pasta until tender. Keep a cup of the water.", cookP(f.p), `Add the chopped ${names(f.v, f.w)} and simmer for 8 minutes with a splash of pasta water.`, `Toss with the pasta${f.h ? ` and the ${low(f.h)}` : ""}.`] },
  { id: "taco", hot: "mex", at: "ld", min: 20, slots: [S("p", "wrap"), S("c", "wrapper", 1.2), S("v", "raw", 0.7), S("w", "leaf", 0.5, "?"), S("x", "top cheese", 1, "?")], name: (f) => `${C(one(f.p))} tacos with ${names(f.v, f.w, f.x)}`, steps: (f) => [cookP(f.p), `Chop the ${names(f.v, f.w)}.`, `Warm the tortillas and fill them${f.x ? `. Top with the ${low(f.x)}` : ""}.`] },
  { id: "salad", hot: "salad", at: "l", min: 15, slots: [S("p", "salad"), S("w", "leaf", 1.2), S("v", "raw"), S("c", "tuber bread grain", 0.7, "?"), S("x", "top cheese nut", 1, "?"), S("o", "oil", 1.2, "?")], name: (f) => `${C(one(f.p))} salad with ${names(f.w, f.v, f.x)}`, steps: (f) => [f.p.key === "tuna" ? "Drain the tuna." : cookP(f.p), `Chop the ${names(f.w, f.v)}.`, `Toss with ${f.o ? "the olive oil and " : ""}a squeeze of lemon or vinegar, then add the ${names(f.p, f.x)}.`, ...(f.c ? [f.c.tags.includes("bread") ? "Serve with the bread." : `${cookC(f.c)} Serve on the side.`] : [])] },
  { id: "chili", at: "ld", min: 40, slots: [S("p", "chili", 0.8), S("b", "bean", 0.7, "?"), S("v", "sauce", 1.8), S("w", "base", 1, "?"), S("c", "grain tuber", 0.8, "?"), S("h", "cheese", 0.7, "?")], fixed: { chili: 5 }, name: (f) => `${f.b ? C(one(f.p)) + " and " + one(f.b) : C(one(f.p))} chili${f.c ? ` over ${low(f.c)}` : ""}`, steps: (f) => [f.p.tags.includes("bean") ? `Soften the ${low(f.w || f.v)} for 5 minutes.` : cookP(f.p), `Add the chopped ${names(f.v, f.w)}${f.b ? ", the drained beans" : ""}, chili powder and cumin. Simmer for 25 minutes.`, ...(f.c ? [cookC(f.c)] : []), `Serve${f.h ? ` topped with the ${low(f.h)}` : ""}.`], fix: (f) => { if (f.b === f.p) f.b = null; } },
  { id: "soup", hot: "soup", at: "ld", min: 35, slots: [S("p", "soup"), S("v", "base sauce", 1.2), S("w", "wilt", 1, "?"), S("c", "bread tuber", 1, "?"), S("o", "oil", 1, "?")], name: (f) => `${C(one(f.p))} soup with ${names(f.v, f.w)}`, steps: (f) => [`Soften the chopped ${low(f.v)} ${f.o ? "in the olive oil" : "in a splash of water"} for 5 minutes.`, `Add the ${low(f.p)} and 3 cups of water or broth. Simmer for 25 minutes${f.p.tags.includes("meat") ? " until the chicken reaches 165 F" : " until soft"}.`, ...(f.w ? [`Stir in the ${low(f.w)} for 2 minutes.`] : []), ...(f.c ? [f.c.tags.includes("bread") ? "Serve with the bread." : `${cookC(f.c)} Stir them in.`] : [])] },
  { id: "plate", hot: "any", at: "d", min: 30, slots: [S("p", "plate"), S("c", "tuber grain"), S("v", "side fry"), S("o", "oil", 1, "?")], name: (f) => `${C(low(f.p))} with ${names(f.c, f.v)}`, steps: (f) => [cookC(f.c), cookP(f.p), ...cookV(f.v), `Plate it${f.o ? " and finish with the olive oil" : ""}.`] },
  { id: "spud", hot: "mex", at: "ld", min: 50, slots: [S("c", "tuber", 1.1), S("p", "spud"), S("v", "side raw", 0.8), S("h", "cheese", 1, "?")], name: (f) => `Loaded ${low(f.c)} with ${names(f.p, f.v)}`, steps: (f) => ["Prick the potatoes and bake at 425 F for 45 minutes, or microwave for 8 to 10.", f.p.key === "cottage" ? "Season the cottage cheese with pepper." : cookP(f.p), ...cookV(f.v), `Split the potatoes and fill them${f.h ? `. Top with the ${low(f.h)}` : ""}.`] },
  { id: "sand", at: "l", min: 10, slots: [S("p", "sand egg"), S("c", "bread"), S("v", "raw", 0.5), S("w", "leaf", 0.4, "?"), S("x", "top cheese", 0.8, "?")], name: (f) => `${f.p.name === "Eggs" ? "Egg" : f.p.name === "Canned tuna" ? "Tuna" : C(low(f.p))} sandwich with ${names(f.v, f.w, f.x)}`, steps: (f) => [f.p.key === "eggs" ? "Boil the eggs for 10 minutes, cool, peel and mash." : f.p.key === "deli" ? "Lay out the sliced turkey." : "Drain and mash the tuna.", `Slice the ${names(f.v, f.w, f.x)}.`, "Season and build the sandwich."] },
  { id: "boiled", at: "s", min: 12, slots: [S("p", "egg"), S("r", "fruit")], name: (f) => `Boiled eggs and ${low(f.r)}`, steps: () => ["Boil the eggs for 10 minutes, then cool and peel.", "Serve with the fruit."] },
  { id: "fnut", at: "s", min: 2, slots: [S("r", "fruit"), S("n", "nut spread")], name: (f) => `${C(low(f.r))} with ${low(f.n)}`, steps: () => ["Wash and slice the fruit.", "Serve together."] },
  { id: "smoothie", at: "bs", min: 4, sweet: 1, slots: [S("p", "yogurt"), S("r", "fruit"), S("q", "fruit", 0.6, "?"), S("n", "spread chia", 0.5, "?"), S("m", "milk", 0.8, "?")], name: (f) => `${ones(f.r, f.q)} smoothie`, steps: (f) => [`Blend the ${names(f.p, f.r, f.q, f.n)} with ${f.m ? "the milk" : "a cup of water"} and ice until smooth.`] },
  { id: "night", at: "b", min: 5, sweet: 1, slots: [S("c", "oats"), S("p", "yogurt", 0.8), S("r", "fruit"), S("m", "milk", 0.7, "?"), S("n", "nut spread", 0.7, "?")], name: (f) => `Overnight oats with ${names(f.r, f.n)}`, steps: (f) => [`The night before, stir the oats, ${low(f.p)} and ${f.m ? "milk" : "half a cup of water"} in a jar and chill.`, `Top with the ${names(f.r, f.n)}.`] },
  { id: "bakedoat", at: "b", min: 35, sweet: 1, slots: [S("c", "oats"), S("p", "egg", 0.5), S("r", "fruit"), S("m", "milk", 0.8, "?"), S("n", "nut", 0.8, "?")], name: (f) => `Baked oats with ${names(f.r, f.n)}`, steps: (f) => [`Mix the oats, eggs, ${names(f.r)} and ${f.m ? "milk" : "half a cup of water"} in a small dish.`, `Bake at 375 F for 25 minutes until set${f.n ? `. Scatter on the ${low(f.n)}` : ""}.`] },
  { id: "pancake", at: "b", min: 15, sweet: 1, slots: [S("c", "oats", 0.9), S("p", "egg"), S("r", "banana"), S("q", "berry", 0.6, "?"), S("y", "yogurt", 0.4, "?")], name: () => "Banana oat pancakes", steps: (f) => ["Blend the oats, eggs and banana to a batter.", "Cook small pancakes in a nonstick pan for 2 minutes a side.", ...(f.q || f.y ? [`Top with the ${names(f.q, f.y)}.`] : [])] },
  { id: "warmfruit", at: "bs", min: 8, slots: [S("r", "pb"), S("p", "yog"), S("n", "nut", 0.8, "?")], fixed: { cinnamon: 1.3 }, name: (f) => `Warm cinnamon ${low(f.r)} with ${names(f.p, f.n)}`, steps: (f) => [`Slice the ${low(f.r)} and cook with the cinnamon and a splash of water for 4 to 5 minutes until soft.`, `Spoon over the ${low(f.p)}${f.n ? ` and add the ${low(f.n)}` : ""}.`] },
  { id: "potcake", at: "b", min: 20, slots: [S("c", "tuber", 0.8), S("p", "yog egg"), S("v", "onion carrot zucchini", 0.6, "?"), S("o", "oil", 0.8, "?")], name: (f) => `Crispy ${one(f.c)} cakes with ${low(f.p)}`, steps: (f) => [`Grate the ${names(f.c, f.v)} and squeeze dry in a towel.`, `Shape into thin cakes and fry ${fat(f)} for 4 to 5 minutes a side until crisp.`, f.p.key === "eggs" ? "Top with the eggs, cooked until set." : `Serve with the ${low(f.p)}.`] },
  { id: "skilletb", at: "b", min: 15, hot: "smoky", slots: [S("p", "meat ground deli tofu", 0.7), S("v", "fry egg"), S("w", "egg fry", 0.6, "?"), S("h", "cheese", 0.7, "?")], name: (f) => `${C(one(f.p))} breakfast skillet with ${names(f.v, f.w, f.h)}`, steps: (f) => [cookP(f.p), `Add the chopped ${names(f.v, f.w)} and cook for 5 minutes.`, ...(f.h ? [`Melt the ${low(f.h)} on top.`] : [])] },
  { id: "eggmuff", at: "bs", min: 25, hot: "egg", slots: [S("p", "egg", 1.2), S("v", "egg", 0.7), S("w", "egg", 0.5, "?"), S("h", "cheese", 0.8, "?")], name: (f) => `Egg muffins with ${names(f.v, f.w, f.h)}`, steps: (f) => [`Chop the ${names(f.v, f.w)} and divide between the cups of an oiled muffin tin.`, `Pour in the beaten eggs${f.h ? ` and top with the ${low(f.h)}` : ""}.`, "Bake at 375 F for 18 minutes until set."] },
  { id: "shak", at: "bld", min: 25, slots: [S("p", "egg", 1.4), S("v", "tomato", 1.4), S("w", "pepper onion", 1), S("c", "bread wrapper", 0.8, "?"), S("h", "feta", 0.8, "?")], fixed: { paprika: 2.3, garlic: 6 }, name: (f) => `Shakshuka with ${names(f.w, f.h)}`, steps: (f) => [`Soften the ${low(f.w)}, then add the garlic, paprika and chopped tomatoes and simmer for 10 minutes.`, "Make wells, crack in the eggs, cover and cook until set.", ...(f.h || f.c ? [`Serve with the ${names(f.h, f.c)}.`] : [])] },
  { id: "eggsand", at: "bl", min: 10, hot: "egg", slots: [S("c", "bread wrapper"), S("p", "egg"), S("h", "cheese", 0.8, "?"), S("w", "leaf raw", 0.4, "?")], name: (f) => `Egg${f.h ? ` and ${low(f.h)}` : ""} breakfast ${f.c.tags.includes("wrapper") ? "wrap" : "sandwich"}`, steps: (f) => ["Cook the eggs until set.", `Warm the ${low(f.c)}.`, `Fill with the ${names(f.p, f.h, f.w)}.`] },
  { id: "savyog", at: "bs", min: 5, slots: [S("p", "yog"), S("v", "cucumber tomato carrot"), S("w", "raw", 0.5, "?"), S("o", "oil", 0.4, "?")], fixed: { lemon: 5 }, name: (f) => `Savory ${low(f.p)} bowl with ${names(f.v, f.w)}`, steps: (f) => [`Season the ${low(f.p)} with salt, pepper and the lemon juice.`, `Top with the chopped ${names(f.v, f.w)}${f.o ? " and the olive oil" : ""}.`] },
  { id: "hash", at: "bld", min: 25, hot: "smoky", slots: [S("p", "meat ground"), S("c", "tuber", 0.9), S("v", "fry egg"), S("o", "oil", 0.8, "?")], name: (f) => `${C(one(f.p))} and ${one(f.c)} hash with ${low(f.v)}`, steps: (f) => [`Dice the ${low(f.c)} small and fry ${fat(f)} for 12 minutes until crisp.`, `Add the chopped ${low(f.v)} for 4 minutes and set aside.`, cookP(f.p), "Chop it and toss everything together."] },
  { id: "onepan", at: "ld", min: 20, hot: "any", slots: [S("p", "meat ground tofu shrimp"), S("v", "fry"), S("w", "fry wilt", 0.7, "?"), S("h", "cheese", 0.7, "?"), S("o", "oil", 0.8, "?")], name: (f) => `One-pan ${low(f.p)} with ${names(f.v, f.w, f.h)}`, steps: (f) => [cookP(f.p), `Add the ${names(f.v, f.w)} to the same pan and cook for 6 minutes.`, ...(f.h ? [`Cover with the ${low(f.h)} until it melts.`] : [])] },
  { id: "skewer", at: "ld", min: 25, hot: "grill", slots: [S("p", "stir"), S("v", "roast raw"), S("w", "roast", 0.7, "?"), S("c", "grain wrapper", 0.8, "?"), S("o", "oil", 0.8, "?")], name: (f) => `${C(one(f.p))} skewers with ${names(f.v, f.w)}`, steps: (f) => [`Cube the ${low(f.p)} and thread it on skewers.`, `Grill or broil for 10 to 12 minutes, turning, until ${/chicken|thigh/.test(f.p.key) ? "the center reaches 165 F" : f.p.key === "shrimp" ? "pink and firm" : f.p.tags.includes("tofu") ? "browned" : "the center reaches 145 F"}.`, ...cookV(f.v, f.w), ...(f.c ? [f.c.tags.includes("wrapper") ? `Warm the ${low(f.c)} to serve.` : cookC(f.c)] : [])] },
  { id: "foil", at: "ld", min: 25, hot: "fish", slots: [S("p", "fish"), S("v", "roast side"), S("w", "roast raw", 0.6, "?"), S("o", "oil", 0.8, "?")], name: (f) => `Foil-baked ${low(f.p)} with ${names(f.v, f.w)}`, steps: (f) => ["Heat the oven to 400 F.", `Lay the sliced ${names(f.v, f.w)} on foil with the ${low(f.p)} on top${f.o ? " and the olive oil" : ""}. Seal it.`, "Bake for 15 to 18 minutes until the fish reaches 145 F."] },
  { id: "lwrap", at: "l", min: 15, hot: "salad", slots: [S("p", "wrap ground deli"), S("w", "romaine cabbage"), S("v", "raw", 0.7), S("x", "top nut", 0.7, "?")], name: (f) => `${C(one(f.p))} lettuce wraps with ${names(f.v, f.x)}`, steps: (f) => [cookP(f.p), `Slice the ${names(f.v, f.x)} thin.`, `Spoon everything into the ${low(f.w)} leaves.`] },
  { id: "burger", at: "ld", min: 20, hot: "burger", slots: [S("p", "ground"), S("w", "leaf"), S("v", "raw"), S("h", "cheese", 0.8, "?"), S("c", "tuber", 0.6, "?")], name: (f) => `${C(one(f.p))} burger bowl with ${names(f.v, f.h)}`, steps: (f) => [`Shape the ${low(f.p)} into patties and cook for 4 to 5 minutes a side until the center reaches ${f.p.key === "turkey" ? 165 : 160} F.`, ...(f.c ? [cookC(f.c)] : []), `Serve on the chopped ${names(f.w, f.v)}${f.h ? ` with the ${low(f.h)}` : ""}.`] },
  { id: "meatball", at: "ld", min: 30, hot: "any", slots: [S("p", "ground"), S("c", "grain noodle tuber", 0.9, "?"), S("v", "side fry"), S("w", "wilt raw", 0.6, "?")], name: (f) => `${C(one(f.p))} meatballs with ${names(f.c, f.v)}`, steps: (f) => [`Roll the seasoned ${low(f.p)} into balls and bake at 425 F for 15 minutes until they reach ${f.p.key === "turkey" ? 165 : 160} F.`, ...(f.c ? [cookC(f.c)] : []), ...cookV(f.v, f.w)] },
  { id: "mash", at: "d", min: 30, hot: "any", slots: [S("p", "meat"), S("c", "tuber cauliflower"), S("v", "side fry"), S("m", "milk", 0.3, "?"), S("o", "oil", 0.6, "?")], name: (f) => `${C(low(f.p))} over mashed ${low(f.c)} with ${low(f.v)}`, steps: (f) => [f.c.key === "cauliflower" ? "Boil the cauliflower for 10 minutes until soft and drain." : cookC(f.c), `Mash with ${f.m ? "the milk" : "a splash of cooking water"}, salt and pepper.`, cookP(f.p), ...cookV(f.v)] },
  { id: "fries", at: "ld", min: 35, hot: "fries", slots: [S("p", "meat fish"), S("c", "tuber"), S("v", "side raw"), S("o", "oil", 1, "?")], name: (f) => `${f.p.tags.includes("fish") && f.p.key !== "shrimp" ? `${C(low(f.p))} and chips` : `${C(low(f.p))} and oven fries`} with ${low(f.v)}`, steps: (f) => [`Cut the ${low(f.c)} into sticks, toss ${f.o ? "in the olive oil" : "with a little salt"} and bake at 425 F for 25 to 30 minutes, turning once.`, cookP(f.p), ...cookV(f.v)] },
  { id: "chowder", at: "ld", min: 30, hot: "chowder", slots: [S("p", "fish"), S("c", "tuber"), S("v", "base fry"), S("m", "milk", 1, "?"), S("w", "corn peas celery", 0.7, "?")], name: (f) => `${C(one(f.p))} and ${one(f.c)} chowder with ${names(f.v, f.w)}`, steps: (f) => [`Simmer the cubed ${low(f.c)} and chopped ${names(f.v, f.w)} in 2 cups of broth for 12 minutes.`, `Mash a few pieces to thicken it${f.m ? ", then stir in the milk" : ""}.`, `Add the ${low(f.p)} in chunks and simmer for 5 minutes until it flakes.`] },
  { id: "bake", at: "ld", min: 35, hot: "bake", slots: [S("p", "meat canned ground"), S("v", "roast side fry"), S("h", "cheese", 1.1), S("c", "noodle tuber grain", 0.7, "?")], name: (f) => `Cheesy ${one(f.p)} and ${one(f.v)} bake`, steps: (f) => [f.p.key === "tuna" ? "Drain the tuna." : cookP(f.p), ...(f.c ? [cookC(f.c)] : []), `Mix with the chopped ${low(f.v)} in a dish, top with the ${low(f.h)} and bake at 400 F for 15 minutes.`] },
  { id: "tz", at: "ld", min: 25, hot: "yog", slots: [S("p", "meat ground salmon trout"), S("y", "yogurt", 0.5), S("v", "cucumber"), S("c", "wrapper grain tuber", 0.8, "?"), S("w", "leaf raw", 0.6, "?")], fixed: { garlic: 3, lemon: 5 }, name: (f) => `${C(low(f.p))} with cucumber yogurt sauce${f.c ? ` and ${low(f.c)}` : ""}`, steps: (f) => ["Grate half the cucumber, squeeze it dry and stir into the yogurt with the garlic and lemon juice.", cookP(f.p), ...(f.c ? [f.c.tags.includes("wrapper") ? `Warm the ${low(f.c)}.` : cookC(f.c)] : []), `Slice the rest of the cucumber${f.w ? ` and the ${low(f.w)}` : ""} and serve with the sauce.`] },
  { id: "chopped", at: "l", min: 15, hot: "salad", slots: [S("p", "salad"), S("v", "raw"), S("w", "raw", 0.9), S("x", "cheese nut top", 0.8, "?"), S("o", "oil", 0.8, "?")], name: (f) => `Chopped ${one(f.p)} salad with ${names(f.v, f.w, f.x)}`, steps: (f) => [f.p.key === "tuna" ? "Drain the tuna." : cookP(f.p), `Dice the ${names(f.p, f.v, f.w)} to the same size.`, `Toss with ${f.o ? "the olive oil and " : ""}a splash of vinegar${f.x ? `, then add the ${low(f.x)}` : ""}.`] },
  { id: "warmsal", at: "ld", min: 25, hot: "salad", slots: [S("p", "salad"), S("v", "roast"), S("w", "leaf"), S("x", "cheese nut", 0.8, "?"), S("o", "oil", 1, "?")], name: (f) => `Warm ${one(f.p)} salad with roasted ${low(f.v)}${f.x ? ` and ${low(f.x)}` : ""}`, steps: (f) => [`Roast the ${low(f.v)}${f.o ? " in the olive oil" : ""} at 425 F for 18 minutes.`, f.p.key === "tuna" ? "Drain the tuna." : cookP(f.p), `Serve over the chopped ${low(f.w)}${f.x ? ` with the ${low(f.x)}` : ""}.`] },
  { id: "quesa", at: "ld", min: 15, hot: "mex", slots: [S("c", "tortilla corntortilla"), S("p", "wrap bean deli", 0.9), S("h", "cheese", 1.1), S("v", "fry raw", 0.6, "?")], name: (f) => `${C(one(f.p))} and ${low(f.h)} quesadilla${f.v ? ` with ${low(f.v)}` : ""}`, steps: (f) => [cookP(f.p), ...(f.v && !f.v.tags.includes("raw") ? cookV(f.v) : []), `Fill the tortillas with the ${names(f.p, f.v, f.h)}.`, "Toast in a dry pan for 2 to 3 minutes a side until the cheese melts."] },
  { id: "wrap", at: "l", min: 12, hot: "salad", slots: [S("c", "wrapper"), S("p", "wrap salad deli"), S("w", "leaf cabbage", 0.6), S("v", "raw", 0.6), S("x", "top cheese", 0.7, "?")], name: (f) => `${C(one(f.p))} wrap with ${names(f.w, f.v, f.x)}`, steps: (f) => [f.p.key === "tuna" ? "Drain the tuna." : cookP(f.p), `Slice the ${names(f.w, f.v, f.x)}.`, `Roll it all up in the ${low(f.c)}.`] },
  { id: "pizza", at: "ld", min: 18, slots: [S("c", "wrapper muffin"), S("h", "mozzarella cheddar", 1.4), S("p", "meat ground deli shrimp", 0.7), S("v", "tomato pepper mushroom onion spinach broccoli", 0.7)], fixed: { marinara: 60, basil: 2 }, name: (f) => `Flatbread pizza with ${names(f.p, f.v)}`, steps: (f) => [cookP(f.p), `Spread the marinara on the ${low(f.c)} and add the ${names(f.p, f.v, f.h)}.`, "Bake at 425 F for 8 to 10 minutes and top with the basil."] },
  { id: "friedrice", at: "ld", min: 25, hot: "asian", slots: [S("c", "rice brownrice quinoa cauliflower"), S("p", "egg stir"), S("v", "fry"), S("w", "peas corn carrot onion", 0.7, "?"), S("o", "oil", 1, "?")], name: (f) => `${C(one(f.p))} fried ${f.c.key === "quinoa" ? "quinoa" : f.c.key === "cauliflower" ? "cauliflower rice" : "rice"} with ${names(f.v, f.w)}`, steps: (f) => [f.c.key === "cauliflower" ? "Chop or grate the cauliflower into grains." : `${cookC(f.c)} Cool it if you have time.`, cookP(f.p), `Fry the ${names(f.v, f.w)} ${fat(f)} for 4 minutes, add the ${low(f.c)} and ${low(f.p)} and fry for 3 minutes.`] },
  { id: "stuffed", at: "d", min: 45, hot: "bake", slots: [S("v", "pepper", 2), S("p", "ground bean"), S("c", "grain", 0.5, "?"), S("h", "cheese", 0.9, "?")], name: (f) => `Stuffed peppers with ${names(f.p, f.c, f.h)}`, steps: (f) => [...(f.c ? [cookC(f.c)] : []), cookP(f.p), "Halve the peppers, fill them, and bake at 400 F for 25 minutes.", ...(f.h ? [`Melt the ${low(f.h)} on top.`] : [])] },
  { id: "stew", at: "d", min: 60, hot: "stew", slots: [S("p", "steak pork thigh chicken"), S("c", "tuber", 0.9), S("v", "carrot onion celery greenbeans mushroom"), S("w", "base roast", 0.7, "?")], name: (f) => `${C(one(f.p))} stew with ${names(f.c, f.v, f.w)}`, steps: (f) => [`Brown the ${low(f.p)} in chunks.`, `Add the chopped ${names(f.v, f.w)} and 2 cups of broth. Cover and simmer for 25 minutes.`, `Add the cubed ${low(f.c)} and simmer for 20 minutes until everything is tender and cooked through.`] },
  { id: "coldplate", at: "l", min: 12, slots: [S("p", "meat canned deli", 0.8), S("h", "cheese", 0.9), S("r", "fruit", 0.7), S("v", "raw"), S("c", "bread wrapper", 0.7, "?")], name: (f) => `Snack-plate lunch: ${names(f.p, f.h, f.r, f.v)}`, steps: (f) => [f.p.key === "tuna" ? "Drain the tuna." : `${cookP(f.p)} Use leftovers cold if you have them.`, `Slice and arrange with the ${names(f.h, f.r, f.v, f.c)}.`] },
  { id: "bark", at: "s", min: 5, sweet: 1, slots: [S("p", "yogurt"), S("r", "fruit", 0.6), S("n", "nut spread", 0.7, "?")], name: (f) => `Frozen yogurt bark with ${names(f.r, f.n)}`, steps: (f) => [`Spread the yogurt on a lined tray and top with the ${names(f.r, f.n)}.`, "Freeze for 2 hours and break into pieces."] },
  { id: "nicecream", at: "s", min: 5, sweet: 1, slots: [S("r", "banana", 1.2), S("n", "spread", 0.7, "?"), S("y", "yogurt", 0.4, "?")], name: (f) => `Frozen banana whip${f.n ? ` with ${low(f.n)}` : ""}`, steps: (f) => [`Blend frozen banana slices${f.y ? " with the yogurt" : ""} until creamy.`, ...(f.n ? [`Swirl in the ${low(f.n)}.`] : [])] },
  { id: "chzfruit", at: "s", min: 3, slots: [S("r", "apple pear grapes peach strawberry"), S("h", "cheese")], name: (f) => `${C(low(f.r))} with ${low(f.h)}`, steps: (f) => [`Slice the ${names(f.r, f.h)} and serve together.`] },
  { id: "vegdip", at: "s", min: 5, slots: [S("v", "carrot cucumber pepper celery broccoli"), S("p", "yog", 0.7)], fixed: { lemon: 5, garlic: 1.5 }, name: (f) => `${C(low(f.v))} with garlic ${low(f.p)} dip`, steps: (f) => [`Stir the lemon juice, garlic and a pinch of salt into the ${low(f.p)}.`, `Cut the ${low(f.v)} into sticks and dip.`] },
  { id: "veghum", at: "s", min: 4, needs: "hummus", slots: [S("v", "carrot cucumber pepper celery"), S("h", "cheese", 0.6, "?")], fixed: { hummus: 50 }, name: (f) => `${C(low(f.v))} with hummus${f.h ? ` and ${low(f.h)}` : ""}`, steps: (f) => [`Cut the ${names(f.v, f.h)} into sticks and serve with the hummus.`] },
  { id: "vegcheese", at: "s", min: 4, slots: [S("v", "cucumber tomato pepper carrot"), S("h", "cheese")], fixed: { balsamic: 5 }, name: (f) => `${C(low(f.v))} and ${low(f.h)} bites`, steps: (f) => [`Slice the ${low(f.v)}, top with the ${low(f.h)} and drizzle with the balsamic vinegar.`] },
  { id: "rollup", at: "s", min: 4, slots: [S("p", "deli", 0.7), S("h", "cheese", 0.8), S("v", "raw", 0.4, "?")], name: (f) => `Turkey and ${low(f.h)} roll-ups${f.v ? ` with ${low(f.v)}` : ""}`, steps: (f) => [`Roll the ${names(f.h, f.v)} in the turkey slices.`] },
];
