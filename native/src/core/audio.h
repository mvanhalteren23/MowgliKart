#pragma once
#include <cstdint>
#include <string>
#include <vector>
namespace audio {
void init(void (*log)(const char*)); void stop(); void pause(bool on);
int load(const std::string& file, std::vector<uint8_t> have = {});              // decodes on a worker thread; same file gives the same number
int pcm(const float* d, int n, int rate);
bool ready(int clip); void drop(int clip);
int play(int clip, float at, float dur, float gain, float rate, int bus, float loopLen, float pan);   // loopLen > 0 repeats from `at`; returns a voice number
void set(int voice, float gain, float rate, float glide); void end(int voice, float fade);
void bus(int i, float gain, float glide);
void mix(float* out, int frames);               // 48 kHz stereo
}
