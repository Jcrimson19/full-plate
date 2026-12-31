"""Bakes the two rigged models of human-muscle-rig (CC BY 4.0) and its exercise clips into site/data.

Usage: python figure.py <men|women> <folder with that body's release> <human-muscle-rig checkout> <site/data>
Needs: numpy, embreex. Release and checkout: https://github.com/robin38n/human-muscle-rig (1.2.0)

What it changes: drops triangles that cannot be seen from outside in any pose used here, replaces the palette
texture with one muscle number and one shade value per vertex, and stores the clips at 15 frames a second.

figure-<body>.bin: uint32 length of JSON, JSON (joints, standing pose, bounds), then per vertex uint16 xyz0, int8 normal xyz
      + uint8 shade, uint8 joint[4], uint8 weight[4], and uint8 muscle, (pad to 4), uint32 index.
move-<clip>-<body>.bin: uint32 length of JSON, JSON (frames, seconds, props, bounds), float32 root xyz per frame,
      int16 quaternions of moving joints per frame, int16 quaternions of still joints.
Muscle: 1 to 17 as MUSCLES in site/js/train.js, 0 other muscle, 20 bone, 21 tendon, 22 head.
"""
import glob, json, struct, sys, zlib
import numpy as np
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh

ORDER = ["chest", "shoulders", "triceps", "biceps", "forearms", "abdominals", "quadriceps", "adductors", "calves", "traps",
         "middle back", "lats", "lower back", "glutes", "abductors", "hamstrings", "neck"]
GROUP = {"chest": "chest", "shoulders": "shoulders", "rotator_cuff": "shoulders", "triceps": "triceps", "biceps": "biceps",
         "forearm_flexors": "forearms", "forearm_extensors": "forearms", "abs": "abdominals", "obliques": "abdominals",
         "quads": "quadriceps", "adductors": "adductors", "calves": "calves", "deep_calf": "calves", "shins": "calves",
         "peroneals": "calves", "traps": "traps", "upper_back": "middle back", "lats": "lats", "lower_back": "lower back",
         "glutes": "glutes", "hip_rotators": "glutes", "hip_abductors": "abductors", "hamstrings": "hamstrings", "neck": "neck"}
# Single parts whose place on the body matters more than their group: the sheet over the lower back, the muscles on the shoulder blade
ONE = {"thoracolumbar_fascia": "lower back", "infraspinatus": "middle back", "teres_minor": "middle back", "gluteus_medius": "abductors", "gluteus_minimus": "abductors", "sartorius": "quadriceps"}
TYPES = {5121: np.uint8, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
WIDE = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def quat(q):
    x, y, z, w = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                     [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                     [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


CLIPS = ["squat", "push_up", "pike_push_up", "wall_handstand_push_up", "crunch", "side_bend", "jumping_jack", "chin_up", "pull_up", "hanging_leg_raise",
         "muscle_up", "dip", "inverted_row", "cat_cow", "standing_side_reach", "figure_four_stretch", "couch_stretch", "foam_roller_extension"]
FPS = 15


def slerp(a, b, t):
    d = (a * b).sum(-1, keepdims=True); b = np.where(d < 0, -b, b); q = a + (b - a) * t  # neighbours are one frame apart, so a straight blend is enough
    return q / np.linalg.norm(q, axis=-1, keepdims=True)


def bake(who, folder, repo, out):
    path = next(p for p in glob.glob(folder + "/*.glb") if not any(w in p for w in ("lite", "meshopt", "setup")))
    raw = open(path, "rb").read()
    n = struct.unpack("<I", raw[12:16])[0]
    g, body = json.loads(raw[20:20 + n]), raw[28 + n:]
    meta = json.load(open(path[:-4] + ".json"))

    def acc(i):
        a = g["accessors"][i]; v = g["bufferViews"][a["bufferView"]]; w = WIDE[a["type"]]
        t = np.dtype(TYPES[a["componentType"]]); off = v.get("byteOffset", 0) + a.get("byteOffset", 0)
        step = v.get("byteStride") or t.itemsize * w
        return np.ndarray((a["count"], w), t, body, off, (step, t.itemsize)).copy()

    skin = g["skins"][0]; nodes = [g["nodes"][j] for j in skin["joints"]]; names = [x["name"] for x in nodes]
    up = {c: i for i, j in enumerate(skin["joints"]) for c in g["nodes"][j].get("children", [])}
    parent = [up.get(j, -1) for j in skin["joints"]]
    rest_t = np.array([x.get("translation", [0, 0, 0]) for x in nodes], float); rest_q = np.array([x.get("rotation", [0, 0, 0, 1]) for x in nodes], float)
    inv = acc(skin["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1).astype(float)

    def bones(q, root):  # 4x4 per joint, times inverse bind
        w = []
        for i, p in enumerate(parent):
            m = np.eye(4); m[:3, :3] = quat(q[i]); m[:3, 3] = rest_t[i] + (root if names[i] == "root" else 0)
            w.append(w[p] @ m if p >= 0 else m)
        return np.stack(w) @ inv
    pose = meta["poses"]["stand"]
    stand_q = np.array([pose["rotations"].get(x, rest_q[i]) for i, x in enumerate(names)], float); stand_t = np.array(pose.get("rootTranslation", [0, 0, 0]), float)

    cell = np.zeros(512, np.uint8)
    for s in meta["structures"]:
        name = ONE.get(s["base"]) or GROUP.get(s["group"])
        if name: cell[s["cell"]] = ORDER.index(name) + 1
        elif s["layer"] == "muscles": cell[s["cell"]] = 0
        else: cell[s["cell"]] = {"bones": 20, "connective": 21, "shell": 22}[s["layer"]]
    own = {s["id"]: cell[s["cell"]] for s in meta["structures"]}
    for x in meta["patches"]: cell[x["cell"]] = own[x["covering"]]  # parts of a muscle that have a cell of their own
    P, N, S, M, I, J, W, base = [], [], [], [], [], [], [], 0
    for pr in g["meshes"][0]["primitives"]:
        a = pr["attributes"]; w = acc(a["WEIGHTS_0"]).astype(float); uv = acc(a["TEXCOORD_0"])
        P.append(acc(a["POSITION"]).astype(float)); N.append(acc(a["NORMAL"]).astype(float)); J.append(acc(a["JOINTS_0"]).astype(np.uint8)); W.append(w / w.sum(1, keepdims=True))
        S.append(np.clip((uv[:, 1] * 8 - 0.5) / 7, 0, 1)); M.append(cell[(uv[:, 0] * 512).astype(int)])
        I.append(acc(pr["indices"]).reshape(-1, 3).astype(np.int64) + base); base += len(uv)
    P, N, S, M, I, J, W = map(np.concatenate, (P, N, S, M, I, J, W))

    def posed(b, v=slice(None)):
        m = np.einsum("vk,vkij->vij", W[v], b[J[v]][:, :, :3]); return np.einsum("vij,vj->vi", m[:, :, :3], P[v]) + m[:, :, 3]

    # Clips: the release ships eight, its repository has the rest
    some = np.arange(0, len(P), 37); views = [(bones(stand_q, stand_t), 256)]; kit = {}
    fem = "female/" if who == "women" else ""
    setups = {}
    for k in ("bars", "handstand", "stretches"): setups |= json.load(open(f"{repo}/motion/{fem}{k}.json"))["setups"]
    for clip in CLIPS:
        f = glob.glob(f"{folder}/*.clip.{clip}.json.deflate") or glob.glob(f"{repo}/motion/{fem}[bhs]*/{clip}.json.deflate")
        c = json.loads(zlib.decompress(open(f[0], "rb").read(), -15))
        full = np.array([c["rotations"].get(x) or [list(rest_q[i])] * c["frames"] for i, x in enumerate(names)], float).transpose(1, 0, 2)
        root = np.array(c["rootTranslation"], float); k = round(c["duration"] * FPS) + 1
        at = np.linspace(0, c["frames"] - 1, k); lo = np.minimum(at.astype(int), c["frames"] - 2); t = (at - lo)[:, None]
        q = slerp(full[lo], full[lo + 1], t[:, None]); root = root[lo] * (1 - t) + root[lo + 1] * t
        for i in range(1, k): q[i] = np.where((q[i] * q[i - 1]).sum(-1, keepdims=True) < 0, -q[i], q[i])
        cloud = np.concatenate([posed(bones(q[i], root[i]), some) for i in range(0, k, 3)])
        moving = np.abs(q - q[:1]).max((0, 2)) > 2e-4
        lo3, hi3 = cloud.min(0), cloud.max(0); mid = (lo3 + hi3) / 2
        info = {"frames": k, "seconds": c["duration"], "loop": c["loop"], "moving": np.flatnonzero(moving).tolist(), "still": np.flatnonzero(~moving).tolist(),
                "mid": mid.round(4).tolist(), "lo": lo3.round(4).tolist(), "hi": hi3.round(4).tolist(), "around": round(float(np.hypot(cloud[:, 0] - mid[0], cloud[:, 2] - mid[2]).max()), 4),
                "props": [p for p in setups[c["setup"]]["props"] if p["finish"] != "none"] if c.get("setup") else []}
        kit[clip] = (info, q, root); views += [(bones(q[i], root[i]), 40) for i in ({0, k // 2} if c["loop"] else {k // 2, k - 1})]
        i16 = lambda a: np.round(a * 32767).astype("<i2").tobytes()
        save(f"{out}/move-{clip}-{who}.bin", info, root.astype("<f4").tobytes() + i16(q[:, moving]) + i16(q[0][~moving]))

    # Keep a triangle when, in any of these poses, a ray from its middle gets out of the body
    seen = np.zeros(len(I), bool)
    for b, rays in views:
        X = posed(b); scene = rtcs.EmbreeScene(); TriangleMesh(scene, X[I].astype(np.float32)); c = X[I].mean(1)
        k = np.arange(rays) + 0.5; y = 1 - 2 * k / rays; r = np.sqrt(1 - y * y); t = np.pi * (1 + 5 ** 0.5) * k
        for d in np.stack([r * np.cos(t), y, r * np.sin(t)], 1).astype(np.float32):
            todo = np.flatnonzero(~seen); hit = scene.run((c[todo] + d * 2e-4).astype(np.float32), np.tile(d, (len(todo), 1))); seen[todo[hit < 0]] = True
        if rays == 256: near = np.zeros(len(P), bool); near[I[seen]] = True; keep = near[I].any(1); print(who, "standing", int(keep.sum()), flush=True)
    keep |= seen; I = I[keep]
    used, I = np.unique(I, return_inverse=True); I = I.reshape(-1, 3).astype("<u4")
    X = posed(views[0][0])[used]; P, N, S, M, J, W = P[used], N[used], S[used], M[used], J[used], W[used]

    lo, hi = P.min(0), P.max(0); nv = len(P)
    q = np.zeros((nv, 4), "<u2"); q[:, :3] = np.round((P - lo) / (hi - lo) * 65535)
    ns = np.zeros((nv, 4), np.uint8); ns[:, :3] = np.round(N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12) * 127).astype(np.int8).view(np.uint8); ns[:, 3] = np.round(S * 255)
    w8 = np.floor(W * 255).astype(int); w8[np.arange(nv), W.argmax(1)] += 255 - w8.sum(1)
    info = {"vertices": nv, "triangles": len(I), "lo": lo.round(6).tolist(), "hi": hi.round(6).tolist(), "standLo": X.min(0).round(4).tolist(), "standHi": X.max(0).round(4).tolist(),
            "parent": parent, "at": rest_t.round(6).tolist(), "inv": inv[:, :3].reshape(-1, 12).round(6).tolist(), "stand": stand_q.round(5).tolist(), "standAt": stand_t.round(5).tolist()}
    save(f"{out}/figure-{who}.bin", info, q.tobytes() + ns.tobytes() + J.tobytes() + w8.astype(np.uint8).tobytes() + M.tobytes() + b"\0" * (-nv % 4) + I.tobytes())
    print(who, nv, "vertices", len(I), "of", len(keep), "triangles", {k: round(v[0]["around"], 2) for k, v in kit.items()})


def save(path, info, data):
    j = json.dumps(info, separators=(",", ":")).encode(); j += b" " * (-len(j) % 4)
    open(path, "wb").write(struct.pack("<I", len(j)) + j + data)


if __name__ == "__main__":
    bake(*sys.argv[1:5])
