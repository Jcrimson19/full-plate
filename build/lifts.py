"""Makes the exercise clips the rig does not ship: presses, rows, curls, squats and so on.

Usage: python lifts.py <men|women> <folder with that body's release> <human-muscle-rig checkout> <site/data> [clip ...]
Run figure.py first. Each lift is two poses in named angles plus what must hold on the way between them (feet on the
floor, back on the bench, hands on the bar). The joints that serve those are solved for at 13 steps, on each body.
Axes: +x the body's left, +y up, +z front, meters. Sizes are written for the men's figure and scaled for the women's.
"""
import glob, json, struct, sys
import numpy as np
from pose import Rig, qmul, rot, turn, conj

FPS, STEPS = 15, 13
FINGERS = {f"{f}_0{i + 1}": {"flexion": a[i]} for f, a in {"index": (74, 40, 59), "middle": (70, 79, 46), "ring": (64, 82, 24), "little": (41, 90, 21)}.items() for i in range(3)}
FINGERS |= {"thumb_01": {"flexion": 2, "abduction": 35, "rotation": -5}, "thumb_02": {"flexion": 33}, "thumb_03": {"flexion": 47}}
HANG = {"upper_arm": {"flexion": 2, "abduction": -4}, "forearm": {"flexion": 8}, "radius": {"supination": -80}}
X, Y, Z = np.eye(3)


def two(a, b, u):  # blend of two angle lists
    out = {}
    for j in {**a, **b}:
        for k in {**a.get(j, {}), **b.get(j, {})}: p, q = (np.array(s.get(j, {}).get(k, 0), float) for s in (a, b)); out.setdefault(j, {})[k] = (p + (q - p) * u).tolist()
    return out


class Body:
    def __init__(self, who, folder, out):
        self.r = r = Rig(next(p for p in glob.glob(folder + "/*.json") if not any(w in p for w in ("motion", "ports", "build")))); self.k = 0.925 if who == "women" else 1.0
        raw = open(f"{out}/figure-{who}.bin", "rb").read(); n = struct.unpack("<I", raw[:4])[0]; f = json.loads(raw[4:4 + n]); at, nv = 4 + n, f["vertices"]; s = np.arange(0, nv, 9)
        lo, hi = np.array(f["lo"]), np.array(f["hi"])
        self.P = lo + np.frombuffer(raw, "<u2", nv * 4, at).reshape(-1, 4)[s, :3] / 65535 * (hi - lo)
        self.J = np.frombuffer(raw, np.uint8, nv * 4, at + nv * 12).reshape(-1, 4)[s]; self.W = np.frombuffer(raw, np.uint8, nv * 4, at + nv * 16).reshape(-1, 4)[s] / 255
        A = r.meta["anchors"]; self.spot = {n: (r.at[a["joint"]], np.array(a["offset"])) for n, a in A.items() if "offset" in a}; self.along = {s: np.array(A[f"palm_{s}"]["along"]) for s in "rl"}; self.back = {s: np.array(A[f"palm_{s}"]["back"]) for s in "rl"}
        w, x = r.world(r.solve({"forearm": {"flexion": 8}})); c = self.cloud(w, x); floor = c[:, 1].min()
        self.stand = -floor; self.foot = {n: self.place(w, x, n) + [0, -floor, 0] for n in ("heel_r", "ball_r", "heel_l", "ball_l")}
        self.trunk = np.isin(self.J[np.arange(len(self.J)), self.W.argmax(1)], [i for i, n in enumerate(r.names) if n.startswith(("spine", "scapula", "blade", "pelvis", "trapezius", "latissimus"))])
        self.upper = np.isin(self.J[np.arange(len(self.J)), self.W.argmax(1)], [i for i, n in enumerate(r.names) if n.startswith(("spine_04", "spine_05", "scapula", "blade", "trapezius"))])
        self.hips = np.isin(self.J[np.arange(len(self.J)), self.W.argmax(1)], [i for i, n in enumerate(r.names) if n.startswith(("pelvis", "thigh_ease"))])

    def cloud(self, w, x, some=slice(None)):
        J, W, P = self.J[some], self.W[some], self.P[some]; out = np.zeros((len(P), 3)); v = P[:, None] - self.r.pos[J]; q = w[J]; u = q[..., :3]
        t = 2 * np.cross(u, v); return ((v + q[..., 3:] * t + np.cross(u, t) + x[J]) * W[..., None]).sum(1)

    def place(self, w, x, spot): j, o = self.spot[spot]; return x[j] + rot(w[j], o)

    def mass(self, w, x):  # middle of the body's weight, roughly
        m = lambda a, b: (x[self.r.at[a]] + x[self.r.at[b]]) / 2
        s = 0.43 * m("spine_01", "spine_05") + 0.08 * x[self.r.at["head"]] + 0.07 * x[self.r.at["pelvis"]]
        for k in "rl": s = s + 0.11 * m(f"thigh_{k}", f"shin_{k}") + 0.05 * m(f"shin_{k}", f"foot_{k}") + 0.05 * m(f"upper_arm_{k}", f"hand_{k}")
        return s

    def fit(self, spec, free, miss, start=None, loose=0.0006, rounds=14):
        """Turns the free rotations (joint, name) as little as it can until miss(w, x) is near zero. 'root' x y z move the figure."""
        r = self.r; keys = list(free)
        if start is None and ("radius", "supination") in keys:  # an arm can reach a bar in several ways: try a few, keep the easiest
            i, j = keys.index(("radius", "supination")), keys.index(("upper_arm", "rotation")); first = np.array([float(np.mean(spec.get(a, {}).get(n, 0))) for a, n in keys]); tries = []
            for a in (-40, -95, -150):
                for c in (-35, 10, 50): v = first.copy(); v[i], v[j] = a, c; tries.append(self.fit(spec, free, miss, v, loose, 9))
            best = min(tries, key=lambda t: t[2]); return self.fit(spec, free, miss, best[0], loose, rounds)
        base = np.array([0.0 if j == "at" else float(np.mean(spec.get(j, {}).get(k, 0))) for j, k in keys]); v = base.copy() if start is None else np.array(start)
        unit = np.array([0.01 if j == "at" else 1.0 for j, k in keys]); lim = [(-9, 9) if j == "at" else r.limits.get((j if j in r.at else j + "_r", k), (-360, 360)) for j, k in keys]
        gave = self.given

        def run(v):
            s = {j: dict(a) for j, a in spec.items()}; root = np.array(gave, float)
            for (j, k), a in zip(keys, v):
                if j == "at": root["xyz".index(k)] += a
                else: s.setdefault(j, {})[k] = a
            q = r.solve(s); w, x = r.world(q, root); return s, q, root, w, x

        def err(v): _, _, _, w, x = run(v); return np.concatenate([np.ravel(miss(w, x)), (v - base) / unit * loose * np.array([0.02 if j == "at" else 1 for j, _ in keys])])
        e = err(v); damp = 1e-6
        for _ in range(rounds):
            D = np.stack([(err(v + d) - e) / u for d, u in zip(np.diag(unit * 0.5), unit * 0.5)], 1) * unit
            step = np.linalg.solve(D.T @ D + damp * np.eye(len(v)), -D.T @ e) * unit; n = np.clip(v + step, [a for a, _ in lim], [b for _, b in lim]); f = err(n)
            if f @ f < e @ e: small = e @ e - f @ f < 1e-9; v, e, damp = n, f, damp / 4
            else: damp *= 10; small = damp > 1
            if small: break
        return v, run(v), float(e @ e)


LEG = [("thigh", "flexion"), ("thigh", "abduction"), ("thigh", "rotation"), ("foot", "dorsiflexion"), ("foot", "inversion")]
ARM = [("upper_arm", "flexion"), ("upper_arm", "abduction"), ("upper_arm", "rotation"), ("forearm", "flexion"), ("radius", "supination"), ("hand", "flexion"), ("hand", "deviation")]


def feet(b, wide=0.0, out=8, z=0.0):  # where heel and ball of the right foot belong
    h, a = b.foot["heel_r"], b.foot["ball_r"]; d = rot(turn(Y, -out), a - h); h = h + np.array([-wide * b.k, 0, z * b.k]); return h, h + d


def standing(b, spec, wide=0.0, out=8, free=(), more=None):  # both feet flat, weight over the middle of the feet
    H, B = feet(b, wide, out); mid = (H[2] + B[2]) / 2
    miss = lambda w, x: np.concatenate([b.place(w, x, "heel_r") - H, b.place(w, x, "ball_r") - B, [(b.mass(w, x)[2] - mid) * 0.4], more(w, x) if more else []])
    b.given = np.array([0, b.stand, 0]); return LEG + [("at", "y"), ("at", "z"), *free], miss


def lying(b, spec, top, tilt=0, foot=None):  # back on a bench whose pad is `top` high
    def miss(w, x):
        c = b.cloud(w, x, b.trunk); n = np.array([0, np.cos(np.radians(tilt)), np.sin(np.radians(tilt))]); low = np.sort((c - [0, top, 0]) @ n)[:12].mean()
        e = [low * 1.0]
        if foot is not None: e += list(b.place(w, x, "heel_r") - foot[0]) + list(b.place(w, x, "ball_r") - foot[1])
        return np.array(e)
    return miss


def hands(b, at=None, axis=None, back=None, elbow=None):  # right palm on a point (None leaves that direction free), handle along axis, back of the hand facing back
    def miss(w, x):
        h = b.r.at["hand_r"]; p = b.place(w, x, "palm_r"); e = [p[i] - at[i] for i in range(3) if at is not None and at[i] is not None]
        if axis is not None: e += list(np.cross(rot(w[h], b.along["r"]), axis) * 0.12)
        if back is not None: e += list((rot(w[h], b.back["r"]) - back) * 0.05)
        if elbow is not None: f = x[b.r.at["forearm_r"]]; e += [(f[i] - elbow[i]) * 0.5 for i in range(3) if elbow[i] is not None]
        return np.array(e)
    return miss


def bench(k, tilt=0, back=None):
    s = lambda *a: [round(v * k, 4) for v in a]; steel = lambda x, z, h: {"kind": "box", "at": s(x, h / 2, z), "size": s(0.04, h, 0.04), "finish": "steel"}
    if back: return [{"kind": "box", "at": s(0, 0.415, 0.02), "size": s(0.34, 0.07, 0.42), "finish": "pad"}, {"kind": "box", "at": s(0, 0.8, -0.215), "size": s(0.28, 0.66, 0.06), "finish": "pad"}, steel(0, 0, 0.38), steel(0, -0.215, 0.48)]
    if tilt: c, d = np.cos(np.radians(tilt)), np.sin(np.radians(tilt)); return [{"kind": "box", "at": s(0, 0.45 - 0.035 * c + 0.42 * d, -0.42 * c - 0.035 * d), "size": s(0.28, 0.07, 0.86), "tilt": tilt, "finish": "pad"}, {"kind": "box", "at": s(0, 0.415, 0.17), "size": s(0.3, 0.07, 0.3), "finish": "pad"}, steel(0, 0.17, 0.38), steel(0, -0.5, 0.62)]
    return [{"kind": "box", "at": s(0, 0.415, -0.38), "size": s(0.28, 0.07, 1.2), "finish": "pad"}, steel(0, 0.1, 0.38), steel(0, -0.86, 0.38)]


# Every lift gives for u from 0 to 1 the solved pose. `sh` is the shoulder, `el` the reach of a straight arm.
def on_feet(b, a, z, u, arms=None, wide=0.02, out=8, stage=None, free=(), more=None, grip=True):
    s = two({**HANG, **a}, {**HANG, **z}, u)
    if grip: s |= FINGERS
    keys, miss = standing(b, s, wide, out, free, more); v, got, _ = b.fit(s, keys, miss, stage.get("legs")); stage["legs"] = v
    if not arms: return got
    s, _, root, w, x = got; b.given = root; v, got, _ = b.fit(s, ARM, arms(w, x), stage.get("arms")); stage["arms"] = v; return got


def lift(name, b):
    k = b.k; R = b.r; sh = lambda x: x[R.at["upper_arm_r"]]; at = lambda x, y=None, z=None: [None if i is None else i for i in (x, y, z)]; st = {}
    P = lambda *a: [None if i is None else i * k for i in a]
    move = {"up": 1.0, "down": 1.5, "rest": 0.25}; props, gear = [], []; fn = None
    if name in ("curl", "hammer_curl"):
        t = 0 if name == "curl" else -85
        fn = lambda u: on_feet(b, {"radius": {"supination": -80}}, {"upper_arm": {"flexion": 14, "abduction": -4}, "forearm": {"flexion": 134}, "radius": {"supination": t}}, u, stage=st); gear = "dumbbells"
    if name == "bar_curl":
        fn = lambda u: on_feet(b, {"radius": {"supination": -5}, "forearm": {"flexion": 6}, "upper_arm": {"flexion": 8, "abduction": 6}}, {"radius": {"supination": -5}, "forearm": {"flexion": 132}, "upper_arm": {"flexion": 20, "abduction": 4}}, u, lambda w, x: hands(b, P(-0.25, None, None), X), stage=st); gear = "bar"
    if name == "press":
        def arms(u): return lambda w, x: hands(b, [-0.27 * k, sh(x)[1] + (0.0 + 0.53 * u) * k, sh(x)[2] + (0.2 - 0.13 * u ** 2.5) * k], X, -Z if u > .3 else None, [None, None, sh(x)[2] + (0.1 * (1 - u)) * k])
        a = {"upper_arm": {"flexion": 45, "abduction": 15}, "forearm": {"flexion": 130}, "radius": {"supination": -140}, "hand": {"flexion": -30}}; z = {"upper_arm": {"flexion": 150, "abduction": 15}, "forearm": {"flexion": 12}, "radius": {"supination": -120}, "hand": {"flexion": -10}, "shoulder": {"elevation": 7}}
        fn = lambda u: on_feet(b, a, z, u, arms(u), stage=st); gear = "bar"
    if name == "seated_press":
        def fn(u):
            H, B = feet(b, 0.05, 10, 0.42); s = two({**HANG, "thigh": {"flexion": 86, "abduction": 8}, "shin": {"flexion": 84}}, {**HANG, "thigh": {"flexion": 86, "abduction": 8}, "shin": {"flexion": 84}, "shoulder": {"elevation": 7}}, u) | FINGERS
            s |= two({"upper_arm": {"flexion": 20, "abduction": 50, "rotation": 20}, "forearm": {"flexion": 110}, "radius": {"supination": -140}}, {"upper_arm": {"flexion": 130, "abduction": 40, "rotation": 20}, "forearm": {"flexion": 14}, "radius": {"supination": -100}}, u); b.given = np.array([0, 0.45 * k - 0.77 * k, 0])
            def miss(w, x): c = b.cloud(w, x, b.hips); t = b.cloud(w, x, b.upper); return np.concatenate([[np.sort(c[:, 1])[:12].mean() - 0.455 * k, np.sort(t[:, 2])[:12].mean() + 0.18 * k], b.place(w, x, "heel_r") - H, b.place(w, x, "ball_r") - B])
            v, got, _ = b.fit(s, LEG + [("shin", "flexion"), ("at", "y"), ("at", "z")], miss, st.get("legs")); st["legs"] = v; s, _, root, w, x = got; b.given = root; S = sh(x)
            v, got, _ = b.fit(s, ARM, hands(b, [(-0.42 + 0.2 * u) * k, S[1] + (0.17 + 0.37 * u) * k, S[2] + (0.05 - 0.03 * u) * k], X, -Z, S + (np.array([-0.24, -0.13, 0.05]) * (1 - u) + np.array([-0.13, 0.24, 0.03]) * u) * k), st.get("arms")); st["arms"] = v; return got
        props = bench(k, back=True); gear = "dumbbells"
    if name == "side_raise": fn = lambda u: on_feet(b, {"upper_arm": {"abduction": 0, "flexion": 4}, "forearm": {"flexion": 14}}, {"upper_arm": {"abduction": 78, "horizontal": 14}, "forearm": {"flexion": 14}}, u, stage=st); gear = "dumbbells"
    if name == "front_raise": fn = lambda u: on_feet(b, {"upper_arm": {"flexion": 14, "abduction": -6}, "forearm": {"flexion": 8}, "radius": {"supination": -150}}, {"upper_arm": {"flexion": 88, "abduction": -4}, "forearm": {"flexion": 8}, "radius": {"supination": -150}}, u, stage=st); gear = "dumbbells"
    if name == "shrug": fn = lambda u: on_feet(b, {}, {"shoulder": {"elevation": 24}, "scapula": {"elevation": 10}}, u, stage=st); gear = "dumbbells"; move = {"up": 0.7, "down": 1.0, "rest": 0.4}
    if name == "calf_raise":
        def fn(u):
            a = {**HANG, "thigh": {"abduction": 1}} | FINGERS; s = two(a, {**a, "foot": {"dorsiflexion": -34}, "toes": {"extension": 32}}, u); H, B = feet(b, 0, 6); b.given = np.array([0, b.stand, 0]); rise = 0.085 * u * k
            def miss(w, x): h, p = b.place(w, x, "heel_r"), b.place(w, x, "ball_r"); return np.concatenate([p - B, [h[1] - H[1] - rise, h[0] - H[0], (b.mass(w, x)[2] - ((H[2] + B[2]) / 2 * (1 - u) + (B[2] - 0.01) * u)) * 0.5]])
            v, got, _ = b.fit(s, [("thigh", "flexion"), ("thigh", "abduction"), ("thigh", "rotation"), ("foot", "dorsiflexion"), ("foot", "inversion"), ("at", "y"), ("at", "z")], miss, st.get("legs")); st["legs"] = v; return got
        gear = "dumbbells"; move = {"up": 0.8, "down": 1.1, "rest": 0.5}
    if name in ("deadlift", "romanian", "bent_row", "bent_row_dumbbell", "kickback", "rear_fly"):
        hinge, knee = {"deadlift": ((66, 2), (76, 4)), "romanian": ((2, 74), (8, 20))}.get(name, ((66, 66), (28, 28))); neck = lambda h: {"neck": {"flexion": -h * 0.12}, "spine": {"flexion": 0.5}}
        A = {"root": {"flexion": hinge[0]}, "shin": {"flexion": knee[0]}, "thigh": {"flexion": knee[0] * .6}, **neck(hinge[0])}; B_ = {"root": {"flexion": hinge[1]}, "shin": {"flexion": knee[1]}, "thigh": {"flexion": knee[1] * .6}, **neck(hinge[1])}
        A["upper_arm"] = {"flexion": hinge[0], "abduction": 4}; B_["upper_arm"] = {"flexion": hinge[1], "abduction": 4}; pron = {"radius": {"supination": -150}}; H, Bp = feet(b, 0.04)
        if name in ("deadlift", "romanian"):
            def arms(w, x):
                s0 = sh(x); shin = max(x[R.at["shin_r"]][2] + 0.075 * k if x[R.at["shin_r"]][1] > 0 else -9, 0); y = s0[1] - 0.575 * k; hip = x[R.at["thigh_r"]]; knee_ = x[R.at["shin_r"]]; ank = x[R.at["foot_r"]]
                t = np.clip((y - ank[1]) / (knee_[1] - ank[1]), 0, 1); front = ank[2] + (knee_[2] - ank[2]) * t + 0.085 * k if y < knee_[1] else knee_[2] + (hip[2] - knee_[2]) * np.clip((y - knee_[1]) / (hip[1] - knee_[1]), 0, 1) + 0.115 * k
                return hands(b, [-0.28 * k, None, max(front, 0.06 * k)], X, None, None)
            more = (lambda u: (lambda w, x: [(sh(x)[1] - 0.575 * k - 0.225 * k) * (1 if u == 0 else 0)])) if name == "deadlift" else (lambda u: None)
            fn = lambda u: on_feet(b, {**A, **pron, "forearm": {"flexion": 2}}, {**B_, **pron, "forearm": {"flexion": 2}}, u, arms, wide=0.04, stage=st); gear = "plates"
            if name == "romanian": move = {"up": 1.6, "down": 1.2, "rest": 0.25}
        elif name == "kickback": fn = lambda u: on_feet(b, {**A, "upper_arm": {"flexion": -4, "abduction": -4}, "forearm": {"flexion": 84}}, {**B_, "upper_arm": {"flexion": -4, "abduction": -4}, "forearm": {"flexion": 4}}, u, stage=st); gear = "dumbbells"
        else:
            def arms(u):
                def go(w, x):
                    S, hip = sh(x), x[R.at["thigh_r"]]; n = rot(w[R.at["spine_03"]], Z); low = [S[0], S[1] - 0.56 * k, S[2] + 0.02 * k]
                    if name == "rear_fly": a = np.radians(8 + 80 * u); return hands(b, [S[0] - 0.53 * k * np.sin(a), S[1] - 0.53 * k * np.cos(a), S[2] + 0.03 * k], Z, Y * np.sin(a) - X * np.cos(a))
                    side = -0.3 * k if name == "bent_row" else (-0.24 - 0.02 * u) * k; top = S + (hip - S) * 0.5 + n * (0.12 if name == "bent_row" else 0.04) * k; p = np.array(low) * (1 - u) + top * u; p[0] = side
                    return hands(b, p, X if name == "bent_row" else rot(w[R.at["spine_03"]], Y) * .4 * u + Z * (1 - .4 * u), Z if name == "bent_row" else -X, (S - [0.03 * k, 0.27 * k, 0]) * (1 - u) + (p + np.array([-0.04, 0.3, -0.02]) * k) * u)
                return go
            q = pron if name == "bent_row" else {"radius": {"supination": -85}}
            top = {"flexion": -20, "abduction": 12 if name == "bent_row" else 4}
            if name == "rear_fly": top = {"flexion": 66, "abduction": 10, "horizontal": -20}
            fn = lambda u: on_feet(b, {**A, **q}, {**B_, **q, "upper_arm": top, "forearm": {"flexion": 14 if name == "rear_fly" else 95}, "scapula": {"protraction": -10}}, u, arms(u), wide=0.04, stage=st); gear = "bar" if name == "bent_row" else "dumbbells"
    if name == "lunge":
        def fn(u):
            s = {**HANG, "root": {"flexion": 2 + 4 * u}, "thigh_r": {"flexion": 25 + 60 * u}, "shin_r": {"flexion": 15 + 72 * u}, "thigh_l": {"flexion": -22 + 14 * u}, "shin_l": {"flexion": 14 + 78 * u}, "foot_l": {"dorsiflexion": 10}, "toes_l": {"extension": 40 + 12 * u}} | FINGERS
            f = b.foot; dz = f["ball_r"] - f["heel_r"]; H = f["heel_r"] * [1.1, 1, 0] + [0, 0, 0.30 * k]; Bl = np.array([f["ball_l"][0], f["ball_l"][1] + 0.028 * k, -0.40 * k]); b.given = np.array([0, b.stand - (0.07 + 0.34 * u) * k, 0])
            miss = lambda w, x: np.concatenate([b.place(w, x, "heel_r") - H, b.place(w, x, "ball_r") - H - dz * [1, 1, 1], (b.place(w, x, "ball_l") - Bl), [b.place(w, x, "heel_l")[1] - (0.09 + 0.05 * u) * k, b.place(w, x, "heel_l")[0] - Bl[0] + 0.02, (x[R.at["pelvis"]][2] - 0.0) * 0.5]])
            leg = [(j + s_, a) for s_ in "rl" for j, a in (("thigh_", "flexion"), ("thigh_", "abduction"), ("thigh_", "rotation"), ("shin_", "flexion"), ("foot_", "dorsiflexion"), ("foot_", "inversion"))]
            v, got, _ = b.fit(s, leg + [("at", "z")], miss, st.get("legs")); st["legs"] = v; return got
        gear = "dumbbells"; move = {"up": 1.4, "down": 1.1, "rest": 0.3}
    if name in ("bench_press", "bench_press_dumbbell", "bench_press_close", "fly", "incline_press", "incline_press_bar", "incline_fly", "skullcrusher", "lying_extension"):
        tilt = 35 if name.startswith("incline") else 0; top = 0.45 * k; H, Bp = feet(b, 0.12, 14, 0.40 if tilt else 0.32); up = np.array([0, np.cos(np.radians(tilt)), np.sin(np.radians(tilt))]); down = np.array([0, -np.sin(np.radians(tilt)), np.cos(np.radians(tilt))])
        def fn(u):
            s = {**HANG, "root": {"flexion": -90 + tilt}, "spine": {"flexion": [0, 0, -1, -1, 0]}, "neck": {"flexion": 4}, "thigh": {"flexion": 5 + tilt, "abduction": 14}, "shin": {"flexion": 80}, "scapula": {"protraction": -12 * u}} | FINGERS
            flat = name in ("skullcrusher", "lying_extension")
            s |= two({"upper_arm": {"flexion": 88, "abduction": 6}, "forearm": {"flexion": 6}, "radius": {"supination": -95}}, {"upper_arm": {"flexion": 88 if flat else 10, "abduction": 0 if flat else 55, "horizontal": 0}, "forearm": {"flexion": 110 if flat else (28 if "fly" in name else 85)}, "radius": {"supination": -95}}, u)
            b.given = np.array([0, top + 0.1 * k, (0.80 * np.cos(np.radians(tilt))) * k]) if not tilt else np.array([0, 0.45 * k - 0.62 * k * 0, 0.0])
            if tilt: b.given = np.array([0, top - 0.76 * k * np.sin(np.radians(tilt)), 0.72 * k * np.cos(np.radians(tilt))])
            base = lying(b, s, top, tilt, (H, Bp)); keep = (lambda w, x: [(x[R.at["pelvis"]][2] - (0.10 if tilt else 0.02) * k) * 0.5])
            miss = lambda w, x: np.concatenate([base(w, x), keep(w, x)])
            v, got, _ = b.fit(s, LEG + [("shin", "flexion"), ("at", "y"), ("at", "z")], miss, st.get("legs")); st["legs"] = v; s, _, root, w, x = got; b.given = root; S = sh(x)
            if flat:
                E = S + up * 0.27 * k * np.array([1, 1, 1]) + np.array([0.02 * k, 0, 0]); a = np.radians(4 + 106 * u); d = np.array([0, np.cos(a), -np.sin(a)]) * 0.33 * k; g = E + d; g[0] = -(0.13 if name == "skullcrusher" else 0.15) * k
                ax = X if name == "skullcrusher" else np.array([0, np.sin(a), np.cos(a)]); arms = hands(b, g, ax, None, [E[0], E[1], E[2]])
            elif "fly" in name: a = np.radians(12 + 74 * u); arms = hands(b, S + (up * np.cos(a) * 0.50 + np.array([-1, 0, 0]) * np.sin(a) * 0.55) * k + (down if not tilt else Y * 0.25) * 0.02 * k, down, -X * np.cos(a) - up * np.sin(a))
            else:
                c = b.cloud(w, x, b.trunk); chest = np.sort((c - S) @ up)[-20:].mean(); bar = "dumbbell" not in name and name != "incline_press"; hi, lo_ = 0.545 * k, chest + (0.02 if bar else 0.05) * k
                xx = {"bench_press": (-0.37, -0.37), "bench_press_close": (-0.17, -0.17), "incline_press_bar": (-0.36, -0.36)}.get(name, (-0.2, -0.36)); g = S + up * (hi + (lo_ - hi) * u) + down * (0.01 + (0.13 if not tilt else 0.05) * u) * k; g[0] = (xx[0] + (xx[1] - xx[0]) * u) * k
                E = S + up * 0.27 * k * (1 - u) + ((-0.13 * up + (0.12 if not tilt else 0.05) * down) * u + np.array([(xx[1] / 1 + 0.16) * 0.9 if xx[1] < -0.2 else -0.1, 0, 0]) * u) * k; 
                if tilt: g = S + (Y * hi * (1 - u) + (up * lo_ - down * 0.01 * k) * u); g[0] = (xx[0] + (xx[1] - xx[0]) * u) * k; E = S + (Y * 0.27 * (1 - u) + np.array([-0.17, -0.16, 0.02]) * u) * k
                E = E + X * (xx[0] + 0.16) * 0.48 * (1 - u) * k; arms = hands(b, g, X, -down if not tilt else -Z, E)
            v, got, _ = b.fit(s, ARM, arms, st.get("arms")); st["arms"] = v; return got
        props = bench(k, tilt); gear = "bar" if name in ("bench_press", "bench_press_close", "incline_press_bar", "skullcrusher") else "dumbbells"; move = {"up": 1.4, "down": 1.0, "rest": 0.25}
    if name == "pulldown" or name == "seated_row":
        def fn(u):
            row = name == "seated_row"; s = {**HANG, "root": {"flexion": 0 if row else -12 - 4 * u}, "thigh": {"flexion": 68 if row else 100, "abduction": 8}, "shin": {"flexion": 30 if row else 90}, "scapula": {"protraction": (10 - 22 * u) if row else 0, "elevation": 0}, "shoulder": {"elevation": 0 if row else 14 * (1 - u)}} | FINGERS
            s |= two({"upper_arm": {"flexion": 75, "abduction": 8}, "forearm": {"flexion": 8}, "radius": {"supination": -90}}, {"upper_arm": {"flexion": -12, "abduction": 8}, "forearm": {"flexion": 95}, "radius": {"supination": -90}}, u) if row else two({"upper_arm": {"flexion": 60, "abduction": 130}, "forearm": {"flexion": 8}, "radius": {"supination": -120}}, {"upper_arm": {"flexion": 10, "abduction": 45}, "forearm": {"flexion": 115}, "radius": {"supination": -140}}, u)
            seat = (0.36 if row else 0.46) * k; b.given = np.array([0, seat - 0.77 * k, 0]); H, Bp = feet(b, 0.05, 8, 0.78 if row else 0.40); lean = np.radians(50)
            if row: H = np.array([H[0], 0.14 * k, H[2]]); Bp = H + np.array([-0.01, 0.13 * k, 0.09 * k])
            def miss(w, x): c = b.cloud(w, x, b.hips); return np.concatenate([[np.sort(c[:, 1])[:12].mean() - seat, x[R.at["pelvis"]][2] * 0.5], b.place(w, x, "heel_r") - H, (b.place(w, x, "ball_r") - Bp) * (0.5 if row else 1)])
            v, got, _ = b.fit(s, LEG + [("shin", "flexion"), ("at", "y"), ("at", "z")], miss, st.get("legs")); st["legs"] = v; s, _, root, w, x = got; b.given = root; S = sh(x); b.top = S
            if row: g = [-0.085 * k, S[1] - (0.12 + 0.13 * u) * k, S[2] + (0.545 - 0.36 * u) * k]; arms = hands(b, g, Y, None)
            else: g = [-0.42 * k, S[1] + (0.49 - 0.47 * u) * k, S[2] + (0.16 + 0.02 * u) * k]; arms = hands(b, g, X, -Z, S + (np.array([-0.13, 0.23, 0.07]) * (1 - u) + np.array([-0.2, -0.18, 0.0]) * u) * k)
            v, got, _ = b.fit(s, ARM, arms, st.get("arms")); st["arms"] = v; return got
        s = lambda *a: [round(v * k, 4) for v in a]
        if name == "pulldown": props = [{"kind": "box", "at": s(0, 0.425, 0), "size": s(0.34, 0.07, 0.36), "finish": "pad"}, {"kind": "box", "at": s(0, 0.2, 0), "size": s(0.05, 0.4, 0.05), "finish": "steel"}]; gear = "cable_bar"
        else: props = [{"kind": "box", "at": s(0, 0.325, 0), "size": s(0.32, 0.07, 0.4), "finish": "pad"}, {"kind": "box", "at": s(0, 0.15, 0), "size": s(0.05, 0.3, 0.05), "finish": "steel"}, {"kind": "box", "at": s(0, 0.22, 0.97), "size": s(0.5, 0.3, 0.02), "tilt": 28, "finish": "steel"}]; gear = "cable_handle"
    if name == "bridge":
        top = json.load(open(glob.glob(b.folder + "/*.motion.json")[0]))["poses"]["glute_bridge"]["angles"]
        def fn(u):
            t = {j: dict(a) for j, a in top.items()}; low = {j: dict(a) for j, a in top.items()}
            for j in ("neck_01", "neck_02", "head"): low[j] = {"flexion": 2}
            low["root"] = {"flexion": -90}
            for s_ in "rl": low[f"upper_arm_{s_}"] = {"flexion": -4, "abduction": 10, "rotation": -48}; low[f"thigh_{s_}"] = {"flexion": 48, "abduction": 3, "rotation": 8}; low[f"shin_{s_}"] = {"flexion": 105, "rotation": -10}; low[f"hand_{s_}"] = {"flexion": 0}
            s = two(low, t, u); b.given = np.array([0, 0.12 * k, 0.0])
            def miss(w, x): c = b.cloud(w, x, b.upper); d = b.cloud(w, x, b.hips); e = [np.sort(c[:, 1])[:12].mean() * 1.0, x[R.at["neck_01"]][2] + 1.3 * k]; H = b.foot["heel_r"]; hh, bb = b.place(w, x, "heel_r"), b.place(w, x, "ball_r"); return np.array(e + [hh[1] - H[1], bb[1] - b.foot["ball_r"][1], hh[2] + 0.42 * k, hh[0] - H[0] * 1.2] + ([np.sort(d[:, 1])[:12].mean()] if u == 0 else [])) 
            keys = [("thigh_r", "flexion"), ("thigh_l", "flexion"), ("shin_r", "flexion"), ("shin_l", "flexion"), ("foot_r", "dorsiflexion"), ("foot_l", "dorsiflexion"), ("at", "y"), ("at", "z")]
            m2 = lambda w, x: np.concatenate([miss(w, x), [b.place(w, x, "heel_l")[1] - b.foot["heel_l"][1], b.place(w, x, "ball_l")[1] - b.foot["ball_l"][1], b.place(w, x, "heel_l")[2] + 0.42 * k]])
            v, got, _ = b.fit(s, keys, m2, st.get("legs")); st["legs"] = v; return got
        gear = "none"; move = {"up": 1.0, "down": 1.2, "rest": 0.6}
    if name in ("squat_barbell", "squat_dumbbell"):
        c = b.clip("squat"); half = c["frames"] // 2; low = int(np.argmin(c["root"][:, 1])); bones = [n for n in R.names if n.startswith(("root", "pelvis", "spine", "neck", "head", "thigh", "shin", "foot", "toes"))]
        def fn(u):
            i = u * low; a = int(min(i, low - 1)); t = i - a; q0 = c["q"][a] * (1 - t) + c["q"][a + 1] * t; q0 /= np.linalg.norm(q0, axis=1, keepdims=True); root = c["root"][a] * (1 - t) + c["root"][a + 1] * t
            s = {**HANG, **FINGERS, "upper_arm": {"flexion": 30 * u, "abduction": -2}} if name == "squat_dumbbell" else {**FINGERS, "upper_arm": {"flexion": -30, "abduction": 45, "rotation": -20}, "forearm": {"flexion": 125}, "radius": {"supination": -120}, "hand": {"flexion": -20}}
            solve = R.solve
            def mixed(sp): q = solve(sp); [q.__setitem__(R.at[n], q0[R.at[n]]) for n in bones]; w = R.world(q)[0]; [q.__setitem__(j, qmul(conj(w[R.parent[j]]), w[p])) for j, p in R.keeps]; return q
            R.solve = mixed; b.given = root; w, x = R.world(mixed(s), root); S = sh(x); sp = w[R.at["spine_05"]]
            if name == "squat_dumbbell": g = [-0.25 * k, S[1] - 0.565 * k, S[2] + 0.0]; arms = hands(b, g, Z)
            else: bar = x[R.at["spine_05"]] + rot(sp, b.on_back - R.pos[R.at["spine_05"]]); arms = hands(b, [-0.36 * k, bar[1], bar[2]], X, None, S + np.array([-0.13, -0.22, -0.05]) * k)
            v, got, _ = b.fit(s, ARM, arms, st.get("arms")); st["arms"] = v; R.solve = solve; return got
        b.on_back = np.array([0, 1.375, -0.065]) * k; gear = "dumbbells" if name == "squat_dumbbell" else "on_back"; move = {"up": 1.4, "down": 1.2, "rest": 0.3}
    return fn, props, gear, move


GOODS = "curl hammer_curl bar_curl press seated_press side_raise front_raise shrug calf_raise deadlift romanian bent_row bent_row_dumbbell kickback rear_fly lunge bench_press bench_press_dumbbell bench_press_close fly incline_press incline_press_bar incline_fly skullcrusher lying_extension pulldown seated_row bridge squat_barbell squat_dumbbell".split()


def goods(b, gear):  # weights that move with the hands: at is a point of the rest pose, joint the bone that carries it
    R, k = b.r, b.k; hand = lambda s: {"joint": R.at[f"hand_{s}"], "at": (R.pos[R.at[f"hand_{s}"]] + b.spot[f"palm_{s}"][1]).round(4).tolist(), "axis": b.along[s].round(4).tolist()}
    if gear == "dumbbells": return [{"kind": "dumbbell", **hand(s)} for s in "rl"]
    if gear == "on_back": j = R.at["spine_05"]; return [{"kind": "barbell", "joint": j, "at": b.on_back.round(4).tolist(), "axis": [1, 0, 0], "plate": 0.2 * k, "length": 1.75 * k}]
    if gear in ("bar", "plates", "cable_bar", "cable_handle"): return [{"kind": "barbell", "hands": [hand("r"), hand("l")], "plate": {"bar": 0.13, "plates": 0.225}.get(gear, 0) * k, "length": {"bar": 1.45, "plates": 1.75, "cable_bar": 1.1, "cable_handle": 0.2}[gear] * k, **({"cable": [0, 2.35 * k, 0.24 * k] if gear == "cable_bar" else [0, 0.62 * k, 1.35 * k]} if "cable" in gear else {})}]
    return []


def main(who, folder, repo, out, *names):
    from figure import save
    b = Body(who, folder, out); b.folder = folder
    def clip(n):
        raw = open(f"{out}/move-{n}-{who}.bin", "rb").read(); m = struct.unpack("<I", raw[:4])[0]; f = json.loads(raw[4:4 + m]); a = 4 + m; F = f["frames"]; mv, stl = f["moving"], f["still"]
        root = np.frombuffer(raw, "<f4", F * 3, a).reshape(F, 3).astype(float); t = np.frombuffer(raw, "<i2", F * len(mv) * 4, a + F * 12).reshape(F, -1, 4) / 32767; h = np.frombuffer(raw, "<i2", len(stl) * 4, a + F * 12 + F * len(mv) * 8).reshape(-1, 4) / 32767
        q = np.empty((F, len(b.r.names), 4)); q[:, mv] = t; q[:, stl] = h; return {"frames": F, "q": q, "root": root}
    b.clip = clip
    for name in names or GOODS:
        fn, props, gear, mv = lift(name, b); Q, T = [], []
        for u in np.linspace(0, 1, STEPS): _, q, root, w, x = fn(u); Q.append(q); T.append(root)
        Q, T = np.array(Q), np.array(T)
        for i in range(1, STEPS): Q[i] = np.where((Q[i] * Q[i - 1]).sum(1, keepdims=True) < 0, -Q[i], Q[i])
        ease = lambda s: s * s * (3 - 2 * s); times = [mv["up"], mv["rest"], mv["down"], mv["rest"]]; total = sum(times); F = round(total * FPS) + 1; u = []
        for t in np.linspace(0, total, F): a, h, d, _ = times; u.append(ease(t / a) if t < a else 1 if t < a + h else ease(1 - (t - a - h) / d) if t < a + h + d else 0)
        p = np.array(u) * (STEPS - 1); lo = np.minimum(p.astype(int), STEPS - 2); t = (p - lo)[:, None]; q = Q[lo] * (1 - t[..., None]) + Q[lo + 1] * t[..., None]; q /= np.linalg.norm(q, axis=2, keepdims=True); root = T[lo] * (1 - t) + T[lo + 1] * t
        cl = np.concatenate([b.cloud(*b.r.world(q[i], root[i])) for i in range(0, F, 4)]); L, U = cl.min(0), cl.max(0); mid = (L + U) / 2; moving = np.abs(q - q[:1]).max((0, 2)) > 2e-4
        info = {"frames": F, "seconds": round(total, 3), "loop": True, "moving": np.flatnonzero(moving).tolist(), "still": np.flatnonzero(~moving).tolist(), "mid": mid.round(4).tolist(), "lo": L.round(4).tolist(), "hi": U.round(4).tolist(), "around": round(float(np.hypot(cl[:, 0] - mid[0], cl[:, 2] - mid[2]).max()), 4), "props": props + goods(b, gear)}
        i16 = lambda a: np.round(a * 32767).astype("<i2").tobytes(); save(f"{out}/move-{name}-{who}.bin", info, root.astype("<f4").tobytes() + i16(q[:, moving]) + i16(q[0][~moving]))
        jump = np.degrees(2 * np.arccos(np.clip(np.abs((Q[1:] * Q[:-1]).sum(2)), 0, 1))).max(1).round().astype(int).tolist(); print(who, name, "lowest", cl[:, 1].min().round(3), "biggest turn per step", jump, flush=True)


if __name__ == "__main__":
    main(*sys.argv[1:])
