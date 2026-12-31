"""Builds site/data from public sources. Usage: python3 -I data.py <usda csv folder> <free-exercise-db exercises.json> <body-highlighter assets folder> <out>"""
import csv, json, re, sys
usda, exfile, body, out = sys.argv[1:5]
num = lambda v: 0 if v == 0 else float(f"{v:.3g}")
def dump(path, rows):
    with open(f"{out}/{path}", "w") as f:
        f.write("[\n" + ",\n".join(json.dumps(r, separators=(",", ":"), ensure_ascii=False) for r in rows) + "\n]\n")

# USDA FoodData Central, SR Legacy. Order must match NUT in app.js
N = "1008 1003 1004 1005 1079 2000 1258 1253 1093 1092 1087 1089 1090 1091 1095 1098 1101 1103 1106 1162 1114 1109 1185 1165 1166 1167 1170 1175 1190 1178 1180".split()
pos = {n: i for i, n in enumerate(N)}
foods = {}
for r in csv.DictReader(open(usda + "/food.csv")):
    d = re.sub(r"\s*\(Includes foods for USDA's Food Distribution Program\)", "", r["description"])
    foods[r["fdc_id"]] = [int(r["fdc_id"]), d, int(r["food_category_id"]), [None] * len(N), []]
for r in csv.DictReader(open(usda + "/food_nutrient.csv")):
    if r["nutrient_id"] in pos and r["fdc_id"] in foods and r["amount"]:
        foods[r["fdc_id"]][3][pos[r["nutrient_id"]]] = num(float(r["amount"]))
units = {r["id"]: r["name"] for r in csv.DictReader(open(usda + "/measure_unit.csv"))}
for r in sorted(csv.DictReader(open(usda + "/food_portion.csv")), key=lambda r: int(r["seq_num"] or 0)):
    f = foods.get(r["fdc_id"]); g = float(r["gram_weight"] or 0)
    if not f or not g: continue
    u = units.get(r["measure_unit_id"], ""); u = "" if u == "undetermined" else u
    a = float(r["amount"] or 1); a = int(a) if a == int(a) else a
    f[4].append([" ".join(x for x in (str(a), u, r["modifier"] or r["portion_description"]) if x), num(g)])
dump("foods.json", foods.values())

# Exercises: free-exercise-db (Unlicense). Photos are left out: their copyright is unclear.
EQ = {"body only": "body", "dumbbell": "dumbbell", None: "body"}
rows = []
for x in json.load(open(exfile)):
    kind = {"stretching": "stretch", "cardio": "warm", "plyometrics": "warm"}.get(x["category"], "lift")
    if x["category"] == "strongman": continue
    e = x["equipment"]; q = EQ.get(e, "gym")
    if e in ("other", None) and kind == "lift": q = "gym"
    t = (x["name"] + " " + " ".join(x["instructions"])).lower()
    need = []
    if re.search(r"pull-?up bar|chin-?up bar|pullup|chin-up|hanging|pull-up", t): need.append("bar")
    if re.search(r"\bbench\b", t): need.append("bench")
    rows.append(dict(id=x["id"], n=x["name"], k=kind, q=q, e=e or "none", m=x["primaryMuscles"][0], s=x["secondaryMuscles"],
        l=x["level"][0], c=int(x["mechanic"] == "compound"), h=int(x["force"] == "static"), need=need, i=[re.sub(r"\s*[\u2013\u2014]\s*", ", ", s.strip()) for s in x["instructions"] if s.strip()]))
have = {r["n"] for r in rows}
for n, q, m, s, c, h, need, i in json.load(open(re.sub(r"[^/]*$", "", __file__) + "extra.json")):
    assert n not in have, n
    rows.append(dict(id="fp_" + re.sub(r"\W+", "_", n), n=n, k="lift", q=q, e={"body": "body only"}.get(q, q), m=m, s=s, l="b", c=c, h=h, need=need, i=i, own=1))
dump("exercises.json", rows)

# Body outline: react-native-body-highlighter (MIT)
shapes = []
for sex, a, b in (("men", "bodyFront", "bodyBack"), ("women", "bodyFemaleFront", "bodyFemaleBack")):
    for side, f in (("front", a), ("back", b)):
        t = open(f"{body}/{f}.js").read()
        for part in re.split(r"slug: ", t)[1:]:
            slug = re.match(r'"([\w-]+)"', part)[1]
            shapes.append([sex, side, slug, re.findall(r'"([Mm][^"]{8,})"', part)])
dump("body.json", shapes)
print(len(foods), len(rows), [(s[0][0], s[1], s[2], len(s[3])) for s in shapes])
