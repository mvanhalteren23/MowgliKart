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
    int console = 0;                                              // 0 anything else, 1 Series S, 2 Series X
    bool fast = false; int hz = 60;                               // can this TV and console do 120 pictures a second, and what is it doing now
    std::function<void(int hz)> rate = [](int) {};                // ask the TV for another speed
    std::function<void(double& used, double& most)> memory = [](double& u, double& m) { u = m = 0; }; // megabytes in use, and the most this app may have
    std::function<long()> lost = [] { return 0L; };               // 0 while the graphics chip is with us, otherwise the system's reason for dropping us
    bool tight = false;                                           // pretend there is little memory (tests)
    std::string version = "dev"; int64_t since = 0;               // when this version was installed, in seconds since 1970
    std::function<Diligent::ITextureView*()> target; std::function<void()> show; // used when drawing runs on its own processor core
};
namespace app {
bool init(Host h, Diligent::IRenderDevice* dev, Diligent::IDeviceContext* ctx, Diligent::IEngineFactory* fac, Diligent::TEXTURE_FORMAT out);
bool load();                                                      // one slice of loading; true when finished
void frame(double dt, const Pad* pads, Diligent::ITextureView* rtv);
void size(int w, int h, int hz);                                 // the TV changed its picture size or speed
void idle();                                                      // wait until nothing is being drawn
double script(); // ms the script took for the last picture
void suspend(bool on);
void note(const char* problem);                                    // something went wrong: kept for the problem log, from any thread
void eval(const char* js);                                        // test hook
void shutdown();
}
