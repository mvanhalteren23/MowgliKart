#include "app.h"
using namespace Diligent;
static Host H; static RefCntAutoPtr<IRenderDevice> D; static RefCntAutoPtr<IDeviceContext> X;
namespace app {
bool init(Host h, IRenderDevice* d, IDeviceContext* c, IEngineFactory*, TEXTURE_FORMAT) { H = std::move(h); D = d; X = c; H.log("app init"); return true; }
bool load() { return true; }
void frame(double, const Pad*, ITextureView* rtv) { X->SetRenderTargets(1, &rtv, nullptr, RESOURCE_STATE_TRANSITION_MODE_TRANSITION); const float k[4] = {0.05f, 0.23f, 0.27f, 1}; X->ClearRenderTarget(rtv, k, RESOURCE_STATE_TRANSITION_MODE_TRANSITION); }
void suspend(bool) {}
void eval(const char*) {}
void shutdown() { X.Release(); D.Release(); }
}
