#pragma once
#include <vector>
#include "app.h"
namespace gfx {
struct Vtx { float p[3]; int8_t n[4]; uint8_t tone[4]; uint8_t fin[4]; float uv[2]; float cut; };
struct Inst { float r[12]; float tint[4]; float misc[4]; }; // misc: kind, texture or range, extra light, spare
struct Mesh { uint32_t base = 0, first = 0, count = 0; float c[3]{}, r = 0; int far = 0; }; // far: a lighter shape for the distance
struct Light { float p[4], c[4]; };
struct Env { float dir[3], sunI, sun[3], night, skyA[3], expo, skyB[3], indoor, skyC[3], wet, hemiA[3], spec, hemiB[3], theme, fog[3], fogN, fogF, mist, mistY, disc; float rain, snow, white, flash, cloud, wind, hour, stars; float page[4], washA[4], washB[4], book[4], rise[4]; float glow[4]; }; // disc = how high the visible sun or moon stands
struct ViewDesc { float rect[4]; float cam[12]; float fov, aspect, focus[3], boost, fade, overlay; }; static_assert(sizeof(ViewDesc) == 96, "24 floats"); // rect in 0..1; cam = right, up, back, position
enum Kind { Lit, Road, Verge, Ground, Board, Belt, Cloud, Ridge, Glow, Model, Grass, Sea, Pad, Pool, Sign, Glass, Flame, Bubble, Leaf, Puddle, Scene, Foliage, Lava, Jet, Swirl, Oil, Skid, Pop, PSea, PRoad, Page, Fall, Blast };
bool init(const Host& h, Diligent::IRenderDevice* d, Diligent::IDeviceContext* c, Diligent::IEngineFactory* f, Diligent::TEXTURE_FORMAT out);
bool step();                          // one piece of start-up work; true when done
const char* trouble(); float progress(); bool roomy(); bool gone(long why); /* the chip dropped us: leaves out whatever was new this time; true if starting again makes sense */ // what stopped start-up if anything, how far it is (0..1), and whether there is a game's share of memory or only an app's
int mesh(const Vtx* v, uint32_t nv, const uint32_t* idx, uint32_t ni);
Mesh& meshAt(int id);
struct Land { float cx, cz, w, d, shore, floor, rolling, page, low, step; uint8_t col[8][3]; };
void landShape(const Land& l, const float* pts, int np, const float* digs, int nd); float landTop(float x, float z, float& near, float& dig); int landBuild(); // the pop-up book's ground: sheets of card stacked like a contour map
void mark(); void reset();            // everything after mark() belongs to the course and is dropped by reset()
int texture(const uint8_t* rgba, int w, int h);
void addStatic(int mesh, const Inst* in, uint32_t n, uint32_t flags);  // 1 casts, 2 two-sided, 4 see-through, 8 additive
void sealStatic(float cx = 0, float cz = 0, float w = 0, float d = 0); // the box in which lamps light up what is around them
void lamp(const float* p, float r, const float* rgb, float when, float flicker); // one that stays where it is; when: 0 always lit, .5 from dusk, 1 only at night
void env(const Env& e);
void draw(int mesh, const Inst& in, uint32_t flags);                    // this frame only; flags also: 256 << layer
void clearDraws();
void lights(const Light* l, int n);
void particles(const float* pcs, int n);                                // x y z size r g b a
void views(const ViewDesc* v, int n);
struct UiV { float p[4], c[4], a[4], b[4]; };
std::vector<UiV>& ui();
void fontAtlas(const uint8_t* a8, int w, int h); void iconAtlas(const uint8_t* rgba, int w, int h);
void present(Diligent::ITextureView* rtv, double t);
void hurry(float ms);                  // how long one picture may take
void mayEase(bool on);                 // may the picture get a little softer for a moment to stay on time
void quality(float scale, int level); void flip(); extern void (*touch)(); void resize(int w, int h); // flip = hand the finished description of a picture to the renderer; touch = called before anything the renderer may be reading is changed
struct Stats { int draws = 0; float mtris = 0; int w = 0, h = 0; int res = 0; float gpu = -1, wait = 0, ease = 1; }; // wait = time spent standing still for it
 // gpu = how long the graphics chip really worked on a recent picture, in ms; -1 when it cannot say
 Stats stats();
void shutdown();
}
