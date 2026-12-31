"""Turns named joint angles into joint rotations of human-muscle-rig, by the rules its docs/integration/poses.md publishes.

python pose.py <release metadata .json> compares it with every pose the release ships solved.
"""
import json, sys
import numpy as np


def qmul(a, b):
    ax, ay, az, aw = a; bx, by, bz, bw = b
    return np.array([aw * bx + ax * bw + ay * bz - az * by, aw * by - ax * bz + ay * bw + az * bx, aw * bz + ax * by - ay * bx + az * bw, aw * bw - ax * bx - ay * by - az * bz])


def conj(q): return np.array([-q[0], -q[1], -q[2], q[3]])
def turn(axis, deg): a = np.radians(deg) / 2; return np.array([*(np.asarray(axis, float) / np.linalg.norm(axis) * np.sin(a)), np.cos(a)])
def rot(q, v): u = q[:3]; t = 2 * np.cross(u, v); return v + q[3] * t + np.cross(u, t)
def arc(a, b): a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); q = np.array([*np.cross(a, b), 1 + a @ b]); return q / np.linalg.norm(q)


def part(q, share):  # from no turn to q
    q = q if q[3] >= 0 else -q; s = np.linalg.norm(q[:3])
    if s < 1e-9: return np.array([0, 0, 0, 1.0])
    a = np.arctan2(s, q[3]) * share; return np.array([*(q[:3] / s * np.sin(a)), np.cos(a)])


class Rig:
    def __init__(self, path):
        m = self.meta = json.load(open(path)); J = m["joints"]
        self.names = [j["name"] for j in J]; self.at = {n: i for i, n in enumerate(self.names)}
        self.parent = [self.at[j["parent"]] if j["parent"] else -1 for j in J]; self.pos = np.array([j["position"] for j in J]); self.J = J
        self.off = np.array([self.pos[i] - (self.pos[p] if p >= 0 else 0) for i, p in enumerate(self.parent)])
        self.dof = [{k: np.array(v) for k, v in j["dof"].items()} for j in J]
        self.keeps = [(i, self.at[j["keeps"]]) for i, j in enumerate(J) if "keeps" in j]; self.ease = [(i, self.at[j["ease"]["of"]], j["ease"]["share"]) for i, j in enumerate(J) if "ease" in j]
        self.limits = {(j["name"], k): v["limit"] for j in J for k, v in j.get("limits", {}).items()}

    def spread(self, spec):  # twins and chains to single joints
        out = {}
        for t, r in spec.items():
            js = self.meta["chains"].get(t) or ([t] if t in self.at else [t + "_r", t + "_l"])
            for k, v in r.items():
                for j, x in zip(js, v if isinstance(v, (list, tuple)) else [v] * len(js)): d = out.setdefault(j, {}); d[k] = d.get(k, 0) + x
        return out

    def solve(self, spec):
        A = self.spread(spec); D = self.meta["drivers"]; R = D["shoulder_rhythm"]
        for s in "rl":
            up = A.get(f"shoulder_{s}", {}).get("elevation", 0); ac = A.setdefault(f"acromion_{s}", {}); ac["level"] = ac.get("level", 0) + D["with"]["acromion.level"]["shoulder.elevation"] * up
        q = np.tile([0, 0, 0, 1.0], (len(self.names), 1))

        def own(n):
            r = np.array([0, 0, 0, 1.0])
            for k, axis in self.dof[self.at[n]].items():
                if v := A.get(n, {}).get(k): r = qmul(r, turn(axis, v))
            return r
        for n in A: q[self.at[n]] = own(n)
        for s in "rl":
            u, f = self.at[f"upper_arm_{s}"], self.at[f"forearm_{s}"]; b = self.off[f] / np.linalg.norm(self.off[f]); d = rot(q[u], b)
            r = lambda x: np.clip((x - R["from"]) * R["share"], 0, R["limit"])
            t = r(np.degrees(np.arccos(np.clip(b @ d, -1, 1)))) - 2 * r(np.degrees(np.arcsin(np.clip(-d[2], -1, 1))))
            for k, share in R["split"].items(): j, k = k.split("."); x = A.setdefault(f"{j}_{s}", {}); x[k] = x.get(k, 0) + share * t
            for j in ("girdle", "acromion"): q[self.at[f"{j}_{s}"]] = own(f"{j}_{s}")
            c = np.array([0, 0, 0, 1.0])
            for j in ("girdle", "shoulder", "acromion", "scapula"): c = qmul(c, q[self.at[f"{j}_{s}"]])
            q[u] = qmul(conj(c), q[u])
            # The collarbone follows the point where it meets the blade
            i = self.at[f"scapula_{s}"]; p = np.array(D["follow"][0]["point"]) * [1 if s == "r" else -1, 1, 1]; k = self.at[f"clavicle_{s}"]; v = p - self.pos[i]
            while i != self.parent[k]: v = rot(q[i], v) + self.off[i]; i = self.parent[i]
            q[k] = arc(p - self.pos[k], v - self.off[k])
        for i, of, share in self.ease: q[i] = part(q[of], share)
        w = self.world(q)[0]
        for i, k in self.keeps: q[i] = qmul(conj(w[self.parent[i]]), w[k])
        return q

    def world(self, q, root=(0, 0, 0)):
        w, x = np.empty((len(q), 4)), np.empty((len(q), 3))
        for i, p in enumerate(self.parent):
            if p < 0: w[i], x[i] = q[i], self.off[i] + root
            else: w[i], x[i] = qmul(w[p], q[i]), rot(w[p], self.off[i]) + x[p]
        return w, x


if __name__ == "__main__":
    r = Rig(sys.argv[1]); mo = json.load(open(sys.argv[1].replace(".json", ".motion.json")))["poses"]
    for n, p in r.meta["poses"].items():
        q = r.solve(mo[n]["angles"]) if n in mo and "angles" in mo[n] else None
        if q is None: continue
        want = np.array([p["rotations"].get(x, [0, 0, 0, 1]) for x in r.names]); e = np.degrees(2 * np.arccos(np.clip(np.abs((q * want).sum(1)), 0, 1))); print(n, round(e.max(), 2), r.names[e.argmax()])
