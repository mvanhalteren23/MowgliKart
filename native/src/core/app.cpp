// Ties it together: runs the game's scripts (rules, scenes, menus) in a small embedded engine and hands what they describe to the renderer and mixer.
#include "app.h"
#include <chrono>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <fstream>
#include <unordered_map>
#include <vector>
#include "audio.h"
#include "gfx.h"
extern "C" {
#include "quickjs.h"
}
#define STB_TRUETYPE_IMPLEMENTATION
#include "stb_truetype.h"
#define STB_IMAGE_IMPLEMENTATION
#define STBI_ONLY_PNG
#include "stb_image.h"
using namespace Diligent;
static Host H; static JSRuntime* R = nullptr; static JSContext* C = nullptr; static JSValue frameFn = JS_UNDEFINED; static bool dead = false; static double clockT = 0; static double msJS = 0, msGfx = 0;
static void logc(const char* s) { H.log(s); }
static std::vector<uint8_t> slurp(const std::string& f) { std::ifstream i(f, std::ios::binary | std::ios::ate); if (!i) return {}; std::vector<uint8_t> b(size_t(i.tellg())); i.seekg(0); i.read(reinterpret_cast<char*>(b.data()), b.size()); return b; }
static bool oops(JSValue v) { if (!JS_IsException(v)) { JS_FreeValue(C, v); return false; } JSValue e = JS_GetException(C); const char* s = JS_ToCString(C, e); JSValue st = JS_GetPropertyStr(C, e, "stack"); const char* t = JS_ToCString(C, st); H.log((std::string("SCRIPT ") + (s ? s : "?") + "\n" + (t ? t : "")).c_str()); JS_FreeCString(C, s); JS_FreeCString(C, t); JS_FreeValue(C, st); JS_FreeValue(C, e); return true; }

// ---------- letters: signed-distance glyphs, so one size serves every size
struct Glyph { float u0, v0, u1, v1, ox, oy, w, h, adv; }; struct Font { std::vector<uint8_t> ttf; stbtt_fontinfo i; float asc = 0; std::unordered_map<int, Glyph> g; }; static Font F[2]; static constexpr float FS = 64; static constexpr int PAD = 9;
static void fonts() {
    const int W = 2048, Ht = 1024; std::vector<uint8_t> a(size_t(W) * Ht); int x = 1, y = 1, row = 0; const char* fs[] = {"lilita.ttf", "nunito.ttf"}; std::vector<int> cs; for (int c = 32; c < 127; c++) cs.push_back(c); for (int c : {0xB7, 0xD7, 0x2019, 0x2026, 0x25C0, 0x25B6}) cs.push_back(c);
    for (int f = 0; f < 2; f++) { F[f].ttf = slurp(H.assets + fs[f]); if (F[f].ttf.empty() || !stbtt_InitFont(&F[f].i, F[f].ttf.data(), 0)) { H.log("font missing"); continue; } float s = stbtt_ScaleForPixelHeight(&F[f].i, FS); int as, de, lg; stbtt_GetFontVMetrics(&F[f].i, &as, &de, &lg); F[f].asc = as * s / FS; for (int c : cs) { int adv, lsb; stbtt_GetCodepointHMetrics(&F[f].i, c, &adv, &lsb); Glyph g{}; g.adv = adv * s / FS; int w, h, ox, oy; if (auto* p = stbtt_GetCodepointSDF(&F[f].i, s, c, PAD, 128, 128.f / PAD, &w, &h, &ox, &oy)) { if (x + w + 1 > W) { x = 1; y += row + 1; row = 0; } if (y + h < Ht) { for (int j = 0; j < h; j++) memcpy(&a[size_t(y + j) * W + x], p + j * w, w); g.u0 = float(x) / W; g.v0 = float(y) / Ht; g.u1 = float(x + w) / W; g.v1 = float(y + h) / Ht; g.ox = ox / FS; g.oy = oy / FS; g.w = w / FS; g.h = h / FS; } x += w + 1; row = std::max(row, h); stbtt_FreeSDF(p, nullptr); } F[f].g[c] = g; } }
    gfx::fontAtlas(a.data(), W, Ht);
}
static int utf8(const char*& s) { int c = uint8_t(*s++); if (c < 0x80) return c; int n = c >= 0xF0 ? 3 : c >= 0xE0 ? 2 : 1; c &= 0x3F >> n; while (n-- && *s) c = (c << 6) | (uint8_t(*s++) & 0x3F); return c; }
static float textW(const char* s, int f, float sz) { float w = 0; while (*s) { auto i = F[f].g.find(utf8(s)); if (i != F[f].g.end()) w += i->second.adv * sz; } return w; }

// ---------- what scripts can call
struct Arr { uint8_t* p = nullptr; size_t n = 0; };
static Arr arr(JSValueConst v) { Arr a; size_t off, len, bpe; JSValue b = JS_GetTypedArrayBuffer(C, v, &off, &len, &bpe); if (JS_IsException(b)) { JS_FreeValue(C, JS_GetException(C)); size_t n; a.p = JS_GetArrayBuffer(C, &n, v); a.n = n; if (!a.p) JS_FreeValue(C, JS_GetException(C)); return a; } size_t n; uint8_t* p = JS_GetArrayBuffer(C, &n, b); JS_FreeValue(C, b); a.p = p ? p + off : nullptr; a.n = len; return a; }
static double num(JSValueConst v, double d = 0) { double r = d; if (!JS_IsUndefined(v)) JS_ToFloat64(C, &r, v); return r; }
static void rgba(double v, float* o) { uint32_t c = uint32_t(int64_t(v)); o[0] = ((c >> 24) & 255) / 255.f; o[1] = ((c >> 16) & 255) / 255.f; o[2] = ((c >> 8) & 255) / 255.f; o[3] = (c & 255) / 255.f; }
#define FN(n) static JSValue n(JSContext*, JSValueConst, int argc, JSValueConst* a)
#define A(i) (i < argc ? num(a[i]) : 0.0)
FN(jLog) { const char* s = JS_ToCString(C, a[0]); if (s) H.log(s); JS_FreeCString(C, s); return JS_UNDEFINED; }
FN(jRead) { const char* s = JS_ToCString(C, a[0]); auto b = slurp(H.assets + (s ? s : "")); JS_FreeCString(C, s); return JS_NewArrayBufferCopy(C, b.data(), b.size()); }
FN(jText8) { auto b = arr(a[0]); size_t o = size_t(A(1)), n = size_t(A(2)); return b.p && o + n <= b.n ? JS_NewStringLen(C, reinterpret_cast<char*>(b.p + o), n) : JS_NewString(C, ""); }
FN(jSave) { size_t n; const char* s = JS_ToCStringLen(C, &n, a[0]); std::string f = H.save + "save.json"; { std::ofstream o(f + ".new", std::ios::binary); o.write(s, n); } remove(f.c_str()); rename((f + ".new").c_str(), f.c_str()); JS_FreeCString(C, s); return JS_UNDEFINED; }
FN(jLoad) { auto b = slurp(H.save + "save.json"); if (b.empty()) b = slurp(H.save + "save.json.new"); return JS_NewStringLen(C, reinterpret_cast<char*>(b.data()), b.size()); }
FN(jModel) { // (file, offset, points, indices, lo xyz, size xyz, tint): one Blender part
    auto b = arr(a[0]); size_t o = size_t(A(1)); uint32_t n = uint32_t(A(2)), ni = uint32_t(A(3)); float lo[3], sz[3]; for (int i = 0; i < 3; i++) { lo[i] = float(A(4 + i)); sz[i] = float(A(7 + i)); } auto pad = [](size_t v) { return (v + 3) & ~size_t(3); }; size_t e = o + pad(n * 6) + n * 12 + ni * 2; if (!b.p || e > b.n) return JS_NewInt32(C, 0); auto* q = reinterpret_cast<const uint16_t*>(b.p + o); auto* nr = b.p + o + pad(n * 6); auto *tn = nr + n * 4, *fn = tn + n * 4; auto* ix = reinterpret_cast<const uint16_t*>(fn + n * 4); double tint = A(10); float tc[4]; if (tint >= 0) rgba(tint, tc);
    std::vector<gfx::Vtx> v(n); for (uint32_t i = 0; i < n; i++) { for (int k = 0; k < 3; k++) v[i].p[k] = lo[k] + q[i * 3 + k] / 65535.f * sz[k]; memcpy(v[i].n, nr + i * 4, 4); memcpy(v[i].tone, tn + i * 4, 4); memcpy(v[i].fin, fn + i * 4, 4); if (tint >= 0 && fn[i * 4 + 3] > 127) for (int k = 0; k < 3; k++) v[i].tone[k] = uint8_t(std::sqrt(std::pow(tc[k], 2.2f)) * 255); v[i].uv[0] = v[i].uv[1] = 0; v[i].cut = 1; } std::vector<uint32_t> id(ix, ix + ni); return JS_NewInt32(C, gfx::mesh(v.data(), n, id.data(), ni));
}
FN(jMesh) { // (pos f32, normal i8x4, tone u8x4, fin u8x4|null, index u32, uv f32|null, cut f32|null, metal, glow)
    auto p = arr(a[0]), n = arr(a[1]), t = arr(a[2]), f = arr(a[3]), ix = arr(a[4]), u = arr(a[5]), k = arr(a[6]); uint32_t c = uint32_t(p.n / 12); auto* P = reinterpret_cast<float*>(p.p); std::vector<gfx::Vtx> v(c); uint8_t m = uint8_t(A(7) * 255), g = uint8_t(A(8) * 255); for (uint32_t i = 0; i < c; i++) { memcpy(v[i].p, P + i * 3, 12); if (n.p) memcpy(v[i].n, n.p + i * 4, 4); else { v[i].n[0] = v[i].n[2] = v[i].n[3] = 0; v[i].n[1] = 127; } if (t.p) memcpy(v[i].tone, t.p + i * 4, 4); else memset(v[i].tone, 255, 4); if (f.p) memcpy(v[i].fin, f.p + i * 4, 4); else { v[i].fin[0] = m; v[i].fin[1] = g; v[i].fin[2] = 255; v[i].fin[3] = 0; } v[i].uv[0] = u.p ? reinterpret_cast<float*>(u.p)[i * 2] : 0; v[i].uv[1] = u.p ? reinterpret_cast<float*>(u.p)[i * 2 + 1] : 0; v[i].cut = k.p ? reinterpret_cast<float*>(k.p)[i] : 1; }
    return JS_NewInt32(C, gfx::mesh(v.data(), c, reinterpret_cast<uint32_t*>(ix.p), uint32_t(ix.n / 4)));
}
FN(jBall) { auto& m = gfx::meshAt(int(A(0))); m.r *= float(A(1)); return JS_UNDEFINED; }
FN(jStatic) { // (mesh, matrices f32x12, colours u8x4|null, kind, tex, light, spare, r, g, b, flags)
    auto m = arr(a[1]), k = arr(a[2]); uint32_t n = uint32_t(m.n / 48); std::vector<gfx::Inst> v(n); for (uint32_t i = 0; i < n; i++) { memcpy(v[i].r, m.p + i * 48, 48); for (int c = 0; c < 3; c++) { float q = float(A(7 + c)); if (k.p) { float s = k.p[i * 4 + c] / 255.f; q *= s * s; } v[i].tint[c] = q; } v[i].tint[3] = 1; for (int c = 0; c < 4; c++) v[i].misc[c] = float(A(3 + c)); } gfx::addStatic(int(A(0)), v.data(), n, uint32_t(A(10))); return JS_UNDEFINED;
}
static uint32_t rs = 7; static float rnd() { rs ^= rs << 13; rs ^= rs >> 17; rs ^= rs << 5; return (rs & 0xFFFFFF) / float(0x1000000); }
FN(jGrass) { // (mesh, pos f32, tone u8x4, index u32, road points f32 x z reach, per square metre, height, range, green only)
    auto p = arr(a[1]), t = arr(a[2]), ix = arr(a[3]), rd = arr(a[4]); auto* P = reinterpret_cast<float*>(p.p); auto* I = reinterpret_cast<uint32_t*>(ix.p); auto* Q = reinterpret_cast<float*>(rd.p); size_t nq = rd.n / 12; float den = float(A(5)), ht = float(A(6)), range = float(A(7)); bool green = A(8) > 0; std::unordered_map<int64_t, std::vector<gfx::Inst>> cell; int total = 0; auto key = [](float x, float z, float s) { return (int64_t(std::floor(x / s)) << 32) ^ (int64_t(std::floor(z / s)) & 0xffffffff); }; std::unordered_map<int64_t, std::vector<int>> grid; for (size_t i = 0; i < nq; i++) grid[key(Q[i * 3], Q[i * 3 + 1], 32)].push_back(int(i));
    for (size_t i = 0; i + 2 < ix.n / 4; i += 3) { float *x = P + I[i] * 3, *y = P + I[i + 1] * 3, *z = P + I[i + 2] * 3; float ax = y[0] - x[0], ay = y[1] - x[1], az = y[2] - x[2], bx = z[0] - x[0], by = z[1] - x[1], bz = z[2] - x[2]; float nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = std::sqrt(nx * nx + ny * ny + nz * nz); if (l < 1e-5f || std::fabs(ny) / l < .72f) continue; float mx = (x[0] + y[0] + z[0]) / 3, mz = (x[2] + y[2] + z[2]) / 3; float near = 1e9f; for (int dx = -2; dx <= 2; dx++) for (int dz = -2; dz <= 2; dz++) { auto g = grid.find(key(mx + dx * 32.f, mz + dz * 32.f, 32)); if (g != grid.end()) for (int q : g->second) near = std::min(near, std::hypot(Q[q * 3] - mx, Q[q * 3 + 1] - mz) - Q[q * 3 + 2]); } if (near > 62) continue; float want = l * .5f * den * (near > 34 ? .45f : 1); int n = int(want) + (rnd() < want - std::floor(want));
        for (int k = 0; k < n; k++) { float u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } float X = x[0] + ax * u + bx * v, Y = x[1] + ay * u + by * v, Z = x[2] + az * u + bz * v; bool bad = false; for (int dx = -1; dx <= 1 && !bad; dx++) for (int dz = -1; dz <= 1 && !bad; dz++) { auto g = grid.find(key(X + dx * 32.f, Z + dz * 32.f, 32)); if (g != grid.end()) for (int q : g->second) if (std::hypot(Q[q * 3] - X, Q[q * 3 + 1] - Z) < Q[q * 3 + 2] + 3.2f) { bad = true; break; } } if (bad) continue; float c[3]; for (int q = 0; q < 3; q++) { float s = (t.p[I[i] * 4 + q] * (1 - u - v) + t.p[I[i + 1] * 4 + q] * u + t.p[I[i + 2] * 4 + q] * v) / 255.f; c[q] = s * s; } if (green && c[1] < c[0] * 1.02f) continue; gfx::Inst g{}; float an = rnd() * 6.283f, s = ht * (.65f + rnd() * .7f), w = s * (.8f + rnd() * .5f), cs = std::cos(an), sn = std::sin(an); float r[12] = {w * cs, 0, w * sn, X, 0, s, 0, Y, -w * sn, 0, w * cs, Z}; memcpy(g.r, r, 48); float j = .85f + rnd() * .4f; g.tint[0] = c[0] * j * 1.15f; g.tint[1] = c[1] * j * 1.12f; g.tint[2] = c[2] * j * .9f; g.tint[3] = 1; g.misc[0] = gfx::Grass; g.misc[1] = range * (.7f + rnd() * .3f); cell[key(X, Z, 22)].push_back(g); total++; } }
    for (auto& c : cell) gfx::addStatic(int(A(0)), c.second.data(), uint32_t(c.second.size()), 2); return JS_NewInt32(C, total);
}
FN(jTex) { auto b = arr(a[0]); int w, h, n; auto* p = stbi_load_from_memory(b.p, int(b.n), &w, &h, &n, 4); if (!p) return JS_NewInt32(C, 0); int i = gfx::texture(p, w, h); stbi_image_free(p); return JS_NewInt32(C, i); }
FN(jMark) { gfx::mark(); return JS_UNDEFINED; } FN(jReset) { gfx::reset(); return JS_UNDEFINED; } FN(jSeal) { gfx::sealStatic(); return JS_UNDEFINED; }
FN(jEnv) { auto b = arr(a[0]); gfx::Env e{}; memcpy(&e, b.p, std::min(b.n, sizeof e)); gfx::env(e); return JS_UNDEFINED; }
FN(jDraw) { auto b = arr(a[0]); auto* p = reinterpret_cast<float*>(b.p); int n = std::min(int(A(1)), int(b.n / 88)); for (int i = 0; i < n; i++, p += 22) { gfx::Inst v; memcpy(&v, p + 2, sizeof v); gfx::draw(int(p[0]), v, uint32_t(p[1])); } return JS_UNDEFINED; }
FN(jLights) { auto b = arr(a[0]); gfx::lights(reinterpret_cast<gfx::Light*>(b.p), std::min(int(A(1)), int(b.n / 32))); return JS_UNDEFINED; }
FN(jParts) { auto b = arr(a[0]); gfx::particles(reinterpret_cast<float*>(b.p), std::min(int(A(1)), int(b.n / 32))); return JS_UNDEFINED; }
FN(jViews) { auto b = arr(a[0]); gfx::views(reinterpret_cast<gfx::ViewDesc*>(b.p), std::min(int(A(1)), int(b.n / sizeof(gfx::ViewDesc)))); return JS_UNDEFINED; }
// interface drawing, in a 1920 x 1080 space
static void quad(float x, float y, float w, float h, float u0, float v0, float u1, float v1, const float* c, const float* pa, const float* pb, float rot = 0) { static const int o[6] = {0, 1, 2, 2, 1, 3}; auto& U = gfx::ui(); float cx = x + w / 2, cy = y + h / 2, cs = std::cos(rot), sn = std::sin(rot); for (int i : o) { gfx::UiV v; float px = (i & 1 ? w : 0) - w / 2, py = (i & 2 ? h : 0) - h / 2; v.p[0] = (cx + px * cs - py * sn) / 1920; v.p[1] = (cy + px * sn + py * cs) / 1080; v.p[2] = i & 1 ? u1 : u0; v.p[3] = i & 2 ? v1 : v0; memcpy(v.c, c, 16); memcpy(v.a, pa, 16); memcpy(v.b, pb, 16); U.push_back(v); } }
FN(jBox) { float k = H.height / 1080.f, x = float(A(0)), y = float(A(1)), w = float(A(2)), h = float(A(3)), c[4]; rgba(A(5), c); float r = std::min({float(A(4)), w / 2, h / 2}), pa[4] = {0, w / 2 * k, h / 2 * k, r * k}, pb[4] = {0, 0, 0, float(A(6)) * k}; float e = 1.5f / k; quad(x - e, y - e, w + 2 * e, h + 2 * e, -(w / 2 + e) * k, -(h / 2 + e) * k, (w / 2 + e) * k, (h / 2 + e) * k, c, pa, pb); return JS_UNDEFINED; }
FN(jText) { // (text, x, y of the middle, size, font, colour, align 0 1 2, outline width, outline colour, max width) -> width
    const char* s = JS_ToCString(C, a[0]); if (!s) return JS_UNDEFINED; int f = int(A(4)) & 1; float sz = float(A(3)), W = textW(s, f, sz), mx = float(A(9)); if (mx > 0 && W > mx) { sz *= mx / W; W = mx; } float x = float(A(1)) - W * float(A(6)) * .5f, base = float(A(2)) + sz * .345f, c[4], oc[4]; rgba(A(5), c); rgba(A(8), oc); float k = H.height / 1080.f * sz / FS, ol = float(A(7)); float pa[4] = {1, k * PAD * 255.f / 128.f, ol > 0 ? std::min(.49f, ol / sz * FS * (128.f / PAD) / 255.f) : 0, 0}, pb[4] = {oc[0], oc[1], oc[2], 0}; const char* q = s; for (int pass = 0; pass < (ol > 0 ? 2 : 1); pass++) { float px = x; q = s; float p2[4] = {1, pa[1], ol > 0 && pass == 0 ? pa[2] : 0, 0}; while (*q) { auto i = F[f].g.find(utf8(q)); if (i == F[f].g.end()) continue; auto& g = i->second; if (g.w > 0) quad(px + g.ox * sz, base + g.oy * sz, g.w * sz, g.h * sz, g.u0, g.v0, g.u1, g.v1, c, p2, pb); px += g.adv * sz; } } JS_FreeCString(C, s); return JS_NewFloat64(C, W);
}
FN(jTextW) { const char* s = JS_ToCString(C, a[0]); float w = s ? textW(s, int(A(2)) & 1, float(A(1))) : 0; JS_FreeCString(C, s); return JS_NewFloat64(C, w); }
FN(jIcon) { float c[4]; rgba(JS_IsUndefined(argc > 8 ? a[8] : JS_UNDEFINED) ? double(0xffffffffu) : A(8), c); float pa[4] = {2, 0, 0, 0}, pb[4]{}; quad(float(A(4)), float(A(5)), float(A(6)), float(A(6)), float(A(0) / 2048), float(A(1) / 1536), float((A(0) + A(2)) / 2048), float((A(1) + A(3)) / 1536), c, pa, pb, float(A(7))); return JS_UNDEFINED; }
FN(jLine) { // (points f32 x y, width, colour, closed)
    auto b = arr(a[0]); auto* p = reinterpret_cast<float*>(b.p); int n = int(b.n / 8); float w = float(A(1)) / 2, c[4]; rgba(A(2), c); bool cl = A(3) > 0; float pa[4] = {3, w * H.height / 1080.f, 0, 0}, pb[4]{}; auto& U = gfx::ui(); if (n < 2) return JS_UNDEFINED; std::vector<float> e(n * 4); for (int i = 0; i < n; i++) { int q = i ? i - 1 : cl ? n - 1 : 0, r = i < n - 1 ? i + 1 : cl ? 0 : n - 1; float dx = p[r * 2] - p[q * 2], dy = p[r * 2 + 1] - p[q * 2 + 1], l = std::hypot(dx, dy) + 1e-6f; dx /= l; dy /= l; float W = w + .7f; e[i * 4] = p[i * 2] - dy * W; e[i * 4 + 1] = p[i * 2 + 1] + dx * W; e[i * 4 + 2] = p[i * 2] + dy * W; e[i * 4 + 3] = p[i * 2 + 1] - dx * W; } for (int i = 0; i < (cl ? n : n - 1); i++) { int j = (i + 1) % n; float* q[4] = {&e[i * 4], &e[i * 4 + 2], &e[j * 4], &e[j * 4 + 2]}; for (int k : {0, 1, 2, 2, 1, 3}) { gfx::UiV v; v.p[0] = q[k][0] / 1920; v.p[1] = q[k][1] / 1080; v.p[2] = k & 1 ? 1.f : -1.f; v.p[3] = 0; memcpy(v.c, c, 16); memcpy(v.a, pa, 16); memcpy(v.b, pb, 16); U.push_back(v); } } return JS_UNDEFINED;
}
FN(jALoad) { const char* s = JS_ToCString(C, a[0]); int i = audio::load(H.assets + "audio/" + s + ".mp3"); JS_FreeCString(C, s); return JS_NewInt32(C, i); } FN(jAReady) { return JS_NewBool(C, audio::ready(int(A(0)))); } FN(jADrop) { audio::drop(int(A(0))); return JS_UNDEFINED; }
FN(jAPlay) { return JS_NewInt32(C, audio::play(int(A(0)), float(A(1)), float(A(2)), float(A(3)), float(A(4)), int(A(5)), float(A(6)), float(A(7)))); } FN(jASet) { audio::set(int(A(0)), float(A(1)), float(A(2)), float(A(3))); return JS_UNDEFINED; } FN(jAEnd) { audio::end(int(A(0)), float(A(1))); return JS_UNDEFINED; } FN(jABus) { audio::bus(int(A(0)), float(A(1)), float(A(2))); return JS_UNDEFINED; }
FN(jRumble) { H.rumble(int(A(0)), float(A(1)), float(A(2)), float(A(3))); return JS_UNDEFINED; }
FN(jQuality) { gfx::quality(float(A(0)), int(A(1))); return JS_UNDEFINED; }
FN(jStats) { auto s = gfx::stats(); char b[160]; snprintf(b, sizeof b, "script %.1f ms, drawing %.1f ms, %dx%d, %d draws, %.2fM triangles", msJS, msGfx, s.w, s.h, s.draws, s.mtris); return JS_NewString(C, b); }
FN(jNow) { return JS_NewFloat64(C, std::chrono::duration<double, std::milli>(std::chrono::steady_clock::now().time_since_epoch()).count()); }
static const JSCFunctionListEntry API[] = {JS_CFUNC_DEF("log", 1, jLog), JS_CFUNC_DEF("read", 1, jRead), JS_CFUNC_DEF("str", 3, jText8), JS_CFUNC_DEF("save", 1, jSave), JS_CFUNC_DEF("load", 0, jLoad), JS_CFUNC_DEF("model", 11, jModel), JS_CFUNC_DEF("mesh", 9, jMesh), JS_CFUNC_DEF("grow", 2, jBall), JS_CFUNC_DEF("fixed", 11, jStatic), JS_CFUNC_DEF("grass", 9, jGrass), JS_CFUNC_DEF("tex", 1, jTex), JS_CFUNC_DEF("mark", 0, jMark), JS_CFUNC_DEF("reset", 0, jReset), JS_CFUNC_DEF("seal", 0, jSeal), JS_CFUNC_DEF("env", 1, jEnv), JS_CFUNC_DEF("draw", 2, jDraw), JS_CFUNC_DEF("lights", 2, jLights), JS_CFUNC_DEF("parts", 2, jParts), JS_CFUNC_DEF("views", 2, jViews), JS_CFUNC_DEF("box", 7, jBox), JS_CFUNC_DEF("text", 10, jText), JS_CFUNC_DEF("textw", 3, jTextW), JS_CFUNC_DEF("icon", 9, jIcon), JS_CFUNC_DEF("line", 4, jLine), JS_CFUNC_DEF("aload", 1, jALoad), JS_CFUNC_DEF("aready", 1, jAReady), JS_CFUNC_DEF("adrop", 1, jADrop), JS_CFUNC_DEF("aplay", 8, jAPlay), JS_CFUNC_DEF("aset", 4, jASet), JS_CFUNC_DEF("aend", 2, jAEnd), JS_CFUNC_DEF("abus", 3, jABus), JS_CFUNC_DEF("rumble", 4, jRumble), JS_CFUNC_DEF("quality", 2, jQuality), JS_CFUNC_DEF("stats", 0, jStats), JS_CFUNC_DEF("now", 0, jNow)};
static bool startScripts() {
    R = JS_NewRuntime(); JS_SetMaxStackSize(R, 768 * 1024); JS_SetGCThreshold(R, 24 << 20); C = JS_NewContext(R); JSValue g = JS_GetGlobalObject(C), n = JS_NewObject(C); JS_SetPropertyFunctionList(C, n, API, int(std::size(API))); JS_SetPropertyStr(C, g, "N", n); JS_FreeValue(C, g);
    auto s = slurp(H.assets + "game.js"); if (s.empty()) { H.log("game.js missing"); return false; } s.push_back(0); if (oops(JS_Eval(C, reinterpret_cast<char*>(s.data()), s.size() - 1, "game.js", JS_EVAL_TYPE_GLOBAL))) return false; g = JS_GetGlobalObject(C); frameFn = JS_GetPropertyStr(C, g, "frame"); JS_FreeValue(C, g); return JS_IsFunction(C, frameFn);
}
namespace app {
bool init(Host h, IRenderDevice* d, IDeviceContext* c, IEngineFactory* f, TEXTURE_FORMAT o) { H = std::move(h); if (!gfx::init(H, d, c, f, o)) { H.log("renderer failed"); return false; } audio::init(logc); return true; }
bool load() {
    static int at = 0; if (at == 0) { static int steps = 0; if (gfx::step()) at = 1; else if (++steps > 200) { H.log("shaders failed"); dead = true; return true; } return false; }
    if (at == 1) { fonts(); auto b = slurp(H.assets + "icons.png"); int w, h2, n; if (auto* p = b.empty() ? nullptr : stbi_load_from_memory(b.data(), int(b.size()), &w, &h2, &n, 4)) { gfx::iconAtlas(p, w, h2); stbi_image_free(p); } at = 2; return false; }
    if (at == 2) { if (!startScripts()) dead = true; at = 3; } return true;
}
void frame(double dt, const Pad* p, ITextureView* rtv) {
    clockT += dt; auto t0 = std::chrono::steady_clock::now(); if (C && !dead) { float b[4 * 8]; for (int i = 0; i < 4; i++) { float q[8] = {float(p[i].on), p[i].lx, p[i].ly, p[i].rx, p[i].ry, p[i].lt, p[i].rt, float(p[i].btn)}; memcpy(b + i * 8, q, 32); } JSValue ab = JS_NewArrayBufferCopy(C, reinterpret_cast<uint8_t*>(b), sizeof b); JSValue a[2] = {JS_NewFloat64(C, dt), ab}; JSValue r = JS_Call(C, frameFn, JS_UNDEFINED, 2, a); JS_FreeValue(C, ab); static int bad = 0; if (oops(r)) { if (++bad > 20) dead = true; } else bad = 0; JSContext* q; while (JS_ExecutePendingJob(R, &q) > 0) {} }
    auto t1 = std::chrono::steady_clock::now(); gfx::present(rtv, clockT); auto t2 = std::chrono::steady_clock::now(); msJS += (std::chrono::duration<double, std::milli>(t1 - t0).count() - msJS) * .1; msGfx += (std::chrono::duration<double, std::milli>(t2 - t1).count() - msGfx) * .1;
}
void suspend(bool on) { audio::pause(on); if (C && !dead) oops(JS_Eval(C, on ? "globalThis.away?.(true)" : "globalThis.away?.(false)", on ? 23 : 24, "suspend", JS_EVAL_TYPE_GLOBAL)); }
void eval(const char* s) { if (C) oops(JS_Eval(C, s, strlen(s), "test", JS_EVAL_TYPE_GLOBAL)); }
void shutdown() { audio::stop(); if (C) { JS_FreeValue(C, frameFn); JS_FreeContext(C); C = nullptr; /* the runtime goes with the process */ } gfx::shutdown(); }
}
