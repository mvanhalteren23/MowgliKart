// All the game's shaders. Matrices are row_major with column vectors: mul(M, v). Depth is reversed (1 near, 0 far).
struct Light { float4 pos; float4 col; };
cbuffer View {
    row_major float4x4 gVP, gView, gInvVP; row_major float4x4 gSh[4];
    float4 gCam;       // xyz, time
    float4 gSun;       // direction to the sun, strength
    float4 gSunCol;    // rgb, night
    float4 gSkyA, gSkyB, gSkyC, gHemiA, gHemiB; // A.w exposure, B.w indoor, C.w = wet road, HemiA.w = specular, HemiB.w = theme
    float4 gFog;       // rgb, near
    float4 gFog2;      // far, density of low mist, overlay, lights in use
    float4 gScreen;    // target w, h, 1/w, 1/h
    float4 gRect;      // this view inside the target: x, y, w, h in pixels
    float4 gProj;      // proj00, proj11, near, boost amount
    float4 gShP;       // 1/shadow size, this player's first sheet, cascades, softness
    float4 gSplit;     // cascade radii
    float4 gFx;        // sun screen uv, shafts strength, fade
    float4 gWx;        // rain, snow lying about, lightning, cloud cover
    float4 gWx2;       // wind, snow falling, height of the visible sun or moon, stars
    float4 gMir;       // height of the mirror, on/off, sea level, quality (+.5 = the fog pass is running)
    float4 gPg;        // the pop-up book: how far across the map the page has turned, the chapters before and after, on/off
    float4 gWa, gWb;   // colour wash of those two chapters, a = strength of colour
    float4 gBk;        // height of the waves, race clock, lantern glow before and after
    float4 gRise;      // side roads 1 and 2 standing up, and the gates across them
    float4 gGlA, gGlB, gGlC; // the block of lamp light: corner and on/off, one over its size and how many floors, how far the lamps are up (from dusk, night only), rainbow, spare
    Light gL[32];
};
#define PI 3.14159265
float hash1(float2 p) { p = frac(p * float2(123.34, 456.21)); p += dot(p, p + 45.32); return frac(p.x * p.y); }
float2 hash2(float2 p) { return float2(hash1(p), hash1(p + 17.17)); }
float vnoise(float2 p) { float2 i = floor(p), f = frac(p); f = f * f * (3 - 2 * f); return lerp(lerp(hash1(i), hash1(i + float2(1, 0)), f.x), lerp(hash1(i + float2(0, 1)), hash1(i + float2(1, 1)), f.x), f.y); }
float fbm(float2 p) { float s = 0, a = .5; [loop] for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }

/** 1 on the side of the map where the new chapter has arrived; the edge between them is torn. */
float turned(float3 w) { return step(w.x, gPg.x + sin(w.z * .31) * 1.6 + sin(w.z * .97 + 1.3) * .8 + sin(w.z * 2.7) * .35); }
// ---------------------------------------------------------------- sky, also used for reflections
float3 robotShell(float3 n, float detail) {
    float lon = atan2(n.x, n.z) / 6.28318 * 20., lat = asin(clamp(n.y, -1., 1.)) / 1.5708 * 7.; float2 c = float2(frac(lon), frac(lat)), q = min(c, 1. - c) * float2(1., 1.15); float id = fmod(floor(lon) + floor(lat) + 40., 2.);
    float3 k = lerp(float3(.10, .20, .29), float3(.13, .25, .34), id * detail + .5 * (1 - detail)); float band = step(fmod(floor(lat) + 20., 4.), .5); k = lerp(k, lerp(float3(.55, .13, .09), float3(.62, .17, .10), id), band * detail);
    float edge = min(q.x * max(.25, cos(n.y * 1.4)), q.y); k *= lerp(1, lerp(.45, 1., smoothstep(.0, .035, edge)), detail); k += .07 * smoothstep(.035, .05, edge) * (1. - smoothstep(.05, .075, edge)) * detail;
    float2 rv = abs(c - .5) - float2(.40, .38); float rr = length(rv); k = lerp(k, float3(.62, .70, .76), smoothstep(.045, .032, rr) * .8 * detail); float g = 0.;
    for (int i = 0; i < 2; i++) { float s = i == 0 ? -1. : 1.; float3 e = normalize(float3(s * .42, .40, 1.)); float a = acos(clamp(dot(n, e), -1., 1.)); k = lerp(k, float3(.78, .62, .24), smoothstep(.262, .255, a) * smoothstep(.215, .222, a)); float in1 = smoothstep(.216, .208, a); float3 gl = lerp(float3(.75, 1., .98), float3(.16, .72, .88), smoothstep(0., .21, a)); float2 w = n.xy - e.xy; gl *= 1. - .55 * smoothstep(.012, .006, min(abs(w.x), abs(w.y))); k = lerp(k, gl * 2.2, in1); g += exp(-a * 3.2) * .55; }
    if (n.z > 0. && abs(n.x / n.z) < .38 && n.y > .02 && n.y < .13) { float b = step(.35, frac(n.x / n.z * 18.)); k = lerp(float3(.05, .07, .1), float3(1.9, 1.1, .35), b); }
    k += float3(.35, .75, .85) * g * .55; return k * k * lerp(.8, 1.12, smoothstep(-.1, .8, n.y)) * 1.25;
}
float cloudField(float3 n, float t) { float2 p = n.xz / max(n.y + .12, .05) * 1.4 + t * float2(.006, .003); float f = fbm(p) * .75 + fbm(p * 2.7 + 3.) * .25; return smoothstep(.52, .8, f) * smoothstep(.03, .22, n.y); }
/** Home, hanging over the Moon: seas, land, weather and a thin bright shell of air. */
float3 earth(float3 n, float3 k) {
    float3 e = normalize(float3(-.50, .30, .80)); float R = .150, c = dot(n, e); if (c < .97) return k; float3 x = normalize(cross(float3(0, 1, 0), e)), y = cross(e, x); float2 p = float2(dot(n, x), dot(n, y)) / R; float d = length(p); float air = exp(-max(0, d - 1) * 11) * step(1, d); k += float3(.25, .6, 1.5) * air * .8; if (d >= 1) return k;
    float3 q = float3(p, sqrt(1 - d * d)); float2 u = float2(q.x * .8 + q.z * .45, q.y) * 2.3 + 3.7; float land = smoothstep(.50, .56, fbm(u) + .10 * fbm(u * 4)), cl = smoothstep(.48, .72, fbm(float2(u.x * 1.1 + gCam.w * .003, u.y * 2.4) + 9)); float3 g = lerp(lerp(float3(.015, .09, .34), float3(.03, .24, .52), fbm(u * 2)), lerp(float3(.07, .23, .06), float3(.42, .33, .16), fbm(u * 3 + 5)), land); g = lerp(g, .95, cl * .85); g = lerp(g, .9, smoothstep(.86, .95, abs(q.y + .08)));
    float l = saturate(dot(q, normalize(float3(.62, .35, .55)))); g *= .02 + 1.7 * l; g += float3(.2, .5, 1.3) * pow(1 - q.z, 3) * (.15 + l); return lerp(g, k, smoothstep(.985, 1, d));
}
float3 bookSky(float3 n, float detail);
/** A rainbow opposite the sun. Real ones hide below the horizon when the sun is high; this one is always kind enough to stand up. */
void rainbow(inout float3 k, float3 n, float up, float flat_) { if (up < .01 || n.y < -.02) return; float a = acos(clamp(dot(n, normalize(float3(-gSun.x, -.16 * length(gSun.xz), -gSun.z))), -1, 1)), u = (a - .60) / .11; if (u < 0 || u > 1) return; float h = flat_ > .5 ? (floor(u * 6) + .5) / 6 : u; float3 c = saturate(float3(smoothstep(.45, .8, h) + smoothstep(.12, 0, h) * .5, smoothstep(.12, .42, h) * smoothstep(1, .62, h), smoothstep(.55, .2, h))); float e = flat_ > .5 ? .85 : smoothstep(0, .16, u) * smoothstep(1, .84, u) * .5; e *= up * smoothstep(-.02, .10, n.y); k = lerp(k, flat_ > .5 ? c * c * .9 + .06 : k * .6 + c * (.35 + .5 * dot(k, .33)) * 1.25, e); }
float3 skyOf(float3 n, float detail, const bool full) {
    if (gHemiB.w > 9.5) return bookSky(n, detail);
    if (gSkyB.w > .5) return robotShell(n, detail); const int world = int(gHemiB.w + .5); const bool space = world == 7;
    float y = n.y; float3 k = lerp(gSkyC.rgb, gSkyB.rgb, smoothstep(-.02, .2, y)); k = lerp(k, gSkyA.rgb, smoothstep(.15, .75, y)); float night = gSunCol.w; float3 sd = normalize(float3(gSun.x, gWx2.z * length(gSun.xz), gSun.z)); float s = saturate(dot(n, sd));
    float ov = gWx.w; k += gSunCol.rgb * (.22 * pow(s, lerp(9., 90., space ? 1. : night)) * (1. + .6 * night) + .3 * pow(s, 220.)) * (1 - ov);
    if (full && detail > .5) {
        if (gWx2.w > .01) { float3 q = floor(n * 210.); float h = hash1(q.xy + q.z * 7.7); float st = step(.9962, h); k += gWx2.w * (1 - ov) * st * smoothstep(.05, .4, y) * float3(1., .95, .85) * (.6 + .5 * sin(gCam.w * 3. + h * 900.)); float disc = (world == 8 ? smoothstep(.9880, .9888, s) : smoothstep(.9962, .9968, s)) * smoothstep(.45, .8, night) * (1 - ov); float cr = .82 + .18 * vnoise(n.xy * 60.); if (world == 8) cr = .62 + .5 * fbm(n.xy * 26. + 3.); k = lerp(k, float3(1.5, 1.42, 1.2) * cr, disc); }
        if (!space) rainbow(k, n, gGlC.z, 0); k += gSunCol.rgb * 26. * smoothstep(.99955, .99985, s) * (1 - ov) * smoothstep(.55, .2, night);
        if (space) return earth(n, k);
        float c = max(cloudField(n, gCam.w), ov * smoothstep(-.02, .1, n.y) * (.72 + .28 * fbm(n.xz / max(n.y + .15, .06) * 1.1 + gCam.w * .02))); float lit = saturate(.55 + .5 * (cloudField(normalize(n + sd * .06), gCam.w) < c ? 1. : 0.) * .5 + .25 * s); float3 cc = lerp(lerp(gSkyB.rgb * .85, lerp(float3(1.15, 1.12, 1.08), gSunCol.rgb * 1.1, .35) * saturate(gSun.w * .42 + .1), lit), lerp(gSkyA.rgb * 1.3, gSkyC.rgb * .8, .35), night); cc = lerp(cc, gFog.rgb * (.62 + .4 * fbm(n.xz / max(n.y + .15, .06) * 2.)), ov * .85); k = lerp(k, cc, c * lerp(lerp(.78, .55, night), .96, ov)); k += gWx.z * float3(.5, .55, .75) * (.4 + c);
    } else if (!space) { k = lerp(k, lerp(gSkyB.rgb, 1, .4), (1 - night) * .18 * smoothstep(0, .3, y) * saturate(gSun.w * .5)); k = lerp(k, gFog.rgb * .85, ov * .8); }
    return k;
}
float3 sky(float3 n, float detail) { return skyOf(n, detail, true); }
// the painted back page: five torn sheets one behind the other, a paper sun or moon on a thread, and past its torn top edge the dark room and its reading lamp
static const float3 BP[15] = {float3(.035, .36, .72), float3(.21, .60, .82), float3(.98, .77, .44), float3(.27, .62, .41), float3(.09, .41, .27), float3(.045, .066, .135), float3(.107, .149, .238), float3(.258, .314, .407), float3(.082, .134, .204), float3(.047, .088, .138), float3(.0075, .0105, .062), float3(.025, .031, .19), float3(.195, .078, .33), float3(.026, .042, .19), float3(.012, .022, .098)};
float3 paperTone(int ch, int k) { if (gHemiB.w < 11.5) return BP[ch * 5 + k]; if (k == 0) return gSkyA.rgb; if (k == 1) return gSkyB.rgb; if (k == 2) return gSkyC.rgb; return gFog.rgb * (k == 3 ? .60 : .38); } // the later pages bring their own sky
static const float3 BD[3] = {float3(.31, .075, .55), float3(.30, 0, 0), float3(.27, .062, 0)};
float tornW(float a, float s) { return sin(a * 5 + s) * .5 + sin(a * 9 + s * 2.3) * .3 + sin(a * 17 + s * 4.1) * .14 + sin(a * 41 + s) * .05 + sin(a * 97 + s * 3) * .02; }
void backing(inout float3 k, float el, float e, float3 c, float rim, float fine) { float d = el - e; k *= 1 - .34 * smoothstep(.045, 0, d) * step(0, d) * (.4 + .6 * fine); k = lerp(k, c, step(d, 0)); float r = step(-rim * (.7 + .6 * fine), d) * step(d, 0); k = lerp(k, float3(.97, .94, .87) * (dot(c, .5) + .28), r); }
float3 backPage(int ch, float az, float el, float detail) {
    float3 k = paperTone(ch, 0); float3 bd = BD[ch]; float sa = atan2(gSun.x, gSun.z), da = atan2(sin(az - sa), cos(az - sa)); float2 q = float2(da, el - bd.x); float r = length(q), an = atan2(q.y, q.x), t = gCam.w; float gr = detail > .5 ? vnoise(float2(az * 60, el * 60)) * .5 + vnoise(float2(az * 190, el * 190)) * .5 : .5;
    if (bd.z > 0) { float ray = frac(an * 2.2282 + t * .012); k = lerp(k, lerp(k, float3(1, .95, .78), .34), smoothstep(.49, .51, ray) * bd.z); k *= 1 - .10 * smoothstep(.06, 0, ray) ; }
    backing(k, el, .255 + tornW(az, .7) * .022, paperTone(ch, 1), .006, gr);
    if (bd.y > 0) { k *= 1 - .3 * smoothstep(bd.y * 1.45, bd.y * 1.05, length(q + float2(0, .010))) * step(bd.y, r); k = lerp(k, float3(1, .97, .9), step(r, bd.y * 1.09)); float3 sc = bd.z > 0 ? float3(1.15, .42, .03) : float3(1.05, .85, .46); sc *= 1 - .14 * step(.5, frac(r / bd.y * 2.5)) + .10 * smoothstep(.1, 0, abs(frac(r / bd.y * 2.5) - .5)); k = lerp(k, sc * (ch == 2 ? 1.7 : 1.35), step(r, bd.y)); }
    backing(k, el, .165 + tornW(az, 2.9) * .026, paperTone(ch, 2), .006, gr); backing(k, el, .072 + max(0, tornW(az, 5.2) + .25) * .052, paperTone(ch, 3), .005, gr); backing(k, el, .018 + max(0, tornW(az, 8.8) + .35) * .034, paperTone(ch, 4), .004, gr); return k * (.90 + .20 * gr);
}
float3 bookSky(float3 n, float detail) {
    float az = atan2(n.x, n.z), el = n.y, s = turned(float3(gCam.x + n.x * 620, 0, el * 60)); int ch = int((s > .5 ? gPg.z : gPg.y) + .5); float4 wa = s > .5 ? gWb : gWa; float bright = lerp(1.05, .92, step(.5, float(ch))); float3 low = paperTone(ch, 2);
    float top = .47 + tornW(az, 1.7) * .03, dd = el - top; if (dd <= 0) { float3 q = backPage(ch, az, max(el, 0), detail); if (detail > .5 && el > .16 + tornW(az, 2.9) * .026) rainbow(q, n, gGlC.z, 1); return q * bright * (1 - .22 * smoothstep(.10, 0, -dd)); }
    float a = acos(clamp(dot(n, normalize(gSun.xyz)), -1, 1)), lamp = exp(-3.0 * a); float3 room = lerp(float3(.020, .0105, .0065), float3(1.5, .72, .26), lamp * .62); // shelves of books, far out of focus
    if (detail > .5) { float row = floor((el - .44) / .13), fy = frac((el - .44) / .13), x = az * 17 + row * 5.3 + vnoise(float2(az * 17, row * 9)) * .8, bi = floor(x), fx = frac(x); float h = hash1(float2(bi, row)), h2 = hash1(float2(bi + 7, row * 3)); float3 bc = lerp(float3(.22, .035, .02), float3(.03, .10, .13), h); bc = lerp(bc, float3(.24, .15, .04), step(.7, h2)); float bk = smoothstep(0, .28, fx) * smoothstep(1, .72, fx) * smoothstep(.02, .16, fy) * smoothstep(.96, .70, fy + h2 * .22); room = lerp(room, room * .55 + bc * (.05 + 1.5 * lamp), bk * smoothstep(1.02, .72, el)); }
    room += float3(9, 5.4, 2.4) * smoothstep(.135, .10, a) + float3(1.6, .8, .3) * exp(-a * a * 26) * .5; room *= lerp(.7, 1, step(float(ch), .5)); room *= smoothstep(0, .12, dd) * .75 + .25; if (dd < .013) room = float3(.96, .92, .82) * (.35 + .5 * dot(low, .5)); return room;
}
/** The upper half of the sky, flattened into a round picture once a frame (without stars, sun and clouds), so shiny things look it up instead of working it out. */
Texture2D gEnv; SamplerState gEnv_sampler;
float4 psEnv(float4 pos : SV_POSITION) : SV_TARGET { float2 q = pos.xy / 512. * 2 - 1; float y = (1 - dot(q, q)) / (1 + dot(q, q)); return float4(skyOf(normalize(float3(q.x * (1 + y), max(y, .015), q.y * (1 + y))), .4, false), 1); }
float3 envSpec(float3 r, float rough) { float3 g = gHemiB.rgb * .55; float3 d = normalize(float3(r.x, max(r.y, .015), r.z)), s = gEnv.SampleLevel(gEnv_sampler, d.xz / (1 + d.y) * .5 + .5, rough < .12 ? 0 : 1 + rough * 4).rgb; float blur = rough * .6 + .02; float u = smoothstep(-blur, blur, r.y); return lerp(g, lerp(s, lerp(gHemiA.rgb, s, .45), rough), u); }

// ---------------------------------------------------------------- geometry
struct VIn { float3 pos : ATTRIB0; float4 nrm : ATTRIB1; float4 tone : ATTRIB2; float4 fin : ATTRIB3; float2 uv : ATTRIB4; float cut : ATTRIB5; float4 r0 : ATTRIB6; float4 r1 : ATTRIB7; float4 r2 : ATTRIB8; float4 tint : ATTRIB9; float4 misc : ATTRIB10; };
struct VOut { float4 pos : SV_POSITION; float3 wp : WP; float3 n : NRM; float4 tone : TONE; float4 fin : FIN; float3 uv : UV0; nointerpolation float4 tint : TINT; nointerpolation float4 misc : MISC; };
#define K_LIT 0
#define K_ROAD 1
#define K_VERGE 2
#define K_GROUND 3
#define K_BOARD 4
#define K_BELT 5
#define K_CLOUD 6
#define K_RIDGE 7
#define K_GLOW 8
#define K_MODEL 9
#define K_GRASS 10
#define K_SEA 11
#define K_PAD 12
#define K_POOL 13
#define K_SIGN 14
#define K_GLASS 15
#define K_FLAME 16
#define K_BUBBLE 17
#define K_LEAF 18
#define K_PUDDLE 19
#define K_SCENE 20
#define K_FOLIAGE 21
#define K_LAVA 22
#define K_JET 23
#define K_SWIRL 24
#define K_OIL 25
#define K_SKID 26
#define K_POP 27
#define K_PSEA 28
#define K_PROAD 29
#define K_PAGE 30
#define K_FALL 31
#define K_BLAST 32
float swellH(float s, float lat, float wet) { return wet * (sin(s * .2 - gBk.y * 2.1) + .35 * sin(s * .11 + lat * .16 + gBk.y * 1.3)) * smoothstep(17.4, 13., abs(lat)); }
/** Card lies flat on the page and folds upright as you come near; things of another chapter stay folded away. */
float unfold(float3 o, float far, float mask) { float sw = smoothstep(0, 70, gPg.x - o.x), a = fmod(floor(mask / exp2(gPg.y) + .001), 2), b = fmod(floor(mask / exp2(gPg.z) + .001), 2); float s = min(saturate((far - distance(o.xz, gCam.xz) - (far < 400 ? hash1(o.xz) * 26 : 0)) / 46), lerp(a, b, sw)); return s; }
float seaH(float2 p, float t) { return sin(p.x * .11 + t * 1.1) * .22 + sin(p.y * .16 - t * .9 + p.x * .05) * .17 + sin((p.x + p.y) * .31 + t * 1.7) * .07; }
/** Rubber limbs: a piece of a character curls into an arc round its own origin. misc.y carries how much, packed by `bent` in native/js/act.js: two curls in radians per metre and the way the limb lies. */
void arc(inout float l, inout float c, inout float nl, inout float nc, float k) { if (abs(k) < .002) return; float q = k * l, r = 1 / k, sn = sin(q), cs = cos(q), a = nl; l = (r - c) * sn; c = r - (r - c) * cs; nl = a * cs - nc * sn; nc = a * sn + nc * cs; }
void curl(inout float3 p, inout float3 n, float code) {
    float b = -code - 1, h = floor(b / 2048.), k2 = (b - h * 2048. - 1024.) / 320., ax = floor(h / 2048.), k1 = (h - ax * 2048. - 1024.) / 320.;
    if (ax < .5) { arc(p.y, p.z, n.y, n.z, k1); arc(p.y, p.x, n.y, n.x, k2); }            // hangs or stands: forwards, sideways
    else if (ax > 1.5 && ax < 2.5) { arc(p.x, p.y, n.x, n.y, k1); arc(p.x, p.z, n.x, n.z, k2); } // sticks out sideways: up, forwards
    else { float s = ax > 2.5 && p.z < 0 ? -1 : 1; arc(p.z, p.y, n.z, n.y, k1); arc(p.z, p.x, n.z, n.x, k2 * s); } // lies along: up, sideways (3: the two ends go opposite ways)
}
VOut place(VIn v, bool shadow) {
    VOut o; float4 p = float4(v.pos, 1); int k = int(v.misc.x + .5); float t = gCam.w, up0 = 0;
    if (k == K_MODEL && v.misc.y < -.5) curl(p.xyz, v.nrm.xyz, v.misc.y);
    if (k == K_POP) { float3 o0 = float3(v.r0.w, v.r1.w, v.r2.w); float s = unfold(o0, v.misc.y, v.misc.z), q = s - 1, e = 1 + 2.4 * q * q * q + 1.4 * q * q, a = (1 - e) * 1.5708, c = cos(a), n0 = sin(a); up0 = p.y * e; p.yz = float2(p.y * c + p.z * n0 * .15 + .02, p.z * lerp(.15, 1, e) - p.y * n0); v.nrm.yz = float2(v.nrm.y * c + v.nrm.z * n0, v.nrm.z * c - v.nrm.y * n0); if (s <= 0) p.xyz = 0; } float an = k == K_POP ? 0 : v.misc.w; if (an > 9.) { float q = (an - 20.) * t; p.xy = float2(p.x * cos(q) - p.y * sin(q), p.x * sin(q) + p.y * cos(q)); v.nrm.xy = float2(v.nrm.x * cos(q) - v.nrm.y * sin(q), v.nrm.x * sin(q) + v.nrm.y * cos(q)); } float3 org = float3(v.r0.w, v.r1.w, v.r2.w); float3 w = float3(dot(v.r0, p), dot(v.r1, p), dot(v.r2, p)); float3 n = float3(dot(v.r0.xyz, v.nrm.xyz), dot(v.r1.xyz, v.nrm.xyz), dot(v.r2.xyz, v.nrm.xyz));
    if (an > 1.5 && an < 2.5) w.y += max(0, sin(t * 6. + hash1(org.xz) * 40.)) * .32; else if (an > 2.5 && an < 3.5) w.y += sin(t * .4 + org.x) * 3.;
    if (k == K_LEAF) { float h = max(0, w.y - org.y - 1.); float a = t * 1.3 + org.x * .13 + org.z * .17; w.xz += float2(sin(a) + .4 * sin(a * 2.7 + w.y), cos(a * .8)) * .010 * h * h * .55; w += n * sin(t * 4. + w.x * 2. + w.z * 2.) * .006 * h; }
    if (k == K_FOLIAGE) { float h = max(0, w.y - org.y - .6), lf = step(abs(v.fin.w * 255. - 5.), .5), gu = .45 + .75 * vnoise(org.xz * .03 + t * .22) + gWx2.x * .05; float a = t * 1.15 + org.x * .11 + org.z * .16; w.xz += float2(sin(a) + .4 * sin(a * 2.3), cos(a * .8)) * min(h * h * .0036, .3) * gu; w += lf * gu * (n * sin(t * 4.3 + w.x * 1.7 + w.z * 2.1) + float3(sin(t * 3.1 + w.y * 3. + org.x), .3 * sin(t * 5.7 + w.x * 4.), cos(t * 2.7 + w.z * 3.))) * .028 * saturate(h * .5 + .25); }
    if (k == K_GRASS) { float h = v.pos.y; float a = t * 1.8 + org.x * .21 + org.z * .16; float gust = .35 + .65 * vnoise(org.xz * .04 + t * .25); w.xz += float2(sin(a) + .5, cos(a * .7) * .6) * h * h * .22 * gust; float d = distance(org, gCam.xyz); float s = saturate((v.misc.y - d) / 16.); w = lerp(org - float3(0, .1, 0), w, s); [loop] for (int i = 0; i < int(gFog2.w); i++) if (gL[i].col.w > .5) { float2 q = org.xz - gL[i].pos.xz; float e = length(q); if (e < 2.4) w.xz += q / max(e, .1) * (2.4 - e) * h * .5; } }
    if (k == K_POP && v.misc.w > 0) { float g = (sin(t * 1.3 + org.x * .13 + org.z * .17) + .4 * sin(t * 3.1 + org.x)) * v.misc.w * up0 * (1 + gWx2.x * .25); w.x += g; w.z += g * .5; }
    if (an < -.5) { float r = gRise[int(-an - .5)]; w.y = lerp(-9 + w.y * .15, w.y, r); } // a road that belongs to another chapter sinks into the page
    if (k == K_PSEA) { float s = v.uv.x, l = v.uv.y, q = swellH(s, l, v.cut); w.y += q * gBk.x; float dx = swellH(s + .6, l, v.cut) - swellH(s - .6, l, v.cut); o.n = n; n = normalize(n - float3(v.nrm.w, 0, v.fin.w * 2 - 1) * dx / 1.2 * gBk.x); }
    if (k == K_SEA) { if (an > 4.5) { float s = v.uv.x, l = v.uv.y, dx = swellH(s + .6, l, v.cut) - swellH(s - .6, l, v.cut); w.y += swellH(s, l, v.cut) * gBk.x; n = normalize(float3(0, 1, 0) - float3(v.nrm.w, 0, v.fin.w * 2 - 1) * dx / 1.2 * gBk.x); } else w.y += seaH(w.xz, t); } // the sea, or water lying on a flooded road
    o.wp = w; o.n = n; o.tone = v.tone; o.fin = v.fin; o.uv = k == K_MODEL || k == K_POP ? v.pos : float3(v.uv, v.cut); o.tint = v.tint; o.misc = v.misc; o.pos = mul(gVP, float4(w, 1)); return o;
}
VOut vsMain(VIn v) { return place(v, false); }

// ---------------------------------------------------------------- shadows
Texture2DArray gShadow; SamplerComparisonState gShadow_sampler;
Texture2DArray gShadowD; SamplerState gShadowD_sampler;
Texture2D gAO; SamplerState gAO_sampler;
Texture2D gDepth; SamplerState gDepth_sampler;
Texture2DArray gTex; SamplerState gTex_sampler;
Texture2DArray gDet; SamplerState gDet_sampler;
Texture2D gMirror; SamplerState gMirror_sampler;
Texture2D gVol; SamplerState gVol_sampler;
cbuffer Cascade { float4 gCas; };
struct SOut { float4 pos : SV_POSITION; float cut : CUT; };
SOut vsShadow(VIn v) { VOut q = place(v, true); SOut o; float4x4 m = gSh[int(gCas.x)]; o.pos = mul(m, float4(q.wp, 1)); o.pos.z = max(o.pos.z, 0); o.cut = v.cut; return o; }
void psShadow(SOut i) { clip(i.cut); }
/** Wipes moving things' old shadows off a kept sheet: only the patches they were in are put back, instead of copying 64 MB. */
Texture2DArray gKept; cbuffer Mend { float4 gMend[128]; }; struct MOut { float4 pos : SV_POSITION; };
MOut vsMend(uint v : SV_VertexID, uint k : SV_InstanceID) { float4 q = gMend[k]; MOut o; o.pos = float4(v == 1 || v == 3 || v == 4 ? q.z : q.x, v == 2 || v == 4 || v == 5 ? q.w : q.y, .5, 1); return o; }
float psMend(MOut i) : SV_DEPTH { return gKept.Load(int4(int2(i.pos.xy), int(gCas.y), 0)).r; }
void psDepth(VOut i) { int k = int(i.misc.x + .5); if (k <= K_VERGE || k == K_BELT || k == K_PROAD || k == K_SCENE) clip(i.uv.z); }
int ring(float3 wp) { float d = distance(wp, gCam.xyz); return d < gSplit.x ? 0 : d < gSplit.y ? 1 : d < gSplit.z ? 2 : 3; }
float ign(float2 p) { return frac(52.9829189 * frac(dot(p, float2(.06711056, .00583715)))); }
float2 spiral(int i, int n, float a) { float r = sqrt((i + .5) / n), t = i * 2.39996 + a; return float2(cos(t), sin(t)) * r; }
/** Soft shadows: look for what is in the way first, then blur by how far off it is, so edges are crisp at the foot of a tree and soft at its tip.
    thick comes back as metres of stuff between here and the sun, for light glowing through leaves, snow and ears. */
float shadow(float3 wp, float3 n, float2 px, out float thick) {
    thick = 0; float d = distance(wp, gCam.xyz); int c = ring(wp); if (c >= int(gShP.z)) return 1;
    float half_ = gSplit[c] * (c == 0 ? .82 : .8), dr2 = 2 * (half_ + 90); if (gFog2.z > .5) { half_ = 3.2; dr2 = 186.4; } float a = ign(px) * 6.283, s = 0;
    float bias = (.03 + .05 * (1 - saturate(dot(n, gSun.xyz)))) * (c + 1.); float4 q = mul(gSh[c], float4(wp + n * bias, 1)); float2 uv = q.xy * float2(.5, -.5) + .5; float texel = gShP.x, z = q.z - .0006; int nb = gMir.w > 2.4 ? 14 : gMir.w > 1.4 ? 10 : 5, ns = gMir.w > 2.4 ? 26 : gMir.w > 1.4 ? 16 : 9;
    float search = clamp(gShP.w * 14. / (2 * half_), texel * 2, .03), zb = 0, m = 0; [loop] for (int i = 0; i < nb; i++) { float zz = gShadowD.SampleLevel(gShadowD_sampler, float3(uv + spiral(i, nb, a) * search, c + gShP.y), 0).r; if (zz < z) { zb += zz; m++; } }
    if (m < .5) return 1; float gap = max(0, z - zb / m) * dr2; thick = gap + .02; float rad = clamp(gap * gShP.w * 1.15 / (2 * half_), texel * (c == 0 ? 1.7 : 1.2), .03);
    [loop] for (int j = 0; j < ns; j++) s += gShadow.SampleCmpLevelZero(gShadow_sampler, float3(uv + spiral(j, ns, a) * rad, c + gShP.y), z); s /= ns;
    if (c == int(gShP.z) - 1) { float e = gSplit[c]; s = lerp(s, 1, saturate((d / e - .85) / .15)); } return s;
}
/** The last hand's width, which the big shadow maps are too coarse for: walk from the surface towards the sun and see whether something in the picture stands in the way.
    This is what sets wheels, feet and boxes down on the ground. Near things only. */
float contact(float3 wp, float3 n, float2 px) {
    float d = distance(wp, gCam.xyz); if (d > 38) return 1; const int N = 9; float len = .16 + d * .022, j = ign(px + 3.7), hit = 0; float3 p0 = wp + n * (.008 + d * .0012);
    [loop] for (int k = 0; k < N; k++) { float f = (k + j + .2) / N; float4 q = mul(gVP, float4(p0 + gSun.xyz * len * f, 1)); if (q.w <= gProj.z) break; float2 s = (q.xy / q.w * float2(.5, -.5) + .5) * gRect.zw + gRect.xy; if (any(s < gRect.xy + 1) || any(s > gRect.xy + gRect.zw - 1)) break;
        float zb = gDepth.SampleLevel(gDepth_sampler, s * gScreen.zw, 0).r, gap = q.w - gProj.z / max(zb, 1e-6); if (gap > .006 + d * .0016 && gap < .10 + len * .7) { hit = 1 - f * f; break; } }
    return 1 - hit * .85 * saturate((38 - d) / 10);
}
float shadow1(float3 wp) { int c = ring(wp); if (c >= int(gShP.z)) return 1; float4 q = mul(gSh[c], float4(wp, 1)); return gShadow.SampleCmpLevelZero(gShadow_sampler, float3(q.xy * float2(.5, -.5) + .5, c + gShP.y), q.z - .0008); }
/** The dancing net of light under shallow water: bright where two drifting noises agree. */
float caustic(float2 p, float t) { float2 w = float2(vnoise(p * .7 + t * .3), vnoise(p * .7 + 9 - t * .27)) * 1.4; float a = 1 - abs(vnoise(p * 1.3 + w + t * .35) - vnoise(p * 1.45 - w - t * .3 + 5)) * 3.1, b = 1 - abs(vnoise(p * 2.3 - w + t * .5 + 11) - vnoise(p * 2.1 + w - t * .42 + 3)) * 3.4; return pow(saturate(a), 7) + .55 * pow(saturate(b), 6); }

// ---------------------------------------------------------------- what things are made of. Worked out once at start-up into tiling pictures:
// xy = slope, z = height (deep places are dark), w = blotches of colour
float th1(float2 p, float per) { return hash1(fmod(fmod(p, per) + per, per) + .5); }
float tn(float2 p, float per) { float2 i = floor(p), f = frac(p); f = f * f * (3 - 2 * f); return lerp(lerp(th1(i, per), th1(i + float2(1, 0), per), f.x), lerp(th1(i + float2(0, 1), per), th1(i + float2(1, 1), per), f.x), f.y); }
float tn2(float2 p, float2 per) { float2 i = floor(p), f = frac(p); f = f * f * (3 - 2 * f); float2 a = fmod(i, per), b = fmod(i + 1, per); return lerp(lerp(hash1(a + .5), hash1(float2(b.x, a.y) + .5), f.x), lerp(hash1(float2(a.x, b.y) + .5), hash1(b + .5), f.x), f.y); }
float tf(float2 u, float per, int o) { float s = 0, a = .5, n = 0; [loop] for (int i = 0; i < o; i++) { s += a * tn(u * per, per); n += a; a *= .5; per *= 2; } return s / n; }
float tr(float2 u, float per, int o) { float s = 0, a = .5, n = 0; [loop] for (int i = 0; i < o; i++) { s += a * (1 - abs(tn(u * per, per) * 2 - 1)); n += a; a *= .5; per *= 2; } return s / n; }
float3 tv(float2 u, float per) { float2 p = u * per, i = floor(p), f = frac(p); float a = 9, b = 9, id = 0; [loop] for (int y = -1; y <= 1; y++) [loop] for (int x = -1; x <= 1; x++) { float2 g = float2(x, y), c = i + g; float2 q = g + .15 + .7 * float2(th1(c, per), th1(c + 31.7, per)) - f; float d = dot(q, q); if (d < a) { b = a; a = d; id = th1(c + 7.3, per); } else if (d < b) b = d; } return float3(sqrt(a), sqrt(b) - sqrt(a), id); }
#define MAT(x) (((MASK >> x) & 1u) != 0 && k == x)
float2 stuff(int k, float2 u, const uint MASK) { // height, colour
    float m = tf(u, 4, 3);
    if (MAT(1)) { float2 w = u + (float2(tf(u, 6, 3), tf(u + .37, 6, 3)) - .5) * .16; float3 v = tv(w, 5), v2 = tv(w, 13); float h = .46 * tr(w, 4, 5) + .28 * smoothstep(0, .16, v.y) + .1 * smoothstep(0, .12, v2.y) + .22 * v.z + .06 * tf(u, 64, 2); return float2(h, .35 + .4 * m + .25 * v.z); }
    if (MAT(2)) { float2 w = float2(u.x + (tf(u, 5, 3) - .5) * .09, u.y); float r = 0, a = .5; float2 per = float2(14, 3); [loop] for (int i = 0; i < 4; i++) { r += a * (1 - abs(tn2(frac(w) * per, per) * 2 - 1)); a *= .5; per *= 2; } return float2(.15 + r * .85 - .12 * smoothstep(.1, 0, abs(tf(u, 3, 2) - .5)), .3 + .5 * r + .2 * m); }
    if (MAT(3)) { float2 w = float2(u.x, u.y + (tf(u, 4, 2) - .5) * .10); float g = tn2(frac(w) * float2(3, 70), float2(3, 70)) * .5 + tn2(frac(w) * float2(6, 160), float2(6, 160)) * .3; float rg = abs(frac((w.y * 9 + tf(u, 3, 2) * 1.6)) * 2 - 1); return float2(.35 + .35 * g + .2 * rg, .35 + .35 * g + .3 * rg); }
    if (MAT(4)) { float g = tn(u * 190, 190); return float2(.6 * tf(u, 5, 4) + .22 * tf(u, 40, 2) + .12 * g, .6 + .25 * m + .15 * g); }
    if (MAT(5)) { float3 v = tv(u, 18), q = tv(u + .3, 31); return float2(.55 * smoothstep(0, .35, v.y) + .3 * v.z + .2 * smoothstep(0, .3, q.y), .25 + .55 * v.z + .2 * q.z); }
    if (MAT(6)) { float p1 = smoothstep(.62, .80, tf(u, 22, 2)), p2 = smoothstep(.60, .7, tf(u + .5, 9, 3)); return float2(.75 * tf(u, 7, 5) + .3 - .28 * p1 - .18 * p2, .35 + .5 * m + .15 * tf(u, 30, 2) - .2 * p2); }
    if (MAT(7)) { float l = tn2(u * float2(4, 220), float2(4, 220)), sc = 0; [loop] for (int i = 0; i < 5; i++) { float2 a = float2(th1(i * 3.1, 97), th1(i * 5.7 + 2, 97)) - .5, q = frac(u * (1 + i % 2) + a) - .5; float an = i * 1.3; float2 d = float2(cos(an), sin(an)); sc = max(sc, smoothstep(.006, 0, abs(dot(q, float2(-d.y, d.x)))) * smoothstep(.2, .1, abs(dot(q, d)))); } return float2(.5 + .10 * l + .2 * (tf(u, 5, 2) - .5) - .16 * sc, .55 + .25 * m + .12 * l); }
    if (MAT(8)) { float2 q = u * 96; float o = fmod(floor(q.x) + floor(q.y), 2.); float2 f = abs(frac(q) - .5); float w = o > .5 ? 1 - f.x * 1.6 : 1 - f.y * 1.6; return float2(.4 * w + .5 * tf(u, 5, 3), .5 + .3 * m + .12 * w); }
    if (MAT(9)) return float2(.65 * tf(u, 9, 4) + .2 * smoothstep(.45, .6, tf(u + .2, 14, 2)), .55 + .35 * m);
    if (MAT(10)) { float w = u.y * 11 + (tf(u, 3, 3) - .5) * 5.; float rp = pow(sin(w * 6.2832 * 1) * .5 + .5, 1.6); float g = tn(u * 230, 230); return float2(.45 * rp + .25 * tf(u, 9, 3) + .14 * g, .45 + .22 * rp * .6 + .2 * m + .22 * g); }
    if (MAT(11)) { float3 v = tv(u, 16), q = tv(u + .21, 34); float peb = step(.72, v.z) * smoothstep(.42, .2, v.x); return float2(.5 * tf(u, 8, 5) + .42 * peb + .15 * smoothstep(.35, .1, q.x), .25 + .4 * m + .35 * peb + .2 * q.z); }
    if (MAT(12)) { float3 v = tv(u, 58), q = tv(u + .4, 27); float cr = smoothstep(.018, 0, tv(u + (float2(tf(u, 7, 3), tf(u + .6, 7, 3)) - .5) * .2, 3).y) * smoothstep(.4, .6, tf(u + .7, 3, 2)); return float2(.45 * smoothstep(.55, .15, v.x) + .22 * smoothstep(.5, .2, q.x) + .2 * m - .5 * cr, .38 + .3 * v.z * smoothstep(.6, .3, v.x) + .3 * m - .3 * cr); }
    if (MAT(13)) return float2(.5 + .12 * tf(u, 6, 3), .55 + .35 * m); if (MAT(14)) return float2(.35 * smoothstep(0, .3, tv(u, 60).y) + .3 * tf(u, 12, 2), .6 + .25 * m);
    if (MAT(15)) { float3 v = tv(u + (float2(tf(u, 6, 3), tf(u + .3, 6, 3)) - .5) * .2, 4); return float2(.5 + .2 * m - .25 * smoothstep(.03, 0, v.y), .4 + .3 * m + .5 * smoothstep(.05, 0, v.y)); }
    if (MAT(16)) { // paper: felted fibres lying every way, a few long ones, soft clouds of pulp and the odd speck
        float f = 0, d = 0; [loop] for (int i = 0; i < 3; i++) { float2 q = i == 0 ? u : i == 1 ? float2(u.x + u.y, u.y - u.x) : float2(u.x - u.y * 2, u.y + u.x * 2); float2 w = q + (float2(tf(u + i * .3, 6, 2), tf(u + .5 + i * .3, 6, 2)) - .5) * .05; f += tn2(frac(w) * float2(24, 170), float2(24, 170)) * .33; d = max(d, smoothstep(.90, 1, tn2(frac(w + .37) * float2(9, 150), float2(9, 150)))); }
        float sp = smoothstep(.965, 1, tn(u * 130, 130)); return float2(.34 * f + .34 * tf(u, 9, 5) + .30 * d + .10 * tn(u * 256, 256), saturate(.40 + .35 * tf(u, 5, 4) + .22 * d - .75 * sp + .12 * f)); }
    if (MAT(17)) { // card that has been crumpled once and smoothed out again: flat facets meeting in sharp creases
        float2 w = u + (float2(tf(u, 5, 2), tf(u + .37, 5, 2)) - .5) * .07; float h = 0, a = .5; float per = 5; [loop] for (int i = 0; i < 3; i++) { float3 v = tv(w + i * .21, per); h += a * (v.z * .5 + v.x * .9); a *= .45; per = per * 2 + 1; } float3 c = tv(w, 5); return float2(h, .5 + .5 * smoothstep(.05, 0, c.y)); }
    if (!(MASK & 1u)) return .5;
    float3 v = tv(u, 9); return float2(.6 * smoothstep(0, .12, v.y) + .2 * v.z + .2 * tf(u, 20, 3), .3 + .5 * v.z);
}
cbuffer Post { float4 gP; float4 gQ; };
static const float RELIEF[18] = {.05, .085, .075, .022, .03, .045, .05, .010, .012, .02, .022, .06, .018, .012, .008, .02, .0036, .05};
struct DOut { float4 pos : SV_POSITION; float2 uv : UV0; };
Texture2D gHeight;
// three shares, so no single shader is too much for the console; gfx.cpp keeps the same lists
float4 psHeightA(DOut i) : SV_TARGET { return float4(stuff(int(gP.x + .5), i.pos.xy / gP.y, 0x3Fu), 0, 1); }
float4 psHeightB(DOut i) : SV_TARGET { return float4(stuff(int(gP.x + .5), i.pos.xy / gP.y, 0xFC0u), 0, 1); }
float4 psHeightC(DOut i) : SV_TARGET { return float4(stuff(int(gP.x + .5), i.pos.xy / gP.y, 0x3F000u), 0, 1); }
float4 psDetail(DOut i) : SV_TARGET { int k = int(gP.x + .5), m = int(gP.y + .5); float e = 1. / gP.y; int2 q = int2(i.pos.xy); float2 a = gHeight.Load(int3(q, 0)).rg; float hx = gHeight.Load(int3((q.x + 1) % m, q.y, 0)).r, hy = gHeight.Load(int3(q.x, (q.y + 1) % m, 0)).r; float2 g = -float2(hx - a.x, hy - a.x) / e * RELIEF[k]; g /= sqrt(1 + dot(g, g)); return saturate(float4(g * .5 + .5, a.x, a.y)); }

/** Lay a surface over a shape from three sides, so nothing needs unwrapping. Bends n; returns height and colour. */
float2 cover(int k, inout float3 n, float3 wp, float size, float bend) {
    float3 w = pow(abs(n), 4); w /= w.x + w.y + w.z; float3 p = wp / size; if (k == 2) p.y *= .5; float4 a = 0; float3 b = 0;
    float4 x = gDet.Sample(gDet_sampler, float3(p.zy, k)), y = gDet.Sample(gDet_sampler, float3(p.xz, k)), z = gDet.Sample(gDet_sampler, float3(p.xy, k)); b = float3(0, x.y - .5, x.x - .5) * w.x + float3(y.x - .5, 0, y.y - .5) * w.y + float3(z.x - .5, z.y - .5, 0) * w.z; a = x * w.x + y * w.y + z * w.z;
    n = normalize(n + (b - n * dot(b, n)) * 2 * bend); return a.zw;
}
/** The same for floors: one side is enough, at two sizes that never line up, so no pattern shows. */
float2 lay(int k, inout float3 n, float2 p, float size, float bend) { float4 a = gDet.Sample(gDet_sampler, float3(p / size, k)), b = gDet.Sample(gDet_sampler, float3(float2(p.y, -p.x) / (size * 4.7) + .37, k)); float2 g = (a.xy - .5) * 2, h = (b.xy - .5) * 2; n = normalize(n + float3(g.x - h.y * .6, 0, g.y + h.x * .6) * bend); return a.zw * .62 + b.zw * .38; }

// ---------------------------------------------------------------- lighting
/** Light from lamps that stay put, worked out when the course was loaded (bakeGlow in gfx.cpp). d points to where most of it comes from; the shorter, the more it comes from everywhere. */
Texture2DArray gGlowC; SamplerState gGlowC_sampler; Texture2DArray gGlowD; SamplerState gGlowD_sampler; // one flat picture for every metre and a half of height; between two of them they are mixed here
float lanterns(float3 w);
float3 lamplight(float3 wp, out float3 d) {
    d = 0; if (gGlA.w < .5) return 0; float3 u = (wp - gGlA.xyz) * gGlB.xyz; if (any(u < 0) || any(u > 1)) return 0; float fl = clamp(u.y * gGlB.w - .5, 0, gGlB.w - 1), l0 = floor(fl), l1 = min(l0 + 1, gGlB.w - 1), mx = fl - l0; float4 a = lerp(gGlowC.SampleLevel(gGlowC_sampler, float3(u.xz, l0), 0), gGlowC.SampleLevel(gGlowC_sampler, float3(u.xz, l1), 0), mx); if (dot(a.rgb, 1) < .004) return 0; float4 b = lerp(gGlowD.SampleLevel(gGlowD_sampler, float3(u.xz, l0), 0), gGlowD.SampleLevel(gGlowD_sampler, float3(u.xz, l1), 0), mx); d = b.xyz * 2 - 1;
    float2 up = gGlC.xy; if (gHemiB.w > 9.5) { float g = lanterns(wp); up = saturate(float2(g / 1.55, (g - 1) * 2)); } float on = b.w < .5 ? lerp(1, up.x, b.w * 2) : lerp(up.x, up.y, b.w * 2 - 1); float t = gCam.w; on *= 1 - a.w * (.30 + .22 * sin(t * 7.3 + wp.x * .7) + .18 * sin(t * 17.1 + wp.z * .9) + .1 * sin(t * 31 + wp.x)); return a.rgb * a.rgb * 16 * on;
}
float3 washed(float3 c, float3 w) { float4 k = lerp(gWa, gWb, turned(w)); return lerp(dot(c, float3(.3, .59, .11)), c, k.a) * k.rgb; }
float lanterns(float3 w) { return lerp(gBk.z, gBk.w, turned(w)); }
struct Surf { float3 alb, n; float rough, metal, ao, coat, wrap; float3 emis, sss; float thin, rim, fill; }; // sss = colour of light that got inside, thin = how easily it comes out the far side
float D_GGX(float nh, float a) { float a2 = a * a; float d = nh * nh * (a2 - 1) + 1; return a2 / (PI * d * d + 1e-5); }
float V_Sm(float nv, float nl, float a) { float k = a * .5 + .0001; return .25 / ((nv * (1 - k) + k) * (nl * (1 - k) + k)); }
/** What a flat, shiny floor sees: the mirrored picture near the mirror's height, the plain sky elsewhere. */
float3 looking(float3 r, float rough, float3 wp, float3 n, float2 px) {
    float3 e = envSpec(r, rough); if (gMir.y < .5) return e; float far = distance(wp, gCam.xyz), ok = (1 - smoothstep(.25, .9 + far * .012, abs(wp.y - gMir.x))) * smoothstep(.80, .95, n.y) * smoothstep(.62, .32, rough); if (ok < .01) return e;
    float2 u = px * gScreen.zw + n.xz * float2(.35, -.5) * saturate(6. / far + .06) * .35; float2 lo = (gRect.xy + 1.5) * gScreen.zw, hi = (gRect.xy + gRect.zw - 1.5) * gScreen.zw; float4 m = gMirror.SampleLevel(gMirror_sampler, clamp(u, lo, hi), rough * 7.); return lerp(e, m.rgb, ok * saturate(m.a));
}
float3 shade(Surf s, float3 wp, float2 px, float ssao) {
    float3 v = normalize(gCam.xyz - wp), n = s.n; float nv = clamp(dot(n, v), .001, 1.); float a = max(.03, s.rough * s.rough); float3 f0 = lerp(.04, s.alb, s.metal), dif = s.alb * (1 - s.metal); float ao = min(s.ao, ssao); float3 aoc = max(ao, ((ao * (2.04 * s.alb - .33) + (-4.795 * s.alb + .64)) * ao + (2.755 * s.alb + .69)) * ao); // light bounces about in pale corners, so they are never grey
    float nl0 = dot(n, gSun.xyz), thick = 0; bool deep = dot(s.sss, 1) > .001; float sh = nl0 > -s.wrap || deep ? shadow(wp, n, px, thick) : 0; if (sh > .02 && nl0 > .05 && gMir.w > 2.4 && gFog2.z < .5) sh *= contact(wp, n, px); float nl = saturate((nl0 + s.wrap) / ((1 + s.wrap) * (1 + s.wrap))); float3 h = normalize(v + gSun.xyz); float nh = saturate(dot(n, h)), vh = saturate(dot(v, h)); float3 F = f0 + (1 - f0) * pow(1 - vh, 5);
    float3 light = gSunCol.rgb * gSun.w, sun = light * sh; if (wp.y < gMir.z + 4.5 && gMir.z > -1e3) { float dep = gMir.z - wp.y; bool under = dep > 0; float net = caustic(under ? (wp.xz + gSun.xz / max(gSun.y, .3) * dep) * .62 : float2(wp.x + wp.y, wp.z) * .7, gCam.w * (under ? 1 : 1.2)); if (under) sun *= (1 + 3.4 * net * smoothstep(0, .5, dep) * exp(-dep * .22)) * exp(-dep * float3(.42, .10, .07)); else sun += light * net * exp(dep * .9) * saturate(.45 - n.y) * .9; }
    float3 c = sun * nl * (dif + F * min(60., D_GGX(nh, a) * V_Sm(nv, saturate(nl0), a)) * PI * .6) * lerp(1, ao, .35);
    if (deep) { // under the surface: a warm edge where light turns to shade, and a glow where it comes right through
        float3 soft = saturate((nl0 + s.sss) / ((1 + s.sss) * (1 + s.sss))) - saturate(nl0) ; c += sun * dif * max(soft, 0) * s.sss * 1.6; float back = pow(saturate(dot(-v, normalize(gSun.xyz - n * .35))), 3) * 1.4 + .28; c += light * lerp(sh, 1, .25) * dif * s.sss * s.thin * back * exp(-thick * 1.1) * saturate(.55 - nl0 * .6) * 2.2; }
    float u = n.y * .5 + .5; float3 amb = lerp(gHemiB.rgb, gHemiA.rgb, u * u * (3 - 2 * u)); float3 bounce = gHemiB.rgb * saturate(-n.y * .5 + .35) * .35; c += dif * (amb + bounce) * aoc; if (s.fill > 0) { float3 key = gHemiA.rgb + gHemiB.rgb + light * .16; key = lerp(dot(key, float3(.3, .55, .15)), key, .55); c += dif * key * s.fill * saturate(nv * .7 + .3) * lerp(1, ao, .7); } // a soft light from the camera, so whoever you follow is never just a dark shape against the sun
   
    float3 r = reflect(-v, n); float3 Fr = f0 + (max(1 - s.rough, f0) - f0) * pow(1 - nv, 5); float occ = saturate(pow(nv + ao, exp2(-10 * s.rough - 1)) - 1 + ao); float3 e0 = 0, e1 = 0; [loop] for (int g = 0; g < (s.coat > 0 ? 2 : 1); g++) { float3 e = looking(r, g ? .05 : s.rough, wp, n, px); if (g) e1 = e; else e0 = e; } c += e0 * Fr * occ * gHemiA.w;
    if (s.coat > 0) { float fc = (.04 + .96 * pow(1 - nv, 5)) * s.coat; float3 cs = e1 * fc * occ + sun * min(80., D_GGX(nh, .008) * .05) * s.coat * step(0, nl0); c = c * (1 - fc) + cs; }
    if (s.rim > 0) { float fr = pow(1 - nv, 3.5) * ao * s.rim; c += fr * (light * (.10 + .55 * pow(saturate(dot(-v, gSun.xyz) * .5 + .5), 2)) * lerp(.3, 1, sh) + gHemiA.rgb * .5 * (.5 + .5 * n.y)) * lerp(.35, s.alb + .08, .6); }
    [loop] for (int i = 0; i < int(gFog2.w); i++) { float3 l = gL[i].pos.xyz - wp; float d2 = dot(l, l), R = gL[i].pos.w; if (d2 > R * R) continue; float d = sqrt(d2); l /= d; float at = saturate(1 - d2 / (R * R)); at *= at / (1 + d2 * .06); float ln = saturate(dot(n, l) * .8 + .2); float3 lh = normalize(l + v); c += gL[i].col.rgb * at * (dif * (ln + s.sss * s.thin * .5 * (1 - ln)) * lerp(1, ao, .5) + lerp(.04, s.alb, s.metal) * min(20., D_GGX(saturate(dot(n, lh)), max(a, .06))) * ln * .5); }
    { float3 gd, gc = lamplight(wp + n * .7, gd); float len = length(gd); if (len > .001) { float3 l = gd / len; float ln = lerp(.42, saturate(dot(n, l) * .8 + .2), saturate(len * 1.15)), nh2 = saturate(dot(n, normalize(l + v))); c += gc * (dif * (ln + s.sss * s.thin * .5 * (1 - ln)) * lerp(1, ao, .6) + (lerp(.04, s.alb, s.metal) + .10 * s.coat) * min(12., D_GGX(nh2, max(a, .10))) * ln * len * .5); } }
    if (int(gHemiB.w + .5) == 5) { float hot = exp(-max(0, wp.y - .6) * .20) * saturate(.62 - n.y * .5); c += dif * float3(3.6, .72, .10) * hot * (.86 + .14 * sin(gCam.w * 1.3 + wp.x * .07 + wp.z * .05)) * lerp(.5, 1, ao); } // the lava lake shines up at everything above it
    return c + s.emis;
}
float3 fog(float3 c, float3 wp) { float3 d = wp - gCam.xyz; float L = length(d); d /= max(L, .001); float f = saturate((L - gFog.w) / (gFog2.x - gFog.w)); f = f * f * .92; float low = (frac(gMir.w) > .4 ? .25 : 1) * gFog2.y * (1 - exp(-L * .012)) * saturate(exp(-max(0, wp.y - gFx.w) * .09)); f = 1 - (1 - f) * (1 - low); float s = pow(saturate(dot(d, normalize(float3(gSun.x, .3, gSun.z)))), 6); float3 fc = gFog.rgb + gSunCol.rgb * s * .28 * (1 - gSkyB.w); return lerp(c, fc, f); }
float3 bump(float3 n, float3 wp, float2 p, float s, float k) { float e = .35 / s; float h = vnoise(p * s), hx = vnoise((p + float2(e, 0)) * s), hz = vnoise((p + float2(0, e)) * s); return normalize(n + float3(h - hx, 0, h - hz) * k); }

/** Card, cut and folded. Fibres and old creases bend the light a little, light soaks in and comes out the far side, cut edges stay pale. */
void paper(inout Surf s, float3 p, float3 wp, int m, float dist, float3 tint) {
    float fd = saturate(1.25 - dist / 70.), cd = saturate(1.3 - dist / 150.); float3 n0 = s.n; float2 a = cover(16, s.n, p, 1.9, .55 * fd), c = cover(17, s.n, p + 3.7, 7.5, (m == 20 ? 1.3 : .30) * cd);
    if (m == 18) s.alb *= tint; else if (m == 19) s.alb *= lerp(tint, 1, .45); s.alb *= lerp(1, (.74 + .36 * a.y) * (.88 + .20 * a.x), .35 + .65 * fd) * lerp(1, .97 + .07 * c.y, cd); s.rough = .86 - .14 * a.x; s.metal = 0; s.coat = 0; s.ao *= lerp(1, saturate(.72 + .5 * a.x), fd * .5); s.wrap = .12; s.sss = s.alb * .30; s.thin = .55; s.rim = .3;
    if (m == 20) { s.metal = .92; s.rough = .30 + .2 * (1 - a.x); s.sss = 0; s.thin = 0; s.alb = max(s.alb, float3(.55, .34, .07)); s.rim = 0; }
    s.alb = washed(s.alb, wp); s.sss = washed(s.sss, wp);
    if (m == 17) { float g = lanterns(wp), nv = saturate(dot(n0, normalize(gCam.xyz - wp))); s.emis = pow(max(s.alb, 1e-4), lerp(1.7, 1.15, nv)) * g * lerp(.8, 2.6, nv) * (.82 + .3 * a.y); s.sss = s.alb; }
}
/** The Blender scenery: the last finish channel names the surface, and every surface has its own size, bumps and way with light. */
void scenery(inout Surf s, VOut i, int m, float near, float dist) {
    static const float SIZE[16] = {1, 3.2, 1.7, 1.5, 3, 1.1, 2.4, 1.6, .9, 2.2, 1.6, 1.8, 2, 1.4, .8, 1.6}, BEND[16] = {0, 1.25, 1.5, .9, .8, .55, 1.1, .7, .5, .9, .8, 1.1, .8, .6, .35, .8};
    if (m > 0) { bool big = int(i.misc.x + .5) == K_RIDGE; float3 p = i.wp; float2 q = cover(m == 5 && big ? 11 : m, s.n, p, big ? 70 : SIZE[m], BEND[m] * (big ? 1.5 : saturate(1.25 - dist / 130.))); float k = lerp(.35, 1, big ? 1 : saturate(1.3 - dist / 110.)); s.alb *= lerp(1, .52 + .48 * smoothstep(.05, .6, q.x), k * (m == 5 ? .5 : m == 4 ? .35 : .85)) * lerp(1, .66 + .72 * q.y, k); s.ao *= lerp(1, saturate(.45 + q.x), k * .5); if (m == 1 || m == 6) { float g = fbm(i.wp.xz * .5 + i.wp.y * .3); s.alb *= .82 + .36 * g; } if (m == 7) s.rough = saturate(s.rough + (.5 - q.y) * .35); }
    if (m == 5) { s.sss = float3(.36, .42, .12); s.thin = 1; s.wrap = .25; s.rough = .62; }
    if (m == 4) { s.sss = float3(.16, .26, .42); s.thin = .5; s.rough = .82; s.alb = max(s.alb, 0) * float3(.97, .99, 1.02); float sp = step(.985, hash1(floor(i.wp.xz * 15.) + floor(i.wp.y * 15.) * 3.1 + floor(gCam.xz * .7))); s.coat = sp * near * .8; }
    if (m == 15) { s.sss = float3(.25, .5, .6); s.thin = 1; s.rough = .12; s.coat = 1; }
    if (m == 14) { s.sss = float3(.34, .10, .05); s.thin = .4; } if (m == 8) { s.sss = s.alb * .18; s.thin = .6; s.wrap = .1; } if (m == 13) { s.rough = .32; s.coat = .5; }
}
/** Molten rock: a dark skin that cracks, drifts and lets the heat out. Returns colour, and how much of it is its own light. */
float4 lava(float3 wp) {
    float t = gCam.w; float2 p = wp.xz * .042 + float2(t * .010, t * .006); float2 wr = float2(fbm(p * 1.3 + t * .021), fbm(p * 1.3 + 9 - t * .017)); float n = fbm(p * 2.1 + wr * 2.0), m = fbm(p * 5.3 - wr * 1.3 + 4 + t * .03); float4 d = gDet.Sample(gDet_sampler, float3(wp.xz / 15. + wr * .8, 1)), d2 = gDet.Sample(gDet_sampler, float3(wp.zx / 5.3 - wr * .5, 1));
    float vein = pow(saturate(1 - abs(n * 2 - 1.02) * 3.1), 2) + .6 * pow(saturate(1 - abs(m * 2 - 1.02) * 4.2), 2), skin = smoothstep(.40, .60, fbm(p * .9 + wr * .7 - t * .006)); float heat = saturate(vein * 1.05 + (1 - skin) * .72 - (d.z * .55 + d2.z * .3 - .30) * (.35 + .65 * skin)); heat *= .88 + .12 * sin(t * 1.7 + n * 30);
    float3 c = lerp(float3(.020, .012, .014), float3(1.5, .14, .012), smoothstep(.10, .42, heat)); c = lerp(c, float3(4.2, 1.05, .10), smoothstep(.40, .78, heat)); c = lerp(c, float3(7.5, 4.0, .85), smoothstep(.80, 1, heat)); float3 rock = float3(.055, .042, .046) * (.5 + d.z) * (gHemiA.rgb + gSunCol.rgb * gSun.w * .5); return float4(c + rock * (1 - heat), smoothstep(.12, .4, heat));
}
/** Something that shines: hottest where it faces you, deeper in colour towards its edges, so it keeps its shape and its hue. */
float3 shine(float3 alb, float3 n, float3 wp, float k) { float nv = abs(dot(normalize(n), normalize(gCam.xyz - wp))); return pow(max(alb, 1e-4), lerp(1.55, 1.12, nv)) * k * lerp(.42, 1.12, nv * nv); }
/** The road of the book: warm card, squared and crayoned, inked by hand and folded every few metres. x = -1..1 across, y = metres along. */
void paperRoad(inout Surf s, float2 u, float hw, float3 wp, float dist) {
    float lat = u.x * hw, y = u.y, fd = saturate(1.2 - dist / 90.), e = fwidth(lat) + .004, ey = fwidth(y) + .004; float2 a = lay(16, s.n, wp.xz, 1.9, .5 * fd); float cr = vnoise(float2(lat * 2.6 + y * .7, y * .55)) * .6 + vnoise(float2(lat * 7 + y * 1.6, y * 1.3)) * .4; float3 k = float3(.70, .515, .315) * (.86 + .24 * cr) * (.93 + .12 * fbm(wp.xz * .16));
    float2 g = abs(frac(float2(lat, y) / 1.8 + .5) - .5) * 1.8; float ln = max(smoothstep(.028 + e, .012, g.x), smoothstep(.028 + ey, .012, g.y)) * saturate(1.3 - max(e, ey) * 9); k = lerp(k, float3(.32, .52, .80), ln * .26);
    float wob = (sin(y * .55) + .5 * sin(y * 1.27)) * .035, l2 = abs(lat) + wob; float ink = max(smoothstep(.10 + e, .07, abs(l2 - (hw - .55))), smoothstep(.045 + e, .02, abs(l2 - (hw - .92)))) * (.75 + .25 * vnoise(float2(y * 3, lat * 9))); k = lerp(k, float3(.105, .135, .23), ink * .9);
    float d = frac(y / 8.6), dash = smoothstep(.155 + e, .13, abs(lat + sin(y * .9) * .03)) * smoothstep(0, ey / 8.6 + .004, d - .06 - .01 * lat) * smoothstep(0, ey / 8.6 + .004, .60 - d + .012 * lat); k = lerp(k, float3(.97, .93, .84), dash * (.86 + .14 * cr));
    float f = (frac(y / 17.2) - .5) * 17.2; k = lerp(k, k * .70, exp(-pow(f - .055, 2) * 900) * fd); k = lerp(k, float3(.93, .87, .76), exp(-pow(f + .05, 2) * 700) * .55 * (.5 + .5 * cr)); k *= 1 - .10 * smoothstep(1.6, 0, abs(f)) * step(0, f);
    s.alb = k * (.80 + .28 * a.y); s.rough = .84 - .2 * a.x; s.ao *= lerp(1, saturate(.75 + .45 * a.x), .5 * fd); s.sss = s.alb * .3; s.thin = .3; s.rim = .3; s.wrap = .06; s.alb = washed(s.alb, wp);
    if (gSkyC.w > .01) { float w = gSkyC.w, pud = smoothstep(.47, .62, fbm(wp.xz * .13 + 3) - (a.x - .4) * .08) * w; s.alb *= lerp(1, .70, w); s.rough = lerp(s.rough * lerp(1, .55, w), .06, pud); s.coat = max(pud, .35 * w); s.n = normalize(lerp(s.n, float3(0, 1, 0), pud * .9)); }
}
/** The sea of the book: strips of blue card with scalloped edges sliding over one another, varnished so the harbour stands in them upside down. */
void paperSea(inout Surf s, VOut i, float dist) {
    float t = gBk.y; float2 p = i.wp.xz; const float R = 5.2; float fw = max(fwidth(p.x), fwidth(p.y)), id = floor(p.y / R);
    #define SC(j) ((j) * R + 2.1 * abs(sin(p.x * .32 + (j) * 1.7 + t * (fmod(abs(j), 2.) < .5 ? .42 : -.42))))
    float e = SC(id), ii = p.y < e ? id : id + 1; e = SC(ii); float f = SC(ii - 1), a = e - p.y, b = p.y - f; float m = fmod(ii + 300, 3.); float3 k = m < .5 ? float3(.022, .33, .62) : m < 1.5 ? float3(.055, .47, .72) : float3(.014, .235, .50);
    float2 g = lay(16, s.n, p + ii * 3.1, 2.3, .35 * saturate(1.2 - dist / 60.)), q = lay(17, s.n, p + float2(t * (fmod(abs(ii), 2.) < .5 ? -.9 : .9), 0) + ii * 5.3, 6.5, .20); float slope = (SC(ii) - ((ii) * R + 2.1 * abs(sin((p.x + .1) * .32 + ii * 1.7 + t * (fmod(abs(ii), 2.) < .5 ? .42 : -.42))))) / .1; 
    float up = smoothstep(1.1, 0, a) * saturate(1.4 - fw * 2); s.n = normalize(s.n + normalize(float3(slope, 0, 1)) * -up * .22); // each edge lifts a little
    float drop = smoothstep(1.5 + gSun.w * 0, 0, b) ; float rim = smoothstep(.21 + fw, .15, a), lip = smoothstep(.31 + fw, .22, a) * (1 - rim); k *= (.80 + .26 * g.y) * (.95 + .09 * q.y); k *= 1 - .52 * drop * drop; k = lerp(k, k * .45, lip * .5); k = lerp(k, float3(.86, .90, .90) * (.80 + .24 * g.y), rim); float av = smoothstep(.7, 3.2, fw); k = lerp(k, float3(.03, .345, .61) * 1.02, av); s.n = normalize(lerp(s.n, float3(0, 1, 0), av));
    float ed = abs(i.uv.y), wet = i.uv.z; s.coat = (1 - rim * .7) * .9; s.rough = lerp(.34, .75, rim); s.sss = float3(.05, .26, .34); s.thin = .6; s.rim = .4; s.ao *= 1 - .45 * drop;
    if (wet > -.5 && ed < 99) { float h = i.wp.y; k = lerp(k, lerp(k, float3(.80, .93, .95), .30), smoothstep(12.2, 11.6, ed)); k = lerp(k, float3(.95, .97, .96), step(11.7, ed) * step(ed, 12.25) * step(.42, frac(i.uv.x * .16)) * saturate(wet * 4)); float cr = smoothstep(.45, 1.05, h / max(gBk.x * 1.15, .3)) * smoothstep(.35, .7, gBk.x) * step(.42, vnoise(float2(i.uv.x * .5, ed * .8))); k = lerp(k, float3(.92, .95, .95), cr * .85); k *= 1 + .16 * clamp(h, -1.2, 1.2); }
    if (gGlC.w > .01) k = lerp(k, dot(k, .3333) * float3(.36, .17, .36), gGlC.w); // round a volcano the water is as dark as ink
    s.alb = washed(k, i.wp); float ca = caustic(p * .34 + s.n.xz * 2, t * 1.1); s.emis = s.alb * gSunCol.rgb * gSun.w * ca * .55 * (1 - drop * .8) * (1 - gWx.w * .7) * (1 - av);
}
/** One surface shader would do, but the console takes minutes over one that big. So it is cut by what is being drawn: each family below is the same code
    with everything that family never draws left out, and is ready in a fraction of the time. gfx.cpp picks the family from the kind (see familyOf). */
#define IS(x) (((MASK >> x) & 1u) != 0 && k == x)
#define BIT(x) (1u << x)
/** Bend a normal by a height that is only known on screen: works for anything, moving or not. */
float3 emboss(float3 n, float3 wp, float h) { float3 a = ddx(wp), b = ddy(wp), r1 = cross(b, n), r2 = cross(n, a); float d = dot(a, r1); return normalize(abs(d) * n - sign(d) * (ddx(h) * r1 + ddy(h) * r2)); }
float4 surface(VOut i, bool front, const uint MASK) {
    int k = int(i.misc.x + .5); if ((IS(K_LIT) || IS(K_ROAD) || IS(K_VERGE)) || IS(K_BELT) || IS(K_PROAD) || IS(K_SCENE)) clip(i.uv.z); float2 px = i.pos.xy; float ssao = gFog2.z > .5 ? 1 : gAO.SampleLevel(gAO_sampler, px * gScreen.zw, 0).r; float dist = distance(i.wp, gCam.xyz), near = saturate(1 - dist / 90.);
    Surf s; s.n = normalize(i.n); int mt = int(i.fin.w * 255. + .5); if (!front && (IS(K_ROAD) || IS(K_VERGE) || IS(K_BELT) || IS(K_GRASS) || (IS(K_FOLIAGE) && mt != 5))) s.n = -s.n; if (IS(K_ROAD) || IS(K_BELT)) s.n *= sign(s.n.y + .0001); float3 up3 = s.n; s.alb = i.tone.rgb * i.tone.rgb * (IS(K_SCENE) || IS(K_FOLIAGE) ? 1 : i.tint.rgb); s.rough = i.tone.a; s.metal = i.fin.x; s.ao = i.fin.z; s.coat = 0; s.wrap = 0; s.emis = 0; s.sss = 0; s.thin = 0; s.rim = 0; s.fill = 0; float2 w = i.wp.xz; int th = int(gHemiB.w + .5); const bool coast = th == 1 && frac(gHemiB.w) > .2; // Howe Sound: the beach's sky and sea, but forest and granite
    if (IS(K_PAGE)) { float2 q = i.uv.xy; if (!front) s.n = -s.n; s.alb = float3(.93, .875, .76); s.rough = .9; paper(s, i.wp * .35, i.wp, 16, 20, 1); s.alb = float3(.93, .875, .76) * (.86 + .2 * vnoise(q * float2(60, 9))); float ln = step(.72, frac(q.y * .30)) * step(.16, q.x) * step(q.x, .86) * step(.25, frac(q.y * .031 + floor(q.y * .30) * .37)) * step(.3, vnoise(float2(q.x * 90, floor(q.y * .30) * 7))); s.alb = lerp(s.alb, float3(.30, .29, .34), ln * .55); s.sss = float3(.8, .62, .40); s.thin = 1; ssao = 1; }
    const bool page = IS(K_PAGE); if (!page) {
    if (IS(K_LAVA)) { float4 q = lava(i.wp); return float4(fog(q.rgb, i.wp), q.a); }
    const bool dusky = th == 5 || th == 7 || th == 8; float lamp = lerp(1.6, 3.0, dusky ? 1 : max(gSunCol.w, gSkyB.w * .8)); if (IS(K_GLOW)) return float4(fog(shine(s.alb, i.n, i.wp, 2.9), i.wp), 1);
    if (IS(K_POP) || ((IS(K_SCENE) || IS(K_MODEL)) && mt >= 16 && mt < 24)) { s.alb = i.tone.rgb * i.tone.rgb; float3 q = IS(K_MODEL) || IS(K_POP) ? i.uv : i.wp; if (mt < 16) { scenery(s, i, mt, near, dist); if (mt == 0) s.rough = .5; s.alb = washed(s.alb, i.wp); } else paper(s, q, i.wp, mt, dist, i.tint.rgb); if (IS(K_MODEL)) s.emis += i.misc.z * s.alb;
        if (mt == 21 && i.n.y > .9 && th == 11) { float2 g = abs(frac(w / 4.) - .5) * 4., e = fwidth(w) + .004; float ln = max(smoothstep(.05 + e.x, .02, 2. - g.x), smoothstep(.05 + e.y, .02, 2. - g.y)) * saturate(1.3 - max(e.x, e.y) * 1.6); s.alb = lerp(s.alb, washed(float3(.20, .42, .78), i.wp), ln * .5); } }
    else if (IS(K_PROAD)) { paperRoad(s, i.uv.xy, i.misc.y, i.wp, dist); s.alb *= i.tint.rgb; }
    else if (IS(K_PSEA)) paperSea(s, i, dist);
    else if (IS(K_SCENE) || IS(K_FOLIAGE)) {
        if (i.fin.y > .5) return float4(fog(shine(s.alb, i.n, i.wp, lamp), i.wp), 1);
        float lo = min(i.tone.r, min(i.tone.g, i.tone.b)), hi = max(i.tone.r, max(i.tone.g, i.tone.b)); if (mt != 4 && mt != 7) s.alb *= lerp(1, i.tint.rgb, saturate((lo - .6) * 6) * saturate(1.15 - (hi - lo) * 7)); // the course paints only what was left white
        scenery(s, i, mt, near, dist); if (s.rough < .3 && s.metal < .5) s.coat = max(s.coat, .8); s.rim = .7; if (th == 4) s.metal = max(s.metal, .15);
    } else if (IS(K_ROAD)) {
        float3 t = gTex.Sample(gTex_sampler, float3(i.uv.xy, i.misc.y)).rgb; float g2 = fbm(w * .35); static const int RM[10] = {12, 12, 3, 6, 7, 1, 9, 12, 6, 11}; float fd = saturate(1.2 - dist / 120.); float2 q; if (th == 2) { float2 pl = float2(i.uv.x * 6.4, i.uv.y * 2.6); float3 kn = s.n; float4 a = gDet.Sample(gDet_sampler, float3(pl.x * .55, pl.y * 1.7, 3)); q = a.zw; s.n = normalize(s.n + float3(a.x - .5, 0, a.y - .5) * 1.5 * fd); } else q = lay(RM[clamp(th, 0, 9)], s.n, w, th == 3 || th == 8 ? 3.1 : th == 4 ? 2.6 : th == 5 ? 4.2 : 1.7, (th == 3 || th == 8 ? .8 : th == 9 ? .7 : .5) * fd);
        s.alb = t * (.86 + .2 * g2) * lerp(1, (.62 + .5 * smoothstep(.1, .65, q.x)) * (.72 + .56 * q.y), .35 + .65 * fd); s.rough = saturate(.92 - .16 * g2 - .22 * q.x); s.ao *= lerp(1, saturate(.55 + q.x), fd * .6);
        float lane = abs(i.uv.x - .5); s.alb *= 1 - .2 * smoothstep(.10, .0, abs(lane - .2)) * (.5 + .5 * g2); // darker, smoother racing line
        { float drift = smoothstep(.43, .5, lane + (fbm(w * .7) - .5) * .13) * (th == 4 ? 0 : .8); static const float3 DC[10] = {float3(.82, .88, .96), float3(.86, .68, .38), float3(.16, .22, .05), float3(.10, .09, .12), float3(0, 0, 0), float3(.045, .035, .04), float3(.90, .62, .74), float3(.42, .44, .50), float3(.07, .10, .06), float3(.70, .36, .15)}; s.alb = lerp(s.alb, (coast ? float3(.30, .28, .25) : DC[clamp(th, 0, 9)]) * (.8 + .4 * q.y), drift); s.rough = lerp(s.rough, .9, drift); } // snow, sand and leaves blown in from the sides
        if (gSkyC.w > .01) { float pud = smoothstep(.44, .60, fbm(w * .12 + 3.) - (q.x - .4) * .10) * gSkyC.w; s.rough = lerp(s.rough * lerp(1, .42, gSkyC.w), .05, pud); s.alb *= lerp(lerp(1, .74, gSkyC.w), .42, pud); s.n = normalize(lerp(s.n, float3(up3.x, up3.y, up3.z), pud * .95 + .72 * gSkyC.w * (1 - pud))); s.coat = max(pud, .7 * gSkyC.w); }
        if (th == 4) { s.metal = .55; s.rough = saturate(.20 + .3 * g2 + (.5 - q.y) * .3); s.alb *= 1.15; s.n = normalize(lerp(s.n, up3, .55)); }
        if (dusky) { float hi = max(t.r, max(t.g, t.b)), sat = hi - min(t.r, min(t.g, t.b)); s.emis = t * smoothstep(.22, .5, sat) * (th == 7 ? float3(2.4, 2.6, 2.6) : th == 5 ? float3(1.9, .95, .3) : float3(1.7, 1.9, 1.7)) * (.88 + .12 * sin(gCam.w * 2.2 + i.uv.y * 9)); } // painted lines that light themselves
        if (th == 5) { float cr = smoothstep(.34, .10, q.x) * smoothstep(.52, .70, fbm(w * .085 + 4)); s.alb *= .62; s.emis += float3(4.2, .66, .05) * cr * (.72 + .28 * sin(gCam.w * 1.4 + w.x * .3)); } if (th == 6) { s.rough = saturate(.34 + .35 * g2); s.coat = .35; }
    } else if (IS(K_BELT)) { s.alb = gTex.Sample(gTex_sampler, float3(i.uv.x, i.uv.y + gCam.w * .7, i.misc.y)).rgb; s.rough = .6; s.emis = s.alb * step(.5, s.alb.r) * 1.2; }
    else if (IS(K_VERGE) || IS(K_GROUND)) {
        static const int GM[10] = {4, 10, 11, 11, 7, 1, 4, 4, 11, 10}; if (coast) { float f = fbm(w * .045), f2 = fbm(w * .31 + 7); float3 moss = lerp(float3(.075, .13, .035), float3(.17, .24, .06), f), duff = float3(.17, .115, .065); s.alb = lerp(moss, duff, smoothstep(.52, .74, f2) * .75); s.alb = lerp(s.alb, float3(.27, .27, .25) * (.7 + .6 * f2), smoothstep(3.4, 1.6, i.wp.y)); } else if (th == 1) s.alb *= float3(.86, .78, .80); bool land = IS(K_GROUND); float fd = saturate(1.2 - dist / (land ? 170. : 120.)), g = fbm(w * (land ? .22 : .8)); float gr = coast ? 1 : th == 1 ? saturate((s.alb.g - s.alb.r) * 5 + .1) : 0; int m = th == 1 && gr > .5 ? 11 : GM[clamp(th, 0, 9)]; float sat = max(s.alb.r, max(s.alb.g, s.alb.b)) - min(s.alb.r, min(s.alb.g, s.alb.b)); bool kerb = !land && th != 1 && th != 6 && th != 9 && sat > .25 && s.alb.r > s.alb.g * 1.15; 
        float2 q = lay(kerb ? 12 : m, s.n, w, m == 10 ? 3.4 : m == 4 ? 4.2 : m == 1 ? 7.5 : 2.7, (m == 4 ? 1.0 : m == 7 ? .4 : 1.15) * fd * (kerb ? .4 : 1)); s.alb *= (land ? .74 + .5 * g : .82 + .3 * g) * lerp(1, (m == 4 ? .86 + .2 * q.x : .55 + .62 * smoothstep(.08, .7, q.x)) * (m == 4 ? .9 + .14 * q.y : .7 + .6 * q.y), kerb ? .5 : .3 + .7 * fd); s.rough = .93; s.ao *= lerp(1, saturate(.6 + q.x * .8), .5 * fd);
        if (land || m != 7) { float st = smoothstep(coast ? .74 : .86, coast ? .60 : .70, up3.y + (q.x - .5) * .12); if (st > .01 && !kerb) { static const float3 RC[10] = {float3(.27, .33, .42), float3(.52, .38, .22), float3(.21, .20, .15), float3(.15, .14, .22), float3(.3, .3, .3), float3(.085, .062, .075), float3(.86, .42, .60), float3(.27, .28, .33), float3(.14, .12, .22), float3(.56, .23, .10)}; float3 rn = up3; float2 rq = cover(1, rn, i.wp, 6.5, 1.5 * fd + .2); float3 rc = (coast ? lerp(float3(.17, .175, .185), float3(.30, .285, .262), fbm(float2(w.x + w.y, i.wp.y * .22) * .16)) * (1 - .45 * smoothstep(.5, .72, fbm(float2(w.x - w.y, i.wp.y * .05) * .42))) : RC[clamp(th, 0, 9)]) * (.45 + .8 * rq.x) * (.7 + .6 * rq.y); if (th == 9) { float b = i.wp.y * .62 + .9 * fbm(w * .05); rc *= lerp(float3(.72, .60, .55), float3(1.35, 1.42, 1.5), smoothstep(.25, .75, abs(frac(b) * 2 - 1))); } if (th == 6) { float b = i.wp.y * .5 + 1.2 * fbm(w * .06); rc = lerp(rc, float3(.92, .84, .78), smoothstep(.55, .7, abs(frac(b) * 2 - 1))); } s.alb = lerp(s.alb, rc, st); s.n = normalize(lerp(s.n, rn, st)); } } // bare rock where it is too steep for snow or grass
        if (th == 0 && !kerb) { float sp = step(.985, hash1(floor(w * 14.) + floor(gCam.xz * .7))); s.rough = lerp(.78, .12, sp * near); s.coat = sp * near; s.sss = float3(.12, .20, .34); s.thin = .3; s.alb *= float3(.95, .98, 1.03); } if (th == 1 && gr < .5) { s.sss = float3(.12, .07, .03); s.thin = .2; if (i.wp.y < 1.9) { float wet = smoothstep(1.9, .9, i.wp.y + .25 * sin(gCam.w * .55 + fbm(w * .1) * 5)); s.alb *= lerp(1, .5, wet); s.rough = lerp(s.rough, .22, wet); s.coat = wet * .6; } }
        if (th == 4 && !land) { s.metal = .4; s.rough = .30 + .25 * (1 - q.y); }
    }
    if ((IS(K_VERGE) || IS(K_GROUND)) && th >= 5) { s.alb *= th == 5 ? float3(.42, .38, .42) : th == 7 ? .72 : th == 8 ? .8 : th == 9 ? float3(.94, .80, .84) : 1;
        if (th == 5) { float3 rn = up3; float2 q = lay(1, rn, w, 7.5, 0); float hot = smoothstep(.46, .20, q.x) * smoothstep(.46, .60, fbm(w * .045 + 4)); s.emis += float3(4.4, .70, .05) * hot * (.7 + .3 * sin(gCam.w * 1.1 + fbm(w * .1) * 20)) + s.alb * float3(3.2, .55, .06) * exp(-max(0, i.wp.y - .6) * .42) * .9; }
        else if (th == 6 || th == 7) { float sp = step(th == 6 ? .975 : .992, hash1(floor(w * 14.) + floor(gCam.xz * .7))); s.rough = lerp(.86, .12, sp * near); s.coat = sp * near; if (th == 6) { s.sss = s.alb * .35; s.thin = .2; } }
        else if (th == 8) { float m = smoothstep(.60, .74, fbm(w * .16 + 8)) * smoothstep(.55, .8, fbm(w * 1.7)); s.emis += float3(.10, 1.1, .62) * m * .55 * (.6 + .4 * sin(gCam.w * .9 + w.x * .2 + w.y * .13)); } // moss that shines a little
    }
    else if (IS(K_BOARD)) { float2 u = w / 9., c = floor(u), f = frac(u) - .5; float t = 9., h = hash1(c), aa = fwidth(u.x) + .004; if (h < .62) t = min(t, abs(f.y)); if (hash1(c + 7.) < .5) t = min(t, abs(f.x)); if (h > .45) t = min(t, abs(f.y - .18)); float ln = 1. - smoothstep(.035, .035 + aa, t), dt = length(f), dot1 = (1. - smoothstep(.13, .13 + aa, dt)) * step(.6, hash1(c + 3.)), g = saturate(ln * .6 + dot1); s.alb = lerp(s.alb, float3(.95, .62, .16), g); s.metal = g * .9; s.rough = lerp(.42, .24, g); s.alb = lerp(s.alb, float3(.03, .1, .09), (1. - smoothstep(.055, .055 + aa, dt)) * step(.6, hash1(c + 3.))); float pulse = pow(saturate(sin(u.x * 2.2 + u.y * 1.3 - gCam.w * 2.6)), 26.); s.emis = float3(.3, 1.6, 1.3) * ln * pulse; }
    else if (IS(K_CLOUD)) { float l = saturate(dot(s.n, gSun.xyz) * .5 + .5); float3 c = lerp(lerp(gSkyB.rgb * .92, lerp(float3(1.25, 1.2, 1.12), gSunCol.rgb * 1.2, .4) * saturate(gSun.w * .42 + .05), l), lerp(gSkyA.rgb * 1.5, lerp(gSkyB.rgb, gSkyC.rgb, .35) * .75, l), gSunCol.w); c = lerp(c, gFog.rgb * (.6 + .3 * l), gWx.w) + gWx.z * .35; float rim = pow(1 - saturate(dot(s.n, normalize(gCam.xyz - i.wp))), 2); if (th == 5) c = lerp(c * .5, float3(1.1, .24, .06), saturate(.35 - s.n.y * .6)); return float4(lerp(c, gSkyB.rgb * lerp(1.1, .5, gSunCol.w), rim * .5 * (1 - gWx.w)), 0); }
    else if (IS(K_RIDGE)) { if (i.fin.y > .5) return float4(lerp(s.alb * 3.4, gFog.rgb, .35), .8); scenery(s, i, mt, 0, 0); float l = saturate(dot(s.n, gSun.xyz)), u = s.n.y * .5 + .5; float3 c = s.alb * (gSunCol.rgb * gSun.w * l * .72 + lerp(gHemiB.rgb, gHemiA.rgb, u) * .7 * i.fin.z); float h = saturate(i.wp.y / 130.); return float4(lerp(c, gFog.rgb, lerp(th == 7 ? .25 : .72, .20, h) + .25 * gWx.w), 0); }
    else if (IS(K_GRASS)) { float h = i.uv.y; s.alb *= lerp(.30, 1.4, h); { float l = dot(s.alb, float3(.3, .55, .15)), dry = vnoise(i.wp.xz * .11) * .5 + vnoise(i.wp.xz * .7) * .3; s.alb = lerp(l, s.alb, .80) * lerp(float3(1, 1, 1), float3(1.35, 1.05, .8), dry * dry * 1.6); } s.n = normalize(lerp(float3(0, 1, 0), s.n, .25)); s.rough = .7; s.wrap = .5; s.ao = lerp(.4, 1, h); s.sss = float3(.30, .36, .10) * h; s.thin = .8; }
    else if (IS(K_LEAF)) { float g = vnoise(i.wp.xz * 3.1 + i.wp.y * 2.3); s.alb *= .72 + .4 * g; s.rough = .78; }
    else if (IS(K_MODEL)) { float gl = i.fin.y; if (mt > 0 && mt < 16) { float3 on = normalize(cross(ddx(i.uv), ddy(i.uv))); float2 q = cover(mt, on, i.uv, mt == 1 ? 2.4 : 1.2, 0); s.alb *= (.5 + .7 * smoothstep(.05, .6, q.x)) * (.7 + .6 * q.y); if (mt == 4) { s.sss = float3(.16, .26, .42); s.thin = .5; } } if (mt == 0 && gl < .5 && dist < 26) { // what clothes, hair, fur and leather are made of, for whoever is close enough to see it
            float cl = smoothstep(26, 12, dist), rg = i.tone.a; float3 lp = i.uv, fn = normalize(cross(ddx(lp), ddy(lp))); float hh = 0, tone = 1;
            if (rg > .84 && rg < .915) { float2 q = cover(8, fn, lp, .42, 0); hh = q.x * .004; tone = .80 + .42 * q.x; }
            else if (rg > .62 && rg < .685) { float az = atan2(lp.x, lp.z), st = vnoise(float2(az * 26, lp.y * 6 + 3)) * .6 + vnoise(float2(az * 61, lp.y * 11)) * .4; hh = st * .006; tone = .66 + .66 * st; }
            else if (rg > .925 && s.metal < .1) { float f2 = vnoise(lp.xy * 58 + lp.z * 37) * .6 + vnoise(lp.zy * float2(90, 34)) * .4; hh = f2 * .007; tone = .74 + .52 * f2; }
            else if (rg > .53 && rg < .565) { float2 q = cover(11, fn, lp, .5, 0); hh = q.x * .003; tone = .86 + .28 * q.y; }
            s.n = emboss(s.n, i.wp, hh * cl); s.alb *= lerp(1, tone, cl); }
        s.alb *= lerp(1, .8 + .2 * i.fin.z, step(gl, .5)); if (gl > .5) return float4(shine(s.alb, i.n, i.wp, 3.1) * i.tint.a, 1); if (s.rough < .3 && s.metal < .5) s.coat = 1; if (s.rough > .5) s.wrap = .16; if (s.rough > .9) { float f = vnoise(i.wp.xz * 60. + i.wp.y * 47.); s.alb *= .88 + .24 * f * near; } if (s.metal > .5) s.rough = max(.14, s.rough); if (abs(i.tone.a - .58) < .012) { s.sss = float3(.34, .11, .06); s.thin = .5; } else if (s.rough > .9) { s.sss = s.alb * .25; s.thin = .3; } s.rim = 1; s.fill = .5; s.emis += i.misc.zzz * s.alb; }
    else if (IS(K_LIT) && th == 6 && s.rough < .06 && s.metal < .1) { float2 q = w * .55 + float2(0, gCam.w * .12); float a = fbm(q), ax = fbm(q + float2(.12, 0)), az = fbm(q + float2(0, .12)); s.n = normalize(float3(a - ax, .30, a - az)); s.alb *= .7 + .7 * a; s.rough = .07; s.coat = 1; s.sss = float3(.5, .22, .03); s.thin = .5; } // syrup, slowly on the move
    else if (th > 9 && !IS(K_LIT)) {} // the book's own materials are finished above
    else { float g = fbm(i.wp.xz * .6 + i.wp.y * .4); s.alb *= .84 + .3 * g; if (s.rough < .3 && s.metal < .5) s.coat = .8; if (th == 4) { s.rough = min(s.rough, .5); s.metal = max(s.metal, .25); } s.emis = s.alb * i.misc.z; }
    if (gFog2.z < .5 && gSkyB.w < .5) {
        if (gSkyC.w > .01 && !IS(K_PROAD) && !IS(K_PSEA) && !IS(K_ROAD) && !IS(K_GRASS) && !IS(K_RIDGE)) { s.alb *= lerp(1, .72, gSkyC.w * step(.5, s.rough)); s.rough = lerp(s.rough, s.rough * .55, gSkyC.w); } // wet things are darker and shinier
        if (gWx.y > .01 && !IS(K_RIDGE) && !IS(K_PSEA) && !IS(K_PAGE)) { float up = s.n.y, sn = fbm(i.wp.xz * .55) * .5 + vnoise(i.wp.xz * 5.) * .3; float cov = smoothstep(.62 - gWx.y * .75, .95 - gWx.y * .75, sn + .2) * smoothstep(.35, .75, up) * saturate(gWx.y * 2.2); if (IS(K_ROAD)) cov *= .72 * smoothstep(.02, .16, abs(abs(i.uv.x - .5) - .2) + .06 * vnoise(w * 3.)); if (IS(K_ROAD) || IS(K_PROAD)) { float q = IS(K_ROAD) ? abs(i.uv.x - .5) * 2 : abs(i.uv.x), track = smoothstep(.10, 0, abs(q - .30)) + smoothstep(.10, 0, abs(q - .58)) * .7; cov = saturate(cov * (IS(K_PROAD) ? .75 : 1) + smoothstep(.56, .90, q + (sn - .3) * .5) * smoothstep(.12, .6, gWx.y)); cov *= 1 - .75 * saturate(track) * smoothstep(.9, .6, q); } if (IS(K_MODEL)) cov *= .35; if (IS(K_FOLIAGE)) cov *= .75; s.alb = lerp(s.alb, float3(.80, .86, .95), cov); s.rough = lerp(s.rough, .85, cov); s.metal *= 1 - cov; s.coat *= 1 - cov; s.emis *= 1 - cov * .7; }
    }
    }
    float3 c = shade(s, i.wp, px, ssao); if (page || gFog2.z > .5) return float4(c, 0); c += s.alb * gWx.z * float3(.55, .6, .8) * (.5 + .5 * saturate(s.n.y)); return float4(fog(c, i.wp), saturate(dot(s.emis, .333) * 1.4 - .12));
}

#define FAMILY(name, mask) float4 name(VOut i, bool front : SV_IsFrontFace) : SV_TARGET { return surface(i, front, mask); }
FAMILY(psMainGround, BIT(K_ROAD) | BIT(K_BELT) | BIT(K_VERGE) | BIT(K_GROUND))
FAMILY(psMainScene, BIT(K_SCENE) | BIT(K_FOLIAGE) | BIT(K_POP))
FAMILY(psMainKart, BIT(K_MODEL))
FAMILY(psMainPaper, BIT(K_PROAD) | BIT(K_PSEA) | BIT(K_PAGE))
FAMILY(psMainPlain, BIT(K_LIT) | BIT(K_BOARD) | BIT(K_CLOUD) | BIT(K_RIDGE) | BIT(K_GLOW) | BIT(K_GRASS) | BIT(K_LEAF) | BIT(K_LAVA))

// ---------------------------------------------------------------- see-through things
float4 clear_(VOut i, bool front, const uint MASK) {
    int k = int(i.misc.x + .5); float3 n = normalize(i.n); if (!front) n = -n; float3 v = normalize(gCam.xyz - i.wp); float nv = saturate(dot(n, v)); float3 alb = i.tone.rgb * i.tone.rgb * i.tint.rgb; float t = gCam.w;
    if (IS(K_PAD)) { float c = frac(i.uv.y * 3. - abs(i.uv.x - .5) * 1.6 - t * 2.2), b = smoothstep(.42, .5, c) * (1 - smoothstep(.92, 1., c)); float3 q = lerp(float3(.01, .16, .5), float3(.15, 1.3, 1.05), b); float e = smoothstep(0., .05, i.uv.x) * smoothstep(1., .95, i.uv.x); return float4(fog(lerp(float3(1.6, 1.6, 1.6), q * 1.9, e), i.wp), .95); }
    if (IS(K_PUDDLE)) { float2 q = i.uv.xy * 2 - 1; float rr = length(q) + (fbm(i.wp.xz * .9) - .5) * .55; rr /= .42 + .58 * saturate(gSkyC.w * 1.3); float a = smoothstep(.95, .8, rr) * saturate(gSkyC.w * 1.8 - .25); /* puddles fill from the middle and dry back to it */ if (a < .01) return 0; float3 n2 = float3(0, 1, 0); float2 rip = 0; [unroll] for (int z = 0; z < 2; z++) { float2 c = i.wp.xz * (1.6 + z * .7) + z * 5.3, ce = floor(c); float ph = frac(t * 1.3 + hash1(ce + 3.1)); float2 dl = frac(c) - .5 - (hash2(ce) - .5) * .5; float d = length(dl); rip += dl / max(d, .02) * sin((d - ph * .5) * 40.) * smoothstep(.12, 0., abs(d - ph * .5)) * (1 - ph) * gWx.x; } n2 = normalize(float3(rip.x * .25, 1, rip.y * .25)); float3 r = reflect(-v, n2); float fr = .04 + .96 * pow(1 - saturate(dot(n2, v)), 5); float3 c = looking(r, .04, i.wp, n2, i.pos.xy) * (.25 + .75 * fr) + gSunCol.rgb * gSun.w * pow(saturate(dot(r, gSun.xyz)), 300) * 3 * (1 - gWx.w); [loop] for (int j = 0; j < int(gFog2.w); j++) { float3 l = gL[j].pos.xyz - i.wp; float d = length(l), R = gL[j].pos.w * 1.6; if (d < R) c += gL[j].col.rgb * pow(saturate(dot(r, l / d)), 60) * (1 - d / R) * .8; } return float4(fog(c, i.wp) * a, a * .86); }
    if (IS(K_POOL)) { float d = max(0., 1. - length(i.uv.xy - .5) * 2.); return float4(float3(1., .34, .1) * d * d * .35, 0); }
    if (IS(K_SIGN)) { float4 q = gTex.Sample(gTex_sampler, float3(i.uv.xy, i.misc.y)); return float4(q.rgb * 1.5 * q.a, q.a); }
    if ((MASK & 1u) != 0 && k == K_BLAST) { // everything that flashes. misc.w: 0 fire, 1 shock ring, 2 soft glow, 3 scorched road, 4 snow and wool, 5 ring on the road, 6 slow time, 7 its clock face. tint.a = how far along, misc.z = a seed
        int m = int(i.misc.w + .5); float u = i.tint.a, sd = i.misc.z; float3 col = i.tint.rgb; float2 q = i.uv.xy * 2 - 1; float r = length(q), an = atan2(q.y, q.x); nv = abs(dot(normalize(i.n), v)); // either side of these shapes counts as facing you
        if (m == 0 || m == 2 || m == 4) if (dot(i.n, v) < 0) return 0; // only the near side, so the far side never shows through
        if (m == 0 || m == 4) { float3 d = normalize(i.n); float3 w1 = d * 2.7 + float3(sd, sd * 1.7 - t * 1.6, -sd), w2 = w1 * 2.3 + 4, w3 = w1 * 5.1 - 7; float f = saturate(.5 + .30 * dot(sin(w1), cos(w1.yzx)) + .17 * dot(sin(w2), cos(w2.zxy)) + .10 * dot(sin(w3), cos(w3.yzx))); float dens = f * .85 + nv * .36, th = lerp(-.05, 1.0, pow(u, 1.5)), a = smoothstep(th, th + .16, dens) * smoothstep(.02, .42, nv + (f - .42) * 1.1); if (a < .004) return 0;
            float heat = saturate((dens - th) * 1.7 * (1 - u * .55) + (1 - u) * .35 - .12), h2 = smoothstep(.35, .95, heat); float3 smoke = (m == 4 ? lerp(col, 1, .6) : float3(.085, .07, .07)) * (gHemiA.rgb * 1.3 + gSunCol.rgb * gSun.w * .4 * saturate(dot(n, gSun.xyz) * .5 + .5)); float3 fire = m == 4 ? lerp(col * .55, lerp(col, 1, .7) * 1.35, saturate(f * 1.3 - .1)) : col * (1.0 + 1.3 * smoothstep(.12, .6, heat)) * (.55 + f) + float3(1, .56, .16) * 2.6 * h2 * h2 * smoothstep(.30, .62, f); float3 c = lerp(smoke, fire, m == 4 ? smoothstep(.2, .7, heat) : smoothstep(.10, .34, heat)); a *= saturate((1 - u) * 3.2) * .97; return float4(fog(c, i.wp) * a, a); }
        if (m == 8) { float id = floor(i.uv.y * .5), w = abs(frac(i.uv.y * .5) * 2 - 1), x = i.uv.x, ph = hash1(float2(id * 7.1 + 1.3, sd)); float run = frac(x * 1.15 - t * (2.1 + ph * .8) + ph * 5.), gust = smoothstep(0., .32, run) * smoothstep(1., .55, run); float a = 1.35 * gust * smoothstep(1., .1, w) * smoothstep(0., .14, x) * smoothstep(1., .45, x) * u * (.7 + .5 * vnoise(float2(x * 9 - t * 6, id * 3.7))); return float4(lerp(col, 1.15, gust * (1 - w)) * a, a * .55); } // the wind of somebody else's wake, streaming over a kart
        if (m == 1) { float w = lerp(.30, .07, u), e = smoothstep(1 - w, 1 - w * .35, r) * smoothstep(1, .985, r), g = smoothstep(.2, 1, r) * step(r, 1) * .16; float k2 = (e * 3.4 + g) * pow(1 - u, 1.25) * sd; return float4((col * 1.1 + e * .10) * k2 * .8, k2 * .16); }
        if (m == 2) { float g = pow(nv, 2.6) * (1 - u); return float4(col * g * 1.15, 0); }
        if (m == 3) { float nz = fbm(q * 3 + sd), a = smoothstep(1, .35, r + (nz - .45) * .75) * .78 * smoothstep(1, .55, u); float em = smoothstep(.55, .3, r + nz * .3) * saturate(1 - u * 5); return float4(float3(.012, .010, .010) * a + float3(3, .55, .06) * em * nz, a); }
        if (m == 5) { float e = smoothstep(.70, .80, r) * smoothstep(1, .90, r), dash = .55 + .45 * smoothstep(-.2, .2, sin(an * 6 + sd * 2.4)), g = smoothstep(1, .1, r) * .22; float a = (e * dash + g) * u; return float4(fog(col * 2.4, i.wp) * a, a * .55); }
        if (m == 6) { float3 d = normalize(i.wp - float3(0, 0, 0)); float rim = pow(1 - nv, 2.2); float2 h = i.uv.xy * float2(26, 13); float ban = smoothstep(.93, 1, sin(h.y * 3.14159 * 2 + t * .7)) + smoothstep(.95, 1, sin(h.x * 6.28318 * .5 + (frac(floor(h.y) * .5) > .1 ? 0 : 1.57))); float sw = vnoise(i.uv.xy * float2(14, 9) + float2(t * .22, -t * .16)); float a = (.09 + rim * .55 + ban * .14 * (.4 + sw) + .12 * smoothstep(.62, .9, sw)) * u; float3 c = lerp(col, float3(.35, .9, 1), saturate(rim * .7 + sw * .3)) * (1.1 + rim * 2.2 + ban * .8); return float4(fog(c, i.wp) * a, a * .55); }
        if (m == 7) { float deg = frac(an / 6.28318 * 12 + .5) - .5, tick = smoothstep(.10, .04, abs(deg) * r) * smoothstep(.74, .78, r) * smoothstep(.93, .90, r), edge = smoothstep(.93, .955, r) * smoothstep(1, .985, r); float a1 = sd * .35, a2 = sd * .06; float2 v1 = float2(cos(a1), sin(a1)), v2 = float2(cos(a2), sin(a2)); float l1 = dot(q, v1), w1 = abs(q.x * v1.y - q.y * v1.x), l2 = dot(q, v2), w2 = abs(q.x * v2.y - q.y * v2.x); float hand = smoothstep(.022, .012, w1) * step(-.08, l1) * step(l1, .74) + smoothstep(.034, .022, w2) * step(-.08, l2) * step(l2, .48); float a = saturate(edge + tick + hand + .16 * step(r, 1)) * u; return float4(fog(col * (1.2 + 2.2 * saturate(edge + tick + hand)), i.wp) * a, a * .5); }
        return 0; }
    if (IS(K_FALL)) { // whatever pours here: streaks that stretch as they drop, foam where they start and land. uv.y = how far down, or how far out in the pool
        bool pool = n.y > .8 && i.uv.y >= 0 && abs(i.n.y) > .95; float em = i.misc.z; float3 col = i.tint.rgb; float2 u; float f, a;
        if (pool) { float r = i.uv.y; float w = sin(r * 26 - t * 6 + vnoise(i.wp.xz * .8) * 5) * .5 + .5, m = fbm(i.wp.xz * 1.3 + float2(t * .3, -t * .2)); f = smoothstep(.45, .05, r) * (.45 + .5 * w) + .25 * smoothstep(.62, .75, m); a = lerp(.86, .55, r) * smoothstep(1, .93, r); n = normalize(float3((m - .5) * .5, 1, (w - .5) * .22)); }
        else { float s = i.uv.y; u = float2(i.uv.x * 7 + .4 * sin(s * 9), s * (3.2 + 2.4 * s) - t * 1.25); f = vnoise(u * float2(1.4, 1)) * .55 + vnoise(u * float2(3.6, 2.2) + 7) * .45; f = smoothstep(.34, .78, f + .35 * smoothstep(.72, 1, s) + .15 * smoothstep(.22, .10, s)); a = lerp(.55, .97, f) * smoothstep(0, .10, i.uv.x) * smoothstep(1, .90, i.uv.x) * smoothstep(0, .05, s) ; n = normalize(n + float3((f - .5) * .7, .2, 0)); }
        if (em > .3) { float3 hot = lerp(col * float3(.9, .5, .4), col * 1.6 + float3(.5, .45, .1) * col.r, f) * (1.4 + 3.4 * em * f); if (em > .9) hot = lerp(float3(.09, .02, .012), hot * float3(1.6, 1.5, 1.2), smoothstep(.05, .55, f + .22)); return float4(fog(hot, i.wp) * max(a, .9 * step(.9, em)), max(a, .97 * step(.9, em))); }
        float l = saturate(dot(n, gSun.xyz) * .5 + .5), thk; float sh = shadow(i.wp, n, i.pos.xy, thk); float3 li = gSunCol.rgb * gSun.w * l * lerp(.25, 1, sh) * .62 + gHemiA.rgb; float3 c = lerp(col * .30, lerp(col, 1, .72), f) * li; float fr = .03 + .97 * pow(1 - nv, 5); c = lerp(c, envSpec(reflect(-v, n), .2), fr * .6) + pow(saturate(dot(n, normalize(v + gSun.xyz))), 90) * gSunCol.rgb * gSun.w * sh * .5; [loop] for (int j = 0; j < int(gFog2.w); j++) { float3 q = gL[j].pos.xyz - i.wp; float d2 = dot(q, q), R = gL[j].pos.w; if (d2 < R * R) { float at = 1 - d2 / (R * R); c += col * gL[j].col.rgb * at * at / (1 + d2 * .06) * .5; } } return float4(fog(c, i.wp) * a, a); }
    if (IS(K_JET)) { float y = i.uv.y, x = abs(i.uv.x - .5) * 2; float2 q = float2(i.wp.x + i.wp.z, i.wp.y) * .55; float f = vnoise(float2(q.x * 1.6, q.y * 1.2 - t * 8)) * .6 + vnoise(float2(q.x * 4.1 + 7, q.y * 2.6 - t * 13)) * .4; float a = smoothstep(1.0, .25, y * 1.05 + f * .6 - .16) * smoothstep(0, .08, y) * pow(nv, .8) * i.tint.a; float3 c = lerp(float3(2.6, .22, .02), float3(7.5, 3.0, .5), smoothstep(.35, 1.0, f + (1 - y) * .55)); return float4(c * a, a * .35); }
    if (IS(K_SWIRL)) { float2 p = i.uv.xy * 2 - 1; float r = length(p); if (r > 1) return 0; float an = atan2(p.y, p.x), f = fbm(float2(an * 1.3 + t, r * 5 - t * 1.7)), s1 = sin(an * 3 + r * 9 - t * 5) * .5 + .5; float3 c = lerp(float3(.22, .02, .75), i.tint.rgb * 2.4, s1 * (.3 + f)) + float3(1.6, 1.3, 2.2) * smoothstep(.36, 0, r); float e = smoothstep(1, .84, r); return float4(c * e * 1.5, e * .82); }
    if (IS(K_OIL)) { float2 p = i.uv.xy; float an = atan2(p.y, p.x), r = length(p), sd = i.tint.r * 40, e = (.84 + .08 * sin(an * 3 + sd) + .05 * sin(an * 5 + sd * 2)) * i.tint.a; if (r > e) return 0; float q = r / max(e, .01), w = sin(q * 13 + sin(an * 2 + sd + t * .4) * 1.8 + t * .7); float3 rb = .5 + .5 * cos(6.283 * (w * .22 + q * .6 + float3(0, .33, .67))), nn = normalize(float3(sin(p.x * 5 + t) * .05, 1, cos(p.y * 5 - t) * .05)); float3 c = float3(.012, .009, .02) + rb * .16 * smoothstep(.15, .95, q) * (.55 + .45 * w) + envSpec(reflect(-v, nn), .05) * (.10 + .8 * pow(1 - saturate(dot(nn, v)), 4)); float a = smoothstep(1, .9, q) * .96; return float4(c * a, a); }
    if (IS(K_SKID)) { float age = t - i.tint.a; if (age < -1) age += 3600; float a = .46 * smoothstep(10, 3, age) * smoothstep(0, .25, i.uv.x) * smoothstep(1, .75, i.uv.x) * (.7 + .3 * vnoise(i.wp.xz * 9)); return float4(i.tint.rgb * a, a); }
    if (IS(K_FLAME)) { float u = saturate(-i.uv.z); float f = vnoise(float2(i.wp.x * 7. + i.wp.z * 7., i.wp.y * 7. - t * 30.)); return float4(alb * (5. - 3.2 * u) * (.55 + .7 * f) * i.tint.a * pow(nv, .7), 0); }
    if (IS(K_BUBBLE)) { float f = pow(1 - nv, 2.2); float3 film = .5 + .5 * cos(6.283 * (float3(0, .33, .67) + nv * 1.7 + vnoise(i.wp.xy * 1.4 + t) * .6)); float3 r = min(envSpec(reflect(-v, n), .2), 1.4); float3 c = r * (.06 + .6 * f) + film * f * .7 + pow(saturate(dot(n, normalize(v + gSun.xyz))), 240) * gSunCol.rgb * 8; return float4(c, saturate(.07 + .5 * f)); }
    if (IS(K_SEA)) {
        float2 p = i.wp.xz; float e = .35; bool fl = i.misc.w > 4.5; float h0 = fl ? 0 : seaH(p, t); float3 sn = fl ? normalize(i.n) : normalize(float3(h0 - seaH(p + float2(e, 0), t), e, h0 - seaH(p + float2(0, e), t))); float dist = distance(i.wp, gCam.xyz), nr = saturate(1 - dist / 160.); float2 q = p * .9 + t * float2(.5, .3), q2 = p * 2.3 - t * float2(.4, .7); float e2 = .12; float a = vnoise(q) + .5 * vnoise(q2), ax = vnoise(q + float2(e2, 0)) + .5 * vnoise(q2 + float2(e2 * 2.5, 0)), az = vnoise(q + float2(0, e2)) + .5 * vnoise(q2 + float2(0, e2 * 2.5)); sn = normalize(sn + float3(a - ax, 0, a - az) * (.25 + .75 * nr));
        float zb = gDepth.SampleLevel(gDepth_sampler, i.pos.xy * gScreen.zw, 0).r; float zl = gProj.z / max(zb, 1e-5), zs = gProj.z / i.pos.z; float dep = max(0, zl - zs) * saturate(v.y * 1.5 + .1);
        float fr = .03 + .97 * pow(1 - saturate(dot(sn, v)), 5); float3 deep = float3(.003, .085, .15), shal = float3(.03, .42, .42); if (fl) { deep = i.tint.rgb * .34; shal = i.tint.rgb * .8; dep *= 4; } float3 c = lerp(shal, deep, 1 - exp(-dep * .28)) * (.6 + .5 * gSun.w * .3); c += float3(.02, .22, .2) * saturate(h0 * 1.6 + .2) * nr; float thk; float sh = shadow(i.wp, float3(0, 1, 0), i.pos.xy, thk); c *= .55 + .45 * sh; float3 r = reflect(-v, sn); r.y = abs(r.y); float3 mn = normalize(float3(sn.x, 1.6, sn.z)); c = lerp(c, looking(r, .05, float3(p.x, gMir.x, p.y), mn, i.pos.xy), saturate(fr * 1.05)); float3 hv = normalize(v + gSun.xyz); c += gSunCol.rgb * gSun.w * sh * (pow(saturate(dot(sn, hv)), 420) * 9. + pow(saturate(dot(sn, hv)), 60) * .3);
        if (fl) { float sw = fbm(p * .22 + float2(t * .07, -t * .05) + fbm(p * .5 - t * .06) * .9); c *= .5 + 1.0 * sw; c += i.tint.rgb * i.misc.z * (.25 * sw + 1.5 * pow(smoothstep(.38, .72, sw), 2)); } float shore = 1 - smoothstep(0., fl ? .8 : 1.5, dep), wave = sin(dep * 5.5 - t * 1.8 + vnoise(p * .5) * 4.) * .5 + .5; float foam = saturate(shore * (.45 + .75 * wave) * (.4 + fbm(p * 1.7 + t * .2)) * 1.35 + .45 * smoothstep(.34, .46, h0) * smoothstep(.45, .75, fbm(p * .9 + t * .15)) * .7); c = lerp(c, float3(1.05, 1.1, 1.1) * (.45 + .55 * sh), foam); float al = saturate(.10 + (1 - exp(-dep * .42)) * .95 + foam + fr); return float4(fog(c, i.wp), al);
    }
    if (IS(K_GLASS) && i.tint.a < .02 && i.tint.a > 0) { float far = saturate(1 - i.uv.x); return float4(alb * i.misc.z * pow(nv, 1.6) * far * far * 2.2, 0); } // the lighthouse's beam
    if (!(MASK & BIT(K_GLASS))) return 0;
    if (i.misc.z < -.5) { float f0 = pow(1 - nv, 2); return float4(alb * gHemiA.rgb * (.05 + f0 * .16), .02 + .07 * f0); } // a kart blocking the view
    float f = pow(1 - nv, 3); float3 h = normalize(v + gSun.xyz); float3 c = alb * (gHemiA.rgb * .6 + gSunCol.rgb * gSun.w * .35 * saturate(dot(n, gSun.xyz) * .5 + .5)) + envSpec(reflect(-v, n), .08) * (.05 + .6 * f) + gSunCol.rgb * pow(saturate(dot(n, h)), 180) * 4; return float4(c + alb * i.misc.z, saturate(i.tint.a + f * .35));
}

// ---------------------------------------------------------------- full-screen passes
#define CLEAR(name, mask) float4 name(VOut i, bool front : SV_IsFrontFace) : SV_TARGET { return clear_(i, front, mask); }
CLEAR(psGlass, BIT(K_GLASS) | BIT(K_BUBBLE) | BIT(K_OIL))
CLEAR(psGlassWater, BIT(K_SEA) | BIT(K_PUDDLE) | BIT(K_FALL))
CLEAR(psGlassFlash, BIT(K_PAD) | BIT(K_POOL) | BIT(K_SIGN) | BIT(K_JET) | BIT(K_SWIRL) | BIT(K_SKID) | BIT(K_FLAME))
CLEAR(psGlassBlast, 1u)
struct FOut { float4 pos : SV_POSITION; float2 uv : UV0; };
FOut vsFull(uint id : SV_VertexID) { FOut o; float2 u = float2((id << 1) & 2, id & 2); o.uv = u; o.pos = float4(u * float2(2, -2) + float2(-1, 1), 0, 1); return o; }
void psNone() {}
float3 dirOf(float2 px) { float2 u = (px - gRect.xy) / gRect.zw; float4 a = mul(gInvVP, float4(u.x * 2 - 1, 1 - u.y * 2, .5, 1)); return normalize(a.xyz / a.w - gCam.xyz); }
float4 psSky(FOut i) : SV_TARGET { float3 d = dirOf(i.pos.xy); float3 c = sky(d, 1); if (gHemiB.w > 9.5) return float4(lerp(c, gFog.rgb, .10) + gWx.z * float3(.5, .55, .75) * .5, saturate((max(c.r, c.b) - 1.9) * .25)); if (gSkyB.w < .5) c = lerp(c, gFog.rgb, (1 - smoothstep(-.02, .10, d.y)) * (gHemiB.w > 6.5 && gHemiB.w < 7.5 ? .25 : .7)); return float4(c, 0); }
Texture2DMS<float> gDepthMS;
float psDepthResolve(FOut i) : SV_TARGET { return gDepthMS.Load(int2(i.pos.xy), 0); }
Texture2DMS<float4> gColorMS;
#ifndef SAMPLES
#define SAMPLES 4
#endif
float4 psResolve(FOut i) : SV_TARGET { float4 s = 0; float w = 0; [unroll] for (int k = 0; k < SAMPLES; k++) { float4 c = gColorMS.Load(int2(i.pos.xy), k); c = min(max(c, 0.), 60.); float q = 1. / (1. + max(c.r, max(c.g, c.b))); s += c * q; w += q; } return s / w; }
// ambient occlusion from the depth picture, half size
float3 posAt(float2 uv) { uv = (floor(uv * gScreen.xy) + .5) * gScreen.zw; /* always the middle of a pixel: on the line between two, which one is read is a coin toss, and far floors came out streaked */ float z = gDepth.SampleLevel(gDepth_sampler, uv, 0).r; float l = gProj.z / max(z, 1e-6); float2 u = (uv * gScreen.xy - gRect.xy) / gRect.zw; return float3((u.x * 2 - 1) / gProj.x, (1 - u.y * 2) / gProj.y, 1) * l; }
float4 psAO(FOut i) : SV_TARGET { // how much sky each spot can see, found by walking outwards both ways along a few lines to the highest thing in view
    float2 uv = (floor(i.pos.xy) * 2 + .5) * gScreen.zw; float3 p = posAt(uv); if (p.z > 170) return 1; float2 t = gScreen.zw * 2; float3 r = posAt(uv + float2(t.x, 0)) - p, l = p - posAt(uv - float2(t.x, 0)), d = posAt(uv + float2(0, t.y)) - p, u = p - posAt(uv - float2(0, t.y)); float2 e0 = uv * gScreen.xy - gRect.xy, e1 = gRect.zw - e0; float3 dx = e0.x < 2.6 || (e1.x > 2.6 && abs(r.z) < abs(l.z)) ? r : l, dy = e0.y < 2.6 || (e1.y > 2.6 && abs(d.z) < abs(u.z)) ? d : u; float3 n = normalize(cross(dy, dx)); if (n.z > 0) n = -n; float3 v = normalize(-p);
    float R = 2.4 + p.z * .03; float rs = min(R * gProj.y * gRect.w * .5 / p.z, gRect.w * .22); if (rs < 3) return 1; float j = ign(i.pos.xy), j2 = frac(j * 7.31 + .37), vis = 0; const int SL = gMir.w > 2.4 ? 5 : gMir.w > 1.4 ? 3 : 2, ST = gMir.w > 2.4 ? 7 : 5;
    [loop] for (int q = 0; q < SL; q++) { float a = (q + j) / SL * PI; float2 o = float2(cos(a), sin(a)); float3 d3 = float3(o.x, -o.y, 0), ax = normalize(cross(d3, v)), pn = n - ax * dot(n, ax), ort = d3 - v * dot(d3, v); float pl = max(length(pn), 1e-4), cn = clamp(dot(pn, v) / pl, -1, 1), N = sign(dot(ort, pn)) * acos(cn); float2 hz = -1; 
        [loop] for (int e = 0; e < 2; e++) [loop] for (int k = 0; k < ST; k++) { float f = (k + j2 + .15) / ST; f *= f; float2 q2 = uv + o * (e ? 1 : -1) * max(f * rs, 1.5 + k) * gScreen.zw, pq = q2 * gScreen.xy; if (any(pq < gRect.xy) || any(pq > gRect.xy + gRect.zw)) break; float3 s = posAt(q2) - p; float L = length(s), c = dot(s, v) / max(L, 1e-4); c = clamp(lerp(c, -1, saturate(L * L / (R * R) * 1.2 - .2)), -.9999, .9999); if (e) hz.y = max(hz.y, c); else hz.x = max(hz.x, c); }
        float h0 = N + max(-acos(hz.x) - N, -PI / 2), h1 = N + min(acos(hz.y) - N, PI / 2); vis += pl * ((cn + 2 * h0 * sin(N) - cos(2 * h0 - N)) + (cn + 2 * h1 * sin(N) - cos(2 * h1 - N))) * .25; }
    float ao = vis / SL; ao = ao > 0 ? saturate(ao) : 1; ao = pow(ao, 1.25); return lerp(ao, 1, smoothstep(90, 170, p.z));
}
Texture2D gSrc; SamplerState gSrc_sampler; Texture2D gBloom; SamplerState gBloom_sampler; Texture2D gShaft; SamplerState gShaft_sampler;
float4 psBlurAO(FOut i) : SV_TARGET { float2 t = gP.xy; float s = 0, w = 0; float z0 = gDepth.SampleLevel(gDepth_sampler, i.pos.xy * gP.xy, 0).r; for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { float2 u = (i.pos.xy + float2(x, y) + .5) * t; float z = gDepth.SampleLevel(gDepth_sampler, u, 0).r; float q = saturate(1 - abs(z - z0) / max(z0, 1e-6) * 12.) + .001; s += gSrc.SampleLevel(gSrc_sampler, u, 0).r * q; w += q; } return s / w; }
/** The first halving also decides what glows: anything giving off light of its own goes in whole, whatever its colour; things that merely reflect
    have to be dazzling, so snow, paper and white walls stay crisp. Very bright specks are held back so they don't flicker. */
float2 inUse(float2 u) { return clamp(u, gP.xy * .5, gQ.xy - gP.xy * .5); } // gQ.xy = how much of the picture read from is in use
float4 psGlow(FOut i) : SV_TARGET {
    float2 u = i.uv * gQ.xy, t = gP.xy; float3 a = 0; float w = 0; [unroll] for (int k = 0; k < 5; k++) { float2 o = k == 4 ? 0 : float2(k & 1 ? 1 : -1, k & 2 ? 1 : -1); float4 c = gSrc.SampleLevel(gSrc_sampler, inUse(u + o * t), 0); float l = max(c.r, max(c.g, c.b)), e = saturate(c.a); float3 g = c.rgb * max(e * gP.w, smoothstep(1.5, 4.2, l) * (1 - e) * .55); float q = 1 / (1 + max(g.r, max(g.g, g.b)) * .30); a += g * q; w += q; }
    return float4(min(a / w, 16.), 1);
}
float4 psDown(FOut i) : SV_TARGET { float2 u = i.uv * gQ.xy, t = gP.xy; float3 a = 0; float3 c = gSrc.SampleLevel(gSrc_sampler, u, 0).rgb; [unroll] for (int k = 0; k < 4; k++) { float2 o = float2(k & 1 ? 1 : -1, k & 2 ? 1 : -1); a += gSrc.SampleLevel(gSrc_sampler, inUse(u + o * t), 0).rgb; } a = a * .2 + c * .2; return float4(a, 1); }
float4 psUp(FOut i) : SV_TARGET { float2 u = i.uv * gQ.xy, t = gP.xy; float3 a = gSrc.SampleLevel(gSrc_sampler, u, 0).rgb * 4; const float2 o[8] = {float2(-1, 0), float2(1, 0), float2(0, -1), float2(0, 1), float2(-1, -1), float2(1, -1), float2(-1, 1), float2(1, 1)}; [unroll] for (int k = 0; k < 8; k++) a += gSrc.SampleLevel(gSrc_sampler, inUse(u + o[k] * t), 0).rgb * (k < 4 ? 2 : 1); return float4(a / 16. * gP.z, 1); }
// sun shafts: smear the bright sky away from the sun
float4 psShaft(FOut i) : SV_TARGET { float2 px = i.uv * gScreen.xy; if (gFx.z <= 0 || any(px < gRect.xy) || any(px > gRect.xy + gRect.zw)) return 0; float2 u = i.uv, d = (gFx.xy - u) / 40. * .75; float j = hash1(i.pos.xy); u += d * j; float s = 0, w = 1; [loop] for (int k = 0; k < 40; k++) { float z = gDepth.SampleLevel(gDepth_sampler, u, 0).r; float2 q = (u - gFx.xy) * float2(gScreen.x / gScreen.y, 1); s += (z <= 1e-5 ? 1 : 0) * exp(-dot(q, q) * 7.) * w; w *= .965; u += d; } return s / 40.; }
float3 film(float3 x) { x *= .92; float3 a = x * (2.51 * x + .03), b = x * (2.43 * x + .59) + .14; return saturate(a / b); }
float4 psFinal(FOut i) : SV_TARGET {
    float2 px = i.pos.xy, u = (px - gRect.xy) / gRect.zw, uv = min(px * gScreen.zw, gMir.xy), c0 = u - float2(.5, .52); float r = length(c0 * float2(gRect.z / gRect.w, 1)); float3 c = gSrc.SampleLevel(gSrc_sampler, uv, 0).rgb;
    { float3 a = gSrc.SampleLevel(gSrc_sampler, uv + float2(gMir.z, 0), 0).rgb, b = gSrc.SampleLevel(gSrc_sampler, uv - float2(gMir.z, 0), 0).rgb, e = gSrc.SampleLevel(gSrc_sampler, uv + float2(0, gMir.w), 0).rgb, f = gSrc.SampleLevel(gSrc_sampler, uv - float2(0, gMir.w), 0).rgb; float3 lo = min(c, min(min(a, b), min(e, f))), hi = max(c, max(max(a, b), max(e, f))); c = clamp(c + (c - (a + b + e + f) * .25) * gP.y, lo, hi); } // a touch of crispness, never beyond what is already next to it, so no halos
    if (gProj.w > .01) { float k = gProj.w * smoothstep(.16, .8, r); if (k > .003) { float j = hash1(px); float3 a = c; [loop] for (int q = 1; q < 9; q++) { float2 v = u - c0 * k * .1 * (q + j - .5) / 8.; a += gSrc.SampleLevel(gSrc_sampler, (saturate(v) * gRect.zw + gRect.xy) * gScreen.zw, 0).rgb; } c = a / 9.; } }
    c += gBloom.SampleLevel(gBloom_sampler, uv, 0).rgb * gP.x; c += gShaft.SampleLevel(gShaft_sampler, uv, 0).r * gSunCol.rgb * gFx.z; c *= gSkyA.w; float3 o = film(c * .78); float l = dot(o, float3(.2126, .7152, .0722)); o = lerp(l, o, 1.17); o = lerp(o, o * o * (3 - 2 * o), .16); o *= 1 - .24 * smoothstep(.55, 1.15, r); o = saturate(o); o = o <= .0031308 ? o * 12.92 : 1.055 * pow(abs(o), 1 / 2.4) - .055; o += (hash1(px + frac(gCam.w)) - .5) / 255.; o = lerp(o, gQ.rgb, gQ.w); return float4(o, 1);
}

// ---------------------------------------------------------------- fog you can see light in: walk out from the eye, asking at every step what the sun and the lamps are doing there
float4 psVol(FOut i) : SV_TARGET {
    float2 px = i.pos.xy * 2; float z = gDepth.SampleLevel(gDepth_sampler, px * gScreen.zw, 0).r; float3 d = dirOf(px); float cz = -dot(float3(gView[2][0], gView[2][1], gView[2][2]), d); float L = min(z <= 1e-6 ? 1e4 : gProj.z / z / max(cz, .1), 150.); const int N = gMir.w > 2.9 ? 30 : gMir.w > 1.9 ? 22 : 12; float jt = frac(ign(i.pos.xy)), T = 1, prev = 0; float3 c = 0; float cs = dot(d, gSun.xyz);
    float g = .62, ph = (1 - g * g) / pow(abs(1 + g * g - 2 * g * cs), 1.5) * .30 + .22; float3 sun = gSunCol.rgb * gSun.w * ph * (gSkyB.w > .5 ? 1.3 : 1.), amb = lerp(gFog.rgb, gSkyB.rgb, .35) * (gSkyB.w > .5 ? .6 : 1); float mist = gFog2.y * (gSkyB.w > .5 ? .013 : .022) + gWx.x * .0016;
    [loop] for (int k = 0; k < N; k++) { float f = (k + jt) / N; float t = L * f * f, dt = max(t - prev, .001); prev = t; float3 p = gCam.xyz + d * t; float hgt = exp(-max(0, p.y - gFx.w) * .075); float3 q = p * .055 + float3(gCam.w * .12 + gWx2.x * gCam.w * .02, 0, gCam.w * .05); float no = vnoise(q.xz + q.y * .7) * .65 + vnoise(q.xz * 2.7 - q.y * 1.9) * .35; float s = mist * (.12 + hgt) * lerp(1, .25 + 1.5 * no * no * 1.9, saturate(1.2 - t / 120.)); if (gMir.z > -1e3 && p.y < gMir.z) s = 0;
        float3 li = sun * shadow1(p) + amb; [loop] for (int j = 0; j < min(int(gFog2.w), 10); j++) { float3 l = gL[j].pos.xyz - p; float d2 = dot(l, l), R = gL[j].pos.w; if (d2 < R * R) { float at = 1 - d2 / (R * R); li += gL[j].col.rgb * at * at / (1 + d2 * .06) * .2; } } if (t < 90) { float3 gd; li += lamplight(p, gd) * .20; }
        float a = exp(-s * dt); c += T * (1 - a) * li; T *= a; }
    return float4(c, 1 - T);
}
float4 psVolMix(FOut i) : SV_TARGET { float2 px = i.pos.xy * .5; float2 dim = gScreen.xy * .5; float z0 = gDepth.SampleLevel(gDepth_sampler, i.pos.xy * gScreen.zw, 0).r, w = 0; float4 s = 0; [unroll] for (int y = -2; y < 2; y++) [unroll] for (int x = -2; x < 2; x++) { float2 u = (floor(px) + float2(x, y) + 1.) / dim; u = clamp(u, (gRect.xy + 1) * gScreen.zw, (gRect.xy + gRect.zw - 1) * gScreen.zw); float z = gDepth.SampleLevel(gDepth_sampler, u, 0).r; float q = saturate(1 - abs(z - z0) / max(max(z0, z), 1e-6) * 5.) + .002; s += gVol.SampleLevel(gVol_sampler, u, 0) * q; w += q; } return s / w; }

// ---------------------------------------------------------------- the mirrored scene, drawn plainly: it is only ever seen in ripples and wet tarmac
float4 psMirror(VOut i) : SV_TARGET {
    int k = int(i.misc.x + .5); if (k <= K_VERGE || k == K_BELT || k == K_PROAD || k == K_SCENE) clip(i.uv.z); clip(i.wp.y - gMir.x - (gMir.z > -1e3 ? -.05 : .10)); float3 n = normalize(i.n), v = normalize(gCam.xyz - i.wp); float3 a = i.tone.rgb * i.tone.rgb; int m = int(i.fin.w * 255. + .5); bool sc = k == K_SCENE || k == K_FOLIAGE;
    if (k == K_PSEA) discard; if (k == K_POP || (m >= 16 && m < 24)) { if (m == 18) a *= i.tint.rgb; else if (m == 19) a *= lerp(i.tint.rgb, 1, .45); a = washed(a, i.wp); if (m == 17) return float4(fog(a * (gHemiA.rgb + lanterns(i.wp) * 2.2), i.wp), 1); } else if (k == K_PROAD) a = washed(float3(.72, .57, .39), i.wp); else if (sc) { float lo = min(i.tone.r, min(i.tone.g, i.tone.b)), hi = max(i.tone.r, max(i.tone.g, i.tone.b)); if (m != 4 && m != 7) a *= lerp(1, i.tint.rgb, saturate((lo - .6) * 6) * saturate(1.15 - (hi - lo) * 7)); } else a *= i.tint.rgb; if (k == K_ROAD || k == K_BELT) a = gTex.Sample(gTex_sampler, float3(i.uv.xy, i.misc.y)).rgb;
    if (k == K_LAVA) return float4(lava(i.wp).rgb, 1); if (k == K_GLOW || i.fin.y > .5) return float4(fog(a * 2.8, i.wp), 1); if (k == K_CLOUD) return float4(lerp(gSkyB.rgb, gSunCol.rgb * gSun.w * .4, .4), 1); float u = n.y * .5 + .5; float nl = saturate(dot(n, gSun.xyz)); float3 c = a * (gSunCol.rgb * gSun.w * nl * (k == K_RIDGE ? .8 : shadow1(i.wp + n * .1)) + lerp(gHemiB.rgb, gHemiA.rgb, u) * i.fin.z); if (k == K_RIDGE) return float4(lerp(c, gFog.rgb, .5), 1);
    [loop] for (int j = 0; j < int(gFog2.w); j++) { float3 l = gL[j].pos.xyz - i.wp; float d2 = dot(l, l), R = gL[j].pos.w; if (d2 < R * R) { float at = 1 - d2 / (R * R); c += a * gL[j].col.rgb * at * at / (1 + d2 * .06) * saturate(dot(n, l) / sqrt(d2) * .8 + .2); } }
    { float3 gd, gc = lamplight(i.wp + n * .7, gd); c += a * gc * saturate(dot(n, gd) * .6 + .4); } c += a * i.misc.z; return float4(fog(c, i.wp), 1);
}
float4 psMirrorSky(FOut i) : SV_TARGET { float3 d = dirOf(i.pos.xy); d.y = max(d.y, .004); return float4(sky(normalize(d), 1), 1); }

// ---------------------------------------------------------------- rain and snow: a box of drops that follows the camera, no memory needed
struct ROut { float4 pos : SV_POSITION; float2 uv : UV0; nointerpolation float2 k : KIND; float z : Z; };
ROut vsRain(uint id : SV_VertexID) {
    ROut o; uint n = id / 6, c = id % 6; float2 q = float2((c == 1 || c == 2 || c == 4) ? 1 : -1, (c == 2 || c == 4 || c == 5) ? 1 : -1); float3 h = float3(hash1(float2(n * .173, 1.7)), hash1(float2(n * .311, 7.3)), hash1(float2(n * .097, 3.9))); float mix = gWx2.y / max(gWx.x + gWx2.y, .001); bool sn = frac(h.x * 7.31) < mix; float3 B = float3(34, 20, 34); float t = gCam.w;
    float3 vel = sn ? float3(gWx2.x * .5 + sin(t * .9 + h.x * 40.) * .6, -2.6 - h.z * 1.6, cos(t * .7 + h.y * 40.) * .6) : float3(gWx2.x * 1.1, -21 - h.z * 7, 0); float3 fw = float3(-gView[2][0], 0, -gView[2][2]); float3 ce = gCam.xyz + fw * 11; float3 p = h * B + vel * t; p = ce + (frac((p - ce) / B) - .5) * B;
    float3 R = float3(gView[0][0], gView[0][1], gView[0][2]), U = float3(gView[1][0], gView[1][1], gView[1][2]); float3 w; if (sn) w = p + (R * q.x + U * q.y) * (.028 + .03 * h.y); else { float3 d = normalize(vel); float3 sd = normalize(cross(d, p - gCam.xyz)); w = p + sd * q.x * (gHemiB.w > 9.5 ? .017 : .009) + d * q.y * (.28 + .2 * h.x); }
    o.pos = mul(gVP, float4(w, 1)); o.uv = q; o.k = float2(sn ? 1 : 0, h.y); o.z = o.pos.w; return o;
}
float4 psRain(ROut i) : SV_TARGET { float near = saturate((i.z - .9) * .8) * saturate((26 - i.z) * .12); float3 li = gHemiA.rgb * .8 + gSunCol.rgb * gSun.w * .12 + gWx.z * .5; if (i.k.x > .5 && gGlC.w > .01) li = lerp(li, i.k.y > .9 ? float3(5, 1.3, .2) : li * float3(.24, .20, .21), gGlC.w); // ash, with an ember here and there
     float a = i.k.x > .5 ? smoothstep(1, .3, length(i.uv)) * .85 : saturate(1 - i.uv.x * i.uv.x) * saturate(1 - i.uv.y * i.uv.y) * .30; a *= near; return float4((i.k.x > .5 ? li * 1.25 : li * 1.1 + .10) * a, a * (i.k.x > .5 ? 1 : .3)); }

// ---------------------------------------------------------------- particles
struct PIn { float4 pos : ATTRIB0; float4 col : ATTRIB1; uint id : SV_VertexID; };
struct POut { float4 pos : SV_POSITION; float2 uv : UV0; float4 col : COL; float z : Z; };
POut vsPart(PIn v) { POut o; float2 q = float2(v.id & 1, v.id >> 1) * 2 - 1; float4 p = mul(gVP, float4(v.pos.xyz, 1)); p.xy += q * v.pos.w * .5 * float2(gProj.x, gProj.y); o.pos = p; o.uv = q; o.col = v.col; o.z = p.w; return o; }
float4 psPart(POut i) : SV_TARGET { float d = length(i.uv); float a = i.col.a * smoothstep(1., .35, d); float zb = gDepth.SampleLevel(gDepth_sampler, i.pos.xy * gScreen.zw, 0).r; float zl = gProj.z / max(zb, 1e-6); a *= saturate((zl - i.z) * 3.5 + .15) * saturate((i.z - .6) * 1.2); clip(a - .004); float hot = max(i.col.r, max(i.col.g, i.col.b)); float glow = smoothstep(1.05, 1.6, hot); float3 lit = i.col.rgb * lerp(max(gHemiA.rgb * .55 + gSunCol.rgb * gSun.w * .3 * (.7 - .3 * i.uv.y), .42), 1.15, glow); return float4(lit * a, a * (1 - glow * .85)); }

// ---------------------------------------------------------------- interface: rounded boxes, text, pictures
struct UIn { float4 p : ATTRIB0; float4 c : ATTRIB1; float4 a : ATTRIB2; float4 b : ATTRIB3; };
struct UOut { float4 pos : SV_POSITION; float2 uv : UV0; float4 c : COL; nointerpolation float4 a : PA; nointerpolation float4 b : PB; };
UOut vsUI(UIn v) { UOut o; o.pos = float4(v.p.x * 2 - 1, 1 - v.p.y * 2, 0, 1); o.uv = v.p.zw; o.c = v.c; o.a = v.a; o.b = v.b; return o; }
Texture2D gFont; SamplerState gFont_sampler; Texture2D gIcons; SamplerState gIcons_sampler;
float4 psUI(UOut i) : SV_TARGET {
    float ty = i.a.x; float4 c = i.c;
    if (ty < .5) { float2 h = i.a.yz; float2 q = abs(i.uv) - h + i.a.w; float d = length(max(q, 0)) + min(max(q.x, q.y), 0) - i.a.w; float a = saturate(.5 - d); if (i.b.w > 0) a *= saturate(d + i.b.w + .5); c.a *= a; return float4(c.rgb * c.a, c.a); }
    if (ty < 1.5) { float d = gFont.Sample(gFont_sampler, i.uv).r; float s = i.a.y; float a = saturate((d - .502) * s + .5); if (i.a.z > 0) { float o = saturate((d - .502 + i.a.z) * s + .5); float3 k = lerp(i.b.rgb, c.rgb, a); return float4(k * o, o) * c.a; } c.a *= a; return float4(c.rgb * c.a, c.a); }
    if (ty < 2.5) { float4 t = gIcons.Sample(gIcons_sampler, i.uv); return float4(t.rgb * t.a, t.a) * c.a * float4(c.rgb, 1); }
    c.a *= saturate((1 - abs(i.uv.x)) * i.a.y); return float4(c.rgb * c.a, c.a);
}
