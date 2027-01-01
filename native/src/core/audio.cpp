// Small software mixer: decoded MP3 clips, looping, pitch and gliding volume. XAudio2 only carries the result to the speakers.
#include "audio.h"
#include <algorithm>
#include <atomic>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <map>
#include <memory>
#include <mutex>
#include <thread>
#include <vector>
#if defined(_WIN32)
#    undef NTDDI_VERSION
#    define NTDDI_VERSION 0x0A000005 // with newer settings the header looks XAudio2 up by name at run time, which fails silently on the console
#    define WIN32_LEAN_AND_MEAN
#    include <windows.h>
#    include <xaudio2.h>
#endif
#define DR_MP3_IMPLEMENTATION
#define DR_MP3_NO_STDIO
#include "dr_mp3.h"
namespace audio {
struct Clip { std::string file; std::vector<int16_t> d; int ch = 2, sr = 44100; size_t n = 0; std::atomic<bool> ok{false}; };
struct Voice { int id = 0; std::shared_ptr<Clip> c; double pos = 0, from = 0, to = 0, loop = 0; float g = 0, tg = 0, gk = 0, r = 1, tr = 1, rk = 0, pan = 0; int bus = 0; bool dying = false; };
static std::mutex M; static std::vector<std::shared_ptr<Clip>> clips; static std::vector<Voice> V; static float B[2] = {1, 1}, TB[2] = {1, 1}, BK[2] = {.01f, .01f}; static int next = 1; static void (*L)(const char*) = nullptr; static std::vector<std::thread> T; static float duckEnv = 1;
int load(const std::string& f, std::vector<uint8_t> have) {
    std::lock_guard<std::mutex> l(M); for (size_t i = 0; i < clips.size(); i++) if (clips[i] && clips[i]->file == f) return int(i); auto c = std::make_shared<Clip>(); c->file = f; clips.push_back(c);
    T.emplace_back([c, have = std::move(have)] { std::vector<uint8_t> b = have; size_t n = b.size(), got = n; if (b.empty()) { FILE* p = fopen(c->file.c_str(), "rb"); if (!p) { if (L) L(("no sound file " + c->file).c_str()); return; } fseek(p, 0, SEEK_END); n = size_t(ftell(p)); fseek(p, 0, SEEK_SET); b.resize(n); got = fread(b.data(), 1, n, p); fclose(p); } drmp3_config k{}; drmp3_uint64 fr = 0; if (got != n) return; drmp3_int16* s = drmp3_open_memory_and_read_pcm_frames_s16(b.data(), b.size(), &k, &fr, nullptr); if (!s) return; c->ch = k.channels; c->sr = k.sampleRate; c->n = size_t(fr); c->d.assign(s, s + fr * k.channels); drmp3_free(s, nullptr); c->ok = true; }); return int(clips.size()) - 1;
}
int pcm(const float* d, int n, int sr) { auto c = std::make_shared<Clip>(); c->ch = 1; c->sr = sr; c->n = size_t(n); c->d.resize(n); for (int i = 0; i < n; i++) c->d[i] = int16_t(std::max(-1.f, std::min(1.f, d[i])) * 32000); c->ok = true; std::lock_guard<std::mutex> l(M); clips.push_back(c); return int(clips.size()) - 1; }
bool ready(int i) { std::lock_guard<std::mutex> l(M); return i >= 0 && size_t(i) < clips.size() && clips[i] && clips[i]->ok; }
void drop(int i) { std::lock_guard<std::mutex> l(M); if (i >= 0 && size_t(i) < clips.size()) clips[i] = nullptr; }
int play(int i, float at, float dur, float gain, float rate, int bus, float loop, float pan) { std::lock_guard<std::mutex> l(M); if (i < 0 || size_t(i) >= clips.size() || !clips[i] || !clips[i]->ok) return 0; if (V.size() > 72) return 0; Voice v; v.id = next++; v.c = clips[i]; v.from = at * v.c->sr; v.pos = v.from; v.loop = loop * v.c->sr; v.to = dur > 0 ? v.from + dur * v.c->sr : double(v.c->n); v.g = v.tg = gain; v.r = v.tr = rate; v.bus = bus & 1; v.pan = pan; V.push_back(v); return v.id; }
void set(int id, float g, float r, float s) { std::lock_guard<std::mutex> l(M); float k = s > 0 ? 1 - std::exp(-1.f / (48000 * s)) : 1; for (auto& v : V) if (v.id == id && !v.dying) { v.tg = g; v.tr = r; v.gk = v.rk = k; } }
void end(int id, float f) { std::lock_guard<std::mutex> l(M); for (auto& v : V) if (v.id == id) { v.tg = 0; v.gk = 1 - std::exp(-1.f / (48000 * (f > 0 ? f : .01f))); v.dying = true; } }
void bus(int i, float g, float s) { std::lock_guard<std::mutex> l(M); TB[i & 1] = g; BK[i & 1] = s > 0 ? 1 - std::exp(-1.f / (48000 * s)) : 1; }
void mix(float* o, int n) {
    memset(o, 0, sizeof(float) * 2 * n); std::lock_guard<std::mutex> l(M);
    for (auto& v : V) { auto& c = *v.c; const int16_t* d = c.d.data(); double st = double(c.sr) / 48000; float pl = std::min(1.f, 1 - v.pan), pr = std::min(1.f, 1 + v.pan); float b = B[v.bus]; for (int i = 0; i < n; i++) { if (v.loop > 0) { while (v.pos >= v.from + v.loop) v.pos -= v.loop; } else if (v.pos >= v.to - 1 || v.pos >= double(c.n) - 2) { v.id = 0; break; } size_t p = size_t(v.pos); if (p + 1 >= c.n) { v.id = 0; break; } float f = float(v.pos - p); float a0, a1; if (c.ch == 2) { a0 = d[p * 2] * (1 - f) + d[p * 2 + 2] * f; a1 = d[p * 2 + 1] * (1 - f) + d[p * 2 + 3] * f; } else a0 = a1 = d[p] * (1 - f) + d[p + 1] * f; float g = v.g * b / 32768; o[i * 2] += a0 * g * pl; o[i * 2 + 1] += a1 * g * pr; v.g += (v.tg - v.g) * v.gk; v.r += (v.tr - v.r) * v.rk; b += (TB[v.bus] - b) * BK[v.bus]; v.pos += st * v.r; } if (v.dying && v.g < .0008f) v.id = 0; }
    for (int k = 0; k < 2; k++) B[k] = TB[k] + (B[k] - TB[k]) * std::pow(1 - BK[k], float(n)); V.erase(std::remove_if(V.begin(), V.end(), [](const Voice& v) { return !v.id; }), V.end());
    for (int i = 0; i < n; i++) { float p = std::max(std::fabs(o[i * 2]), std::fabs(o[i * 2 + 1])); float want = p > .82f ? .82f / p : 1; duckEnv += (want - duckEnv) * (want < duckEnv ? .02f : .00008f); for (int k = 0; k < 2; k++) o[i * 2 + k] = std::tanh(o[i * 2 + k] * duckEnv); }
}
#if defined(_WIN32)
static IXAudio2* X2 = nullptr; static IXAudio2MasteringVoice* MV = nullptr; static IXAudio2SourceVoice* SV = nullptr; static float ring[4][960];
struct CB : IXAudio2VoiceCallback { int at = 0; void push() { mix(ring[at], 480); XAUDIO2_BUFFER b{}; b.AudioBytes = 480 * 8; b.pAudioData = reinterpret_cast<const BYTE*>(ring[at]); at = (at + 1) & 3; SV->SubmitSourceBuffer(&b); } void STDMETHODCALLTYPE OnBufferEnd(void*) override { push(); } void STDMETHODCALLTYPE OnVoiceProcessingPassStart(UINT32) override {} void STDMETHODCALLTYPE OnVoiceProcessingPassEnd() override {} void STDMETHODCALLTYPE OnStreamEnd() override {} void STDMETHODCALLTYPE OnBufferStart(void*) override {} void STDMETHODCALLTYPE OnLoopEnd(void*) override {} void STDMETHODCALLTYPE OnVoiceError(void*, HRESULT) override {} };
static CB cb;
void init(void (*log)(const char*)) { L = log; CoInitializeEx(nullptr, COINIT_MULTITHREADED); if (FAILED(XAudio2Create(&X2, 0, XAUDIO2_DEFAULT_PROCESSOR)) || FAILED(X2->CreateMasteringVoice(&MV, 2, 48000))) { log("no speakers"); X2 = nullptr; return; }
    log("sound ready"); WAVEFORMATEX f{}; f.wFormatTag = WAVE_FORMAT_IEEE_FLOAT; f.nChannels = 2; f.nSamplesPerSec = 48000; f.wBitsPerSample = 32; f.nBlockAlign = 8; f.nAvgBytesPerSec = 384000; if (FAILED(X2->CreateSourceVoice(&SV, &f, 0, 2, &cb))) { SV = nullptr; return; } for (int i = 0; i < 3; i++) cb.push(); SV->Start(); }
void pause(bool on) { if (X2) { if (on) X2->StopEngine(); else X2->StartEngine(); } }
void stop() { if (X2) { X2->StopEngine(); if (SV) SV->DestroyVoice(); if (MV) MV->DestroyVoice(); X2->Release(); X2 = nullptr; } for (auto& t : T) t.join(); T.clear(); }
#else
void init(void (*log)(const char*)) { L = log; } void pause(bool) {} void stop() { for (auto& t : T) t.join(); T.clear(); }
#endif
}
