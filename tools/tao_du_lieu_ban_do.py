"""Tạo ae-scripts/du_lieu_ban_do_vn.jsx cho STT 4 (LAN TỎA - KẾT NỐI).

Nguồn ranh giới: data/ban_do_34_tinh_bdx.json, trích từ bản đồ trên https://bdx.tkstandardtech.com/
(34 đơn vị hành chính cấp tỉnh, gồm QĐ. Hoàng Sa thuộc Đà Nẵng và QĐ. Trường Sa thuộc Khánh Hòa).
Tọa độ trong file: [(kinh độ - 100) * 1000, vĩ độ * 1000]. Vùng có điểm đầu ở kinh độ >= 109,6 là đảo
(cùng quy ước với website).

Phép chiếu giống website: x ~ (kinh độ) * cos 16°, y ~ vĩ độ, rồi đặt sao cho nhãn tỉnh Đắk Lắk
trùng tâm lõi sáng của STT 3 ([1664, 560]) và bản đồ nằm trong nửa trên màn chính (y ≈ 37–816).

Chạy:  python3 tools/tao_du_lieu_ban_do.py
"""
import json
import math
import os
import random

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "data", "ban_do_34_tinh_bdx.json")
OUT = os.path.join(ROOT, "ae-scripts", "du_lieu_ban_do_vn.jsx")

PX_PER_DEG = 49.0
COS16 = math.cos(math.radians(16))
CORE = (1664.0, 560.0)
ANCHOR = (108.328, 12.729)          # nhãn tỉnh Đắk Lắk trên website
ISLAND_LON = 109.6
ISLAND_GROW = 1.6                   # phóng to từng đảo quanh tâm để thấy được trên LED
T_CORE = 0.6                        # lúc mạng lưới bắt đầu lan (giây trong đoạn STT 4)
SPEED = 650.0                       # px/s của đường dữ liệu
HOP = 0.05                          # nghỉ ở mỗi nút trước khi lan tiếp
N_DOTS = 160                        # điểm sáng doanh nghiệp / hộ kinh doanh
random.seed(20261221)


def proj(lon, lat):
    return (CORE[0] + (lon - ANCHOR[0]) * COS16 * PX_PER_DEG,
            CORE[1] + (ANCHOR[1] - lat) * PX_PER_DEG)


def ring_px(r):
    pts = []
    for i in range(0, len(r) - 1, 2):
        p = proj(r[i] / 1000 + 100, r[i + 1] / 1000)
        p = (round(p[0], 1), round(p[1], 1))
        if not pts or abs(p[0] - pts[-1][0]) + abs(p[1] - pts[-1][1]) >= 0.6:
            pts.append(p)
    if len(pts) > 2 and pts[0] == pts[-1]:
        pts.pop()
    return pts


def grow(pts, k):
    cx = sum(p[0] for p in pts) / len(pts)
    cy = sum(p[1] for p in pts) / len(pts)
    return [(round(cx + (x - cx) * k, 1), round(cy + (y - cy) * k, 1)) for x, y in pts]


def inside(pt, ring):
    x, y = pt
    c = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            c = not c
        j = i
    return c


def area(ring):
    a = 0
    for i in range(len(ring)):
        x1, y1 = ring[i]
        x2, y2 = ring[(i + 1) % len(ring)]
        a += x1 * y2 - x2 * y1
    return abs(a) / 2


src = json.load(open(SRC, encoding="utf-8"))
provinces, islands = [], {"hoang_sa": [], "truong_sa": []}
for p in src:
    polys = []
    for pl in p["polygons"]:
        first_lon = pl[0][0] / 1000 + 100
        rings = [ring_px(r) for r in pl]
        rings = [r for r in rings if len(r) >= 3]
        if not rings:
            continue
        if first_lon >= ISLAND_LON:
            key = "hoang_sa" if pl[0][1] / 1000 > 13 else "truong_sa"
            islands[key].append(grow(rings[0], ISLAND_GROW))
        else:
            polys.append(rings)
    lx, ly = proj(p["label"][0] / 1000 + 100, p["label"][1] / 1000)
    provinces.append({"code": p["code"], "name": p["name"], "label": (round(lx, 1), round(ly, 1)), "polys": polys})

# ---------- nút mạng: nhãn 34 tỉnh + 2 quần đảo ----------
nodes = [{"name": p["name"], "pos": p["label"]} for p in provinces]
for key, name in (("hoang_sa", "QĐ. Hoàng Sa"), ("truong_sa", "QĐ. Trường Sa")):
    pts = [q for r in islands[key] for q in r]
    nodes.append({"name": name, "pos": (round(sum(q[0] for q in pts) / len(pts), 1),
                                        round(sum(q[1] for q in pts) / len(pts), 1))})
idx = {n["name"]: i for i, n in enumerate(nodes)}
root = idx["Đắk Lắk"]
nodes[root]["pos"] = CORE


def dist(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


# cây khung nhỏ nhất (Prim) từ lõi, chỉ trên đất liền; quần đảo nối về Đà Nẵng / Khánh Hòa
mainland = [i for i, n in enumerate(nodes) if not n["name"].startswith("QĐ.")]
parent = {root: None}
while len(parent) < len(mainland):
    best = None
    for a in parent:
        for b in mainland:
            if b in parent:
                continue
            d = dist(nodes[a]["pos"], nodes[b]["pos"])
            if best is None or d < best[0]:
                best = (d, a, b)
    parent[best[2]] = best[1]
parent[idx["QĐ. Hoàng Sa"]] = idx["Đà Nẵng"]
parent[idx["QĐ. Trường Sa"]] = idx["Khánh Hòa"]

t_arr = {root: T_CORE}


def arrival(i):
    if i not in t_arr:
        pa = parent[i]
        t_arr[i] = arrival(pa) + HOP + dist(nodes[pa]["pos"], nodes[i]["pos"]) / SPEED
    return t_arr[i]


for i in range(len(nodes)):
    arrival(i)


def curve(a, b, bend):
    """Đường cong bậc 2 từ a tới b, trả về [điểm, tiếp tuyến ra tại a, tiếp tuyến vào tại b]."""
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    dx, dy = b[0] - a[0], b[1] - a[1]
    L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L, dx / L
    if ny > 0:                      # luôn cong lên trên
        nx, ny = -nx, -ny
    cx, cy = mx + nx * L * bend, my + ny * L * bend
    out_t = (round(2 / 3 * (cx - a[0]), 1), round(2 / 3 * (cy - a[1]), 1))
    in_t = (round(2 / 3 * (cx - b[0]), 1), round(2 / 3 * (cy - b[1]), 1))
    return out_t, in_t


edges = []
for i, pa in parent.items():
    if pa is None:
        continue
    a, b = nodes[pa]["pos"], nodes[i]["pos"]
    o, n = curve(a, b, 0.16)
    edges.append({"a": a, "b": b, "o": o, "i": n, "t0": round(t_arr[pa] + HOP, 3), "t1": round(t_arr[i], 3),
                  "len": round(dist(a, b), 1), "to": nodes[i]["name"]})

# lưới phụ: mỗi nút đất liền nối thêm 2 nút gần nhất chưa nối
tree = {frozenset((i, pa)) for i, pa in parent.items() if pa is not None}
mesh, seen = [], set()
for i in mainland:
    near = sorted((j for j in mainland if j != i), key=lambda j: dist(nodes[i]["pos"], nodes[j]["pos"]))
    k = 0
    for j in near:
        e = frozenset((i, j))
        if e in tree or e in seen:
            continue
        seen.add(e)
        a, b = nodes[i]["pos"], nodes[j]["pos"]
        o, n = curve(a, b, 0.12)
        mesh.append({"a": a, "b": b, "o": o, "i": n, "t0": round(max(t_arr[i], t_arr[j]) + 0.35, 3)})
        k += 1
        if k == 2:
            break

# điểm sáng doanh nghiệp: rải theo diện tích từng tỉnh, bật sau khi tỉnh sáng
weights = []
for pi, p in enumerate(provinces):
    a = sum(area(r[0]) for r in p["polys"])
    weights.append(a)
total = sum(weights)
dots = []
for pi, p in enumerate(provinces):
    n = max(2, round(N_DOTS * weights[pi] / total))
    outer = [r[0] for r in p["polys"]]
    xs = [q[0] for r in outer for q in r]
    ys = [q[1] for r in outer for q in r]
    got, tries = 0, 0
    while got < n and tries < 5000:
        tries += 1
        pt = (random.uniform(min(xs), max(xs)), random.uniform(min(ys), max(ys)))
        if any(inside(pt, r) for r in outer) and dist(pt, CORE) > 40:
            t0 = t_arr[idx[p["name"]]] + random.uniform(0.15, 1.6)
            dots.append({"p": (round(pt[0], 1), round(pt[1], 1)), "t0": round(t0, 3),
                         "s": random.choice((7, 9, 11, 13)), "k": random.randint(0, 2)})
            got += 1

out = {
    "core": CORE,
    "provinces": [{"code": p["code"], "name": p["name"], "label": p["label"],
                   "t": round(t_arr[idx[p["name"]]], 3), "polys": p["polys"]} for p in provinces],
    "islands": {k: {"t": round(t_arr[idx[name]], 3), "polys": v}
                for (k, v), name in zip(islands.items(), ("QĐ. Hoàng Sa", "QĐ. Trường Sa"))},
    "island_labels": {"hoang_sa": [round(c, 1) for c in proj(112, 15.75)],
                      "truong_sa": [round(c, 1) for c in proj(118.6, 9.4)]},   # lệch phải cụm đảo để không bị đường dữ liệu đè,
    "nodes": [{"name": n["name"], "pos": n["pos"], "t": round(t_arr[i], 3)} for i, n in enumerate(nodes)],
    "edges": edges,
    "mesh": mesh,
    "dots": dots,
}
js = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
js = js.replace("[[", "[\n[")   # ngắt dòng cho dễ đọc diff
with open(OUT, "w", encoding="utf-8-sig") as f:
    f.write("// Dữ liệu bản đồ cho STT 4 - sinh bởi tools/tao_du_lieu_ban_do.py, KHÔNG sửa tay.\n")
    f.write("// Ranh giới 34 tỉnh, thành theo bản đồ trên bdx.tkstandardtech.com (có QĐ. Hoàng Sa, QĐ. Trường Sa).\n")
    f.write("var BAN_DO_VN = " + js + ";\n")

ys = [q[1] for p in provinces for r in p["polys"] for q in r[0]] + [q[1] for v in islands.values() for r in v for q in r]
xs = [q[0] for p in provinces for r in p["polys"] for q in r[0]] + [q[0] for v in islands.values() for r in v for q in r]
print("bbox x %.0f-%.0f y %.0f-%.0f" % (min(xs), max(xs), min(ys), max(ys)))
print("nodes", len(nodes), "edges", len(edges), "mesh", len(mesh), "dots", len(dots))
print("last arrival %.2f" % max(t_arr.values()), "HS %.2f TS %.2f" % (t_arr[idx["QĐ. Hoàng Sa"]], t_arr[idx["QĐ. Trường Sa"]]))
print("vertices", sum(len(r) for p in provinces for pl in p["polys"] for r in pl), "bytes", len(js))
