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
    float4 gShP;       // 1/shadow size, texel scale, cascades, softness
    float4 gSplit;     // cascade radii
    float4 gFx;        // sun screen uv, shafts strength, fade
    float4 gWx;        // rain, snow lying about, lightning, cloud cover
    float4 gWx2;       // wind, snow falling, height of the visible sun or moon, stars
    Light gL[32];
};
#define PI 3.14159265
float hash1(float2 p) { p = frac(p * float2(123.34, 456.21)); p += dot(p, p + 45.32); return frac(p.x * p.y); }
float2 hash2(float2 p) { return float2(hash1(p), hash1(p + 17.17)); }
float vnoise(float2 p) { float2 i = floor(p), f = frac(p); f = f * f * (3 - 2 * f); return lerp(lerp(hash1(i), hash1(i + float2(1, 0)), f.x), lerp(hash1(i + float2(0, 1)), hash1(i + float2(1, 1)), f.x), f.y); }
float fbm(float2 p) { float s = 0, a = .5; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.03 + 7.1; a *= .5; } return s; }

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
float3 sky(float3 n, float detail) {
    if (gSkyB.w > .5) return robotShell(n, detail);
    float y = n.y; float3 k = lerp(gSkyC.rgb, gSkyB.rgb, smoothstep(-.02, .2, y)); k = lerp(k, gSkyA.rgb, smoothstep(.15, .75, y)); float night = gSunCol.w; float3 sd = normalize(float3(gSun.x, gWx2.z * length(gSun.xz), gSun.z)); float s = saturate(dot(n, sd));
    float ov = gWx.w; k += gSunCol.rgb * (.22 * pow(s, lerp(9., 90., night)) * (1. + .6 * night) + .3 * pow(s, 220.)) * (1 - ov);
    if (detail > .5) {
        if (gWx2.w > .01) { float3 q = floor(n * 210.); float h = hash1(q.xy + q.z * 7.7); float st = step(.9962, h); k += gWx2.w * (1 - ov) * st * smoothstep(.05, .4, y) * float3(1., .95, .85) * (.6 + .5 * sin(gCam.w * 3. + h * 900.)); float disc = smoothstep(.9962, .9968, s) * smoothstep(.45, .8, night) * (1 - ov); float cr = .82 + .18 * vnoise(n.xy * 60.); k = lerp(k, float3(1.5, 1.42, 1.2) * cr, disc); }
        k += gSunCol.rgb * 26. * smoothstep(.99955, .99985, s) * (1 - ov) * smoothstep(.55, .2, night);
        float c = max(cloudField(n, gCam.w), ov * smoothstep(-.02, .1, n.y) * (.72 + .28 * fbm(n.xz / max(n.y + .15, .06) * 1.1 + gCam.w * .02))); float lit = saturate(.55 + .5 * (cloudField(normalize(n + sd * .06), gCam.w) < c ? 1. : 0.) * .5 + .25 * s); float3 cc = lerp(lerp(gSkyB.rgb * .85, lerp(float3(1.15, 1.12, 1.08), gSunCol.rgb * 1.1, .35) * saturate(gSun.w * .42 + .1), lit), lerp(gSkyA.rgb * 1.3, gSkyC.rgb * .8, .35), night); cc = lerp(cc, gFog.rgb * (.62 + .4 * fbm(n.xz / max(n.y + .15, .06) * 2.)), ov * .85); k = lerp(k, cc, c * lerp(lerp(.78, .55, night), .96, ov)); k += gWx.z * float3(.5, .55, .75) * (.4 + c);
    } else { k = lerp(k, lerp(gSkyB.rgb, 1, .4), (1 - night) * .18 * smoothstep(0, .3, y) * saturate(gSun.w * .5)); k = lerp(k, gFog.rgb * .85, ov * .8); }
    return k;
}
float3 envSpec(float3 r, float rough) { float3 g = gHemiB.rgb * .55; float3 s = sky(normalize(float3(r.x, max(r.y, .015), r.z)), rough < .12 ? .4 : 0.); float blur = rough * .6 + .02; float u = smoothstep(-blur, blur, r.y); return lerp(g, lerp(s, lerp(gHemiA.rgb, s, .45), rough), u); }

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
float seaH(float2 p, float t) { return sin(p.x * .11 + t * 1.1) * .22 + sin(p.y * .16 - t * .9 + p.x * .05) * .17 + sin((p.x + p.y) * .31 + t * 1.7) * .07; }
VOut place(VIn v, bool shadow) {
    VOut o; float4 p = float4(v.pos, 1); int k = int(v.misc.x + .5); float t = gCam.w; float an = v.misc.w; if (an > 9.) { float q = (an - 20.) * t; p.xy = float2(p.x * cos(q) - p.y * sin(q), p.x * sin(q) + p.y * cos(q)); v.nrm.xy = float2(v.nrm.x * cos(q) - v.nrm.y * sin(q), v.nrm.x * sin(q) + v.nrm.y * cos(q)); } float3 org = float3(v.r0.w, v.r1.w, v.r2.w); float3 w = float3(dot(v.r0, p), dot(v.r1, p), dot(v.r2, p)); float3 n = float3(dot(v.r0.xyz, v.nrm.xyz), dot(v.r1.xyz, v.nrm.xyz), dot(v.r2.xyz, v.nrm.xyz));
    if (an > 1.5 && an < 2.5) w.y += max(0, sin(t * 6. + hash1(org.xz) * 40.)) * .32; else if (an > 2.5 && an < 3.5) w.y += sin(t * .4 + org.x) * 3.;
    if (k == K_LEAF) { float h = max(0, w.y - org.y - 1.); float a = t * 1.3 + org.x * .13 + org.z * .17; w.xz += float2(sin(a) + .4 * sin(a * 2.7 + w.y), cos(a * .8)) * .010 * h * h * .55; w += n * sin(t * 4. + w.x * 2. + w.z * 2.) * .006 * h; }
    if (k == K_GRASS) { float h = v.pos.y; float a = t * 1.8 + org.x * .21 + org.z * .16; float gust = .35 + .65 * vnoise(org.xz * .04 + t * .25); w.xz += float2(sin(a) + .5, cos(a * .7) * .6) * h * h * .22 * gust; float d = distance(org, gCam.xyz); float s = saturate((v.misc.y - d) / 16.); w = lerp(org - float3(0, .1, 0), w, s); [loop] for (int i = 0; i < int(gFog2.w); i++) if (gL[i].col.w > .5) { float2 q = org.xz - gL[i].pos.xz; float e = length(q); if (e < 2.4) w.xz += q / max(e, .1) * (2.4 - e) * h * .5; } }
    if (k == K_SEA) { w.y += seaH(w.xz, t); }
    o.wp = w; o.n = n; o.tone = v.tone; o.fin = v.fin; o.uv = float3(v.uv, v.cut); o.tint = v.tint; o.misc = v.misc; o.pos = mul(gVP, float4(w, 1)); return o;
}
VOut vsMain(VIn v) { return place(v, false); }

// ---------------------------------------------------------------- shadows
Texture2DArray gShadow; SamplerComparisonState gShadow_sampler;
Texture2D gAO; SamplerState gAO_sampler;
Texture2D gDepth; SamplerState gDepth_sampler;
Texture2DArray gTex; SamplerState gTex_sampler;
cbuffer Cascade { float4 gCas; };
struct SOut { float4 pos : SV_POSITION; float cut : CUT; };
SOut vsShadow(VIn v) { VOut q = place(v, true); SOut o; float4x4 m = gSh[int(gCas.x)]; o.pos = mul(m, float4(q.wp, 1)); o.pos.z = max(o.pos.z, 0); o.cut = v.cut; return o; }
void psShadow(SOut i) { clip(i.cut); }
void psDepth(VOut i) { int k = int(i.misc.x + .5); if (k <= K_VERGE || k == K_BELT) clip(i.uv.z); }
static const float2 DISC[12] = {float2(-.326, -.406), float2(-.840, -.074), float2(-.696, .457), float2(-.203, .621), float2(.962, -.195), float2(.473, -.480), float2(.519, .767), float2(.185, -.893), float2(.507, .064), float2(.896, .412), float2(-.322, -.933), float2(-.792, -.598)};
float shadow(float3 wp, float3 n, float2 px) {
    float d = distance(wp, gCam.xyz); int c = d < gSplit.x ? 0 : d < gSplit.y ? 1 : d < gSplit.z ? 2 : 3; if (c >= int(gShP.z)) return 1;
    float a = hash1(px + frac(gCam.w) * 0) * 6.283; float2x2 rt = float2x2(cos(a), -sin(a), sin(a), cos(a)); float s = 0;
    float bias = (.03 + .05 * (1 - saturate(dot(n, gSun.xyz)))) * (c + 1.); float4 q = mul(gSh[c], float4(wp + n * bias, 1)); float2 uv = q.xy * float2(.5, -.5) + .5; float rad = gShP.x * (c == 0 ? 2.6 : 1.6);
    [unroll] for (int i = 0; i < 12; i++) s += gShadow.SampleCmpLevelZero(gShadow_sampler, float3(uv + mul(rt, DISC[i]) * rad, c), q.z - .0006); s /= 12.;
    if (c == int(gShP.z) - 1) { float e = c == 0 ? gSplit.x : c == 1 ? gSplit.y : c == 2 ? gSplit.z : gSplit.w; s = lerp(s, 1, saturate((d / e - .85) / .15)); } return s;
}

// ---------------------------------------------------------------- lighting
struct Surf { float3 alb, n; float rough, metal, ao, coat, wrap; float3 emis; };
float D_GGX(float nh, float a) { float a2 = a * a; float d = nh * nh * (a2 - 1) + 1; return a2 / (PI * d * d + 1e-5); }
float V_Sm(float nv, float nl, float a) { float k = a * .5 + .0001; return .25 / ((nv * (1 - k) + k) * (nl * (1 - k) + k)); }
float3 shade(Surf s, float3 wp, float2 px, float ssao) {
    float3 v = normalize(gCam.xyz - wp), n = s.n; float nv = clamp(dot(n, v), .001, 1.); float a = max(.03, s.rough * s.rough); float3 f0 = lerp(.04, s.alb, s.metal), dif = s.alb * (1 - s.metal); float ao = min(s.ao, ssao);
    float nl0 = dot(n, gSun.xyz); float sh = nl0 > -s.wrap ? shadow(wp, n, px) : 0; float nl = saturate((nl0 + s.wrap) / ((1 + s.wrap) * (1 + s.wrap))); float3 h = normalize(v + gSun.xyz); float nh = saturate(dot(n, h)), vh = saturate(dot(v, h)); float3 F = f0 + (1 - f0) * pow(1 - vh, 5);
    float3 sun = gSunCol.rgb * gSun.w * sh; float3 c = sun * nl * (dif + F * min(60., D_GGX(nh, a) * V_Sm(nv, saturate(nl0), a)) * PI * .6) * lerp(1, ao, .35);
    float u = n.y * .5 + .5; float3 amb = lerp(gHemiB.rgb, gHemiA.rgb, u * u * (3 - 2 * u)); float3 bounce = gHemiB.rgb * saturate(-n.y * .5 + .35) * .35; c += dif * (amb + bounce) * ao;
    float3 r = reflect(-v, n); float3 Fr = f0 + (max(1 - s.rough, f0) - f0) * pow(1 - nv, 5); float occ = saturate(pow(nv + ao, exp2(-10 * s.rough - 1)) - 1 + ao); c += envSpec(r, s.rough) * Fr * occ * gHemiA.w;
    if (s.coat > 0) { float fc = (.04 + .96 * pow(1 - nv, 5)) * s.coat; float3 cs = envSpec(r, .05) * fc * occ + sun * min(80., D_GGX(nh, .008) * .05) * s.coat * step(0, nl0); c = c * (1 - fc) + cs; }
    [loop] for (int i = 0; i < int(gFog2.w); i++) { float3 l = gL[i].pos.xyz - wp; float d2 = dot(l, l), R = gL[i].pos.w; if (d2 > R * R) continue; float d = sqrt(d2); l /= d; float at = saturate(1 - d2 / (R * R)); at *= at / (1 + d2 * .06); float ln = saturate(dot(n, l) * .8 + .2); float3 lh = normalize(l + v); c += gL[i].col.rgb * at * (dif * ln * lerp(1, ao, .5) + lerp(.04, s.alb, s.metal) * min(20., D_GGX(saturate(dot(n, lh)), max(a, .06))) * ln * .5); }
    return c + s.emis;
}
float3 fog(float3 c, float3 wp) { float3 d = wp - gCam.xyz; float L = length(d); d /= max(L, .001); float f = saturate((L - gFog.w) / (gFog2.x - gFog.w)); f = f * f * .92; float low = gFog2.y * (1 - exp(-L * .012)) * saturate(exp(-max(0, wp.y - gFx.w) * .09)); f = 1 - (1 - f) * (1 - low); float s = pow(saturate(dot(d, normalize(float3(gSun.x, .3, gSun.z)))), 6); float3 fc = gFog.rgb + gSunCol.rgb * s * .28 * (1 - gSkyB.w); return lerp(c, fc, f); }
float3 bump(float3 n, float3 wp, float2 p, float s, float k) { float e = .35 / s; float h = vnoise(p * s), hx = vnoise((p + float2(e, 0)) * s), hz = vnoise((p + float2(0, e)) * s); return normalize(n + float3(h - hx, 0, h - hz) * k); }

float4 psMain(VOut i, bool front : SV_IsFrontFace) : SV_TARGET {
    int k = int(i.misc.x + .5); if (k <= K_VERGE || k == K_BELT) clip(i.uv.z); float2 px = i.pos.xy; float ssao = gFog2.z > .5 ? 1 : gAO.SampleLevel(gAO_sampler, px * gScreen.zw, 0).r; float dist = distance(i.wp, gCam.xyz), near = saturate(1 - dist / 90.);
    Surf s; s.n = normalize(i.n); if (!front && (k == K_ROAD || k == K_VERGE || k == K_BELT || k == K_GRASS)) s.n = -s.n; if (k == K_ROAD || k == K_BELT) s.n *= sign(s.n.y + .0001); s.alb = i.tone.rgb * i.tone.rgb * i.tint.rgb; s.rough = i.tone.a; s.metal = i.fin.x; s.ao = i.fin.z; s.coat = 0; s.wrap = 0; s.emis = 0; float2 w = i.wp.xz; int th = int(gHemiB.w + .5);
    if (k == K_GLOW) return float4(fog(s.alb * 2.6, i.wp), 1);
    if (k == K_ROAD) {
        float3 t = gTex.Sample(gTex_sampler, float3(i.uv.xy, i.misc.y)).rgb; float lum = dot(t, .333); float g1 = vnoise(w * 9.), g2 = fbm(w * .35), g3 = vnoise(w * 34.); s.alb = t * (.86 + .2 * g2 + (g3 - .5) * .26 * near); s.rough = saturate(.86 - .18 * g2); s.n = bump(s.n, i.wp, w, 14., .16 * near); s.n = bump(s.n, i.wp, w, 47., .13 * near);
        float lane = abs(i.uv.x - .5); s.alb *= 1 - .16 * smoothstep(.10, .0, abs(lane - .2)) * (.5 + .5 * g2); // darker, smoother racing line
        if (gSkyC.w > .01) { float pud = smoothstep(.46, .62, fbm(w * .12 + 3.)) * gSkyC.w; s.rough = lerp(s.rough * .62, .07, pud); s.alb *= lerp(.8, .45, pud); s.n = normalize(lerp(s.n, float3(0, 1, 0), pud * .85)); s.coat = pud; }
        if (th == 4) { s.metal = .55; s.rough = .34 + .22 * g2 + .1 * g1; s.alb *= 1.15; }
    } else if (k == K_BELT) { s.alb = gTex.Sample(gTex_sampler, float3(i.uv.x, i.uv.y + gCam.w * .7, i.misc.y)).rgb; s.rough = .6; s.emis = s.alb * step(.5, s.alb.r) * 1.2; }
    else if (k == K_VERGE) { float g = fbm(w * .8), f = vnoise(w * 22.); s.alb *= .82 + .3 * g + (f - .5) * .24 * near; s.rough = .92; s.n = bump(s.n, i.wp, w, 7., .3 * near); if (th == 4) { s.metal = .4; s.rough = .42; } }
    else if (k == K_GROUND) { float g = fbm(w * .22), f = vnoise(w * 13.), f2 = vnoise(w * 41.); s.alb *= .74 + .5 * g; s.alb *= 1 + (f - .5) * .3 * near + (f2 - .5) * .22 * near; s.rough = .95; s.n = bump(s.n, i.wp, w, 1.7, .5 * saturate(1 - dist / 200.)); s.n = bump(s.n, i.wp, w, 9., .25 * near);
        if (th == 0) { float sp = step(.985, hash1(floor(w * 14.) + floor(gCam.xz * .7))); s.rough = lerp(.75, .12, sp * near); s.coat = sp * near; s.wrap = .35; s.alb *= float3(.94, .98, 1.05); } if (th == 1) { float rp = sin((w.x + sin(w.y * .3) * 1.4) * 3.1 + g * 5.) * .5 + .5; s.alb *= .9 + .13 * rp * near; } }
    else if (k == K_BOARD) { float2 u = w / 9., c = floor(u), f = frac(u) - .5; float t = 9., h = hash1(c), aa = fwidth(u.x) + .004; if (h < .62) t = min(t, abs(f.y)); if (hash1(c + 7.) < .5) t = min(t, abs(f.x)); if (h > .45) t = min(t, abs(f.y - .18)); float ln = 1. - smoothstep(.035, .035 + aa, t), dt = length(f), dot1 = (1. - smoothstep(.13, .13 + aa, dt)) * step(.6, hash1(c + 3.)), g = saturate(ln * .6 + dot1); s.alb = lerp(s.alb, float3(.95, .62, .16), g); s.metal = g * .9; s.rough = lerp(.42, .24, g); s.alb = lerp(s.alb, float3(.03, .1, .09), (1. - smoothstep(.055, .055 + aa, dt)) * step(.6, hash1(c + 3.))); float pulse = pow(saturate(sin(u.x * 2.2 + u.y * 1.3 - gCam.w * 2.6)), 26.); s.emis = float3(.3, 1.6, 1.3) * ln * pulse; }
    else if (k == K_CLOUD) { float l = saturate(dot(s.n, gSun.xyz) * .5 + .5); float3 c = lerp(lerp(gSkyB.rgb * .92, lerp(float3(1.25, 1.2, 1.12), gSunCol.rgb * 1.2, .4) * saturate(gSun.w * .42 + .05), l), lerp(gSkyA.rgb * 1.5, lerp(gSkyB.rgb, gSkyC.rgb, .35) * .75, l), gSunCol.w); c = lerp(c, gFog.rgb * (.6 + .3 * l), gWx.w) + gWx.z * .35; float rim = pow(1 - saturate(dot(s.n, normalize(gCam.xyz - i.wp))), 2); return float4(lerp(c, gSkyB.rgb * lerp(1.1, .5, gSunCol.w), rim * .5 * (1 - gWx.w)), 1); }
    else if (k == K_RIDGE) { float3 fn = normalize(cross(ddx(i.wp), ddy(i.wp))); if (dot(fn, gCam.xyz - i.wp) < 0) fn = -fn; float l = saturate(dot(fn, gSun.xyz)); float g = fbm(i.wp.xy * .05) * .3 + .85; float3 c = s.alb * g * (gSunCol.rgb * gSun.w * l * .5 + gHemiA.rgb * .55); return float4(lerp(c, gFog.rgb, .55 - .25 * saturate(i.wp.y / 120.)), 1); }
    else if (k == K_GRASS) { float h = i.uv.y; s.alb *= lerp(.30, 1.55, h); s.n = normalize(lerp(float3(0, 1, 0), s.n, .25)); s.rough = .7; s.wrap = .5; s.ao = lerp(.5, 1, h); float tr = pow(saturate(dot(normalize(i.wp - gCam.xyz), gSun.xyz)), 3); s.emis = s.alb * gSunCol.rgb * tr * .5 * h; }
    else if (k == K_LEAF) { float g = vnoise(i.wp.xz * 3.1 + i.wp.y * 2.3), g2 = vnoise(i.wp.xz * 11. + i.wp.y * 9.); s.alb *= .72 + .4 * g + .25 * (g2 - .5) * near; float green = saturate((s.alb.g - max(s.alb.r, s.alb.b)) * 6.); s.wrap = .35 * green; s.rough = .78; s.n = normalize(s.n + (float3(g2, vnoise(i.wp.xy * 9.), vnoise(i.wp.yz * 9.)) - .5) * .6 * near); float tr = pow(saturate(dot(normalize(i.wp - gCam.xyz), gSun.xyz)), 4); s.emis = s.alb * gSunCol.rgb * tr * .5 * green; }
    else if (k == K_MODEL) { float gl = i.fin.y; s.alb *= lerp(1, .8 + .2 * i.fin.z, step(gl, .5)); if (gl > .5) return float4(s.alb * 2.8 * i.tint.a, 1); if (s.rough < .3 && s.metal < .5) s.coat = 1; if (s.rough > .5) s.wrap = .16; if (s.rough > .9) { float f = vnoise(i.wp.xz * 60. + i.wp.y * 47.); s.alb *= .88 + .24 * f * near; } if (s.metal > .5) s.rough = max(.14, s.rough); float rim = pow(1 - saturate(dot(s.n, normalize(gCam.xyz - i.wp))), 3) * s.ao; s.emis = s.alb * rim * lerp(gHemiA.rgb, gSunCol.rgb, .4) * .45; s.emis += i.misc.zzz * s.alb; }
    else { float g = fbm(i.wp.xz * .6 + i.wp.y * .4); s.alb *= .84 + .3 * g; if (s.rough < .3 && s.metal < .5) s.coat = .8; if (th == 4) { s.rough = min(s.rough, .5); s.metal = max(s.metal, .25); } s.emis = s.alb * i.misc.z; }
    if (gFog2.z < .5 && gSkyB.w < .5) {
        if (gSkyC.w > .01 && k != K_ROAD && k != K_GRASS) { s.alb *= lerp(1, .72, gSkyC.w * step(.5, s.rough)); s.rough = lerp(s.rough, s.rough * .55, gSkyC.w); } // wet things are darker and shinier
        if (gWx.y > .01 && k != K_RIDGE) { float up = s.n.y, sn = fbm(i.wp.xz * .55) * .5 + vnoise(i.wp.xz * 5.) * .3; float cov = smoothstep(.62 - gWx.y * .75, .95 - gWx.y * .75, sn + .2) * smoothstep(.35, .75, up) * saturate(gWx.y * 2.2); if (k == K_ROAD) cov *= .72 * smoothstep(.02, .16, abs(abs(i.uv.x - .5) - .2) + .06 * vnoise(w * 3.)); if (k == K_MODEL) cov *= .35; s.alb = lerp(s.alb, float3(.80, .86, .95), cov); s.rough = lerp(s.rough, .85, cov); s.metal *= 1 - cov; s.coat *= 1 - cov; s.emis *= 1 - cov * .7; }
    }
    float3 c = shade(s, i.wp, px, ssao); if (gFog2.z > .5) return float4(c, 1); c += s.alb * gWx.z * float3(.55, .6, .8) * (.5 + .5 * saturate(s.n.y)); return float4(fog(c, i.wp), 1);
}

// ---------------------------------------------------------------- see-through things
float4 psGlass(VOut i, bool front : SV_IsFrontFace) : SV_TARGET {
    int k = int(i.misc.x + .5); float3 n = normalize(i.n); if (!front) n = -n; float3 v = normalize(gCam.xyz - i.wp); float nv = saturate(dot(n, v)); float3 alb = i.tone.rgb * i.tone.rgb * i.tint.rgb; float t = gCam.w;
    if (k == K_PAD) { float c = frac(i.uv.y * 3. - abs(i.uv.x - .5) * 1.6 - t * 2.2), b = smoothstep(.42, .5, c) * (1 - smoothstep(.92, 1., c)); float3 q = lerp(float3(.01, .16, .5), float3(.15, 1.3, 1.05), b); float e = smoothstep(0., .05, i.uv.x) * smoothstep(1., .95, i.uv.x); return float4(fog(lerp(float3(1.6, 1.6, 1.6), q * 1.9, e), i.wp), .95); }
    if (k == K_PUDDLE) { float2 q = i.uv.xy * 2 - 1; float rr = length(q) + (fbm(i.wp.xz * .9) - .5) * .55; float a = smoothstep(.95, .8, rr) * saturate(gSkyC.w * 1.8 - .25); if (a < .01) return 0; float3 n2 = float3(0, 1, 0); float2 rip = 0; [unroll] for (int z = 0; z < 2; z++) { float2 c = i.wp.xz * (1.6 + z * .7) + z * 5.3, ce = floor(c); float ph = frac(t * 1.3 + hash1(ce + 3.1)); float2 dl = frac(c) - .5 - (hash2(ce) - .5) * .5; float d = length(dl); rip += dl / max(d, .02) * sin((d - ph * .5) * 40.) * smoothstep(.12, 0., abs(d - ph * .5)) * (1 - ph) * gWx.x; } n2 = normalize(float3(rip.x * .25, 1, rip.y * .25)); float3 r = reflect(-v, n2); float fr = .04 + .96 * pow(1 - saturate(dot(n2, v)), 5); float3 c = envSpec(r, .04) * (.25 + .75 * fr) + gSunCol.rgb * gSun.w * pow(saturate(dot(r, gSun.xyz)), 300) * 3 * (1 - gWx.w); [loop] for (int j = 0; j < int(gFog2.w); j++) { float3 l = gL[j].pos.xyz - i.wp; float d = length(l), R = gL[j].pos.w * 1.6; if (d < R) c += gL[j].col.rgb * pow(saturate(dot(r, l / d)), 60) * (1 - d / R) * .8; } return float4(fog(c, i.wp) * a, a * .86); }
    if (k == K_POOL) { float d = max(0., 1. - length(i.uv.xy - .5) * 2.); return float4(float3(1., .34, .1) * d * d * .35, 0); }
    if (k == K_SIGN) { float4 q = gTex.Sample(gTex_sampler, float3(i.uv.xy, i.misc.y)); return float4(q.rgb * 1.5 * q.a, q.a); }
    if (k == K_FLAME) { float u = saturate(-i.uv.z); float f = vnoise(float2(i.wp.x * 7. + i.wp.z * 7., i.wp.y * 7. - t * 30.)); return float4(alb * (5. - 3.2 * u) * (.55 + .7 * f) * i.tint.a * pow(nv, .7), 0); }
    if (k == K_BUBBLE) { float f = pow(1 - nv, 2.2); float3 film = .5 + .5 * cos(6.283 * (float3(0, .33, .67) + nv * 1.7 + vnoise(i.wp.xy * 1.4 + t) * .6)); float3 r = min(envSpec(reflect(-v, n), .2), 1.4); float3 c = r * (.06 + .6 * f) + film * f * .7 + pow(saturate(dot(n, normalize(v + gSun.xyz))), 240) * gSunCol.rgb * 8; return float4(c, saturate(.07 + .5 * f)); }
    if (k == K_SEA) {
        float2 p = i.wp.xz; float e = .35; float h0 = seaH(p, t); float3 sn = normalize(float3(h0 - seaH(p + float2(e, 0), t), e, h0 - seaH(p + float2(0, e), t))); float dist = distance(i.wp, gCam.xyz), nr = saturate(1 - dist / 160.); float2 q = p * .9 + t * float2(.5, .3), q2 = p * 2.3 - t * float2(.4, .7); float e2 = .12; float a = vnoise(q) + .5 * vnoise(q2), ax = vnoise(q + float2(e2, 0)) + .5 * vnoise(q2 + float2(e2 * 2.5, 0)), az = vnoise(q + float2(0, e2)) + .5 * vnoise(q2 + float2(0, e2 * 2.5)); sn = normalize(sn + float3(a - ax, 0, a - az) * (.25 + .75 * nr));
        float zb = gDepth.SampleLevel(gDepth_sampler, i.pos.xy * gScreen.zw, 0).r; float zl = gProj.z / max(zb, 1e-5), zs = gProj.z / i.pos.z; float dep = max(0, zl - zs) * saturate(v.y * 1.5 + .1);
        float fr = .03 + .97 * pow(1 - saturate(dot(sn, v)), 5); float3 deep = float3(.004, .10, .16), shal = float3(.05, .55, .52); float3 c = lerp(shal, deep, 1 - exp(-dep * .28)) * (.6 + .5 * gSun.w * .3); c += float3(.02, .22, .2) * saturate(h0 * 1.6 + .2) * nr; float sh = shadow(i.wp, float3(0, 1, 0), i.pos.xy); c *= .55 + .45 * sh; float3 r = reflect(-v, sn); r.y = abs(r.y); c = lerp(c, envSpec(r, .06), fr * .85); float3 hv = normalize(v + gSun.xyz); c += gSunCol.rgb * gSun.w * sh * (pow(saturate(dot(sn, hv)), 420) * 9. + pow(saturate(dot(sn, hv)), 60) * .3);
        float shore = 1 - smoothstep(0., 1.5, dep), wave = sin(dep * 5.5 - t * 1.8 + vnoise(p * .5) * 4.) * .5 + .5; float foam = saturate(shore * (.45 + .75 * wave) * (.4 + fbm(p * 1.7 + t * .2)) * 1.35 + smoothstep(.34, .46, h0) * smoothstep(.45, .75, fbm(p * .9 + t * .15)) * .7); c = lerp(c, float3(1.05, 1.1, 1.1) * (.45 + .55 * sh), foam); float al = saturate(.35 + dep * .5 + foam + fr); return float4(fog(c, i.wp), al);
    }
    if (i.misc.z < -.5) { float f0 = pow(1 - nv, 2); return float4(alb * (gHemiA.rgb * .25 + f0 * .35), .045 + .10 * f0); } // a kart blocking the view
    float f = pow(1 - nv, 3); float3 h = normalize(v + gSun.xyz); float3 c = alb * (gHemiA.rgb * .6 + gSunCol.rgb * gSun.w * .35 * saturate(dot(n, gSun.xyz) * .5 + .5)) + envSpec(reflect(-v, n), .08) * (.05 + .6 * f) + gSunCol.rgb * pow(saturate(dot(n, h)), 180) * 4; return float4(c + alb * i.misc.z, saturate(i.tint.a + f * .35));
}

// ---------------------------------------------------------------- full-screen passes
struct FOut { float4 pos : SV_POSITION; float2 uv : UV0; };
FOut vsFull(uint id : SV_VertexID) { FOut o; float2 u = float2((id << 1) & 2, id & 2); o.uv = u; o.pos = float4(u * float2(2, -2) + float2(-1, 1), 0, 1); return o; }
void psNone() {}
float3 dirOf(float2 px) { float2 u = (px - gRect.xy) / gRect.zw; float4 a = mul(gInvVP, float4(u.x * 2 - 1, 1 - u.y * 2, .5, 1)); return normalize(a.xyz / a.w - gCam.xyz); }
float4 psSky(FOut i) : SV_TARGET { float3 d = dirOf(i.pos.xy); float3 c = sky(d, 1); if (gSkyB.w < .5) c = lerp(c, gFog.rgb, (1 - smoothstep(-.02, .10, d.y)) * .7); return float4(c, 1); }
Texture2DMS<float> gDepthMS;
float psDepthResolve(FOut i) : SV_TARGET { return gDepthMS.Load(int2(i.pos.xy), 0); }
Texture2DMS<float4> gColorMS;
#ifndef SAMPLES
#define SAMPLES 4
#endif
float4 psResolve(FOut i) : SV_TARGET { float4 s = 0; float w = 0; [unroll] for (int k = 0; k < SAMPLES; k++) { float3 c = gColorMS.Load(int2(i.pos.xy), k).rgb; c = min(c, 60.); float q = 1. / (1. + max(c.r, max(c.g, c.b))); s.rgb += c * q; w += q; } return float4(s.rgb / w, 1); }
// ambient occlusion from the depth picture, half size
float3 posAt(float2 uv) { float z = gDepth.SampleLevel(gDepth_sampler, uv, 0).r; float l = gProj.z / max(z, 1e-6); float2 u = (uv * gScreen.xy - gRect.xy) / gRect.zw; return float3((u.x * 2 - 1) / gProj.x, (1 - u.y * 2) / gProj.y, 1) * l; }
float4 psAO(FOut i) : SV_TARGET {
    float2 uv = i.pos.xy * 2 * gScreen.zw; float3 p = posAt(uv); if (p.z > 160) return 1; float2 t = gScreen.zw * 2; float3 r = posAt(uv + float2(t.x, 0)) - p, l = p - posAt(uv - float2(t.x, 0)), d = posAt(uv + float2(0, t.y)) - p, u = p - posAt(uv - float2(0, t.y)); float3 dx = abs(r.z) < abs(l.z) ? r : l, dy = abs(d.z) < abs(u.z) ? d : u; float3 n = normalize(cross(dy, dx)); if (n.z > 0) n = -n;
    float R = 1.15, a0 = frac(52.9829189 * frac(dot(i.pos.xy, float2(.06711056, .00583715)))) * 6.283; float occ = 0; float rs = R * gProj.y * gRect.w * .5 / p.z; rs = min(rs, gRect.w * .18); [loop] for (int k = 0; k < 14; k++) { float f = (k + .5) / 14.; float a = a0 + k * 2.39996; float2 o = float2(cos(a), sin(a)) * sqrt(f) * rs; float2 q = uv + o * gScreen.zw; float2 pq = q * gScreen.xy; if (any(pq < gRect.xy) || any(pq > gRect.xy + gRect.zw)) continue; float3 s = posAt(q) - p; float d2 = dot(s, s), dn = dot(s, n); occ += saturate(dn / sqrt(d2 + .0001) - .12) * saturate(1 - d2 / (R * R)); }
    float ao = saturate(1 - occ / 14. * 3.6); return lerp(ao, 1, smoothstep(90, 160, p.z));
}
Texture2D gSrc; SamplerState gSrc_sampler; Texture2D gBloom; SamplerState gBloom_sampler; Texture2D gShaft; SamplerState gShaft_sampler;
cbuffer Post { float4 gP; float4 gQ; };
float4 psBlurAO(FOut i) : SV_TARGET { float2 t = gP.xy; float s = 0, w = 0; float z0 = gDepth.SampleLevel(gDepth_sampler, i.pos.xy * gP.xy, 0).r; for (int y = -2; y < 2; y++) for (int x = -2; x < 2; x++) { float2 u = (i.pos.xy + float2(x, y) + .5) * t; float z = gDepth.SampleLevel(gDepth_sampler, u, 0).r; float q = saturate(1 - abs(z - z0) / max(z0, 1e-6) * 12.) + .001; s += gSrc.SampleLevel(gSrc_sampler, u, 0).r * q; w += q; } return s / w; }
float4 psDown(FOut i) : SV_TARGET { float2 u = i.uv, t = gP.xy; float3 a = 0; float3 c = gSrc.SampleLevel(gSrc_sampler, u, 0).rgb; [unroll] for (int k = 0; k < 4; k++) { float2 o = float2(k & 1 ? 1 : -1, k & 2 ? 1 : -1); a += gSrc.SampleLevel(gSrc_sampler, u + o * t, 0).rgb; } a = a * .2 + c * .2; if (gP.z > .5) { float l = max(a.r, max(a.g, a.b)); a *= smoothstep(1.0, 2.6, l); a = min(a, 14.); } return float4(a, 1); }
float4 psUp(FOut i) : SV_TARGET { float2 u = i.uv, t = gP.xy; float3 a = gSrc.SampleLevel(gSrc_sampler, u, 0).rgb * 4; const float2 o[8] = {float2(-1, 0), float2(1, 0), float2(0, -1), float2(0, 1), float2(-1, -1), float2(1, -1), float2(-1, 1), float2(1, 1)}; [unroll] for (int k = 0; k < 8; k++) a += gSrc.SampleLevel(gSrc_sampler, u + o[k] * t, 0).rgb * (k < 4 ? 2 : 1); return float4(a / 16. * gP.z, 1); }
// sun shafts: smear the bright sky away from the sun
float4 psShaft(FOut i) : SV_TARGET { float2 px = i.uv * gScreen.xy; if (gFx.z <= 0 || any(px < gRect.xy) || any(px > gRect.xy + gRect.zw)) return 0; float2 u = i.uv, d = (gFx.xy - u) / 40. * .75; float j = hash1(i.pos.xy); u += d * j; float s = 0, w = 1; [loop] for (int k = 0; k < 40; k++) { float z = gDepth.SampleLevel(gDepth_sampler, u, 0).r; float2 q = (u - gFx.xy) * float2(gScreen.x / gScreen.y, 1); s += (z <= 1e-5 ? 1 : 0) * exp(-dot(q, q) * 7.) * w; w *= .965; u += d; } return s / 40.; }
float3 film(float3 x) { x *= .92; float3 a = x * (2.51 * x + .03), b = x * (2.43 * x + .59) + .14; return saturate(a / b); }
float4 psFinal(FOut i) : SV_TARGET {
    float2 px = i.pos.xy, u = (px - gRect.xy) / gRect.zw, uv = px * gScreen.zw, c0 = u - float2(.5, .52); float r = length(c0 * float2(gRect.z / gRect.w, 1)); float3 c = gSrc.SampleLevel(gSrc_sampler, uv, 0).rgb;
    if (gProj.w > .01) { float k = gProj.w * smoothstep(.16, .8, r); if (k > .003) { float j = hash1(px); float3 a = c; [loop] for (int q = 1; q < 9; q++) { float2 v = u - c0 * k * .16 * (q + j - .5) / 8.; a += gSrc.SampleLevel(gSrc_sampler, (saturate(v) * gRect.zw + gRect.xy) * gScreen.zw, 0).rgb; } c = a / 9.; } }
    c += gBloom.SampleLevel(gBloom_sampler, uv, 0).rgb * gP.x; c += gShaft.SampleLevel(gShaft_sampler, uv, 0).r * gSunCol.rgb * gFx.z; c *= gSkyA.w; float3 o = film(c * .78); float l = dot(o, float3(.2126, .7152, .0722)); o = lerp(l, o, 1.17); o = lerp(o, o * o * (3 - 2 * o), .16); o *= 1 - .24 * smoothstep(.55, 1.15, r); o = saturate(o); o = o <= .0031308 ? o * 12.92 : 1.055 * pow(abs(o), 1 / 2.4) - .055; o += (hash1(px + frac(gCam.w)) - .5) / 255.; o = lerp(o, gQ.rgb, gQ.w); return float4(o, 1);
}

// ---------------------------------------------------------------- rain and snow: a box of drops that follows the camera, no memory needed
struct ROut { float4 pos : SV_POSITION; float2 uv : UV0; nointerpolation float2 k : KIND; float z : Z; };
ROut vsRain(uint id : SV_VertexID) {
    ROut o; uint n = id / 6, c = id % 6; float2 q = float2((c == 1 || c == 2 || c == 4) ? 1 : -1, (c == 2 || c == 4 || c == 5) ? 1 : -1); float3 h = float3(hash1(float2(n * .173, 1.7)), hash1(float2(n * .311, 7.3)), hash1(float2(n * .097, 3.9))); float mix = gWx2.y / max(gWx.x + gWx2.y, .001); bool sn = frac(h.x * 7.31) < mix; float3 B = float3(34, 20, 34); float t = gCam.w;
    float3 vel = sn ? float3(gWx2.x * .5 + sin(t * .9 + h.x * 40.) * .6, -2.6 - h.z * 1.6, cos(t * .7 + h.y * 40.) * .6) : float3(gWx2.x * 1.1, -21 - h.z * 7, 0); float3 fw = float3(-gView[2][0], 0, -gView[2][2]); float3 ce = gCam.xyz + fw * 11; float3 p = h * B + vel * t; p = ce + (frac((p - ce) / B) - .5) * B;
    float3 R = float3(gView[0][0], gView[0][1], gView[0][2]), U = float3(gView[1][0], gView[1][1], gView[1][2]); float3 w; if (sn) w = p + (R * q.x + U * q.y) * (.028 + .03 * h.y); else { float3 d = normalize(vel); float3 sd = normalize(cross(d, p - gCam.xyz)); w = p + sd * q.x * .009 + d * q.y * (.28 + .2 * h.x); }
    o.pos = mul(gVP, float4(w, 1)); o.uv = q; o.k = float2(sn ? 1 : 0, h.y); o.z = o.pos.w; return o;
}
float4 psRain(ROut i) : SV_TARGET { float near = saturate((i.z - .9) * .8) * saturate((26 - i.z) * .12); float3 li = gHemiA.rgb * .8 + gSunCol.rgb * gSun.w * .12 + gWx.z * .5; float a = i.k.x > .5 ? smoothstep(1, .3, length(i.uv)) * .85 : saturate(1 - i.uv.x * i.uv.x) * saturate(1 - i.uv.y * i.uv.y) * .30; a *= near; return float4((i.k.x > .5 ? li * 1.25 : li * 1.1 + .10) * a, a * (i.k.x > .5 ? 1 : .3)); }

// ---------------------------------------------------------------- particles
struct PIn { float4 pos : ATTRIB0; float4 col : ATTRIB1; uint id : SV_VertexID; };
struct POut { float4 pos : SV_POSITION; float2 uv : UV0; float4 col : COL; float z : Z; };
POut vsPart(PIn v) { POut o; float2 q = float2(v.id & 1, v.id >> 1) * 2 - 1; float4 p = mul(gVP, float4(v.pos.xyz, 1)); p.xy += q * v.pos.w * .5 * float2(gProj.x, gProj.y); o.pos = p; o.uv = q; o.col = v.col; o.z = p.w; return o; }
float4 psPart(POut i) : SV_TARGET { float d = length(i.uv); float a = i.col.a * smoothstep(1., .35, d); float zb = gDepth.SampleLevel(gDepth_sampler, i.pos.xy * gScreen.zw, 0).r; float zl = gProj.z / max(zb, 1e-6); a *= saturate((zl - i.z) * 3.5 + .15) * saturate((i.z - .6) * 1.2); clip(a - .004); float hot = max(i.col.r, max(i.col.g, i.col.b)); float glow = smoothstep(1.05, 1.6, hot); float3 lit = i.col.rgb * lerp(gHemiA.rgb * .55 + gSunCol.rgb * gSun.w * .3 * (.7 - .3 * i.uv.y), 1.15, glow); return float4(lit * a, a * (1 - glow * .85)); }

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
