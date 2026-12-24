#include "phys.h"
#include <Jolt/Jolt.h>
#include <Jolt/Core/Factory.h>
#include <Jolt/Core/JobSystemThreadPool.h>
#include <Jolt/Core/TempAllocator.h>
#include <Jolt/Physics/Body/BodyActivationListener.h>
#include <Jolt/Physics/Body/BodyCreationSettings.h>
#include <Jolt/Physics/Collision/CastResult.h>
#include <Jolt/Physics/Collision/RayCast.h>
#include <Jolt/Physics/Collision/Shape/BoxShape.h>
#include <Jolt/Physics/Collision/Shape/CylinderShape.h>
#include <Jolt/Physics/Collision/Shape/MeshShape.h>
#include <Jolt/Physics/Collision/Shape/SphereShape.h>
#include <Jolt/Physics/Constraints/HingeConstraint.h>
#include <Jolt/Physics/PhysicsSettings.h>
#include <Jolt/Physics/PhysicsSystem.h>
#include <Jolt/RegisterTypes.h>
#include <algorithm>
#include <cmath>
#include <cstring>
#include <memory>
#include <mutex>
#include <thread>
#include "gfx.h"
using namespace JPH;
namespace phys {
enum : ObjectLayer { LStatic, LProp, LKart, LBits, LCount };
struct BP final : BroadPhaseLayerInterface { uint GetNumBroadPhaseLayers() const override { return 2; } BroadPhaseLayer GetBroadPhaseLayer(ObjectLayer l) const override { return BroadPhaseLayer(l == LStatic ? 0 : 1); }
#if defined(JPH_EXTERNAL_PROFILE) || defined(JPH_PROFILE_ENABLED)
    const char* GetBroadPhaseLayerName(BroadPhaseLayer) const override { return "layer"; }
#endif
};
struct OB final : ObjectVsBroadPhaseLayerFilter { bool ShouldCollide(ObjectLayer a, BroadPhaseLayer b) const override { return a != LStatic || b != BroadPhaseLayer(0); } };
struct OO final : ObjectLayerPairFilter { bool ShouldCollide(ObjectLayer a, ObjectLayer b) const override { if (a > b) std::swap(a, b); if (a == LStatic) return b != LStatic; if (b == LBits) return a != LBits; /* splinters ignore each other, which keeps big smashes cheap */ return !(a == LKart && b == LKart); } };
struct Item { BodyID b; int kind = -1; float s = 1; bool bit = false, live = false; float cool = 0, age = 0; RVec3 p0, p1; Quat q0, q1; Ref<Constraint> joint; };
static BP bp; static OB ob; static OO oo; static std::unique_ptr<PhysicsSystem> W; static std::unique_ptr<TempAllocatorImpl> T; static std::unique_ptr<JobSystemThreadPool> J; static void (*L)(const char*) = nullptr;
static std::vector<Kind> kinds; static std::vector<RefConst<Shape>> shapes; static std::vector<Item> items; static std::vector<int> freeIds, bits; static VertexList gv; static IndexedTriangleList gt; static BodyID land; static float seaY = -1e9f, tick = 0;
struct Kart { BodyID b, t; bool fly = false; }; static Kart K[16]; static std::vector<Ev> evs, raw; static std::mutex mu;
static constexpr uint64 KTAG = 1ull << 40, MAXBITS = 420;
struct Touch final : ContactListener { // called from several threads at once
    void OnContactAdded(const Body& a, const Body& b, const ContactManifold& m, ContactSettings&) override { const Body *k = &a, *p = &b; if (!(k->GetUserData() & KTAG)) std::swap(k, p); bool kart = (k->GetUserData() & KTAG) != 0; if (kart && (p->GetUserData() & KTAG)) return; const Body* d = kart ? p : a.IsDynamic() ? &a : &b; int id = int(d->GetUserData()) - 1; if (id < 0) return; Vec3 v = a.GetLinearVelocity() - b.GetLinearVelocity(); float s = kart ? v.Length() : std::fabs(v.Dot(m.mWorldSpaceNormal)); if (s < (kart ? 1.5f : 5.f)) return; RVec3 c = m.GetWorldSpaceContactPointOn1(0); std::lock_guard<std::mutex> g(mu); if (raw.size() < 512) raw.push_back({kart ? 1.f : 3.f, kart ? float(k->GetUserData() & 255) : -1.f, float(id), s, float(c.GetX()), float(c.GetY()), float(c.GetZ()), 0}); }
}; static Touch touch;
bool init(void (*log)(const char*)) {
    L = log; RegisterDefaultAllocator(); Factory::sInstance = new Factory(); RegisterTypes(); T = std::make_unique<TempAllocatorImpl>(24 << 20); int n = std::clamp(int(std::thread::hardware_concurrency()) - 3, 1, 4); J = std::make_unique<JobSystemThreadPool>(cMaxPhysicsJobs, cMaxPhysicsBarriers, n);
    W = std::make_unique<PhysicsSystem>(); W->Init(4096, 0, 16384, 8192, bp, ob, oo); W->SetGravity(Vec3(0, -20, 0)); W->SetContactListener(&touch); return true;
}
static void drop(BodyID& b) { if (b.IsInvalid()) return; auto& B = W->GetBodyInterface(); if (B.IsAdded(b)) B.RemoveBody(b); B.DestroyBody(b); b = BodyID(); }
void remove(int i) { if (i < 0 || size_t(i) >= items.size() || !items[i].live) return; auto& q = items[i]; if (q.joint) { W->RemoveConstraint(q.joint); q.joint = nullptr; } drop(q.b); q.live = false; freeIds.push_back(i); }
void clear() { if (!W) return; for (size_t i = 0; i < items.size(); i++) remove(int(i)); items.clear(); freeIds.clear(); bits.clear(); for (auto& k : K) { drop(k.b); drop(k.t); k.fly = false; } drop(land); gv.clear(); gt.clear(); evs.clear(); raw.clear(); seaY = -1e9f; tick = 0; }
void shutdown() { if (!W) return; clear(); W.reset(); J.reset(); T.reset(); UnregisterTypes(); delete Factory::sInstance; Factory::sInstance = nullptr; }
static RefConst<Shape> shapeOf(const Kind& k, float s) { Vec3 h(k.h[0] * s, k.h[1] * s, k.h[2] * s); float r = std::min(.05f, .3f * h.ReduceMin()); if (k.shape == 2) return new SphereShape(h.GetX()); if (k.shape == 1) return new CylinderShape(h.GetY(), h.GetX(), r); return new BoxShape(h, r); }
int kind(const Kind& k) { kinds.push_back(k); shapes.push_back(shapeOf(k, 1)); return int(kinds.size()) - 1; }
void ground(const float* p, uint32_t n, const uint32_t* ix, uint32_t ni, bool raw, const float* cut) { uint32 o = uint32(gv.size()); for (uint32_t i = 0; i < n; i++) gv.push_back(Float3(p[i * 3], p[i * 3 + 1], p[i * 3 + 2])); for (uint32_t i = 0; i + 2 < ni; i += 3) { if (cut && cut[ix[i]] <= 0 && cut[ix[i + 1]] <= 0 && cut[ix[i + 2]] <= 0) continue; uint32 a = ix[i] + o, b = ix[i + 1] + o, c = ix[i + 2] + o; Vec3 A(gv[a]), B(gv[b]), C(gv[c]); Vec3 x = (B - A).Cross(C - A); if (x.LengthSq() < 1e-8f) continue; if (!raw && x.GetY() < 0) std::swap(b, c); gt.push_back(IndexedTriangle(a, b, c, 0)); } }
void seal(float sea) { seaY = sea; if (gt.empty()) return; MeshShapeSettings s(gv, gt); s.mPerTriangleUserData = false; auto r = s.Create(); if (r.HasError()) { if (L) L(r.GetError().c_str()); return; } BodyCreationSettings b(r.Get(), RVec3::sZero(), Quat::sIdentity(), EMotionType::Static, LStatic); b.mFriction = .8f; land = W->GetBodyInterface().CreateAndAddBody(b, EActivation::DontActivate); gv = VertexList(); gt = IndexedTriangleList(); W->OptimizeBroadPhase(); }
int add(int k, float x, float y, float z, const float* q, const float* v, const float* w, bool asleep, float s) {
    if (k < 0 || size_t(k) >= kinds.size()) return -1; auto& d = kinds[k]; bool bit = d.count < 0; if (bit) while (bits.size() >= MAXBITS) { int o = bits.front(); bits.erase(bits.begin()); if (items[o].live && items[o].bit) remove(o); }
    int id; if (freeIds.empty()) { id = int(items.size()); items.emplace_back(); } else { id = freeIds.back(); freeIds.pop_back(); } auto& it = items[id] = Item(); Quat Q = q ? Quat(q[0], q[1], q[2], q[3]).Normalized() : Quat::sIdentity(); RefConst<Shape> sh = s == 1 ? shapes[k] : shapeOf(d, s); BodyCreationSettings b(sh, RVec3(x, y, z), Q, EMotionType::Dynamic, bit ? LBits : LProp);
    b.mOverrideMassProperties = EOverrideMassProperties::CalculateInertia; b.mMassPropertiesOverride.mMass = std::max(.05f, d.mass * s * s * s); b.mFriction = d.fric; b.mRestitution = d.bounce; b.mLinearDamping = .06f; b.mAngularDamping = d.shape == 0 ? .1f : .22f; b.mUserData = uint64(id) + 1; b.mMaxLinearVelocity = 90; if (v) b.mLinearVelocity = Vec3(v[0], v[1], v[2]); if (w) b.mAngularVelocity = Vec3(w[0], w[1], w[2]); if (d.mass > 60) b.mMotionQuality = EMotionQuality::LinearCast;
    it.b = W->GetBodyInterface().CreateAndAddBody(b, asleep ? EActivation::DontActivate : EActivation::Activate); if (it.b.IsInvalid()) { freeIds.push_back(id); return -1; } it.kind = k; it.s = s; it.bit = bit; it.live = true; it.p0 = it.p1 = RVec3(x, y, z); it.q0 = it.q1 = Q; if (bit) bits.push_back(id); return id;
}
static bool ok(int i) { return i >= 0 && size_t(i) < items.size() && items[i].live; }
void shove(int i, float x, float y, float z) { if (ok(i)) W->GetBodyInterface().SetLinearVelocity(items[i].b, Vec3(x, y, z)); }
bool where(int i, float* o) { if (!ok(i)) return false; auto& B = W->GetBodyInterface(); RVec3 p = B.GetPosition(items[i].b); Quat q = B.GetRotation(items[i].b); o[0] = float(p.GetX()); o[1] = float(p.GetY()); o[2] = float(p.GetZ()); o[3] = q.GetX(); o[4] = q.GetY(); o[5] = q.GetZ(); o[6] = q.GetW(); o[7] = B.GetLinearVelocity(items[i].b).Length(); return true; }
void hinge(int i, float x, float y, float z, float ax, float ay, float az, float lo, float hi, float damp) {
    if (!ok(i)) return; HingeConstraintSettings s; s.mPoint1 = s.mPoint2 = RVec3(x, y, z); Vec3 a = Vec3(ax, ay, az).Normalized(); s.mHingeAxis1 = s.mHingeAxis2 = a; s.mNormalAxis1 = s.mNormalAxis2 = a.GetNormalizedPerpendicular(); s.mLimitsMin = lo; s.mLimitsMax = hi; s.mMaxFrictionTorque = damp; BodyLockWrite l(W->GetBodyLockInterface(), items[i].b); if (!l.Succeeded()) return; items[i].joint = s.Create(Body::sFixedToWorld, l.GetBody()); l.ReleaseLock(); W->AddConstraint(items[i].joint);
}
void blast(float x, float y, float z, float r, float pw) { auto& B = W->GetBodyInterface(); Vec3 c(x, y, z); for (auto& q : items) if (q.live) { Vec3 d = Vec3(B.GetPosition(q.b)) - c; float l = d.Length(); if (l > r) continue; float f = pw * (1 - l / r); d = (l > .1f ? d / l : Vec3::sAxisY()) * f; d += Vec3(0, f * .55f, 0); float m = std::max(.35f, std::min(1.f, 40.f / kinds[q.kind].mass)); B.SetLinearVelocity(q.b, B.GetLinearVelocity(q.b) + d * m); B.SetAngularVelocity(q.b, Vec3(d.GetZ(), f * .3f, -d.GetX()) * .5f); } }
static const Vec3 KH(.78f, .62f, 1.2f); static const float KY = .66f;
void tumble(int i, const float* p) { if (i < 0 || i >= 16) return; auto& k = K[i]; auto& B = W->GetBodyInterface(); if (k.t.IsInvalid()) { BodyCreationSettings b(new BoxShape(KH, .2f), RVec3::sZero(), Quat::sIdentity(), EMotionType::Dynamic, LKart); b.mOverrideMassProperties = EOverrideMassProperties::CalculateInertia; b.mMassPropertiesOverride.mMass = 260; b.mFriction = .45f; b.mRestitution = .28f; b.mAngularDamping = .35f; b.mUserData = KTAG | uint64(i); b.mMotionQuality = EMotionQuality::LinearCast; k.t = B.CreateBody(b)->GetID(); } if (!B.IsAdded(k.t)) B.AddBody(k.t, EActivation::Activate); if (!k.b.IsInvalid() && B.IsAdded(k.b)) B.RemoveBody(k.b); B.SetPositionAndRotation(k.t, RVec3(p[0], p[1] + KY, p[2]), Quat::sRotation(Vec3::sAxisY(), p[3]), EActivation::Activate); B.SetLinearAndAngularVelocity(k.t, Vec3(p[4], p[5], p[6]), Vec3(p[7], p[8], p[9])); k.fly = true; }
static void smash(int id, const Ev& e) {
    auto q = items[id]; auto d = kinds[q.kind]; auto& B = W->GetBodyInterface(); RVec3 p = B.GetPosition(q.b); Quat r = B.GetRotation(q.b); Vec3 v = B.GetLinearVelocity(q.b); remove(id); if (d.frag < 0) return; auto& f = kinds[d.frag]; int n = std::abs(d.count); static uint32 sd = 9; auto rnd = [] { sd ^= sd << 13; sd ^= sd >> 17; sd ^= sd << 5; return (sd & 0xffff) / 32768.f - 1; };
    for (int i = 0; i < n; i++) { Vec3 o(rnd() * d.h[0] * .7f, rnd() * d.h[1] * .7f, rnd() * d.h[2] * .7f); Vec3 w = r * o; Vec3 u = v * (.55f + .3f * rnd()) + w.NormalizedOr(Vec3::sAxisY()) * (3 + e.speed * .16f) + Vec3(0, 3 + rnd() * 2, 0); Quat t = (r * Quat::sEulerAngles(Vec3(rnd() * 3, rnd() * 3, rnd() * 3))).Normalized(); float qv[4] = {t.GetX(), t.GetY(), t.GetZ(), t.GetW()}, vv[3] = {u.GetX(), u.GetY(), u.GetZ()}, ww[3] = {rnd() * 9, rnd() * 9, rnd() * 9}; (void)f; add(d.frag, float(p.GetX()) + w.GetX(), float(p.GetY()) + w.GetY() + .1f, float(p.GetZ()) + w.GetZ(), qv, vv, ww, false, q.s * (.8f + .25f * rnd())); }
}
void step(float dt, const float* in, int n, float* out) {
    if (!W || land.IsInvalid()) { if (out) memset(out, 0, size_t(n) * 32); return; } auto& B = W->GetBodyInterface(); n = std::min(n, 16); tick += dt; evs.clear();
    for (int i = 0; i < n; i++) { const float* p = in + i * 8; auto& k = K[i]; bool want = p[6] > 1.5f; if (k.fly && !want) { k.fly = false; if (B.IsAdded(k.t)) B.RemoveBody(k.t); } if (k.b.IsInvalid()) { BodyCreationSettings b(new BoxShape(KH, .2f), RVec3(p[0], p[1] + KY, p[2]), Quat::sIdentity(), EMotionType::Kinematic, LKart); b.mFriction = .3f; b.mUserData = KTAG | uint64(i); k.b = B.CreateBody(b)->GetID(); } bool on = p[6] > .5f && !k.fly; if (on != B.IsAdded(k.b)) { if (on) { B.SetPositionAndRotation(k.b, RVec3(p[0], p[1] + KY, p[2]), Quat::sRotation(Vec3::sAxisY(), p[3]), EActivation::DontActivate); B.AddBody(k.b, EActivation::Activate); } else B.RemoveBody(k.b); } if (on) B.MoveKinematic(k.b, RVec3(p[0], p[1] + KY, p[2]), Quat::sEulerAngles(Vec3(p[4], 0, 0)).IsNormalized() ? Quat::sRotation(Vec3::sAxisY(), p[3]) * Quat::sRotation(Vec3::sAxisX(), p[4]) * Quat::sRotation(Vec3::sAxisZ(), p[5]) : Quat::sIdentity(), dt); }
    if (seaY > -1e8f) { BodyIDVector a; W->GetActiveBodies(EBodyType::RigidBody, a); for (auto id : a) { BodyLockWrite l(W->GetBodyLockInterface(), id); if (!l.Succeeded() || !l.GetBody().IsDynamic()) continue; auto& b = l.GetBody(); RVec3 p = b.GetCenterOfMassPosition(); float sy = seaY + .25f * std::sin(tick * 1.1f + float(p.GetX()) * .11f); if (p.GetY() - 2 < sy) b.ApplyBuoyancyImpulse(RVec3(p.GetX(), sy, p.GetZ()), Vec3::sAxisY(), 1.6f, .5f, .2f, Vec3(0, 0, 0), W->GetGravity(), dt); } }
    for (auto& q : items) if (q.live) { q.p0 = q.p1; q.q0 = q.q1; q.cool -= dt; q.age += dt; } W->Update(dt, 1, T.get(), J.get());
    for (auto& q : items) if (q.live) { q.p1 = B.GetPosition(q.b); q.q1 = B.GetRotation(q.b); if (q.p1.GetY() < -60) { q.p1 = q.p0; B.DeactivateBody(q.b); } }
    { std::vector<Ev> r; { std::lock_guard<std::mutex> g(mu); r.swap(raw); } for (auto& e : r) { int id = int(e.id); if (!ok(id)) continue; auto& q = items[id]; auto& d = kinds[q.kind]; e.kind = float(q.kind); if (q.age < .12f) continue; bool br = d.smash > 0 && e.speed > d.smash * (e.type > 2 ? 1.6f : 1); if (!br && q.cool > 0) continue; q.cool = .45f; if (br) { e.type = 2; smash(id, e); } if (evs.size() < 48) evs.push_back(e); } }
    for (int i = 0; i < n && out; i++) { auto& k = K[i]; float* o = out + i * 8; o[7] = k.fly; if (!k.fly) continue; Quat q = B.GetRotation(k.t); RVec3 p = B.GetPosition(k.t) - q * Vec3(0, KY, 0); o[0] = float(p.GetX()); o[1] = float(p.GetY()); o[2] = float(p.GetZ()); o[3] = q.GetX(); o[4] = q.GetY(); o[5] = q.GetZ(); o[6] = q.GetW(); }
}
float height(float x, float y, float z, float* nm) { if (land.IsInvalid()) return -1e9f; RRayCast r{RVec3(x, y, z), Vec3(0, -160, 0)}; RayCastResult h; struct F final : ObjectLayerFilter { bool ShouldCollide(ObjectLayer l) const override { return l == LStatic; } } f; if (!W->GetNarrowPhaseQuery().CastRay(r, h, {}, f)) return -1e9f; RVec3 p = r.GetPointOnRay(h.mFraction); if (nm) { BodyLockRead l(W->GetBodyLockInterface(), h.mBodyID); Vec3 n = l.Succeeded() ? l.GetBody().GetWorldSpaceSurfaceNormal(h.mSubShapeID2, p) : Vec3::sAxisY(); nm[0] = n.GetX(); nm[1] = n.GetY(); nm[2] = n.GetZ(); } return float(p.GetY()); }
const std::vector<Ev>& events() { return evs; }
void draw(float al) { for (auto& q : items) if (q.live) { auto& d = kinds[q.kind]; Vec3 p = Vec3(q.p0) + Vec3(q.p1 - q.p0) * al; Quat r = q.q0.SLERP(q.q1, al).Normalized(); Mat44 m = Mat44::sRotation(r); gfx::Inst v{}; for (int a = 0; a < 3; a++) { for (int c = 0; c < 3; c++) v.r[a * 4 + c] = m(a, c) * q.s; v.r[a * 4 + 3] = p[a]; v.tint[a] = d.tint[a]; } v.tint[3] = 1; v.misc[0] = float(d.look); v.misc[2] = d.glow; gfx::draw(d.mesh, v, 256u * 15 + (q.bit ? 0 : 1)); } }
int count() { int n = 0; for (auto& q : items) n += q.live; return n; } int awake() { return W ? int(W->GetNumActiveBodies(EBodyType::RigidBody)) : 0; }
}
