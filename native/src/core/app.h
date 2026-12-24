#pragma once
#include <cstdint>
#include <string>
#include <functional>
#include "RefCntAutoPtr.hpp"
#include "RenderDevice.h"
#include "DeviceContext.h"
#include "SwapChain.h"
#include "EngineFactory.h"

struct Pad {
    bool on = false;
    float lx = 0, ly = 0, rx = 0, ry = 0, lt = 0, rt = 0;
    enum { A = 1, B = 2, X = 4, Y = 8, LB = 16, RB = 32, View = 64, Menu = 128, Up = 256, Down = 512, Left = 1024, Right = 2048, LS = 4096, RS = 8192 };
    uint32_t btn = 0;
};
struct Host {
    std::string assets, save;                                    // folders, both ending in a slash
    int width = 1920, height = 1080;
    std::function<void(const char*)> log = [](const char*) {};
    std::function<void(int pad, float lo, float hi, float sec)> rumble = [](int, float, float, float) {};
};
namespace app {
bool init(Host h, Diligent::IRenderDevice* dev, Diligent::IDeviceContext* ctx, Diligent::IEngineFactory* fac, Diligent::TEXTURE_FORMAT out);
bool load();                                                      // one slice of loading; true when finished
void frame(double dt, const Pad* pads, Diligent::ITextureView* rtv);
void suspend(bool on);
void eval(const char* js);                                        // test hook
void shutdown();
}
