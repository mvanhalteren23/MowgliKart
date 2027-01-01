// The Xbox shell: window, 4K output, controllers, suspend and resume. Everything else lives in src/core.
#define WIN32_LEAN_AND_MEAN
#include <windows.h>
#include <unknwn.h>
#undef GetCurrentTime
#include <winrt/Windows.Foundation.h>
#include <winrt/Windows.Foundation.Collections.h>
#include <winrt/Windows.ApplicationModel.h>
#include <winrt/Windows.ApplicationModel.Core.h>
#include <winrt/Windows.ApplicationModel.Activation.h>
#include <gamingdeviceinformation.h>
#include <winrt/Windows.Gaming.Input.h>
#include <winrt/Windows.Graphics.Display.Core.h>
#include <winrt/Windows.Storage.h>
#include <winrt/Windows.UI.Core.h>
#include <winrt/Windows.UI.ViewManagement.h>
#include <winrt/Windows.System.h>
#include <winrt/Windows.System.Profile.h>
#include <algorithm>
#include <chrono>
#include <cstdio>
#include <atomic>
#include <mutex>
#include <thread>
#include <vector>
#include "app.h"
#include <d3d12.h>
#include "EngineFactoryD3D12.h"
#include "RenderDeviceD3D12.h"
#undef near // Windows keeps these two words for itself
#undef far
#include "gfx.h"
using namespace winrt;
using namespace winrt::Windows::ApplicationModel;
using namespace winrt::Windows::ApplicationModel::Core;
using namespace winrt::Windows::ApplicationModel::Activation;
using namespace winrt::Windows::Gaming::Input;
using namespace winrt::Windows::UI::Core;
using Windows_Storage_AppData = winrt::Windows::Storage::ApplicationData;

static FILE* g_log = nullptr; static std::mutex g_lm;
static void say(const char* s) { std::lock_guard<std::mutex> l(g_lm); if (g_log) { fputs(s, g_log); fputc('\n', g_log); fflush(g_log); } OutputDebugStringA(s); OutputDebugStringA("\n"); }
static void DILIGENT_CALL_TYPE onMsg(Diligent::DEBUG_MESSAGE_SEVERITY s, const Diligent::Char* m, const Diligent::Char*, const Diligent::Char*, int) { if (s >= Diligent::DEBUG_MESSAGE_SEVERITY_WARNING) say(m); if (s >= Diligent::DEBUG_MESSAGE_SEVERITY_ERROR) app::note(m); }

/** 0 something else, 1 Series S, 2 Series X. The numbers are the ones Microsoft gives each console. */
static int consoleKind() { GAMING_DEVICE_MODEL_INFORMATION g{}; if (FAILED(GetGamingDeviceModelInformation(&g)) || g.vendorId != GAMING_DEVICE_VENDOR_ID_MICROSOFT) return 0; const uint32_t d = uint32_t(g.deviceId); return d == 0x2F7A3DFF || d == 0xDE8A5661 ? 2 : d == 0x1D27FABB ? 1 : 0; }
namespace Hdmi = winrt::Windows::Graphics::Display::Core;
/** The TV's own list, searched for this many pictures a second at the sharpest size on offer. */
static Hdmi::HdmiDisplayMode modeFor(int hz) { try { if (auto h = Hdmi::HdmiDisplayInformation::GetForCurrentView()) { Hdmi::HdmiDisplayMode best{nullptr}; for (auto const& m : h.GetSupportedDisplayModes()) { if (std::abs(m.RefreshRate() - hz) > 1.5 || m.ResolutionWidthInRawPixels() > 3840) continue; if (!best || m.ResolutionWidthInRawPixels() > best.ResolutionWidthInRawPixels()) best = m; } return best; } } catch (...) {} return nullptr; }

struct View : implements<View, IFrameworkViewSource, IFrameworkView> {
    bool visible = true, closed = false; CoreWindow win{nullptr};
    Diligent::RefCntAutoPtr<Diligent::IRenderDevice> dev; Diligent::RefCntAutoPtr<Diligent::IDeviceContext> ctx; Diligent::RefCntAutoPtr<Diligent::ISwapChain> sc;
    std::mutex pm; Gamepad pads[4]{nullptr, nullptr, nullptr, nullptr}; double quiet[4]{};
    IFrameworkView CreateView() { return *this; }
    void Initialize(CoreApplicationView const& v) {
        v.Activated([](auto&&, auto&&) { CoreWindow::GetForCurrentThread().Activate(); });
        CoreApplication::Suspending([this](auto&&, SuspendingEventArgs const& e) { auto d = e.SuspendingOperation().GetDeferral(); say("suspend"); app::suspend(true); app::idle(); if (ctx) { ctx->Flush(); ctx->WaitForIdle(); } d.Complete(); });
        CoreApplication::Resuming([](auto&&, auto&&) { say("resume"); app::suspend(false); });
        // a controller keeps its slot until it is unplugged, and a new one takes the first gap
        auto add = [this](Gamepad const& g) { std::lock_guard<std::mutex> l(pm); for (auto& p : pads) if (p == g) return; for (auto& p : pads) if (!p) { p = g; return; } };
        Gamepad::GamepadAdded([add](auto&&, Gamepad const& g) { add(g); }); Gamepad::GamepadRemoved([this](auto&&, Gamepad const& g) { std::lock_guard<std::mutex> l(pm); for (auto& p : pads) if (p == g) p = nullptr; }); for (auto const& g : Gamepad::Gamepads()) add(g);
    }
    void SetWindow(CoreWindow const& w) { win = w; w.VisibilityChanged([this](auto&&, VisibilityChangedEventArgs const& e) { visible = e.Visible(); }); w.Closed([this](auto&&, auto&&) { closed = true; }); SystemNavigationManager::GetForCurrentView().BackRequested([](auto&&, BackRequestedEventArgs const& e) { e.Handled(true); }); } // B must never leave the game
    void Load(hstring const&) {}
    void Uninitialize() {}
    void Run() {
        CoreWindow::GetForCurrentThread().Activate(); auto disp = win.Dispatcher(); disp.ProcessEvents(CoreProcessEventsOption::ProcessAllIfPresent);
        int W = 1920, H = 1080, hz = 60; bool fast = false; const int kind = consoleKind(); bool xbox = Windows::System::Profile::AnalyticsInfo::VersionInfo().DeviceFamily() == L"Windows.Xbox";
        try { Windows::UI::ViewManagement::ApplicationViewScaling::TrySetDisableLayoutScaling(true); Windows::UI::ViewManagement::ApplicationView::GetForCurrentView().SetDesiredBoundsMode(Windows::UI::ViewManagement::ApplicationViewBoundsMode::UseCoreWindow); } catch (...) {}
        if (xbox) { try { if (auto hdmi = Windows::Graphics::Display::Core::HdmiDisplayInformation::GetForCurrentView()) { auto m = hdmi.GetCurrentDisplayMode(); W = std::min(3840, int(m.ResolutionWidthInRawPixels())); H = std::min(2160, int(m.ResolutionHeightInRawPixels())); hz = m.RefreshRate() > 100 ? 120 : 60; fast = modeFor(120) != nullptr; } } catch (...) {} } else { W = int(win.Bounds().Width); H = int(win.Bounds().Height); }
        { double most = 0; try { most = double(Windows::System::MemoryManager::AppMemoryUsageLimit()) / 1048576; } catch (...) {} if (xbox && most > 0 && most < 2500 && W > 1920) { W = 1920; H = 1080; } } // an app's share of memory cannot hold a 4K picture
        char b[256]; snprintf(b, sizeof b, "screen %dx%d xbox=%d console=%d hz=%d can120=%d", W, H, xbox, kind, hz, fast); say(b);
        auto* fac = Diligent::GetEngineFactoryD3D12(); fac->SetMessageCallback(onMsg); fac->LoadD3D12(); Diligent::EngineD3D12CreateInfo ci; ci.GraphicsAPIVersion = {11, 0}; ci.Features.DurationQueries = Diligent::DEVICE_FEATURE_STATE_OPTIONAL; ci.GPUDescriptorHeapDynamicSize[0] = 65536; ci.DynamicHeapPageSize = 16 << 20; ci.NumDynamicHeapPagesToReserve = 3; fac->CreateDeviceAndContextsD3D12(ci, &dev, &ctx); if (!dev) { say("no DirectX 12 device"); return; }
        snprintf(b, sizeof b, "device %s, %llu MB", dev->GetAdapterInfo().Description, (unsigned long long)((dev->GetAdapterInfo().Memory.LocalMemory + dev->GetAdapterInfo().Memory.UnifiedMemory) >> 20)); say(b);
        Diligent::SwapChainDesc sd; sd.Width = W; sd.Height = H; sd.ColorBufferFormat = Diligent::TEX_FORMAT_RGBA8_UNORM; sd.DepthBufferFormat = Diligent::TEX_FORMAT_UNKNOWN; sd.BufferCount = 3; Diligent::FullScreenModeDesc fs; Diligent::UWPNativeWindow nw{winrt::get_unknown(win)}; fac->CreateSwapChainD3D12(dev, ctx, sd, fs, nw, &sc); if (!sc) { say("no swap chain"); return; }
        { auto* r = sc->GetCurrentBackBufferRTV(); const float k[4] = {0.05f, 0.23f, 0.27f, 1}; ctx->SetRenderTargets(1, &r, nullptr, Diligent::RESOURCE_STATE_TRANSITION_MODE_TRANSITION); ctx->ClearRenderTarget(r, k, Diligent::RESOURCE_STATE_TRANSITION_MODE_TRANSITION); sc->Present(1); say("first frame"); }
        Host h; h.assets = to_string(Package::Current().InstalledLocation().Path()) + "\\assets\\"; h.save = to_string(Windows_Storage_AppData::Current().LocalFolder().Path()) + "\\"; h.width = int(sc->GetDesc().Width); h.height = int(sc->GetDesc().Height); h.log = say; h.rumble = [this](int i, float lo, float hi, float sec) { if (i < 0 || i > 3) return; std::lock_guard<std::mutex> l(pm); if (!pads[i]) return; try { GamepadVibration v{}; v.LeftMotor = lo; v.RightMotor = hi; pads[i].Vibration(v); quiet[i] = sec; } catch (...) {} };
        h.memory = [](double& u, double& m) { try { using M = Windows::System::MemoryManager; u = double(M::AppMemoryUsage()) / 1048576; m = double(M::AppMemoryUsageLimit()) / 1048576; } catch (...) {} }; try { auto v = Package::Current().Id().Version(); h.version = std::to_string(v.Major) + "." + std::to_string(v.Minor) + "." + std::to_string(v.Build); } catch (...) {} try { h.since = int64_t(winrt::clock::to_time_t(Package::Current().InstalledDate())); } catch (...) {} h.console = kind; h.hz = hz; h.fast = fast; std::atomic<int> changed{0}; h.rate = [&changed](int want) { try { auto m = modeFor(want); if (!m) return; Hdmi::HdmiDisplayInformation::GetForCurrentView().RequestSetCurrentDisplayModeAsync(m).Completed([&changed](auto&&, auto&&) { changed = 1; }); } catch (...) { say("the TV refused"); } };
        h.lost = [this]() -> long { Diligent::RefCntAutoPtr<Diligent::IRenderDeviceD3D12> q(dev, Diligent::IID_RenderDeviceD3D12); return q ? long(q->GetD3D12Device()->GetDeviceRemovedReason()) : 0L; }; auto lost = h.lost;
        // at 120 pictures a second there is no time to work out a picture and draw it one after the other, so drawing moves to a core of its own
        bool two = hz > 100; h.target = [this] { return sc->GetCurrentBackBufferRTV(); }; h.show = [this] { sc->Present(1); };
        // the chip dropped us: start again without whatever was new, instead of leaving a blank screen
        auto again = [&](long why) { app::idle(); const bool more = gfx::gone(why); say(more ? "starting again" : "giving up"); if (more) { try { auto r = CoreApplication::RequestRestartAsync(L""); for (int i = 0; i < 150 && r.Status() == winrt::Windows::Foundation::AsyncStatus::Started; i++) { disp.ProcessEvents(CoreProcessEventsOption::ProcessAllIfPresent); std::this_thread::sleep_for(std::chrono::milliseconds(20)); } say(r.Status() == winrt::Windows::Foundation::AsyncStatus::Completed ? "restart refused" : "restart did not answer"); } catch (...) { say("cannot restart by itself"); } } CoreApplication::Exit(); };
        if (!app::init(h, dev, ctx, fac, sc->GetDesc().ColorBufferFormat)) { say("init failed"); if (const long why = lost()) again(why); return; }
        bool ready = false; auto last = std::chrono::steady_clock::now();
        while (!closed) {
            if (!visible) { disp.ProcessEvents(CoreProcessEventsOption::ProcessOneAndAllPending); last = std::chrono::steady_clock::now(); continue; }
            disp.ProcessEvents(CoreProcessEventsOption::ProcessAllIfPresent); if (!ready) { ready = app::load(); if (ready) say("loaded"); }
            auto now = std::chrono::steady_clock::now(); double dt = std::min(0.1, std::chrono::duration<double>(now - last).count()); last = now; Pad out[4];
            { std::lock_guard<std::mutex> l(pm); for (int i = 0; i < 4; i++) if (pads[i]) { try { auto r = pads[i].GetCurrentReading(); Pad& p = out[i]; p.on = true; p.lx = float(r.LeftThumbstickX); p.ly = float(r.LeftThumbstickY); p.rx = float(r.RightThumbstickX); p.ry = float(r.RightThumbstickY); p.lt = float(r.LeftTrigger); p.rt = float(r.RightTrigger); auto q = r.Buttons; auto f = [&](GamepadButtons g, uint32_t v) { if ((q & g) != GamepadButtons::None) p.btn |= v; };
                f(GamepadButtons::A, Pad::A); f(GamepadButtons::B, Pad::B); f(GamepadButtons::X, Pad::X); f(GamepadButtons::Y, Pad::Y); f(GamepadButtons::LeftShoulder, Pad::LB); f(GamepadButtons::RightShoulder, Pad::RB); f(GamepadButtons::View, Pad::View); f(GamepadButtons::Menu, Pad::Menu); f(GamepadButtons::DPadUp, Pad::Up); f(GamepadButtons::DPadDown, Pad::Down); f(GamepadButtons::DPadLeft, Pad::Left); f(GamepadButtons::DPadRight, Pad::Right);
                if (quiet[i] > 0 && (quiet[i] -= dt) <= 0) pads[i].Vibration(GamepadVibration{}); } catch (...) {} } }
            if (changed.exchange(0)) { try { auto m = Hdmi::HdmiDisplayInformation::GetForCurrentView().GetCurrentDisplayMode(); app::idle(); int w = std::min(3840, int(m.ResolutionWidthInRawPixels())), t = std::min(2160, int(m.ResolutionHeightInRawPixels())); hz = m.RefreshRate() > 100 ? 120 : 60; if (w != int(sc->GetDesc().Width) || t != int(sc->GetDesc().Height)) { ctx->Flush(); ctx->WaitForIdle(); sc->Resize(w, t); } app::size(w, t, hz); two = hz > 100; snprintf(b, sizeof b, "TV now %dx%d at %d", w, t, hz); say(b); } catch (...) {} }
            if (const long why = lost()) { again(why); return; } // nothing can be drawn any more
            if (two) app::frame(dt, out, nullptr); else { app::frame(dt, out, sc->GetCurrentBackBufferRTV()); sc->Present(1); }
        }
        app::shutdown();
    }
};
int __stdcall wWinMain(HINSTANCE, HINSTANCE, PWSTR, int) {
    init_apartment(); try { auto p = to_string(Windows_Storage_AppData::Current().LocalFolder().Path()) + "\\boot.log"; const char* E[] = {"", ".old", ".old2", ".old3", ".old4", ".old5"}; for (int i = 5; i > 0; i--) { remove((p + E[i]).c_str()); rename((p + E[i - 1]).c_str(), (p + E[i]).c_str()); } g_log = fopen(p.c_str(), "w"); } catch (...) {} say("start");
    try { CoreApplication::Run(make<View>()); } catch (hresult_error const& e) { say(to_string(e.message()).c_str()); } catch (std::exception const& e) { say(e.what()); } return 0;
}

// The engine's headers mention this helper object from a desktop-only library. Nothing uses it at run time, so an empty one satisfies the linker.
namespace ATL { class CAtlBaseModule { public: alignas(16) unsigned char room[512]; }; CAtlBaseModule _AtlBaseModule{}; }
