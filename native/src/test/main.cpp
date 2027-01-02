// Headless runner: the whole game without a window, for Linux (Vulkan) and Windows (DirectX 12). Writes PNG pictures.
//   karttest <assets> <outdir> script.txt      each line: "js <code>" | "run <seconds>" | "shot <name>" | "pad <n> <key=value ...>" | "size w h"
#include <algorithm>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <chrono>
#include <cmath>
#include <fstream>
#include <sstream>
#include <vector>
#include "app.h"
#include "gfx.h"
#include "audio.h"
#include "MapHelper.hpp"
#if defined(_WIN32)
#    include "EngineFactoryD3D12.h"
#else
#    include "EngineFactoryVk.h"
#endif
#define STB_IMAGE_WRITE_IMPLEMENTATION
#include "stb_image_write.h"
using namespace Diligent;
static void DILIGENT_CALL_TYPE onMsg(DEBUG_MESSAGE_SEVERITY s, const Char* m, const Char*, const Char*, int) { if (s >= DEBUG_MESSAGE_SEVERITY_WARNING) { printf("[gfx%d] %s\n", int(s), m); fflush(stdout); if (s >= DEBUG_MESSAGE_SEVERITY_ERROR) app::note(m); } }
int main(int argc, char** argv) {
    if (argc < 4) { puts("karttest <assets> <outdir> <script>"); return 2; }
    RefCntAutoPtr<IRenderDevice> dev; RefCntAutoPtr<IDeviceContext> ctx;
#if defined(_WIN32)
    auto* fac = GetEngineFactoryD3D12(); fac->SetMessageCallback(onMsg); fac->LoadD3D12(); EngineD3D12CreateInfo ci; ci.GraphicsAPIVersion = {11, 0}; ci.Features.DurationQueries = DEVICE_FEATURE_STATE_OPTIONAL;
    { Uint32 n = 0; fac->EnumerateAdapters({11, 0}, n, nullptr); std::vector<GraphicsAdapterInfo> a(n); fac->EnumerateAdapters({11, 0}, n, a.data()); for (Uint32 i = 0; i < n; i++) { printf("adapter %u %s\n", i, a[i].Description); ci.AdapterId = i; } }
#else
    auto* fac = GetEngineFactoryVk(); fac->SetMessageCallback(onMsg); EngineVkCreateInfo ci; ci.DynamicHeapSize = 192 << 20; ci.Features.DurationQueries = DEVICE_FEATURE_STATE_OPTIONAL;
#endif
#if defined(_WIN32)
    fac->CreateDeviceAndContextsD3D12(ci, &dev, &ctx);
#else
    fac->CreateDeviceAndContextsVk(ci, &dev, &ctx);
#endif
    if (!dev) { puts("no device"); return 1; }
    printf("device: %s\n", dev->GetAdapterInfo().Description);
    Host h; h.assets = argv[1]; h.save = argv[2]; if (const char* s = getenv("KART_SINCE")) h.since = atoll(s); h.log = [](const char* s) { printf("%s\n", s); fflush(stdout); };
#if !defined(_WIN32)
    h.memory = [](double& u, double& m) { long a = 0, r = 0; if (FILE* q = fopen("/proc/self/statm", "r")) { if (fscanf(q, "%ld %ld", &a, &r) != 2) r = 0; fclose(q); } u = r * 4096. / 1048576; m = 0; };
#endif
    int W = 1280, Ht = 720; std::ifstream f(argv[3]); std::string line; std::vector<std::string> cmds; while (std::getline(f, line)) if (!line.empty() && line[0] != '#') { if (line.rfind("size ", 0) == 0) sscanf(line.c_str(), "size %d %d", &W, &Ht); else cmds.push_back(line); }
    h.width = W; h.height = Ht; TextureDesc td; td.Name = "screen"; td.Type = RESOURCE_DIM_TEX_2D; td.Width = W; td.Height = Ht; td.Format = TEX_FORMAT_RGBA8_UNORM; td.BindFlags = BIND_RENDER_TARGET | BIND_SHADER_RESOURCE; RefCntAutoPtr<ITexture> tex; dev->CreateTexture(td, nullptr, &tex);
    td.Name = "readback"; td.BindFlags = BIND_NONE; td.Usage = USAGE_STAGING; td.CPUAccessFlags = CPU_ACCESS_READ; RefCntAutoPtr<ITexture> rb; dev->CreateTexture(td, nullptr, &rb); auto* rtv = tex->GetDefaultView(TEXTURE_VIEW_RENDER_TARGET);
    const bool two = getenv("KART_CORES") != nullptr; if (two) { h.target = [=] { return rtv; }; h.show = [&] { ctx->Flush(); ctx->FinishFrame(); dev->ReleaseStaleResources(); }; } if (getenv("KART_TIGHT")) h.tight = true; if (getenv("KART_X")) { h.console = 2; h.fast = true; } // try drawing on a second core, and the Series X settings
    if (!app::init(h, dev, ctx, fac, TEX_FORMAT_RGBA8_UNORM)) return 1;
    auto t0 = std::chrono::steady_clock::now(); auto since = [&] { return std::chrono::duration<double>(std::chrono::steady_clock::now() - t0).count(); };     Pad pads[4]; int frames = 0; auto step = [&] { app::frame(1.0 / 60, pads, two ? nullptr : rtv); if (!two) { ctx->Flush(); ctx->FinishFrame(); dev->ReleaseStaleResources(); } ++frames; };
    auto shot = [&](const std::string& n) { step(); if (two) { step(); app::idle(); } CopyTextureAttribs ca(tex, RESOURCE_STATE_TRANSITION_MODE_TRANSITION, rb, RESOURCE_STATE_TRANSITION_MODE_TRANSITION); ctx->CopyTexture(ca); ctx->WaitForIdle(); MappedTextureSubresource m; ctx->MapTextureSubresource(rb, 0, 0, MAP_READ, MAP_FLAG_DO_NOT_WAIT, nullptr, m); std::vector<uint8_t> px(size_t(W) * Ht * 4); for (int y = 0; y < Ht; y++) memcpy(&px[size_t(y) * W * 4], static_cast<uint8_t*>(m.pData) + y * m.Stride, size_t(W) * 4); ctx->UnmapTextureSubresource(rb, 0, 0); for (size_t i = 3; i < px.size(); i += 4) px[i] = 255; stbi_write_png((std::string(argv[2]) + "/" + n + ".png").c_str(), W, Ht, 4, px.data(), W * 4); printf("shot %s\n", n.c_str()); };
    { int n = 0; while (!app::load()) if (++n < 400) { if (n == 5) shot("loading"); else if (n % 4 == 0) step(); } } printf("loaded in %.2fs\n", since()); fflush(stdout);
    for (auto& c : cmds) {
        std::istringstream in(c); std::string op; in >> op;
        if (op == "js") app::eval(c.c_str() + 3);
        else if (op == "run") { double s; in >> s; t0 = std::chrono::steady_clock::now(); int n = int(s * 60 + .5); std::vector<double> js; for (int i = 0; i < n; i++) { step(); js.push_back(app::script()); } std::sort(js.begin(), js.end()); printf("run %.1fs: %.1f ms a frame, script %.1f, slow %.1f, worst %.1f\n", s, since() * 1000 / std::max(1, n), n ? js[n / 2] : 0, n ? js[n * 99 / 100] : 0, n ? js.back() : 0); fflush(stdout); }
        else if (op == "wav") { std::string n; double secs; in >> n >> secs; std::vector<float> all; for (int i = 0; i < int(secs * 60); i++) { step(); std::vector<float> b(800 * 2); audio::mix(b.data(), 800); all.insert(all.end(), b.begin(), b.end()); } FILE* o = fopen((std::string(argv[2]) + "/" + n + ".wav").c_str(), "wb"); uint32_t ds = uint32_t(all.size() * 4); auto u32 = [&](uint32_t v) { fwrite(&v, 4, 1, o); }; auto u16 = [&](uint16_t v) { fwrite(&v, 2, 1, o); }; fwrite("RIFF", 1, 4, o); u32(36 + ds); fwrite("WAVEfmt ", 1, 8, o); u32(16); u16(3); u16(2); u32(48000); u32(384000); u16(8); u16(32); fwrite("data", 1, 4, o); u32(ds); fwrite(all.data(), 4, all.size(), o); fclose(o); double e = 0, pk = 0; for (float v : all) { e += v * v; pk = std::max(pk, double(std::fabs(v))); } printf("sound %s: loudness %.3f peak %.3f\n", n.c_str(), std::sqrt(e / all.size()), pk); }
        else if (op == "gone") printf("start again: %d\n", int(gfx::gone(1))); // as if the graphics chip had dropped the game
        else if (op == "unplug") { int i; in >> i; pads[i & 3] = Pad(); }
        else if (op == "pad") { int i; in >> i; Pad& p = pads[i & 3]; p = Pad(); p.on = true; std::string kv; while (in >> kv) { auto e = kv.find('='); std::string k = kv.substr(0, e); float v = e == std::string::npos ? 1.f : float(atof(kv.c_str() + e + 1)); if (k == "lx") p.lx = v; else if (k == "ly") p.ly = v; else if (k == "rt") p.rt = v; else if (k == "lt") p.lt = v; else { static const char* N[] = {"A", "B", "X", "Y", "LB", "RB", "View", "Menu", "Up", "Down", "Left", "Right"}; for (int b = 0; b < 12; b++) if (k == N[b]) p.btn |= 1u << b; } } }
        else if (op == "until") { std::string n; double most; in >> n >> most; const std::string p = std::string(argv[2]) + n; remove(p.c_str()); t0 = std::chrono::steady_clock::now(); int k = 0; while (since() < most) { step(); k++; if (std::ifstream(p).good()) break; } printf("until %s: %d pictures in %.0fs\n", n.c_str(), k, since()); fflush(stdout); }
        else if (op == "shot") { std::string n; in >> n; shot(n); }
    }
    app::idle(); ctx->WaitForIdle(); app::shutdown(); puts("ok"); return 0;
}
