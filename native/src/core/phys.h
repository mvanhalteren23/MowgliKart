#pragma once
#include <cstdint>
#include <vector>
// The physical world: everything that can be knocked over, smashed or thrown. Karts push it; the rules decide what that costs them.
namespace phys {
struct Kind { int shape = 0; float h[3]{.5f, .5f, .5f}; float mass = 10, fric = .6f, bounce = .1f; int mesh = 0, look = 0; float tint[3]{1, 1, 1}, glow = 0; float smash = 0; int frag = -1, count = 0; }; // shape 0 box, 1 upright drum, 2 ball; smash = speed that breaks it
struct Ev { float type, kart, id, speed, x, y, z, kind; };              // type 1 touched, 2 smashed, 3 landed hard
bool init(void (*log)(const char*)); void shutdown();
void clear();                                                             // drop the course and all bodies, keep the kinds
int kind(const Kind& k);
void ground(const float* p, uint32_t n, const uint32_t* ix, uint32_t ni, bool raw = false, const float* cut = nullptr); void seal(float sea);
int add(int kind, float x, float y, float z, const float* q, const float* v, const float* w, bool asleep, float scale = 1);
void remove(int id); void shove(int id, float x, float y, float z); bool where(int id, float* o); // x y z qx qy qz qw speed
void hinge(int id, float x, float y, float z, float ax, float ay, float az, float lo, float hi, float damp);
void blast(float x, float y, float z, float r, float power);
void tumble(int kart, const float* p13);                                  // position, turn, speed, spin
void step(float dt, const float* karts, int n, float* out);               // in: x y z a pitch roll mode spare; out: x y z qx qy qz qw flying
float height(float x, float y, float z, float* normal);                   // first surface below, or -1e9
const std::vector<Ev>& events(); void draw(float al); int count(); int awake();
}
