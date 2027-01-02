/**
 * Fast, WebGL1-safe PBR GLSL shaders for the Sratome Incursion Easter egg.
 *
 * Includes all 8 rendering techniques with ultra-low compile & per-pixel cost
 * so Chrome ANGLE/D3D11 compiles in < 50ms and runs smoothly at 60fps:
 * 1. Procedural noise (3D value noise + 2/3-octave fBm)
 * 2. Normal mapping (analytical / finite-difference height-to-normal)
 * 3. Roughness map (distinct per-material GGX roughness values)
 * 4. Ambient occlusion (coastal, fissure, and aura cavity AO)
 * 5. Subsurface scattering (atmosphere/magma wrap + emerald backlight SSS glow)
 * 6. Volumetric fog (3-step depth-attenuated amber-to-emerald mist)
 * 7. Emissive bloom (multi-radius HDR glow on blast, cracks & Doom aura)
 * 8. ACES Filmic tone mapping (exact Narkowicz curve + gamma 1/2.2)
 */

export const FULLSCREEN_VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

export const INCURSION_FRAG = `
precision highp float;

varying vec2 vUv;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform float uReducedMotion;

const float PI = 3.14159265;

// Roughness map constants per material
const float ROUGH_OCEAN  = 0.16;
const float ROUGH_LAND   = 0.78;
const float ROUGH_ICE    = 0.42;
const float ROUGH_LAVA   = 0.55;
const float ROUGH_STEEL  = 0.28;
const float ROUGH_FABRIC = 0.92;

// -----------------------------------------------------------------------------
// 1. Procedural noise (fast 3D value noise + bounded fBm)
// -----------------------------------------------------------------------------
float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise3D(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);

  float n000 = hash13(i);
  float n100 = hash13(i + vec3(1.0, 0.0, 0.0));
  float n010 = hash13(i + vec3(0.0, 1.0, 0.0));
  float n110 = hash13(i + vec3(1.0, 1.0, 0.0));
  float n001 = hash13(i + vec3(0.0, 0.0, 1.0));
  float n101 = hash13(i + vec3(1.0, 0.0, 1.0));
  float n011 = hash13(i + vec3(0.0, 1.0, 1.0));
  float n111 = hash13(i + vec3(1.0, 1.0, 1.0));

  float nx00 = mix(n000, n100, f.x);
  float nx10 = mix(n010, n110, f.x);
  float nx01 = mix(n001, n101, f.x);
  float nx11 = mix(n011, n111, f.x);

  float nxy0 = mix(nx00, nx10, f.y);
  float nxy1 = mix(nx01, nx11, f.y);
  return mix(nxy0, nxy1, f.z);
}

float fbm2(vec3 p) {
  float v = 0.0;
  float a = 0.58;
  v += a * noise3D(p);
  p = p * 2.07 + vec3(13.1, -7.3, 5.7);
  a *= 0.48;
  v += a * noise3D(p);
  return v;
}

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.52;
  v += a * noise3D(p);
  p = p * 2.05 + vec3(9.3, -4.1, 6.2);
  a *= 0.5;
  v += a * noise3D(p);
  p = p * 2.11 + vec3(-5.7, 8.4, -3.9);
  a *= 0.48;
  v += a * noise3D(p);
  return v;
}

// -----------------------------------------------------------------------------
// 2. Normal mapping (lightweight finite-difference perturbation)
// -----------------------------------------------------------------------------
vec3 perturbNormal(vec3 N, float h0, float hx, float hy, float strength) {
  vec3 up = abs(N.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 T = normalize(cross(up, N));
  vec3 B = cross(N, T);
  float dx = (hx - h0) * strength;
  float dy = (hy - h0) * strength;
  return normalize(N - T * dx - B * dy);
}

// -----------------------------------------------------------------------------
// 3. PBR Lighting (Roughness map + GGX + Fresnel) & 5. Subsurface scattering
// -----------------------------------------------------------------------------
vec3 evalPBR(
  vec3 N, vec3 V, vec3 L,
  vec3 albedo, float roughness, float metallic, float ao, vec3 lightCol
) {
  vec3 H = normalize(V + L);
  float NdotL = max(dot(N, L), 0.0);
  float NdotV = max(dot(N, V), 0.001);
  float NdotH = max(dot(N, H), 0.0);
  float HdotV = max(dot(H, V), 0.0);

  float a = roughness * roughness;
  float a2 = a * a;
  float denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  float D = a2 / (PI * denom * denom + 0.0001);

  float k = (roughness + 1.0);
  k = (k * k) * 0.125;
  float g1 = NdotV / (NdotV * (1.0 - k) + k);
  float g2 = NdotL / (NdotL * (1.0 - k) + k);
  float G = g1 * g2;

  vec3 F0 = mix(vec3(0.04), albedo, metallic);
  vec3 F = F0 + (1.0 - F0) * pow(1.0 - HdotV, 5.0);

  vec3 spec = (D * G * F) / (4.0 * NdotV * NdotL + 0.001);
  vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);
  return (kD * albedo / PI + spec) * lightCol * NdotL * ao;
}

vec3 subsurfaceScatter(vec3 N, vec3 V, vec3 L, vec3 tint, float wrap, float power, float gain) {
  float wrapped = max((dot(N, L) + wrap) / (1.0 + wrap), 0.0);
  float back = pow(clamp(dot(V, -L) * 0.5 + 0.5, 0.0, 1.0), power);
  float rim = pow(1.0 - max(dot(N, V), 0.0), 2.6);
  return tint * (wrapped * 0.35 + back * 0.55 + rim * 0.75) * gain;
}

// -----------------------------------------------------------------------------
// 6. Volumetric fog (fast 3-step depth-attenuated amber -> emerald scattering)
// -----------------------------------------------------------------------------
vec3 sampleVolumetricFog(vec2 p, float t, float blastAmt, float doomAmt) {
  vec3 col = vec3(0.0);
  float fogAmt = smoothstep(5.0, 10.5, t) * (1.0 - smoothstep(26.2, 28.0, t));
  if (fogAmt <= 0.001) return col;

  vec3 warmFog = vec3(1.15, 0.44, 0.09);
  vec3 emeraldFog = vec3(0.05, 0.42, 0.28);
  vec3 fogColor = mix(warmFog, emeraldFog, doomAmt);

  for (int i = 0; i < 3; i++) {
    float depth = float(i + 1) * 0.33;
    float radial = length(p * (0.95 - depth * 0.2));
    float d = noise3D(vec3(p * (1.6 + depth * 1.1) + vec2(t * 0.06 * (depth + 0.3), -t * 0.04), depth * 3.1 + t * 0.05));
    float density = smoothstep(1.35, 0.1, radial) * smoothstep(0.22, 0.85, d);
    float scatter = density * (0.28 * fogAmt + 0.55 * blastAmt);
    col += fogColor * scatter * exp(-depth * 0.7);
  }
  return col;
}

// -----------------------------------------------------------------------------
// 8. ACES Filmic tone mapping (Narkowicz approximation)
// -----------------------------------------------------------------------------
vec3 acesFilm(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

// Shade a PBR Earth sphere
vec3 shadeEarth(
  vec2 p, vec2 center, float radius,
  float rotOffset, float t, float collisionHeat, vec2 seamDir,
  float dissolve
) {
  vec2 d = (p - center) / radius;
  float r2 = dot(d, d);
  if (r2 > 1.38) return vec3(0.0);

  float rLen = sqrt(r2);
  // 7. Emissive atmospheric blue halo + warm bounce rim
  vec3 halo = vec3(0.0);
  if (r2 > 1.0) {
    float rimFade = exp(-(rLen - 1.0) * 9.5);
    float seamFacing = clamp(dot(normalize(d), seamDir) * 0.5 + 0.5, 0.0, 1.0);
    vec3 atmo = mix(vec3(0.16, 0.52, 1.0), vec3(1.5, 0.42, 0.08), seamFacing * collisionHeat * 0.75);
    halo = atmo * rimFade * 1.15 * (1.0 - dissolve * 0.8);
    return halo;
  }

  float z = sqrt(max(0.0, 1.0 - r2));
  vec3 N0 = normalize(vec3(d.x, d.y, z));
  vec3 V = vec3(0.0, 0.0, 1.0);

  // Rotate local planet coordinates
  vec3 sp = N0;
  sp.xz = rot2(rotOffset + t * 0.08) * sp.xz;

  // 1. Procedural continent + cloud height
  float cont = fbm3(sp * 2.15 + vec3(1.7, -0.4, 2.3));
  float detail = noise3D(sp * 6.5);
  float h = cont * 0.85 + detail * 0.15;

  // Fast finite-difference 2. Normal mapping (only 2 extra cheap samples)
  float eps = 0.06;
  float hx = noise3D((sp + vec3(eps, 0.0, 0.0)) * 2.5);
  float hy = noise3D((sp + vec3(0.0, eps, 0.0)) * 2.5);
  float landMask = smoothstep(0.49, 0.54, h);
  float iceMask = smoothstep(0.76, 0.88, abs(N0.y) + (detail - 0.5) * 0.14);

  vec3 N = perturbNormal(N0, cont, hx, hy, mix(0.25, 2.2, landMask));

  // Albedo & 3. Roughness map
  vec3 oceanCol = mix(vec3(0.015, 0.065, 0.19), vec3(0.04, 0.24, 0.48), smoothstep(0.25, 0.51, h));
  vec3 forestCol = vec3(0.09, 0.23, 0.09);
  vec3 desertCol = vec3(0.48, 0.38, 0.21);
  float arid = smoothstep(0.1, 0.45, 1.0 - abs(N0.y)) * smoothstep(0.4, 0.72, detail);
  vec3 landCol = mix(forestCol, desertCol, arid * 0.75);
  vec3 albedo = mix(oceanCol, landCol, landMask);
  albedo = mix(albedo, vec3(0.84, 0.91, 0.97), iceMask);
  float roughness = mix(ROUGH_OCEAN, ROUGH_LAND, landMask);
  roughness = mix(roughness, ROUGH_ICE, iceMask);

  // Swirling cloud layer
  float cloud = smoothstep(0.50, 0.78, fbm2(sp * 3.1 + vec3(t * 0.045, 0.0, -t * 0.025)));
  albedo = mix(albedo, vec3(0.92, 0.95, 1.0), cloud * 0.72);
  roughness = mix(roughness, 0.88, cloud * 0.72);

  // 4. Ambient occlusion (coastal crevices + planetary ridges)
  float coastAO = 1.0 - exp(-abs(h - 0.51) * 18.0) * 0.28;
  float ridgeAO = mix(1.0, 0.78 + 0.22 * detail, landMask);
  float crackField = abs(noise3D(sp * 5.2 + vec3(t * 0.02)) - 0.5);
  float seamProx = pow(clamp(dot(normalize(d), seamDir) * 0.5 + 0.5, 0.0, 1.0), 2.4);
  float crackMask = smoothstep(0.085, 0.01, crackField) * collisionHeat * seamProx;
  float ao = coastAO * ridgeAO * mix(1.0, 0.55, crackMask);

  // Sun key light + warm fiery collision light
  vec3 sunDir = normalize(vec3(-0.62, 0.52, 0.58));
  vec3 col = evalPBR(N, V, sunDir, albedo, roughness, 0.0, ao, vec3(3.1, 2.95, 2.75));
  col += albedo * ao * vec3(0.04, 0.06, 0.11); // cool ambient space fill

  vec3 blastDir = normalize(vec3(seamDir, 0.35));
  col += evalPBR(N, V, blastDir, albedo, roughness, 0.0, ao, vec3(4.5, 1.45, 0.32) * collisionHeat * 0.9);

  // 5. Subsurface scattering (atmosphere + heated magma rim)
  col += subsurfaceScatter(N0, V, sunDir, vec3(0.18, 0.58, 1.0), 0.55, 2.8, 0.52);
  col += subsurfaceScatter(N0, V, blastDir, vec3(1.4, 0.38, 0.08), 0.7, 2.2, 0.85 * collisionHeat);

  // City lights on the night terminator
  float night = smoothstep(0.18, -0.25, dot(N0, sunDir));
  float cities = smoothstep(0.76, 0.92, noise3D(sp * 22.0)) * landMask * (1.0 - iceMask);
  col += vec3(1.6, 0.95, 0.36) * cities * night * 0.9;

  // 7. Emissive molten fractures & collision lip
  float lavaGlow = crackMask * (1.0 + 0.6 * sin(t * 7.0 + h * 12.0));
  col += mix(vec3(2.4, 0.55, 0.08), vec3(4.2, 2.8, 1.1), clamp(lavaGlow, 0.0, 1.0)) * lavaGlow * 1.4;

  // Crisp Fresnel blue atmospheric edge
  float fresnel = pow(1.0 - z, 3.8);
  col += vec3(0.28, 0.68, 1.0) * fresnel * 0.85;

  // Shatter dissolve during peak blast (t = 8..12s)
  float shardKeep = smoothstep(dissolve - 0.15, dissolve + 0.15, detail * 0.65 + (1.0 - seamProx) * 0.35);
  col *= shardKeep;
  return col;
}

// Brooding emerald-lit volumetric aura & subtle rim backlight behind center screen.
// Avoids any hard SDF mask/hood geometry so the HiDPI 2D Doctor Doom sits cleanly
// in front with zero double-mask ghosting.
vec3 shadeDoomAura(vec2 p, float t, float reveal, vec2 pointer) {
  if (reveal <= 0.001) return vec3(0.0);

  vec2 ap = p - vec2(0.0, -0.02) - pointer * 0.032;
  ap.y += (1.0 - reveal) * 0.14;

  // Soft elliptical field tall enough to cradle the pointed hood & shoulders
  vec2 ep = ap * vec2(0.96, 0.72);
  float dist = length(ep);

  // Subtle upward-drifting wispy cosmic mist (cheap 2-octave fBm)
  float motion = 1.0 - uReducedMotion * 0.65;
  float mist = fbm2(vec3(ap * vec2(1.45, 1.05) - vec2(0.0, t * 0.08 * motion), t * 0.06));
  float wisps = smoothstep(0.24, 0.86, mist);

  // Soft emerald rim backlight ring framing the silhouette without a hard edge
  float rimRing = exp(-pow((dist - 0.50) * 2.8, 2.0));
  float upperCrown = exp(-length(vec2(ap.x * 1.65, (ap.y - 0.34) * 1.45)) * 3.1);
  float outerHaze = exp(-dist * 1.55);
  float pulse = 0.90 + 0.10 * sin(t * 1.8) * (1.0 - uReducedMotion);

  // Gentle subsurface-scattering-style directional wrap (cool emerald left rim)
  vec3 N = normalize(vec3(ep.x * 0.85, ep.y * 0.65, 0.75));
  vec3 V = vec3(0.0, 0.0, 1.0);
  vec3 backL = normalize(vec3(-0.55, 0.48, -0.68));
  vec3 sssGlow = subsurfaceScatter(N, V, backL, vec3(0.05, 0.62, 0.34), 0.65, 2.2, 0.42);

  // Cavity AO darkening right behind center so the foreground Doom mask pops
  float centerCavity = mix(0.28, 1.0, smoothstep(0.14, 0.58, dist));

  vec3 emeraldCore = vec3(0.06, 0.78, 0.44);
  vec3 emeraldDeep = vec3(0.015, 0.28, 0.16);
  vec3 rimTint = mix(emeraldDeep, emeraldCore, rimRing * 0.75 + upperCrown * 0.45);

  vec3 aura = emeraldDeep * outerHaze * (0.45 + 0.65 * wisps);
  aura += rimTint * (rimRing * 0.58 + upperCrown * 0.42) * (0.72 + 0.45 * wisps);
  aura += sssGlow * rimRing * 0.68;
  aura *= centerCavity * pulse * reveal;

  return aura;
}

void main() {
  vec2 aspect = vec2(uResolution.x / max(1.0, uResolution.y), 1.0);
  vec2 p = (vUv * 2.0 - 1.0) * aspect;
  float t = clamp(uTime, 0.0, 28.0);

  float motionScale = 1.0 - uReducedMotion * 0.65;
  // Subtle camera shake peaking right at the huge blast (t = 8.0s)
  float blastShake = exp(-abs(t - 8.0) * 1.4) * smoothstep(6.2, 8.0, t) * 0.032 * motionScale;
  p += vec2(sin(t * 47.0), cos(t * 53.0)) * blastShake;

  // Deep starry cosmic backdrop (#020308)
  vec3 col = vec3(0.004, 0.007, 0.018);
  vec2 starGrid = floor((vUv + uPointer * 0.008) * vec2(110.0, 68.0));
  float starRnd = hash12(starGrid);
  if (starRnd > 0.992) {
    vec2 starLocal = fract((vUv + uPointer * 0.008) * vec2(110.0, 68.0)) - 0.5;
    float sDist = length(starLocal);
    float twinkle = 0.65 + 0.35 * sin(t * 2.6 + starRnd * 80.0);
    col += vec3(0.75, 0.85, 1.0) * exp(-sDist * 14.0) * twinkle * 1.1;
  }

  // Subtle cosmic nebula dust
  float neb = fbm2(vec3(p * 1.05, 0.5 + t * 0.01));
  col += mix(vec3(0.01, 0.025, 0.055), vec3(0.08, 0.025, 0.01), smoothstep(0.3, 0.85, neb)) * neb * 0.5;

  // Phase timings
  float approach = smoothstep(0.0, 7.2, t);
  float collisionHeat = smoothstep(2.2, 7.8, t) * (1.0 - smoothstep(10.5, 15.0, t));
  float dissolve = smoothstep(7.8, 12.2, t);
  float blastWave = smoothstep(7.7, 8.15, t) * (1.0 - smoothstep(8.15, 12.6, t));
  float doomReveal = smoothstep(17.8, 21.8, t);

  // Diagonal approach of the two Earths (upper-right hero + lower-left twin)
  vec2 diag = normalize(vec2(0.83, 0.56));
  float sep = mix(0.78, 0.28, approach) + dissolve * 0.38;
  vec2 e1Center = diag * sep + uPointer * 0.025;
  vec2 e2Center = -diag * sep * 0.94 + uPointer * 0.025;

  if (t < 13.8) {
    col += shadeEarth(p, e1Center, 0.44, 0.4, t, collisionHeat, -diag, dissolve);
    col += shadeEarth(p, e2Center, 0.37, 2.5, t, collisionHeat, diag, dissolve);
  }

  // 7. Blazing diagonal collision seam plasma (t = 2.0..12s)
  float seamDist = abs(dot(p, diag));
  float seamAlong = abs(dot(p, vec2(-diag.y, diag.x)));
  float seamIntensity = collisionHeat * smoothstep(1.05, 0.05, seamAlong);
  float seamNoise = fbm2(vec3(p * 3.8, t * 0.65));
  col += vec3(3.8, 1.35, 0.22) * exp(-seamDist * 14.0) * seamIntensity * (0.65 + 0.7 * seamNoise);
  col += vec3(5.2, 3.6, 1.6) * exp(-seamDist * 40.0) * seamIntensity;

  // HUGE BLAST shockwave ring & white-hot flash (t = 7.7..12.6s)
  float blastProgress = clamp((t - 7.75) / 3.8, 0.0, 1.0);
  float ringRadius = blastProgress * 1.95;
  float distC = length(p);
  float ring = exp(-pow((distC - ringRadius) * 8.5, 2.0)) * blastWave;
  float coreFlash = exp(-distC * 2.4) * exp(-abs(t - 8.0) * 1.8) * smoothstep(7.5, 8.0, t);
  col += vec3(5.8, 2.6, 0.65) * ring * 1.45;
  col += vec3(6.5, 4.4, 2.2) * coreFlash * (1.0 - uReducedMotion * 0.45);

  // 6. Volumetric scattering fog (fiery amber -> brooding emerald cosmic mist)
  float doomFogMix = smoothstep(13.5, 20.5, t);
  col += sampleVolumetricFog(p, t, blastWave * 0.7 + collisionHeat * 0.35, doomFogMix);

  // Brooding emerald-lit volumetric aura & rim backlight behind the HiDPI 2D Doom mask
  col += shadeDoomAura(p, t, doomReveal, uPointer);

  // Smooth master fade-out at 26.5s -> 28.0s
  float fadeOut = 1.0 - smoothstep(26.5, 28.0, t);
  col *= fadeOut;

  // 8. ACES Filmic tone mapping + gamma 1/2.2
  col = acesFilm(col);
  col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));

  gl_FragColor = vec4(col, 1.0);
}
`;

// Crisp 28x28 classic Doctor Doom cursor: tall pointed emerald hood, gold clasps,
// furrowed angular silver-steel faceplate, cheek rivets, vents & glowing emerald eyes
export const DOOM_CURSOR_SVG_URL =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28" fill="none">` +
      `<defs>` +
      `<linearGradient id="h" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#3B9B4A"/><stop offset="0.45" stop-color="#1A5C2E"/><stop offset="1" stop-color="#071B0E"/></linearGradient>` +
      `<linearGradient id="m" x1="0" y1="0" x2="1" y2="0.15"><stop offset="0" stop-color="#F1F5F9"/><stop offset="0.46" stop-color="#CBD5E1"/><stop offset="0.62" stop-color="#64748B"/><stop offset="1" stop-color="#334155"/></linearGradient>` +
      `<radialGradient id="g" cx="0.35" cy="0.35" r="0.65"><stop offset="0" stop-color="#FFF5B8"/><stop offset="0.55" stop-color="#F4B938"/><stop offset="1" stop-color="#7A520B"/></radialGradient>` +
      `</defs>` +
      // Tall pointed emerald hood + draped shoulders
      `<path d="M14 0.8L16.2 3.2C19.8 6.8 22.8 11.4 23.6 18.2L25.4 25.8H2.6L4.4 18.2C5.2 11.4 8.2 6.8 11.8 3.2L14 0.8Z" fill="url(#h)" stroke="#040D07" stroke-width="0.9" stroke-linejoin="round"/>` +
      // Subtle emerald rim highlight on left hood edge & drape folds
      `<path d="M13.6 2C10.1 6.2 6.5 11.4 5.8 18.2L4.2 24.4" stroke="#5CD65C" stroke-width="0.8" stroke-linecap="round" opacity="0.6"/>` +
      `<path d="M6.4 22.2Q14 25.4 21.6 22.2" stroke="#092412" stroke-width="1" stroke-linecap="round"/>` +
      // Deep black interior hood shadow cavity
      `<path d="M8 9.2C9.6 5.9 11.9 4.4 14 4.4C16.1 4.4 18.4 5.9 20 9.2L20.8 19.6L14 23.4L7.2 19.6L8 9.2Z" fill="#030B06"/>` +
      // Sharp angular silver-steel faceplate
      `<path d="M9.1 9.6L14 7.7L18.9 9.6L19.6 15.6L17.4 20.8L14 22.4L10.6 20.8L8.4 15.6L9.1 9.6Z" fill="url(#m)" stroke="#0F172A" stroke-width="0.85" stroke-linejoin="round"/>` +
      // Furrowed V-brow ridge & angular nose bridge
      `<path d="M8.9 11.2L14 13.4L19.1 11.2" stroke="#0F172A" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M14 12.6L12.9 16.6H15.1L14 12.6Z" fill="#94A3B8" stroke="#1E293B" stroke-width="0.5" stroke-linejoin="round"/>` +
      // Recessed dark eye frames & glowing emerald eyes
      `<path d="M9.6 12.6L12.8 13.7L12.4 14.8L9.6 13.9Z" fill="#052E16"/>` +
      `<path d="M18.4 12.6L15.2 13.7L15.6 14.8L18.4 13.9Z" fill="#052E16"/>` +
      `<path d="M10 13L12.5 13.85L12.2 14.5L10 13.75Z" fill="#34D399"/>` +
      `<path d="M18 13L15.5 13.85L15.8 14.5L18 13.75Z" fill="#34D399"/>` +
      // Diagonal steel cheek rivets
      `<circle cx="10.2" cy="15.8" r="0.55" fill="#1E293B"/><circle cx="11.6" cy="16.4" r="0.5" fill="#1E293B"/>` +
      `<circle cx="17.8" cy="15.8" r="0.55" fill="#1E293B"/><circle cx="16.4" cy="16.4" r="0.5" fill="#1E293B"/>` +
      // Recessed mouthpiece & vertical grille vents
      `<rect x="11.2" y="17.8" width="5.6" height="2.8" rx="0.4" fill="#1E293B"/>` +
      `<path d="M12.3 18.1V20.3M13.4 18.1V20.3M14.6 18.1V20.3M15.7 18.1V20.3" stroke="#94A3B8" stroke-width="0.6" stroke-linecap="round"/>` +
      // Two shiny gold circular cloak clasps
      `<circle cx="7.4" cy="24.2" r="2" fill="url(#g)" stroke="#3E2904" stroke-width="0.55"/>` +
      `<circle cx="20.6" cy="24.2" r="2" fill="url(#g)" stroke="#3E2904" stroke-width="0.55"/>` +
    `</svg>`
  );
