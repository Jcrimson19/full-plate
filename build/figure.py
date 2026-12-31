"""Bakes the two rigged models of human-muscle-rig (CC BY 4.0) into site/data/figure-{men,women}.bin.

Usage: python figure.py <folder with male release> <folder with female release> <site/data>
Needs: numpy, embreex. Release: https://github.com/robin38n/human-muscle-rig/releases (1.2.0)

What it changes: poses the figure standing, drops triangles that cannot be seen from outside,
and replaces the palette texture with one muscle number and one shade value per vertex.

File: uint32 vertices, uint32 triangles, float32 min[3], float32 max[3], then
      uint16 xyz0 per vertex, int8 normal xyz + uint8 shade, uint8 muscle, (pad to 4), uint32 index.
Muscle: 1 to 17 as MUSCLES in site/js/train.js, 0 other muscle, 20 bone, 21 tendon, 22 head.
"""
import glob, json, struct, sys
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


def bake(folder, out):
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

    # Standing pose
    pose = meta["poses"]["stand"]; skin = g["skins"][0]; nodes = g["nodes"]
    parent = {c: i for i, nd in enumerate(nodes) for c in nd.get("children", [])}
    world = {}

    def mat(i):
        if i not in world:
            nd = nodes[i]; m = np.eye(4)
            m[:3, :3] = quat(pose["rotations"].get(nd["name"], nd.get("rotation", [0, 0, 0, 1])))
            m[:3, 3] = nd.get("translation", [0, 0, 0])
            if nd["name"] == "root": m[:3, 3] += pose.get("rootTranslation", [0, 0, 0])
            world[i] = mat(parent[i]) @ m if i in parent else m
        return world[i]
    inv = acc(skin["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1)
    bone = np.stack([mat(j) for j in skin["joints"]]) @ inv

    cell = np.zeros(512, np.uint8)
    for s in meta["structures"]:
        name = ONE.get(s["base"]) or GROUP.get(s["group"])
        if name: cell[s["cell"]] = ORDER.index(name) + 1
        elif s["layer"] == "muscles": cell[s["cell"]] = 0
        else: cell[s["cell"]] = {"bones": 20, "connective": 21, "shell": 22}[s["layer"]]
    own = {s["id"]: cell[s["cell"]] for s in meta["structures"]}
    for x in meta["patches"]: cell[x["cell"]] = own[x["covering"]]  # parts of a muscle that have a cell of their own
    P, N, S, M, I, base = [], [], [], [], [], 0
    for pr in g["meshes"][0]["primitives"]:
        a = pr["attributes"]; w = acc(a["WEIGHTS_0"]).astype(float); w /= w.sum(1, keepdims=True)
        m = np.einsum("vk,vkij->vij", w, bone[acc(a["JOINTS_0"])])
        p, nn, uv = acc(a["POSITION"]), acc(a["NORMAL"]), acc(a["TEXCOORD_0"])
        P.append(np.einsum("vij,vj->vi", m[:, :3, :3], p) + m[:, :3, 3]); N.append(np.einsum("vij,vj->vi", m[:, :3, :3], nn))
        S.append(np.clip((uv[:, 1] * 8 - 0.5) / 7, 0, 1)); M.append(cell[(uv[:, 0] * 512).astype(int)])
        I.append(acc(pr["indices"]).reshape(-1, 3).astype(np.int64) + base); base += len(p)
    P, N, S, M, I = map(np.concatenate, (P, N, S, M, I)); N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12

    # Keep a triangle when a ray from its middle gets out of the body in any of 256 directions
    scene = rtcs.EmbreeScene(); TriangleMesh(scene, P[I].astype(np.float32))
    k = np.arange(256) + 0.5; y = 1 - 2 * k / 256; r = np.sqrt(1 - y * y); t = np.pi * (1 + 5 ** 0.5) * k
    c = P[I].mean(1); seen = np.zeros(len(I), bool)
    for d in np.stack([r * np.cos(t), y, r * np.sin(t)], 1).astype(np.float32):
        todo = np.flatnonzero(~seen)
        hit = scene.run((c[todo] + d * 2e-4).astype(np.float32), np.tile(d, (len(todo), 1)))
        seen[todo[hit < 0]] = True
    near = np.zeros(len(P), bool); near[I[seen]] = True
    keep = near[I].any(1); I = I[keep]
    used, I = np.unique(I, return_inverse=True); I = I.reshape(-1, 3).astype(np.uint32)
    P, N, S, M = P[used], N[used], S[used], M[used]

    lo, hi = P.min(0), P.max(0)
    q = np.zeros((len(P), 4), np.uint16); q[:, :3] = np.round((P - lo) / (hi - lo) * 65535)
    ns = np.zeros((len(P), 4), np.uint8); ns[:, :3] = np.round(N * 127).astype(np.int8).view(np.uint8); ns[:, 3] = np.round(S * 255)
    data = struct.pack("<II6f", len(P), len(I), *lo, *hi) + q.tobytes() + ns.tobytes() + M.tobytes()
    data += b"\0" * (-len(data) % 4) + I.tobytes()
    open(out, "wb").write(data)
    print(out, len(P), "vertices", len(I), "of", len(keep), "triangles", len(data) // 1024, "KB", lo.round(3), hi.round(3),
          {ORDER[i]: int((M == i + 1).sum()) for i in range(17)})


if __name__ == "__main__":
    bake(sys.argv[1], sys.argv[3] + "/figure-men.bin"); bake(sys.argv[2], sys.argv[3] + "/figure-women.bin")
