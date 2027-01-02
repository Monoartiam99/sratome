'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  FULLSCREEN_VERT,
  INCURSION_FRAG,
} from './incursionShaders';

export interface IncursionEasterEggProps {
  onComplete: () => void;
}

const TOTAL_DURATION = 28.0;
const BLAST_TIME = 8.0;
const COLLAPSE_HUD_TIME = 8.0;
const DOOM_PHASE_START = 17.8;
const FADE_OUT_START = 26.5;

const AUDIO_FADE_IN_END = 1.4;
const AUDIO_FADE_OUT_START = 25.0;
const AUDIO_FADE_OUT_END = 27.2;
const AUDIO_TARGET_VOLUME = 0.85;

// Diagonal axis matching the shader's colliding Earths
const DIAG_X = 0.83;
const DIAG_Y = 0.56;
const DIAG_LEN = Math.hypot(DIAG_X, DIAG_Y);
const NORM_X = DIAG_X / DIAG_LEN;
const NORM_Y = DIAG_Y / DIAG_LEN;
// Tangent along collision seam
const TAN_X = -NORM_Y;
const TAN_Y = NORM_X;

interface Vec2 {
  x: number;
  y: number;
}

interface RemnantChunk {
  // 3D position in world units centered on screen (z > 0 closer to camera)
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  // Target orbital drift speed during aftermath (12s - 26.5s)
  orbitAngle: number;
  orbitSpeed: number;
  orbitRadius: number;
  bobPhase: number;
  bobAmp: number;
  // 3D tumbling orientation
  rot: number;
  spin: number;
  tiltX: number;
  tiltY: number;
  tiltSpinX: number;
  tiltSpinY: number;
  // Visual geometry & material
  baseRadius: number;
  verts: Vec2[];
  ridgeVerts: Vec2[];
  crackAngle: number;
  crackLen: number;
  crustHue: 'slate' | 'ocean' | 'earth';
  heat: number; // 1 = freshly molten, 0 = cooled rock
  isFrontLayer: boolean;
  seed: number;
}

interface BlastEmber {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  heat: number; // 1 = white-hot, 0 = deep orange
  drag: number;
  phase: number;
  persistent: boolean; // true = swirls continuously through Doom aftermath
  alpha: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number) {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function smoothstep(t: number) {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
  label: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
    console.warn(`[IncursionEasterEgg] ${label} shader compile failed:`, info);
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGLRenderingContext,
  vertSource: string,
  fragSource: string
): {
  program: WebGLProgram;
  vert: WebGLShader;
  frag: WebGLShader;
  buffer: WebGLBuffer;
  aPos: number;
  uResolution: WebGLUniformLocation | null;
  uTime: WebGLUniformLocation | null;
  uPointer: WebGLUniformLocation | null;
  uReducedMotion: WebGLUniformLocation | null;
} | null {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertSource, 'vertex');
  if (!vert) return null;
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSource, 'fragment');
  if (!frag) {
    gl.deleteShader(vert);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }

  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program) || 'Unknown program link error';
    console.warn('[IncursionEasterEgg] WebGL program link failed:', info);
    gl.deleteProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }

  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return null;
  }

  // Fullscreen quad (triangle strip)
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );

  const aPos = gl.getAttribLocation(program, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  return {
    program,
    vert,
    frag,
    buffer,
    aPos,
    uResolution: gl.getUniformLocation(program, 'uResolution'),
    uTime: gl.getUniformLocation(program, 'uTime'),
    uPointer: gl.getUniformLocation(program, 'uPointer'),
    uReducedMotion: gl.getUniformLocation(program, 'uReducedMotion'),
  };
}

function createRemnantChunks(
  count: number,
  viewW: number,
  viewH: number,
  rng: () => number
): RemnantChunk[] {
  const chunks: RemnantChunk[] = [];
  const minDim = Math.min(viewW, viewH);
  const maxDim = Math.max(viewW, viewH);

  for (let i = 0; i < count; i++) {
    // Distribute evenly around all angles so remnants scatter across the entire screen
    const angle = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.42;
    const isFrontLayer = i % 3 === 0;
    const speedMag = (0.34 + Math.pow(rng(), 0.72) * 0.92) * minDim * 0.95;

    // Generate jagged irregular rock polygon (6 to 9 vertices)
    const sides = 6 + Math.floor(rng() * 4);
    const verts: Vec2[] = [];
    const ridgeVerts: Vec2[] = [];
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2 + (rng() - 0.5) * 0.24;
      const r = 0.62 + rng() * 0.54;
      verts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
      // Inner lit bevel facet shifted slightly off-center for rocky relief
      const rr = r * (0.42 + rng() * 0.26);
      ridgeVerts.push({
        x: Math.cos(a + 0.14) * rr - 0.1,
        y: Math.sin(a + 0.14) * rr - 0.1,
      });
    }

    const sizeTier = rng();
    const baseRadius =
      sizeTier > 0.84
        ? lerp(22, 42, rng())
        : sizeTier > 0.45
          ? lerp(11, 23, rng())
          : lerp(5, 12, rng());

    // Final resting ring around the viewport perimeter/midfield so chunks frame Doom
    const orbitRadius = lerp(minDim * 0.34, maxDim * 0.62, Math.pow(rng(), 0.78));
    const hueRoll = rng();
    const crustHue: RemnantChunk['crustHue'] =
      hueRoll < 0.34 ? 'ocean' : hueRoll < 0.68 ? 'earth' : 'slate';

    // Spawn near the center collision zone
    const startR = rng() * minDim * 0.12;
    chunks.push({
      x: Math.cos(angle) * startR,
      y: Math.sin(angle) * startR,
      z: isFrontLayer ? lerp(80, 260, rng()) : lerp(-280, -40, rng()),
      vx: Math.cos(angle) * speedMag,
      vy: Math.sin(angle) * speedMag * 0.86,
      vz: (rng() - 0.42) * 260,
      orbitAngle: angle,
      orbitSpeed: (rng() > 0.5 ? 1 : -1) * lerp(0.025, 0.085, rng()),
      orbitRadius,
      bobPhase: rng() * Math.PI * 2,
      bobAmp: lerp(6, 20, rng()),
      rot: rng() * Math.PI * 2,
      spin: (rng() - 0.5) * 4.4,
      tiltX: rng() * Math.PI * 2,
      tiltY: rng() * Math.PI * 2,
      tiltSpinX: (rng() - 0.5) * 2.1,
      tiltSpinY: (rng() - 0.5) * 2.1,
      baseRadius,
      verts,
      ridgeVerts,
      crackAngle: (rng() - 0.5) * Math.PI,
      crackLen: lerp(0.45, 0.82, rng()),
      crustHue,
      heat: 0.75 + rng() * 0.25,
      isFrontLayer,
      seed: rng(),
    });
  }

  return chunks;
}

function createBlastEmber(
  rng: () => number,
  fromBlast: boolean,
  persistent: boolean,
  viewW: number,
  viewH: number
): BlastEmber {
  const minDim = Math.min(viewW, viewH);
  if (fromBlast) {
    const angle = rng() * Math.PI * 2;
    const speed = persistent
      ? lerp(80, 460, Math.pow(rng(), 0.7))
      : lerp(140, Math.max(580, minDim * 1.15), Math.pow(rng(), 0.62));
    return {
      x: viewW * 0.5 + (rng() - 0.5) * 28,
      y: viewH * 0.5 + (rng() - 0.5) * 28,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: persistent ? lerp(1.4, 3.6, rng()) : lerp(1.0, 2.8, rng()),
      life: 0,
      maxLife: persistent ? lerp(10, 22, rng()) : lerp(1.1, 3.4, rng()),
      heat: lerp(0.65, 1.0, rng()),
      drag: persistent ? lerp(0.968, 0.985, rng()) : lerp(0.972, 0.99, rng()),
      phase: rng() * Math.PI * 2,
      persistent,
      alpha: lerp(0.42, 0.95, rng()),
    };
  }

  // Pre-blast seam sparks ejecting perpendicular to the collision diagonal
  const side = rng() > 0.5 ? 1 : -1;
  const seamPos = (rng() * 2 - 1) * minDim * 0.2;
  const baseAngle = Math.atan2(TAN_Y * side, TAN_X * side);
  const angle = baseAngle + (rng() - 0.5) * 0.95;
  const speed = lerp(110, 420, rng());
  return {
    x: viewW * 0.5 + TAN_X * seamPos,
    y: viewH * 0.5 + TAN_Y * seamPos,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    size: lerp(1.0, 2.4, rng()),
    life: 0,
    maxLife: lerp(0.55, 1.35, rng()),
    heat: lerp(0.75, 1.0, rng()),
    drag: 0.982,
    phase: rng() * Math.PI * 2,
    persistent: false,
    alpha: lerp(0.5, 0.92, rng()),
  };
}

function drawRemnantChunk(
  ctx: CanvasRenderingContext2D,
  chunk: RemnantChunk,
  cx: number,
  cy: number,
  pointerX: number,
  pointerY: number,
  coolToEmerald: number,
  globalAlpha: number
) {
  // Simple 3D perspective projection
  const fov = 720;
  const depth = clamp(fov / Math.max(160, fov - chunk.z), 0.42, 1.9);
  const parallax = (depth - 0.6) * 26;
  const sx = cx + chunk.x * depth + pointerX * parallax;
  const sy = cy + chunk.y * depth + pointerY * parallax * 0.7;

  // Cull far off-screen chunks quickly
  const rProj = chunk.baseRadius * depth;
  if (
    sx + rProj * 2.4 < 0 ||
    sx - rProj * 2.4 > cx * 2 ||
    sy + rProj * 2.4 < 0 ||
    sy - rProj * 2.4 > cy * 2
  ) {
    return;
  }

  // Simulate 3D tumbling foreshortening via tiltX / tiltY
  const scaleX = 0.68 + 0.34 * Math.abs(Math.cos(chunk.tiltY));
  const scaleY = 0.68 + 0.34 * Math.abs(Math.cos(chunk.tiltX));
  const depthFade = clamp((chunk.z + 320) / 560, 0.48, 1.0);
  const heat = chunk.heat;

  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(chunk.rot);
  ctx.scale(scaleX * rProj, scaleY * rProj);
  ctx.globalAlpha = globalAlpha * depthFade;

  // Crisp subtle drop-shadow giving depth separation against the fog & mask
  ctx.save();
  ctx.translate(0.16, 0.22);
  ctx.beginPath();
  for (let i = 0; i < chunk.verts.length; i++) {
    const v = chunk.verts[i];
    if (i === 0) ctx.moveTo(v.x, v.y);
    else ctx.lineTo(v.x, v.y);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fill();
  ctx.restore();

  // Main dark rocky crust polygon with subtle Earth biome tint
  ctx.beginPath();
  for (let i = 0; i < chunk.verts.length; i++) {
    const v = chunk.verts[i];
    if (i === 0) ctx.moveTo(v.x, v.y);
    else ctx.lineTo(v.x, v.y);
  }
  ctx.closePath();

  const bodyGrad = ctx.createLinearGradient(-1, -1, 1, 1);
  if (chunk.crustHue === 'ocean') {
    bodyGrad.addColorStop(0, lerpColor('#24384E', '#132422', coolToEmerald));
    bodyGrad.addColorStop(0.55, '#121922');
    bodyGrad.addColorStop(1, '#080B10');
  } else if (chunk.crustHue === 'earth') {
    bodyGrad.addColorStop(0, lerpColor('#3E3328', '#1A2622', coolToEmerald));
    bodyGrad.addColorStop(0.55, '#1A1614');
    bodyGrad.addColorStop(1, '#09090B');
  } else {
    bodyGrad.addColorStop(0, lerpColor('#383E46', '#182423', coolToEmerald));
    bodyGrad.addColorStop(0.55, '#17191E');
    bodyGrad.addColorStop(1, '#07080B');
  }
  ctx.fillStyle = bodyGrad;
  ctx.fill();

  // Specular sunlit / emerald-lit bevel facet
  ctx.beginPath();
  for (let i = 0; i < chunk.ridgeVerts.length; i++) {
    const v = chunk.ridgeVerts[i];
    if (i === 0) ctx.moveTo(v.x, v.y);
    else ctx.lineTo(v.x, v.y);
  }
  ctx.closePath();
  ctx.fillStyle =
    coolToEmerald > 0.4
      ? `rgba(82, 168, 134, ${0.14 + 0.08 * (1 - heat)})`
      : `rgba(218, 224, 232, ${0.12 + 0.1 * heat})`;
  ctx.fill();

  // Glowing molten internal fracture line
  if (heat > 0.06) {
    const ca = Math.cos(chunk.crackAngle);
    const sa = Math.sin(chunk.crackAngle);
    ctx.beginPath();
    ctx.moveTo(-ca * chunk.crackLen * 0.72, -sa * chunk.crackLen * 0.72);
    ctx.lineTo(sa * 0.14, -ca * 0.14);
    ctx.lineTo(ca * chunk.crackLen * 0.65, sa * chunk.crackLen * 0.65);
    ctx.strokeStyle = `rgba(255, ${Math.round(lerp(82, 228, heat))}, ${Math.round(lerp(20, 128, heat * heat))}, ${clamp(heat * 0.92, 0, 0.95)})`;
    ctx.lineWidth = 0.095;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // Glowing molten orange-red fracture edge transitioning subtly to emerald rim light
  ctx.beginPath();
  for (let i = 0; i < chunk.verts.length; i++) {
    const v = chunk.verts[i];
    if (i === 0) ctx.moveTo(v.x, v.y);
    else ctx.lineTo(v.x, v.y);
  }
  ctx.closePath();

  const rimR = Math.round(lerp(255, 34, coolToEmerald * (1 - heat * 0.55)));
  const rimG = Math.round(
    lerp(lerp(72, 182, heat), 211, coolToEmerald * (1 - heat * 0.5))
  );
  const rimB = Math.round(
    lerp(lerp(24, 62, heat), 153, coolToEmerald * (1 - heat * 0.5))
  );
  const rimAlpha = clamp(0.28 + heat * 0.65 + coolToEmerald * 0.18, 0.2, 0.95);
  ctx.strokeStyle = `rgba(${rimR}, ${rimG}, ${rimB}, ${rimAlpha})`;
  ctx.lineWidth = 0.068;
  ctx.stroke();

  ctx.restore();
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const c = clamp(t, 0, 1);
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const rr = Math.round(ar + (br - ar) * c);
  const rg = Math.round(ag + (bg - ag) * c);
  const rb = Math.round(ab + (bb - ab) * c);
  return `rgb(${rr}, ${rg}, ${rb})`;
}

function drawSilverClasp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Soft cast shadow onto draped emerald shoulder fabric
  ctx.beginPath();
  ctx.arc(r * 0.16, r * 0.22, r * 1.14, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(2, 6, 4, 0.78)';
  ctx.fill();

  // Outer weathered gunmetal rim
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
  ctx.fillStyle = '#0B0F14';
  ctx.fill();

  // Matte silver-steel circular clasp body (#94A3B8 -> #475569 -> #1E293B)
  const sphereGrad = ctx.createRadialGradient(
    -r * 0.3,
    -r * 0.34,
    r * 0.08,
    r * 0.06,
    r * 0.1,
    r * 1.06
  );
  sphereGrad.addColorStop(0.0, '#CBD5E1');
  sphereGrad.addColorStop(0.24, '#94A3B8');
  sphereGrad.addColorStop(0.58, '#475569');
  sphereGrad.addColorStop(0.88, '#1E293B');
  sphereGrad.addColorStop(1.0, '#0F172A');
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = sphereGrad;
  ctx.fill();

  // Crisp comic ink outline
  ctx.lineWidth = r * 0.13;
  ctx.strokeStyle = '#070A0E';
  ctx.stroke();

  // Engraved inner concentric ring
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.lineWidth = r * 0.075;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.stroke();

  // Inner raised steel boss highlight ring
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.65, 1.02 * Math.PI, 1.62 * Math.PI);
  ctx.lineWidth = r * 0.06;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.62)';
  ctx.stroke();

  // Subtle gritty comic scratch marks across the silver surface
  ctx.beginPath();
  ctx.moveTo(-r * 0.42, r * 0.18);
  ctx.lineTo(-r * 0.12, r * 0.04);
  ctx.moveTo(r * 0.18, -r * 0.36);
  ctx.lineTo(r * 0.46, -r * 0.14);
  ctx.moveTo(-r * 0.2, -r * 0.48);
  ctx.lineTo(r * 0.06, -r * 0.34);
  ctx.strokeStyle = 'rgba(7, 10, 14, 0.42)';
  ctx.lineWidth = r * 0.045;
  ctx.stroke();

  // Matte specular upper-left arc
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.84, 1.08 * Math.PI, 1.54 * Math.PI);
  ctx.lineWidth = r * 0.1;
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.52)';
  ctx.stroke();

  ctx.restore();
}

function drawRivet(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  litFactor: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Deep recessed socket shadow
  ctx.beginPath();
  ctx.arc(r * 0.14, r * 0.2, r * 1.38, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(4, 6, 9, 0.88)';
  ctx.fill();

  // Chunky weathered gunmetal rivet head
  const rg = ctx.createRadialGradient(
    -r * 0.32,
    -r * 0.36,
    r * 0.08,
    0,
    0,
    r * 1.06
  );
  rg.addColorStop(0, lerpColor('#6D757D', '#CBD5E1', litFactor));
  rg.addColorStop(0.52, lerpColor('#2B3138', '#4E5761', litFactor));
  rg.addColorStop(1, '#0B0E11');
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = rg;
  ctx.fill();

  ctx.lineWidth = r * 0.2;
  ctx.strokeStyle = '#06080B';
  ctx.stroke();

  // Crisp metallic glint pinpoint
  ctx.beginPath();
  ctx.arc(-r * 0.28, -r * 0.3, r * 0.26, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(226, 232, 240, ${lerp(0.28, 0.82, litFactor)})`;
  ctx.fill();

  ctx.restore();
}

function drawComicHatching(
  ctx: CanvasRenderingContext2D,
  strokes: Array<[number, number, number, number]>,
  color: string,
  lineWidth: number
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i < strokes.length; i++) {
    const [x0, y0, x1, y1] = strokes[i];
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
  }
  ctx.stroke();
  ctx.restore();
}

function traceFaceplatePath(ctx: CanvasRenderingContext2D) {
  ctx.beginPath();
  // Heavy domed crown rounded smoothly into temples
  ctx.moveTo(0, -0.57);
  ctx.bezierCurveTo(0.2, -0.57, 0.335, -0.43, 0.35, -0.18);
  // Wide armored side-cheekplate contour
  ctx.lineTo(0.36, 0.04);
  ctx.lineTo(0.33, 0.22);
  // Squared-off gritty jaw taper
  ctx.lineTo(0.255, 0.385);
  ctx.lineTo(0.135, 0.475);
  ctx.lineTo(0.055, 0.488);
  ctx.lineTo(-0.055, 0.488);
  ctx.lineTo(-0.135, 0.475);
  ctx.lineTo(-0.255, 0.385);
  ctx.lineTo(-0.33, 0.22);
  ctx.lineTo(-0.36, 0.04);
  ctx.lineTo(-0.35, -0.18);
  ctx.bezierCurveTo(-0.335, -0.43, -0.2, -0.57, 0, -0.57);
  ctx.closePath();
}

function drawDoctorDoom(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  viewW: number,
  viewH: number,
  t: number,
  pointerX: number,
  pointerY: number,
  reducedMotion: boolean,
  alpha: number
) {
  if (alpha <= 0.005) return;

  const reveal = smoothstep(clamp((t - DOOM_PHASE_START) / 2.2, 0, 1));
  const breathe = reducedMotion ? 0 : Math.sin(t * 0.95) * 0.008;
  const eyePulse = reducedMotion ? 0.95 : 0.88 + 0.12 * Math.sin(t * 2.45 + 0.5);
  const scale = lerp(0.9, 1.0, reveal) + breathe;

  // Keep rounded hood, stitched seam, draped shoulders & silver clasps cleanly framed
  const heroSize = Math.min(viewW * 0.46, viewH * 0.52) * scale;
  const baseY = cy + heroSize * 0.07;

  // 5-layer differential 3D mouse parallax offsets
  const pHoodX = pointerX * heroSize * 0.018;
  const pHoodY = pointerY * heroSize * 0.012;
  const pCavityX = pointerX * heroSize * 0.028;
  const pCavityY = pointerY * heroSize * 0.018;
  const pMaskX = pointerX * heroSize * 0.048;
  const pMaskY = pointerY * heroSize * 0.032;
  const pEyesX = pointerX * heroSize * 0.056;
  const pEyesY = pointerY * heroSize * 0.036;
  const pCowlX = pointerX * heroSize * 0.034;
  const pCowlY = pointerY * heroSize * 0.022;

  ctx.save();
  ctx.globalAlpha = alpha * reveal;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // ------------------------------------------------------------------
  // 0. Brooding Emerald Backlight Aura behind Hood
  // ------------------------------------------------------------------
  ctx.save();
  ctx.translate(cx + pHoodX * 0.5, baseY - heroSize * 0.04);
  const auraGrad = ctx.createRadialGradient(
    -heroSize * 0.12,
    -heroSize * 0.18,
    heroSize * 0.08,
    0,
    0,
    heroSize * 1.15
  );
  auraGrad.addColorStop(0.0, 'rgba(52, 211, 153, 0.22)');
  auraGrad.addColorStop(0.42, 'rgba(16, 185, 129, 0.1)');
  auraGrad.addColorStop(0.75, 'rgba(6, 78, 59, 0.05)');
  auraGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, 0, heroSize * 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // ------------------------------------------------------------------
  // 1. Rounded Heavy Emerald Hood with Prominent Vertical Stitched Seam
  // ------------------------------------------------------------------
  ctx.save();
  ctx.translate(cx + pHoodX, baseY + pHoodY);
  ctx.scale(heroSize, heroSize);

  const traceHoodOuter = () => {
    ctx.beginPath();
    // Heavy rounded stitched hood peak (broader & weightier than pointed cowl)
    ctx.moveTo(0, -1.01);
    ctx.bezierCurveTo(0.24, -1.01, 0.44, -0.84, 0.52, -0.54);
    ctx.bezierCurveTo(0.6, -0.24, 0.62, 0.02, 0.6, 0.24);
    // Broad shoulder mantle
    ctx.bezierCurveTo(0.7, 0.31, 0.85, 0.4, 0.96, 0.52);
    ctx.bezierCurveTo(1.05, 0.62, 1.08, 0.78, 1.07, 0.98);
    ctx.lineTo(-1.07, 0.98);
    ctx.bezierCurveTo(-1.08, 0.78, -1.05, 0.62, -0.96, 0.52);
    ctx.bezierCurveTo(-0.85, 0.4, -0.7, 0.31, -0.6, 0.24);
    ctx.bezierCurveTo(-0.62, 0.02, -0.6, -0.24, -0.52, -0.54);
    ctx.bezierCurveTo(-0.44, -0.84, -0.24, -1.01, 0, -1.01);
    ctx.closePath();
  };

  traceHoodOuter();
  const hoodGrad = ctx.createLinearGradient(-0.74, -0.9, 0.76, 0.56);
  hoodGrad.addColorStop(0.0, '#3F8E47');
  hoodGrad.addColorStop(0.28, '#215B2A');
  hoodGrad.addColorStop(0.62, '#0D2512');
  hoodGrad.addColorStop(1.0, '#050C07');
  ctx.fillStyle = hoodGrad;
  ctx.fill();

  ctx.save();
  traceHoodOuter();
  ctx.clip();

  // Left-side heavy emerald cloth ridge highlight
  ctx.beginPath();
  ctx.moveTo(-0.02, -1.0);
  ctx.bezierCurveTo(-0.24, -0.88, -0.42, -0.58, -0.5, -0.18);
  ctx.bezierCurveTo(-0.56, 0.14, -0.62, 0.38, -0.88, 0.62);
  ctx.lineTo(-1.07, 0.98);
  ctx.lineTo(-0.48, 0.98);
  ctx.bezierCurveTo(-0.44, 0.48, -0.42, 0.02, -0.34, -0.36);
  ctx.bezierCurveTo(-0.26, -0.68, -0.14, -0.88, -0.01, -1.0);
  ctx.closePath();
  const leftFoldGrad = ctx.createLinearGradient(-0.7, -0.85, -0.2, 0.58);
  leftFoldGrad.addColorStop(0.0, 'rgba(63, 142, 71, 0.52)');
  leftFoldGrad.addColorStop(0.5, 'rgba(33, 91, 42, 0.28)');
  leftFoldGrad.addColorStop(1.0, 'rgba(13, 37, 18, 0.0)');
  ctx.fillStyle = leftFoldGrad;
  ctx.fill();

  // Deep ink shadow pool down the right side of the hood
  ctx.beginPath();
  ctx.moveTo(0.04, -1.0);
  ctx.bezierCurveTo(0.32, -0.8, 0.48, -0.4, 0.5, 0.18);
  ctx.bezierCurveTo(0.62, 0.36, 0.84, 0.46, 1.07, 0.7);
  ctx.lineTo(1.07, 0.98);
  ctx.lineTo(0.3, 0.98);
  ctx.bezierCurveTo(0.34, 0.4, 0.36, -0.22, 0.22, -0.66);
  ctx.closePath();
  ctx.fillStyle = 'rgba(3, 8, 5, 0.62)';
  ctx.fill();

  // Heavy draped comic fold lines
  const foldLines: Array<[number, number, number, number, number, number, string, number]> = [
    [-0.14, -0.92, -0.34, -0.62, -0.48, -0.1, 'rgba(4, 10, 6, 0.68)', 0.022],
    [-0.22, -0.82, -0.42, -0.48, -0.56, 0.1, 'rgba(63, 142, 71, 0.26)', 0.013],
    [0.14, -0.92, 0.34, -0.6, 0.48, -0.08, 'rgba(3, 8, 5, 0.78)', 0.024],
    [0.24, -0.78, 0.42, -0.44, 0.55, 0.14, 'rgba(33, 91, 42, 0.24)', 0.012],
    [-0.6, 0.26, -0.78, 0.48, -0.96, 0.86, 'rgba(3, 8, 5, 0.72)', 0.024],
    [0.6, 0.26, 0.78, 0.48, 0.96, 0.86, 'rgba(3, 8, 5, 0.82)', 0.024],
  ];
  for (let i = 0; i < foldLines.length; i++) {
    const [x0, y0, cpx, cpy, x1, y1, color, lw] = foldLines[i];
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cpx, cpy, x1, y1);
    ctx.strokeStyle = color;
    ctx.lineWidth = lw;
    ctx.stroke();
  }

  // Gritty comic ink hatching strokes along left & right hood sides
  const hoodHatchLeft: Array<[number, number, number, number]> = [];
  const hoodHatchRight: Array<[number, number, number, number]> = [];
  for (let i = 0; i < 14; i++) {
    const y = -0.68 + i * 0.068;
    const xSpread = 0.42 + Math.sin(clamp((y + 0.7) / 1.1, 0, 1) * Math.PI * 0.65) * 0.12;
    hoodHatchLeft.push([-xSpread - 0.08, y + 0.02, -xSpread + 0.04, y - 0.03]);
    hoodHatchRight.push([xSpread - 0.05, y - 0.03, xSpread + 0.09, y + 0.025]);
  }
  drawComicHatching(ctx, hoodHatchLeft, 'rgba(3, 8, 5, 0.56)', 0.011);
  drawComicHatching(ctx, hoodHatchRight, 'rgba(2, 6, 4, 0.72)', 0.013);

  // Subtle emerald rim along left hood edge
  ctx.beginPath();
  ctx.moveTo(-0.98, 0.56);
  ctx.bezierCurveTo(-0.88, 0.44, -0.68, 0.32, -0.59, 0.22);
  ctx.bezierCurveTo(-0.61, -0.02, -0.58, -0.28, -0.5, -0.55);
  ctx.bezierCurveTo(-0.42, -0.82, -0.23, -0.99, 0.0, -1.0);
  ctx.strokeStyle = 'rgba(110, 200, 118, 0.58)';
  ctx.lineWidth = 0.019;
  ctx.stroke();

  // Prominent vertical stitched center seam running down the top peak of the hood
  ctx.beginPath();
  ctx.moveTo(0, -1.01);
  ctx.lineTo(0, -0.66);
  ctx.strokeStyle = '#040A06';
  ctx.lineWidth = 0.028;
  ctx.stroke();

  // Subtle highlight bevel right beside center seam
  ctx.beginPath();
  ctx.moveTo(-0.018, -1.0);
  ctx.lineTo(-0.018, -0.67);
  ctx.strokeStyle = 'rgba(110, 200, 118, 0.32)';
  ctx.lineWidth = 0.011;
  ctx.stroke();

  // Crisp horizontal cross-stitches along the vertical hood seam
  const stitchYs = [-0.96, -0.905, -0.85, -0.795, -0.74, -0.685];
  for (let i = 0; i < stitchYs.length; i++) {
    const sy = stitchYs[i];
    const halfW = i === 0 ? 0.036 : 0.044;
    // Deep ink thread shadow
    ctx.beginPath();
    ctx.moveTo(-halfW, sy + 0.008);
    ctx.lineTo(halfW, sy + 0.008);
    ctx.strokeStyle = 'rgba(2, 6, 3, 0.85)';
    ctx.lineWidth = 0.02;
    ctx.stroke();

    // Worn heavy olive-grey stitch thread
    ctx.beginPath();
    ctx.moveTo(-halfW, sy);
    ctx.lineTo(halfW, sy);
    ctx.strokeStyle = i < 4 ? '#5D9C63' : '#3C6D41';
    ctx.lineWidth = 0.012;
    ctx.stroke();

    // Stitch puncture eyelets
    ctx.fillStyle = '#030804';
    ctx.beginPath();
    ctx.arc(-halfW, sy, 0.011, 0, Math.PI * 2);
    ctx.arc(halfW, sy, 0.011, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // unclip hood

  // Crisp comic outer ink outline
  traceHoodOuter();
  ctx.strokeStyle = '#030704';
  ctx.lineWidth = 0.024;
  ctx.stroke();
  ctx.restore();

  // ------------------------------------------------------------------
  // 2. Deep Pitch-Black Interior Hood Shadow Cavity
  // ------------------------------------------------------------------
  ctx.save();
  ctx.translate(cx + pCavityX, baseY + pCavityY);
  ctx.scale(heroSize, heroSize);

  const traceCavity = () => {
    ctx.beginPath();
    ctx.moveTo(0, -0.71);
    ctx.bezierCurveTo(0.26, -0.71, 0.46, -0.46, 0.475, -0.06);
    ctx.bezierCurveTo(0.49, 0.25, 0.41, 0.5, 0.25, 0.62);
    ctx.lineTo(0, 0.67);
    ctx.lineTo(-0.25, 0.62);
    ctx.bezierCurveTo(-0.41, 0.5, -0.49, 0.25, -0.475, -0.06);
    ctx.bezierCurveTo(-0.46, -0.46, -0.26, -0.71, 0, -0.71);
    ctx.closePath();
  };

  traceCavity();
  const cavGrad = ctx.createRadialGradient(0, -0.14, 0.08, 0, 0.06, 0.68);
  cavGrad.addColorStop(0.0, '#070E0A');
  cavGrad.addColorStop(0.5, '#020403');
  cavGrad.addColorStop(1.0, '#000000');
  ctx.fillStyle = cavGrad;
  ctx.fill();

  // Thick folded emerald hood opening rim framing the cavity
  ctx.strokeStyle = '#091E0D';
  ctx.lineWidth = 0.062;
  ctx.stroke();

  // Subtle emerald inner edge highlight along left hood opening
  ctx.beginPath();
  ctx.moveTo(0.02, -0.73);
  ctx.bezierCurveTo(-0.27, -0.73, -0.47, -0.47, -0.485, -0.06);
  ctx.bezierCurveTo(-0.495, 0.2, -0.43, 0.44, -0.3, 0.58);
  ctx.strokeStyle = 'rgba(63, 142, 71, 0.48)';
  ctx.lineWidth = 0.017;
  ctx.stroke();

  ctx.restore();

  // ------------------------------------------------------------------
  // 3. Gunmetal / Weathered Charcoal-Steel Segmented Faceplate
  // ------------------------------------------------------------------
  ctx.save();
  ctx.translate(cx + pMaskX, baseY + pMaskY);
  ctx.scale(heroSize, heroSize);

  // Heavy shadow cast behind faceplate inside hood cavity
  ctx.save();
  ctx.translate(0.02, 0.032);
  traceFaceplatePath(ctx);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.86)';
  ctx.fill();
  ctx.restore();

  // Base weathered charcoal-steel gradient (#6D757D -> #454C54 -> #202429 -> #0B0E11)
  traceFaceplatePath(ctx);
  const steelGrad = ctx.createLinearGradient(-0.36, -0.48, 0.36, 0.42);
  steelGrad.addColorStop(0.0, '#6D757D');
  steelGrad.addColorStop(0.28, '#454C54');
  steelGrad.addColorStop(0.62, '#202429');
  steelGrad.addColorStop(1.0, '#0B0E11');
  ctx.fillStyle = steelGrad;
  ctx.fill();

  ctx.save();
  traceFaceplatePath(ctx);
  ctx.clip();

  // Subtle matte forehead dome highlight (left, NOT chrome)
  const foreGrad = ctx.createRadialGradient(-0.14, -0.36, 0.02, -0.1, -0.32, 0.31);
  foreGrad.addColorStop(0.0, 'rgba(156, 166, 176, 0.52)');
  foreGrad.addColorStop(0.55, 'rgba(69, 76, 84, 0.18)');
  foreGrad.addColorStop(1.0, 'rgba(32, 36, 41, 0.0)');
  ctx.fillStyle = foreGrad;
  ctx.fillRect(-0.38, -0.6, 0.76, 0.5);

  // Deep shadow falloff along right half of helmet
  const rightShadow = ctx.createLinearGradient(0.0, 0, 0.36, 0);
  rightShadow.addColorStop(0.0, 'rgba(11, 14, 17, 0.0)');
  rightShadow.addColorStop(0.65, 'rgba(11, 14, 17, 0.48)');
  rightShadow.addColorStop(1.0, 'rgba(5, 7, 9, 0.84)');
  ctx.fillStyle = rightShadow;
  ctx.fillRect(0.0, -0.6, 0.4, 1.15);

  // Upper hood cast shadow overhanging the forehead
  const browCast = ctx.createLinearGradient(0, -0.58, 0, -0.31);
  browCast.addColorStop(0.0, 'rgba(2, 4, 6, 0.88)');
  browCast.addColorStop(0.62, 'rgba(2, 4, 6, 0.3)');
  browCast.addColorStop(1.0, 'rgba(2, 4, 6, 0)');
  ctx.fillStyle = browCast;
  ctx.fillRect(-0.4, -0.6, 0.8, 0.32);

  // Subtle gritty emerald bounce reflection from eyes onto upper left cheek
  const emBounce = ctx.createRadialGradient(-0.22, 0.04, 0.01, -0.2, 0.06, 0.22);
  emBounce.addColorStop(0, `rgba(52, 211, 153, ${(0.16 * eyePulse).toFixed(3)})`);
  emBounce.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = emBounce;
  ctx.fillRect(-0.38, -0.14, 0.38, 0.42);

  // Gritty comic ink cross-hatch texture lines across forehead & cheeks
  const hatchForehead: Array<[number, number, number, number]> = [
    [-0.24, -0.42, -0.16, -0.34],
    [-0.2, -0.45, -0.12, -0.37],
    [-0.14, -0.47, -0.07, -0.39],
    [0.08, -0.46, 0.16, -0.38],
    [0.14, -0.43, 0.22, -0.34],
    [0.19, -0.39, 0.27, -0.3],
    [0.22, -0.34, 0.3, -0.25],
  ];
  const hatchCheeks: Array<[number, number, number, number]> = [
    [-0.31, 0.06, -0.24, 0.12],
    [-0.3, 0.11, -0.23, 0.17],
    [-0.29, 0.16, -0.22, 0.22],
    [0.22, 0.08, 0.3, 0.14],
    [0.21, 0.13, 0.29, 0.19],
    [0.2, 0.18, 0.28, 0.24],
    [0.18, 0.24, 0.26, 0.3],
    [0.16, 0.3, 0.24, 0.35],
    [-0.18, -0.4, -0.24, -0.33],
    [0.16, -0.42, 0.24, -0.41],
  ];
  drawComicHatching(ctx, hatchForehead, 'rgba(7, 9, 12, 0.42)', 0.0085);
  drawComicHatching(ctx, hatchCheeks, 'rgba(6, 8, 11, 0.46)', 0.009);

  // Subtle weathered surface sheen sweeping slowly across gunmetal armor
  if (!reducedMotion) {
    const sheenPhase = ((t * 0.2) % 1.0) * 1.9 - 0.95;
    ctx.save();
    ctx.rotate(-0.34);
    const sheenGrad = ctx.createLinearGradient(
      sheenPhase - 0.14,
      0,
      sheenPhase + 0.14,
      0
    );
    sheenGrad.addColorStop(0.0, 'rgba(203, 213, 225, 0.0)');
    sheenGrad.addColorStop(0.5, 'rgba(203, 213, 225, 0.11)');
    sheenGrad.addColorStop(1.0, 'rgba(203, 213, 225, 0.0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(sheenPhase - 0.14, -0.75, 0.28, 1.5);
    ctx.restore();
  }

  // Center forehead armor panel seam
  ctx.beginPath();
  ctx.moveTo(0, -0.57);
  ctx.lineTo(0, -0.14);
  ctx.strokeStyle = 'rgba(6, 8, 11, 0.8)';
  ctx.lineWidth = 0.015;
  ctx.stroke();

  // Subtle edge highlight beside center forehead seam
  ctx.beginPath();
  ctx.moveTo(-0.014, -0.55);
  ctx.lineTo(-0.014, -0.15);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.26)';
  ctx.lineWidth = 0.008;
  ctx.stroke();

  // Tall narrow vertical steel side-cheek strips curving into the jaw
  const drawSideStrip = (side: -1 | 1) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(side * 0.285, -0.12);
    ctx.lineTo(side * 0.345, -0.1);
    ctx.lineTo(side * 0.335, 0.18);
    ctx.lineTo(side * 0.255, 0.375);
    ctx.lineTo(side * 0.195, 0.355);
    ctx.lineTo(side * 0.27, 0.17);
    ctx.closePath();
    const stripGrad = ctx.createLinearGradient(side * 0.22, -0.05, side * 0.34, 0.25);
    stripGrad.addColorStop(0, side < 0 ? '#6D757D' : '#32383F');
    stripGrad.addColorStop(0.55, side < 0 ? '#3E454C' : '#1E2328');
    stripGrad.addColorStop(1, '#0B0E11');
    ctx.fillStyle = stripGrad;
    ctx.fill();
    ctx.strokeStyle = '#06080B';
    ctx.lineWidth = 0.014;
    ctx.stroke();

    // Vertical rivet studs along each side-cheek strip
    const litBase = side < 0 ? 0.78 : 0.24;
    drawRivet(ctx, side * 0.312, 0.02, 0.015, litBase);
    drawRivet(ctx, side * 0.304, 0.125, 0.015, litBase * 0.94);
    drawRivet(ctx, side * 0.272, 0.23, 0.0145, litBase * 0.88);
    drawRivet(ctx, side * 0.232, 0.328, 0.014, litBase * 0.82);
    ctx.restore();
  };
  drawSideStrip(-1);
  drawSideStrip(1);

  // Diagonal riveted cheek armor plates beneath each eye flanking the nose
  const drawCheekPlate = (side: -1 | 1) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(side * 0.072, 0.052);
    ctx.lineTo(side * 0.265, -0.008);
    ctx.lineTo(side * 0.262, 0.088);
    ctx.lineTo(side * 0.078, 0.148);
    ctx.closePath();
    const cg = ctx.createLinearGradient(side * 0.08, 0.02, side * 0.26, 0.12);
    cg.addColorStop(0, side < 0 ? '#747D86' : '#353B42');
    cg.addColorStop(0.6, side < 0 ? '#454C54' : '#202429');
    cg.addColorStop(1, '#0F1216');
    ctx.fillStyle = cg;
    ctx.fill();
    ctx.strokeStyle = '#06080B';
    ctx.lineWidth = 0.015;
    ctx.stroke();

    // Subtle top bevel highlight
    if (side < 0) {
      ctx.beginPath();
      ctx.moveTo(-0.252, 0.002);
      ctx.lineTo(-0.084, 0.058);
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.38)';
      ctx.lineWidth = 0.008;
      ctx.stroke();
    }

    // 4 chunky steel rivets along each diagonal cheek plate
    for (let i = 0; i < 4; i++) {
      const f = i / 3;
      const rx = side * lerp(0.105, 0.236, f);
      const ry = lerp(0.104, 0.044, f);
      drawRivet(
        ctx,
        rx,
        ry,
        0.0145,
        side < 0 ? lerp(0.76, 0.92, f) : lerp(0.28, 0.16, f)
      );
    }
    ctx.restore();
  };
  drawCheekPlate(-1);
  drawCheekPlate(1);

  // Deep pitch-black angular eye sockets recessed behind brow straps
  const drawEyeSocket = (side: -1 | 1) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(side * 0.058, -0.102);
    ctx.lineTo(side * 0.262, -0.168);
    ctx.lineTo(side * 0.258, -0.025);
    ctx.lineTo(side * 0.068, 0.025);
    ctx.closePath();
    ctx.fillStyle = '#000000';
    ctx.fill();
    ctx.strokeStyle = side < 0 ? '#5A626B' : '#1E2329';
    ctx.lineWidth = 0.014;
    ctx.stroke();
    ctx.strokeStyle = '#050709';
    ctx.lineWidth = 0.009;
    ctx.stroke();
    ctx.restore();
  };
  drawEyeSocket(-1);
  drawEyeSocket(1);

  // Heavy riveted diagonal brow straps sloping sharply down inward above both eyes
  const drawBrowStrap = (side: -1 | 1) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(side * 0.022, -0.145);
    ctx.lineTo(side * 0.312, -0.268);
    ctx.lineTo(side * 0.302, -0.188);
    ctx.lineTo(side * 0.026, -0.078);
    ctx.closePath();
    const bg = ctx.createLinearGradient(side * 0.03, -0.12, side * 0.3, -0.24);
    bg.addColorStop(0, side < 0 ? '#6D757D' : '#31373E');
    bg.addColorStop(0.5, side < 0 ? '#454C54' : '#202429');
    bg.addColorStop(1, '#0B0E11');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.strokeStyle = '#050709';
    ctx.lineWidth = 0.016;
    ctx.stroke();

    // Crisp upper edge bevel highlight on left brow strap
    if (side < 0) {
      ctx.beginPath();
      ctx.moveTo(-0.298, -0.258);
      ctx.lineTo(-0.034, -0.142);
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.5)';
      ctx.lineWidth = 0.01;
      ctx.stroke();
    }

    // 5 chunky round steel rivets per diagonal brow strap
    for (let i = 0; i < 5; i++) {
      const f = i / 4;
      const rx = side * lerp(0.056, 0.278, f);
      const ry = lerp(-0.118, -0.222, f);
      drawRivet(
        ctx,
        rx,
        ry,
        0.0175,
        side < 0 ? lerp(0.84, 0.96, f) : lerp(0.32, 0.14, f)
      );
    }
    ctx.restore();
  };
  drawBrowStrap(-1);
  drawBrowStrap(1);

  // Broad angular wedge nose with crisp left highlight edge, center ridge & darker right bevel
  // Left lit bevel
  ctx.beginPath();
  ctx.moveTo(0, -0.138);
  ctx.lineTo(-0.058, -0.115);
  ctx.lineTo(-0.095, 0.148);
  ctx.lineTo(0, 0.178);
  ctx.closePath();
  const noseL = ctx.createLinearGradient(-0.095, -0.06, 0, 0.15);
  noseL.addColorStop(0, '#8D96A0');
  noseL.addColorStop(0.55, '#555E67');
  noseL.addColorStop(1, '#2B3138');
  ctx.fillStyle = noseL;
  ctx.fill();

  // Right dark bevel
  ctx.beginPath();
  ctx.moveTo(0, -0.138);
  ctx.lineTo(0.058, -0.115);
  ctx.lineTo(0.095, 0.148);
  ctx.lineTo(0, 0.178);
  ctx.closePath();
  const noseR = ctx.createLinearGradient(0, -0.06, 0.095, 0.15);
  noseR.addColorStop(0, '#2C3238');
  noseR.addColorStop(0.7, '#161A1E');
  noseR.addColorStop(1, '#090B0E');
  ctx.fillStyle = noseR;
  ctx.fill();

  // Underside wedge shadow
  ctx.beginPath();
  ctx.moveTo(-0.095, 0.148);
  ctx.lineTo(0, 0.178);
  ctx.lineTo(0.095, 0.148);
  ctx.lineTo(0, 0.205);
  ctx.closePath();
  ctx.fillStyle = '#06080B';
  ctx.fill();

  // Crisp nose ink outline
  ctx.beginPath();
  ctx.moveTo(-0.058, -0.115);
  ctx.lineTo(-0.095, 0.148);
  ctx.lineTo(0, 0.178);
  ctx.lineTo(0.095, 0.148);
  ctx.lineTo(0.058, -0.115);
  ctx.strokeStyle = '#05070A';
  ctx.lineWidth = 0.015;
  ctx.stroke();

  // Sharp center ridge highlight
  ctx.beginPath();
  ctx.moveTo(0, -0.132);
  ctx.lineTo(0, 0.172);
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.56)';
  ctx.lineWidth = 0.011;
  ctx.stroke();

  // Crisp bright left highlight edge along nose bridge
  ctx.beginPath();
  ctx.moveTo(-0.052, -0.108);
  ctx.lineTo(-0.086, 0.142);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
  ctx.lineWidth = 0.009;
  ctx.stroke();

  // Recessed blocky horizontal mouth slit with vertical chin seam plates underneath
  const mpX = -0.168;
  const mpY = 0.228;
  const mpW = 0.336;
  const mpH = 0.088;

  // Heavy beveled outer recess around mouth slit
  ctx.fillStyle = '#050709';
  ctx.fillRect(mpX - 0.018, mpY - 0.016, mpW + 0.036, mpH + 0.032);
  const mpBorderGrad = ctx.createLinearGradient(mpX, mpY, mpX + mpW, mpY + mpH);
  mpBorderGrad.addColorStop(0, '#6D757D');
  mpBorderGrad.addColorStop(0.5, '#343A41');
  mpBorderGrad.addColorStop(1, '#101418');
  ctx.strokeStyle = mpBorderGrad;
  ctx.lineWidth = 0.014;
  ctx.strokeRect(mpX - 0.008, mpY - 0.008, mpW + 0.016, mpH + 0.016);

  // Pitch-black horizontal mouth cavity
  ctx.fillStyle = '#010203';
  ctx.fillRect(mpX, mpY, mpW, mpH);

  // Subtle dark steel horizontal tooth/grill bars inside blocky slit
  const slitCols = 8;
  const colW = mpW / slitCols;
  for (let i = 0; i < slitCols; i++) {
    const sx = mpX + i * colW + colW * 0.22;
    const sw = colW * 0.54;
    ctx.fillStyle = i < 4 ? 'rgba(109, 117, 125, 0.16)' : 'rgba(40, 45, 52, 0.16)';
    ctx.fillRect(sx, mpY + 0.012, sw * 0.28, mpH - 0.024);
    // Faint vertical divider bars
    if (i > 0) {
      ctx.fillStyle = '#191D22';
      ctx.fillRect(mpX + i * colW - 0.006, mpY, 0.012, mpH);
    }
  }
  // Faint emerald bounce inside center slit
  ctx.fillStyle = `rgba(16, 185, 129, ${(0.08 * eyePulse).toFixed(3)})`;
  ctx.fillRect(mpX + mpW * 0.3, mpY + 0.01, mpW * 0.4, mpH * 0.32);

  // Vertical chin seam plates underneath the mouth slit
  const chinYTop = mpY + mpH + 0.018;
  const chinYBot = 0.482;
  const chinPlates: Array<[number, number, string]> = [
    [-0.175, -0.06, '#5A626B'],
    [-0.06, 0.06, '#3B4249'],
    [0.06, 0.175, '#1D2126'],
  ];
  for (let i = 0; i < chinPlates.length; i++) {
    const [x0, x1, col] = chinPlates[i];
    ctx.beginPath();
    ctx.moveTo(x0, chinYTop);
    ctx.lineTo(x1, chinYTop);
    ctx.lineTo(x1 * 0.72, chinYBot);
    ctx.lineTo(x0 * 0.72, chinYBot);
    ctx.closePath();
    ctx.fillStyle = col;
    ctx.fill();
    ctx.strokeStyle = '#050709';
    ctx.lineWidth = 0.013;
    ctx.stroke();
  }

  // Horizontal gritty hatch lines across lower chin armor
  drawComicHatching(
    ctx,
    [
      [-0.14, 0.37, -0.08, 0.39],
      [-0.13, 0.405, -0.07, 0.425],
      [0.07, 0.375, 0.14, 0.395],
      [0.06, 0.415, 0.12, 0.435],
    ],
    'rgba(5, 7, 9, 0.5)',
    0.0085
  );

  ctx.restore(); // unclip faceplate

  // Crisp outer faceplate comic ink outline
  traceFaceplatePath(ctx);
  ctx.strokeStyle = '#040608';
  ctx.lineWidth = 0.022;
  ctx.stroke();
  ctx.restore();

  // ------------------------------------------------------------------
  // 4. Piercing Glowing Emerald-Green Eyes (slightly deeper parallax)
  // ------------------------------------------------------------------
  ctx.save();
  ctx.translate(cx + pEyesX, baseY + pEyesY);
  ctx.scale(heroSize, heroSize);
  ctx.globalCompositeOperation = 'lighter';

  const drawGlowingEye = (side: -1 | 1) => {
    const ex = side * 0.155;
    const ey = -0.068;

    // Wide emerald outer bloom halo (#059669 -> #10B981 -> #34D399)
    const bloom = ctx.createRadialGradient(ex, ey, 0.01, ex, ey, 0.24);
    bloom.addColorStop(0.0, `rgba(52, 211, 153, ${(0.62 * eyePulse).toFixed(3)})`);
    bloom.addColorStop(0.32, `rgba(16, 185, 129, ${(0.34 * eyePulse).toFixed(3)})`);
    bloom.addColorStop(0.68, `rgba(5, 150, 105, ${(0.14 * eyePulse).toFixed(3)})`);
    bloom.addColorStop(1.0, 'rgba(5, 150, 105, 0)');
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(ex, ey, 0.24, 0, Math.PI * 2);
    ctx.fill();

    // Fierce narrow emerald glow shape
    ctx.beginPath();
    ctx.moveTo(side * 0.075, -0.062);
    ctx.lineTo(side * 0.242, -0.122);
    ctx.lineTo(side * 0.236, -0.048);
    ctx.lineTo(side * 0.084, -0.014);
    ctx.closePath();
    ctx.fillStyle = `rgba(16, 185, 129, ${(0.96 * eyePulse).toFixed(3)})`;
    ctx.fill();

    // Bright mid emerald core
    ctx.beginPath();
    ctx.moveTo(side * 0.09, -0.06);
    ctx.lineTo(side * 0.228, -0.108);
    ctx.lineTo(side * 0.222, -0.056);
    ctx.lineTo(side * 0.096, -0.028);
    ctx.closePath();
    ctx.fillStyle = `rgba(52, 211, 153, ${eyePulse.toFixed(3)})`;
    ctx.fill();

    // Blazing white-emerald hot inner core (#D1FAE5)
    ctx.beginPath();
    ctx.moveTo(side * 0.105, -0.058);
    ctx.lineTo(side * 0.208, -0.092);
    ctx.lineTo(side * 0.202, -0.064);
    ctx.lineTo(side * 0.108, -0.042);
    ctx.closePath();
    ctx.fillStyle = `rgba(209, 250, 229, ${eyePulse.toFixed(3)})`;
    ctx.fill();
  };
  drawGlowingEye(-1);
  drawGlowingEye(1);
  ctx.restore();

  // ------------------------------------------------------------------
  // 5. Green Draped Shoulders, Dark Chest Recess, Braided Chain & Silver Clasps
  // ------------------------------------------------------------------
  ctx.save();
  ctx.translate(cx + pCowlX, baseY + pCowlY);
  ctx.scale(heroSize, heroSize);

  // Dark chest recess between draped emerald shoulders
  ctx.beginPath();
  ctx.moveTo(-0.56, 0.44);
  ctx.lineTo(0.56, 0.44);
  ctx.lineTo(0.62, 0.99);
  ctx.lineTo(-0.62, 0.99);
  ctx.closePath();
  const recessGrad = ctx.createRadialGradient(0, 0.56, 0.05, 0, 0.78, 0.56);
  recessGrad.addColorStop(0.0, '#070E0A');
  recessGrad.addColorStop(0.55, '#030604');
  recessGrad.addColorStop(1.0, '#010202');
  ctx.fillStyle = recessGrad;
  ctx.fill();

  // Draped green shoulder cloak panels flanking the dark chest recess
  const drawShoulderDrape = (side: -1 | 1) => {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(side * 1.07, 0.72);
    ctx.bezierCurveTo(side * 0.9, 0.56, side * 0.66, 0.44, side * 0.36, 0.36);
    ctx.bezierCurveTo(side * 0.3, 0.5, side * 0.32, 0.74, side * 0.42, 0.99);
    ctx.lineTo(side * 1.08, 0.99);
    ctx.closePath();
    const sGrad = ctx.createLinearGradient(side * 0.32, 0.4, side * 1.0, 0.92);
    if (side < 0) {
      sGrad.addColorStop(0.0, '#3F8E47');
      sGrad.addColorStop(0.38, '#215B2A');
      sGrad.addColorStop(0.78, '#0D2512');
      sGrad.addColorStop(1.0, '#050C07');
    } else {
      sGrad.addColorStop(0.0, '#1D4E25');
      sGrad.addColorStop(0.42, '#0D2512');
      sGrad.addColorStop(1.0, '#040A06');
    }
    ctx.fillStyle = sGrad;
    ctx.fill();

    // Draped comic cloth fold lines
    ctx.beginPath();
    ctx.moveTo(side * 0.52, 0.42);
    ctx.quadraticCurveTo(side * 0.68, 0.66, side * 0.62, 0.98);
    ctx.moveTo(side * 0.72, 0.5);
    ctx.quadraticCurveTo(side * 0.86, 0.7, side * 0.88, 0.98);
    ctx.strokeStyle = 'rgba(2, 7, 4, 0.74)';
    ctx.lineWidth = 0.024;
    ctx.stroke();

    // Gritty hatching along inner shoulder edge
    const hLines: Array<[number, number, number, number]> = [];
    for (let i = 0; i < 6; i++) {
      const y = 0.48 + i * 0.075;
      hLines.push([side * 0.35, y, side * 0.47, y + 0.03]);
    }
    drawComicHatching(ctx, hLines, 'rgba(2, 6, 4, 0.58)', 0.012);

    // Outer shoulder ink contour
    ctx.beginPath();
    ctx.moveTo(side * 1.07, 0.72);
    ctx.bezierCurveTo(side * 0.9, 0.56, side * 0.66, 0.44, side * 0.36, 0.36);
    ctx.bezierCurveTo(side * 0.3, 0.5, side * 0.32, 0.74, side * 0.42, 0.99);
    ctx.strokeStyle = '#030704';
    ctx.lineWidth = 0.024;
    ctx.stroke();

    // Rim light on left shoulder top edge
    if (side < 0) {
      ctx.beginPath();
      ctx.moveTo(-1.02, 0.68);
      ctx.bezierCurveTo(-0.84, 0.54, -0.6, 0.43, -0.36, 0.365);
      ctx.strokeStyle = 'rgba(110, 200, 118, 0.58)';
      ctx.lineWidth = 0.016;
      ctx.stroke();
    }
    ctx.restore();
  };
  drawShoulderDrape(-1);
  drawShoulderDrape(1);

  // Horizontal braided silver/steel chain spanning across lower chest between clasps
  const chainLinks = 13;
  const cxStart = -0.52;
  const cxEnd = 0.52;
  const chainYBase = 0.675;
  const chainSag = 0.085;

  // Chain shadow backing
  ctx.beginPath();
  ctx.moveTo(cxStart, chainYBase);
  ctx.quadraticCurveTo(0, chainYBase + chainSag + 0.03, cxEnd, chainYBase);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
  ctx.lineWidth = 0.068;
  ctx.stroke();

  for (let i = 0; i < chainLinks; i++) {
    const f = i / (chainLinks - 1);
    const lx = lerp(cxStart, cxEnd, f);
    // Quadratic bezier Y
    const inv = 1 - f;
    const ly =
      inv * inv * chainYBase +
      2 * inv * f * (chainYBase + chainSag) +
      f * f * chainYBase;
    const tilt = lerp(-0.28, 0.28, f) + (i % 2 === 0 ? 0.36 : -0.36);

    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(tilt);

    const linkGrad = ctx.createLinearGradient(-0.04, -0.025, 0.04, 0.025);
    linkGrad.addColorStop(0, '#CBD5E1');
    linkGrad.addColorStop(0.45, '#64748B');
    linkGrad.addColorStop(1, '#1E293B');

    ctx.beginPath();
    ctx.ellipse(0, 0, 0.056, 0.03, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#070A0E';
    ctx.lineWidth = 0.028;
    ctx.stroke();
    ctx.strokeStyle = linkGrad;
    ctx.lineWidth = 0.016;
    ctx.stroke();

    // Subtle specular glint on alternating braided links
    ctx.beginPath();
    ctx.ellipse(-0.012, -0.016, 0.022, 0.006, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.55)';
    ctx.fill();
    ctx.restore();
  }

  // Two matte silver-steel circular cloak clasps (bottom-left & bottom-right)
  drawSilverClasp(ctx, -0.53, 0.675, 0.13);
  drawSilverClasp(ctx, 0.53, 0.675, 0.13);

  ctx.restore(); // restore cowl
  ctx.restore(); // restore outer Doom transform
}

function drawLightningArc(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  segments: number,
  jitter: number,
  seed: number
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const pts: Vec2[] = [{ x: x0, y: y0 }];
  for (let i = 1; i < segments; i++) {
    const f = i / segments;
    // Pseudo-random deterministic crackle per frame tick
    const h = Math.sin((seed + i * 19.37) * 127.1) * 43758.5453;
    const n = (h - Math.floor(h)) * 2 - 1;
    const amp = jitter * (0.45 + 0.55 * Math.sin(f * Math.PI));
    pts.push({
      x: x0 + dx * f + nx * n * amp,
      y: y0 + dy * f + ny * n * amp,
    });
  }
  pts.push({ x: x1, y: y1 });

  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) {
    ctx.lineTo(pts[i].x, pts[i].y);
  }

  // Outer golden-yellow bloom (#EAB308)
  ctx.strokeStyle = 'rgba(234, 179, 8, 0.55)';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  // Electric yellow body (#FACC15)
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Hot white-yellow core (#FEF9C3)
  ctx.strokeStyle = '#FEF9C3';
  ctx.lineWidth = 0.75;
  ctx.stroke();
}

function drawStormbreakerCursor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  reducedMotion: boolean
) {
  // Classic up-left cursor silhouette (~46px visual span):
  // sharpened crescent axe blade tip locked cleanly to pointer hotspot (x, y),
  // chunky twisted Groot handle angling smoothly down-right.
  const scale = 1.04;
  const rot = -0.66;
  const tipX = -15.6;
  const tipY = -13.0;
  const cosR = Math.cos(rot);
  const sinR = Math.sin(rot);
  const offX = (tipX * cosR - tipY * sinR) * scale;
  const offY = (tipX * sinR + tipY * cosR) * scale;

  ctx.save();
  ctx.translate(x - offX, y - offY);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Reusable silhouette helpers (shared between true 3D drop shadow & body)
  const traceHandle = () => {
    ctx.beginPath();
    ctx.moveTo(-2.7, -11.4);
    ctx.bezierCurveTo(-3.9, -4.0, -3.5, 4.0, -3.0, 11.5);
    ctx.bezierCurveTo(-2.4, 18.2, -3.9, 25.0, -3.2, 31.0);
    ctx.quadraticCurveTo(-2.8, 33.4, -1.2, 33.8);
    ctx.lineTo(1.8, 33.4);
    ctx.quadraticCurveTo(3.3, 32.6, 3.2, 30.0);
    ctx.bezierCurveTo(2.4, 24.4, 3.8, 17.5, 3.0, 10.6);
    ctx.bezierCurveTo(2.5, 4.2, 3.8, -3.2, 2.8, -11.4);
    ctx.quadraticCurveTo(0.1, -13.2, -2.7, -11.4);
    ctx.closePath();
  };

  const tracePollOuter = () => {
    ctx.beginPath();
    ctx.moveTo(2.8, -8.4);
    ctx.lineTo(10.0, -7.8);
    ctx.lineTo(12.2, -5.6);
    ctx.lineTo(12.2, 5.6);
    ctx.lineTo(10.0, 7.8);
    ctx.lineTo(2.8, 8.4);
    ctx.closePath();
  };

  const traceBladeOuter = () => {
    ctx.beginPath();
    ctx.moveTo(-2.2, -7.2);
    ctx.bezierCurveTo(-7.6, -8.2, -12.0, -11.2, tipX, tipY);
    ctx.bezierCurveTo(-19.2, -4.6, -19.2, 4.8, -15.2, 12.8);
    ctx.bezierCurveTo(-11.4, 11.0, -7.4, 8.0, -2.2, 7.2);
    ctx.closePath();
  };

  const traceCollar = () => {
    ctx.beginPath();
    ctx.moveTo(-4.0, -8.8);
    ctx.lineTo(4.0, -8.8);
    ctx.lineTo(4.8, -4.6);
    ctx.lineTo(4.8, 4.6);
    ctx.lineTo(4.0, 8.8);
    ctx.lineTo(-4.0, 8.8);
    ctx.lineTo(-4.8, 4.6);
    ctx.lineTo(-4.8, -4.6);
    ctx.closePath();
  };

  // ------------------------------------------------------------------
  // 0. Crisp Full-Silhouette 3D Drop Shadow
  // ------------------------------------------------------------------
  ctx.save();
  ctx.translate(2.3, 2.9);
  ctx.fillStyle = 'rgba(2, 6, 23, 0.62)';
  traceHandle();
  ctx.fill();
  tracePollOuter();
  ctx.fill();
  traceBladeOuter();
  ctx.fill();
  traceCollar();
  ctx.fill();
  ctx.restore();

  // ------------------------------------------------------------------
  // 1. 3D Twisted Groot-Wood Handle (#7C4D2B -> #4E2E18 -> #26150A)
  // ------------------------------------------------------------------
  traceHandle();
  const woodGrad = ctx.createLinearGradient(-4.2, 0, 4.2, 0);
  woodGrad.addColorStop(0.0, '#7C4D2B');
  woodGrad.addColorStop(0.28, '#653C1F');
  woodGrad.addColorStop(0.62, '#4E2E18');
  woodGrad.addColorStop(1.0, '#26150A');
  ctx.fillStyle = woodGrad;
  ctx.fill();
  ctx.strokeStyle = '#120803';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Warm sculpted wood highlight along the lit left ridge
  ctx.beginPath();
  ctx.moveTo(-2.1, 9.6);
  ctx.bezierCurveTo(-1.3, 15.0, -2.5, 22.0, -1.7, 30.8);
  ctx.strokeStyle = 'rgba(164, 113, 72, 0.65)';
  ctx.lineWidth = 1.05;
  ctx.stroke();

  // Overlapping braided/twisted root vines winding down the shaft
  const drawRootBand = (
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    width: number
  ) => {
    // Dark recessed crease beneath the vine
    ctx.beginPath();
    ctx.moveTo(x0, y0 + 0.9);
    ctx.quadraticCurveTo(cx, cy + 0.9, x1, y1 + 0.9);
    ctx.strokeStyle = '#1A0D05';
    ctx.lineWidth = width + 0.6;
    ctx.stroke();

    // Sculpted vine body
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.strokeStyle = '#5C371D';
    ctx.lineWidth = width;
    ctx.stroke();

    // Lit top bark ridge
    ctx.beginPath();
    ctx.moveTo(x0, y0 - 0.25);
    ctx.quadraticCurveTo(cx, cy - 0.25, x1, y1 - 0.25);
    ctx.strokeStyle = 'rgba(164, 113, 72, 0.72)';
    ctx.lineWidth = Math.max(0.55, width * 0.42);
    ctx.stroke();
  };

  drawRootBand(-3.0, 10.6, 0.2, 13.8, 3.0, 15.8, 1.45);
  drawRootBand(3.0, 12.2, -0.4, 16.0, -2.8, 19.6, 1.35);
  drawRootBand(-2.9, 20.6, 0.4, 23.6, 3.0, 26.2, 1.45);
  drawRootBand(2.9, 22.8, -0.2, 26.4, -2.9, 29.6, 1.35);

  // Subtle pommel butt cap bevel
  ctx.beginPath();
  ctx.moveTo(-2.3, 32.0);
  ctx.quadraticCurveTo(0.2, 33.4, 2.3, 31.8);
  ctx.strokeStyle = 'rgba(18, 8, 3, 0.8)';
  ctx.lineWidth = 0.95;
  ctx.stroke();

  // ------------------------------------------------------------------
  // 2. Heavy 3D Beveled Squared Hammer Poll (Multi-Plane Chamfer)
  // ------------------------------------------------------------------
  tracePollOuter();
  const pollMainGrad = ctx.createLinearGradient(3.0, -8.0, 12.2, 8.0);
  pollMainGrad.addColorStop(0.0, '#CBD5E1');
  pollMainGrad.addColorStop(0.32, '#94A3B8');
  pollMainGrad.addColorStop(0.68, '#475569');
  pollMainGrad.addColorStop(1.0, '#1E293B');
  ctx.fillStyle = pollMainGrad;
  ctx.fill();

  // Top chamfered bevel plane (bright overhead metallic catch)
  ctx.beginPath();
  ctx.moveTo(3.2, -8.2);
  ctx.lineTo(10.0, -7.6);
  ctx.lineTo(12.0, -5.5);
  ctx.lineTo(9.4, -4.4);
  ctx.lineTo(3.6, -4.8);
  ctx.closePath();
  const pollTopGrad = ctx.createLinearGradient(3.2, -8.2, 12.0, -4.4);
  pollTopGrad.addColorStop(0.0, '#FFFFFF');
  pollTopGrad.addColorStop(0.55, '#E2E8F0');
  pollTopGrad.addColorStop(1.0, '#94A3B8');
  ctx.fillStyle = pollTopGrad;
  ctx.fill();

  // Bottom chamfered bevel plane (deep steel shadow)
  ctx.beginPath();
  ctx.moveTo(3.6, 4.8);
  ctx.lineTo(9.4, 4.4);
  ctx.lineTo(12.0, 5.5);
  ctx.lineTo(10.0, 7.6);
  ctx.lineTo(3.2, 8.2);
  ctx.closePath();
  const pollBotGrad = ctx.createLinearGradient(3.2, 4.4, 12.0, 8.2);
  pollBotGrad.addColorStop(0.0, '#475569');
  pollBotGrad.addColorStop(0.6, '#1E293B');
  pollBotGrad.addColorStop(1.0, '#0F172A');
  ctx.fillStyle = pollBotGrad;
  ctx.fill();

  // Right squared striking face plane (distinct 3D end-cap)
  ctx.beginPath();
  ctx.moveTo(9.4, -4.4);
  ctx.lineTo(12.0, -5.5);
  ctx.lineTo(12.0, 5.5);
  ctx.lineTo(9.4, 4.4);
  ctx.closePath();
  const pollFaceGrad = ctx.createLinearGradient(9.4, -5.5, 12.0, 5.5);
  pollFaceGrad.addColorStop(0.0, '#E2E8F0');
  pollFaceGrad.addColorStop(0.45, '#94A3B8');
  pollFaceGrad.addColorStop(1.0, '#334155');
  ctx.fillStyle = pollFaceGrad;
  ctx.fill();

  // Crisp inner chamfer edge lines & metallic specular ridge
  ctx.beginPath();
  ctx.moveTo(3.6, -4.8);
  ctx.lineTo(9.4, -4.4);
  ctx.lineTo(9.4, 4.4);
  ctx.lineTo(3.6, 4.8);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.lineWidth = 0.85;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(3.8, -4.6);
  ctx.lineTo(9.3, -4.2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 0.75;
  ctx.stroke();

  tracePollOuter();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // ------------------------------------------------------------------
  // 3. Broad, Chunky Sculpted 3D Crescent Axe Blade
  // ------------------------------------------------------------------
  traceBladeOuter();
  const cheekGrad = ctx.createLinearGradient(-14.0, -10.5, -2.0, 10.5);
  cheekGrad.addColorStop(0.0, '#CBD5E1');
  cheekGrad.addColorStop(0.35, '#94A3B8');
  cheekGrad.addColorStop(0.72, '#475569');
  cheekGrad.addColorStop(1.0, '#1E293B');
  ctx.fillStyle = cheekGrad;
  ctx.fill();

  // Wide chamfered mirror-bevel cutting edge (#FFFFFF -> #E2E8F0 -> #94A3B8 -> #334155)
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.bezierCurveTo(-19.2, -4.6, -19.2, 4.8, -15.2, 12.8);
  ctx.bezierCurveTo(-13.8, 10.4, -13.0, 7.6, -12.8, 4.2);
  ctx.bezierCurveTo(-12.6, -1.0, -13.2, -6.2, -13.4, -9.8);
  ctx.closePath();
  const bevelGrad = ctx.createLinearGradient(-19.0, -12.0, -12.6, 12.0);
  bevelGrad.addColorStop(0.0, '#FFFFFF');
  bevelGrad.addColorStop(0.28, '#E2E8F0');
  bevelGrad.addColorStop(0.66, '#94A3B8');
  bevelGrad.addColorStop(1.0, '#334155');
  ctx.fillStyle = bevelGrad;
  ctx.fill();

  // Concave brushed-silver cheek facet separating spine from edge bevel
  ctx.beginPath();
  ctx.moveTo(-4.2, -6.6);
  ctx.bezierCurveTo(-8.0, -7.2, -10.6, -8.8, -12.6, -9.4);
  ctx.bezierCurveTo(-13.0, -2.4, -12.8, 3.6, -12.2, 8.8);
  ctx.bezierCurveTo(-9.8, 7.2, -7.2, 6.2, -4.2, 6.0);
  ctx.closePath();
  const facetGrad = ctx.createLinearGradient(-12.8, -8.0, -4.2, 8.0);
  facetGrad.addColorStop(0.0, '#64748B');
  facetGrad.addColorStop(0.45, '#334155');
  facetGrad.addColorStop(1.0, '#0F172A');
  ctx.fillStyle = facetGrad;
  ctx.globalAlpha = 0.36;
  ctx.fill();
  ctx.globalAlpha = 1.0;

  // Inner bevel ridge line & subtle brushed-metal streaks
  ctx.beginPath();
  ctx.moveTo(-13.2, -9.6);
  ctx.bezierCurveTo(-13.0, -4.0, -12.8, 3.0, -12.8, 9.6);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.lineWidth = 0.85;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-11.4, -5.8);
  ctx.lineTo(-5.8, -4.8);
  ctx.moveTo(-11.8, -1.6);
  ctx.lineTo(-5.4, -1.2);
  ctx.moveTo(-11.2, 3.2);
  ctx.lineTo(-6.0, 2.8);
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
  ctx.lineWidth = 0.65;
  ctx.stroke();

  // Razor-white outer crescent glint running right into the hotspot tip
  ctx.beginPath();
  ctx.moveTo(tipX + 0.3, tipY + 0.6);
  ctx.bezierCurveTo(-18.4, -4.4, -18.4, 4.6, -14.8, 11.8);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.45;
  ctx.stroke();

  // Crisp dark 3D outer outline
  traceBladeOuter();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // ------------------------------------------------------------------
  // 4. Thick 3D Central Metallic Collar / Eye + Wrapped Groot Vines
  // ------------------------------------------------------------------
  traceCollar();
  const collarGrad = ctx.createLinearGradient(-4.8, -8.8, 4.8, 8.8);
  collarGrad.addColorStop(0.0, '#F1F5F9');
  collarGrad.addColorStop(0.28, '#94A3B8');
  collarGrad.addColorStop(0.65, '#475569');
  collarGrad.addColorStop(1.0, '#1E293B');
  ctx.fillStyle = collarGrad;
  ctx.fill();

  // Beveled horizontal groove lines across the collar socket
  ctx.beginPath();
  ctx.moveTo(-4.4, -5.6);
  ctx.lineTo(4.4, -5.6);
  ctx.moveTo(-4.4, 5.6);
  ctx.lineTo(4.4, 5.6);
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.65)';
  ctx.lineWidth = 0.85;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-4.2, -5.0);
  ctx.lineTo(4.2, -5.0);
  ctx.moveTo(-4.2, 5.0);
  ctx.lineTo(4.2, 5.0);
  ctx.strokeStyle = 'rgba(241, 245, 249, 0.45)';
  ctx.lineWidth = 0.6;
  ctx.stroke();

  traceCollar();
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Signature MCU Groot root vines wrapping up & OVER the metallic head collar
  drawRootBand(-3.6, -9.8, 0.0, -12.6, 3.6, -9.4, 1.55);
  drawRootBand(-4.2, -6.2, 0.0, -1.8, 4.2, 2.8, 1.85);
  drawRootBand(4.2, -5.4, 0.2, -0.6, -4.2, 4.4, 1.75);
  drawRootBand(-3.6, 6.2, 0.0, 8.8, 3.6, 6.6, 1.45);

  // ------------------------------------------------------------------
  // 5. Small Animated Crackling Yellow Lightning Bolts
  // ------------------------------------------------------------------
  const boltTick = reducedMotion ? 1.0 : Math.floor(t * 22);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Fast jagged arc dancing along the sweeping crescent blade edge
  drawLightningArc(ctx, tipX + 0.6, tipY + 1.0, -16.6, 7.6, 5, 3.4, boltTick * 1.3 + 2.1);
  // Arc snapping from the wrapped root neck out toward the razor tip
  drawLightningArc(ctx, -3.0, -7.8, tipX + 1.6, tipY + 2.4, 4, 2.6, boltTick * 1.7 + 7.4);
  // Short crackle hugging the wrapped Groot handle neck
  drawLightningArc(ctx, 2.8, 8.8, -1.8, 22.8, 4, 2.7, boltTick * 2.1 + 11.3);
  // Flickering bolt arcing across the beveled hammer poll
  if (reducedMotion || boltTick % 2 === 0) {
    drawLightningArc(ctx, 4.0, -6.6, 12.2, 1.8, 4, 2.4, boltTick * 1.9 + 5.7);
  }

  // Soft golden-yellow energy aura centered subtly around the blade head
  const glow = ctx.createRadialGradient(-9.5, -1.5, 1.5, -9.5, -1.5, 19);
  glow.addColorStop(0.0, 'rgba(254, 249, 195, 0.34)');
  glow.addColorStop(0.45, 'rgba(250, 204, 21, 0.15)');
  glow.addColorStop(1.0, 'rgba(234, 179, 8, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(-9.5, -1.5, 19, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

export function IncursionEasterEgg({ onComplete }: IncursionEasterEggProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mutedRef = useRef(false);
  const [muted, setMuted] = useState(false);

  const hudDotRef = useRef<HTMLSpanElement | null>(null);
  const hudTextRef = useRef<HTMLSpanElement | null>(null);
  const hudLabelRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);

  const finishedRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerSmoothRef = useRef({ x: 0, y: 0 });
  const pointerScreenRef = useRef({ x: -100, y: -100, inside: false });
  const hoveringControlsRef = useRef(false);

  const stopAudio = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      try {
        audio.pause();
        audio.currentTime = 0;
        audio.src = '';
        audio.load();
      } catch {
        // Ignore media teardown errors in strict browsers
      }
      audioRef.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    stopAudio();
    onCompleteRef.current();
  }, [stopAudio]);

  const toggleMute = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (audioRef.current) {
      audioRef.current.muted = next;
    }
  }, []);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finish();
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;
      pointerTargetRef.current.x = clamp((e.clientX / vw - 0.5) * 2, -1, 1);
      pointerTargetRef.current.y = clamp((e.clientY / vh - 0.5) * 2, -1, 1);
      pointerScreenRef.current.x = e.clientX;
      pointerScreenRef.current.y = e.clientY;
      pointerScreenRef.current.inside = true;
    };
    const onPointerLeave = () => {
      pointerScreenRef.current.inside = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);

    // Audio playback with graceful autoplay rejection handling
    const audio = new Audio('/audio/incursion.mp3');
    audio.preload = 'auto';
    audio.volume = 0;
    audio.muted = mutedRef.current;
    audioRef.current = audio;
    audio.play().catch(() => {
      // Autoplay may be blocked on rare contexts; visual sequence still plays cleanly
    });

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const glCanvas = glCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    const fxCtx = fxCanvas?.getContext('2d');

    // Initialize WebGL1 shader layer with clean compile/link checks & graceful fallback
    let gl: WebGLRenderingContext | null = null;
    let glBundle: ReturnType<typeof createProgram> = null;
    if (glCanvas) {
      try {
        const ctxAttrs: WebGLContextAttributes = {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          preserveDrawingBuffer: false,
          powerPreference: 'high-performance',
        };
        gl =
          (glCanvas.getContext('webgl', ctxAttrs) as WebGLRenderingContext | null) ||
          (glCanvas.getContext(
            'experimental-webgl',
            ctxAttrs
          ) as WebGLRenderingContext | null);
        if (gl) {
          glBundle = createProgram(gl, FULLSCREEN_VERT, INCURSION_FRAG);
          if (!glBundle) {
            gl = null;
          }
        }
      } catch (err) {
        console.warn('[IncursionEasterEgg] WebGL unavailable, falling back:', err);
        gl = null;
        glBundle = null;
      }
    }

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let isMobile = viewW < 768;

    let lastViewW = 0;
    let lastViewH = 0;
    let lastDpr = 0;
    let resizeRafId = 0;

    const resize = () => {
      const nextW = Math.max(1, window.innerWidth);
      const nextH = Math.max(1, window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (nextW === lastViewW && nextH === lastViewH && dpr === lastDpr) return;
      lastViewW = nextW;
      lastViewH = nextH;
      lastDpr = dpr;
      viewW = nextW;
      viewH = nextH;
      isMobile = viewW < 768;
      const bufferW = Math.max(1, Math.round(viewW * dpr));
      const bufferH = Math.max(1, Math.round(viewH * dpr));

      // Keep the PBR WebGL shader layer at a fast capped internal resolution
      // (smoothly upscaled by CSS for lush volumetric fog & bloom, zero tab freeze).
      const maxGlW = isMobile ? 480 : 800;
      const glScale = Math.min(1, maxGlW / viewW);
      const glW = Math.max(1, Math.round(viewW * glScale));
      const glH = Math.max(1, Math.round(viewH * glScale));

      if (glCanvas) {
        glCanvas.width = glW;
        glCanvas.height = glH;
        glCanvas.style.width = `${viewW}px`;
        glCanvas.style.height = `${viewH}px`;
        if (gl) {
          gl.viewport(0, 0, glW, glH);
        }
      }

      if (fxCanvas && fxCtx) {
        fxCanvas.width = bufferW;
        fxCanvas.height = bufferH;
        fxCanvas.style.width = `${viewW}px`;
        fxCanvas.style.height = `${viewH}px`;
        fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    };

    const scheduleResize = () => {
      if (resizeRafId) return;
      resizeRafId = window.requestAnimationFrame(() => {
        resizeRafId = 0;
        resize();
      });
    };
    resize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleResize);
      resizeObserver.observe(document.documentElement);
    }
    window.addEventListener('resize', scheduleResize);

    // Debris & remnant particle pools
    const rng = mulberry32(202701);
    const maxEmbers = isMobile ? 300 : 520;
    const chunkCount = isMobile ? 38 : 56;
    const remnants: RemnantChunk[] = [];
    const embers: BlastEmber[] = [];
    let blastTriggered = false;
    let lastHudStage = '';

    const startTime = performance.now();
    let prevTime = startTime;

    const frame = (now: number) => {
      if (finishedRef.current) return;

      const t = (now - startTime) / 1000;
      const dt = Math.min(0.05, Math.max(0.001, (now - prevTime) / 1000));
      prevTime = now;

      if (t >= TOTAL_DURATION) {
        finish();
        return;
      }

      // Smooth pointer parallax
      const pEase = 1 - Math.exp(-dt * 6.5);
      pointerSmoothRef.current.x +=
        (pointerTargetRef.current.x - pointerSmoothRef.current.x) * pEase;
      pointerSmoothRef.current.y +=
        (pointerTargetRef.current.y - pointerSmoothRef.current.y) * pEase;

      // Audio fade envelope (0-1.4s in, 25-27.2s out)
      if (audioRef.current) {
        if (t < AUDIO_FADE_IN_END) {
          audioRef.current.volume =
            clamp(t / AUDIO_FADE_IN_END, 0, 1) * AUDIO_TARGET_VOLUME;
        } else if (t >= AUDIO_FADE_OUT_START) {
          const out =
            1 -
            clamp(
              (t - AUDIO_FADE_OUT_START) /
                (AUDIO_FADE_OUT_END - AUDIO_FADE_OUT_START),
              0,
              1
            );
          audioRef.current.volume = out * AUDIO_TARGET_VOLUME;
        } else {
          audioRef.current.volume = AUDIO_TARGET_VOLUME;
        }
      }

      // Master fade-out synchronized cleanly with shader (26.5s -> 28.0s)
      const fadeOut =
        1 -
        smoothstep(
          clamp((t - FADE_OUT_START) / (TOTAL_DURATION - FADE_OUT_START), 0, 1)
        );
      if (rootRef.current) {
        rootRef.current.style.opacity = fadeOut.toFixed(3);
      }

      // Quiet bottom-left HUD label & hairline progress bar (zero React re-renders)
      const hudStage =
        t >= DOOM_PHASE_START
          ? 'DOOM'
          : t >= COLLAPSE_HUD_TIME
            ? 'PLANETARY COLLAPSE'
            : 'INCURSION DETECTED';
      const accentColor =
        t >= DOOM_PHASE_START
          ? '#10B981'
          : t >= COLLAPSE_HUD_TIME
            ? '#FF5722'
            : '#FF8C24';

      if (hudStage !== lastHudStage) {
        lastHudStage = hudStage;
        if (hudTextRef.current) {
          hudTextRef.current.textContent = hudStage;
        }
        if (hudDotRef.current) {
          hudDotRef.current.style.backgroundColor = accentColor;
          hudDotRef.current.style.boxShadow = `0 0 8px ${accentColor}`;
        }
      }
      if (hudLabelRef.current) {
        const hudAlpha =
          t < FADE_OUT_START
            ? clamp((t - 0.65) / 0.85, 0, 1) * 0.82
            : fadeOut * 0.82;
        hudLabelRef.current.style.opacity = hudAlpha.toFixed(3);
      }
      if (progressBarRef.current) {
        const barAlpha =
          t < FADE_OUT_START ? clamp(t / 0.8, 0, 1) * 0.68 : fadeOut * 0.68;
        progressBarRef.current.style.opacity = barAlpha.toFixed(3);
      }
      if (progressFillRef.current) {
        const pct = clamp(t / TOTAL_DURATION, 0, 1);
        progressFillRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
        progressFillRef.current.style.backgroundColor = accentColor;
      }

      // ------------------------------------------------------------------
      // 1. Primary WebGL PBR Shader Pass
      // ------------------------------------------------------------------
      if (gl && glBundle && glCanvas) {
        gl.useProgram(glBundle.program);
        if (glBundle.uResolution) {
          gl.uniform2f(glBundle.uResolution, glCanvas.width, glCanvas.height);
        }
        if (glBundle.uTime) {
          gl.uniform1f(glBundle.uTime, t);
        }
        if (glBundle.uPointer) {
          gl.uniform2f(
            glBundle.uPointer,
            pointerSmoothRef.current.x,
            pointerSmoothRef.current.y
          );
        }
        if (glBundle.uReducedMotion) {
          gl.uniform1f(glBundle.uReducedMotion, reducedMotion ? 1.0 : 0.0);
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }

      // ------------------------------------------------------------------
      // 2. Layered 2D Canvas: 3D-Projected Earth Remnants & Debris System
      // ------------------------------------------------------------------
      if (fxCtx) {
        fxCtx.clearRect(0, 0, viewW, viewH);

        const cx = viewW * 0.5;
        const cy = viewH * 0.5;
        const motionScale = reducedMotion ? 0.35 : 1.0;

        // Pre-blast seam sparks (2.8s -> 8.0s)
        if (t >= 2.8 && t < BLAST_TIME) {
          const build = smoothstep((t - 2.8) / (BLAST_TIME - 2.8));
          const emit = Math.round((isMobile ? 2 : 4) + build * (isMobile ? 5 : 9));
          for (let i = 0; i < emit; i++) {
            if (embers.length < maxEmbers) {
              embers.push(createBlastEmber(rng, false, false, viewW, viewH));
            }
          }
        }

        // Trigger the HUGE BLAST explosion right at t ≈ 8.0s
        if (!blastTriggered && t >= BLAST_TIME) {
          blastTriggered = true;
          const freshChunks = createRemnantChunks(chunkCount, viewW, viewH, rng);
          for (let i = 0; i < freshChunks.length; i++) {
            remnants.push(freshChunks[i]);
          }

          // Explosive burst of 300-550 sparks & persistent aftermath embers
          const burstCount = isMobile ? 290 : 480;
          const persistentCount = Math.round(burstCount * 0.24);
          for (let i = 0; i < burstCount; i++) {
            if (embers.length < maxEmbers + 60) {
              const isPersistent = i < persistentCount;
              const ember = createBlastEmber(
                rng,
                true,
                isPersistent,
                viewW,
                viewH
              );
              if (reducedMotion) {
                ember.vx *= 0.45;
                ember.vy *= 0.45;
              }
              embers.push(ember);
            }
          }
        }

        const coolToEmerald = smoothstep(clamp((t - 12.2) / 7.5, 0, 1));
        const aftermathDrift = smoothstep(clamp((t - 10.6) / 3.0, 0, 1));

        // Expanding 2D crisp shockwave ring accent at blast moment
        if (t >= BLAST_TIME && t < BLAST_TIME + 2.6) {
          const bt = t - BLAST_TIME;
          const ringR =
            (Math.min(viewW, viewH) * 0.08 + bt * Math.max(viewW, viewH) * 0.56) *
            (reducedMotion ? 0.72 : 1.0);
          const ringAlpha =
            Math.exp(-bt * 1.65) * (reducedMotion ? 0.28 : 0.62) * fadeOut;
          if (ringAlpha > 0.01) {
            fxCtx.save();
            fxCtx.globalCompositeOperation = 'lighter';
            fxCtx.strokeStyle = `rgba(255, 206, 128, ${ringAlpha})`;
            fxCtx.lineWidth = Math.max(1.5, 16 * Math.exp(-bt * 1.8));
            fxCtx.beginPath();
            fxCtx.arc(cx, cy, ringR, 0, Math.PI * 2);
            fxCtx.stroke();
            fxCtx.restore();
          }
        }

        // Update 3D planetary remnant chunks
        for (let i = 0; i < remnants.length; i++) {
          const c = remnants[i];
          if (aftermathDrift < 0.99) {
            // Explosive outward surge with smooth space drag
            const drag = Math.pow(0.955, dt * 60);
            c.vx *= drag;
            c.vy *= drag;
            c.vz *= drag;
            c.x += c.vx * dt * motionScale;
            c.y += c.vy * dt * motionScale;
            c.z += c.vz * dt * motionScale;
          }

          // Slow orbital framing around Doom during 12s-26.5s so remnants surround the mask
          if (aftermathDrift > 0.01) {
            c.orbitAngle += c.orbitSpeed * dt * motionScale;
            const targetX =
              Math.cos(c.orbitAngle) * c.orbitRadius * (viewW > viewH ? 1.12 : 0.92);
            const targetY =
              Math.sin(c.orbitAngle) * c.orbitRadius * 0.76 +
              Math.sin(t * 0.55 + c.bobPhase) * c.bobAmp * motionScale;
            const pull = aftermathDrift * dt * 0.85;
            c.x += (targetX - c.x) * pull;
            c.y += (targetY - c.y) * pull;
            // Keep z depth gently floating front & back
            const targetZ = c.isFrontLayer ? 120 + Math.sin(t * 0.4 + c.bobPhase) * 45 : -170 + Math.cos(t * 0.35 + c.bobPhase) * 55;
            c.z += (targetZ - c.z) * (pull * 0.7);
          }

          // Slow down tumbling gracefully during aftermath
          const spinScale = lerp(1.0, 0.24, aftermathDrift) * motionScale;
          c.rot += c.spin * dt * spinScale;
          c.tiltX += c.tiltSpinX * dt * spinScale;
          c.tiltY += c.tiltSpinY * dt * spinScale;

          // Cool molten crust gradually, keeping faint glowing fracture veins
          c.heat = Math.max(0.14, c.heat - dt * (t < 13.0 ? 0.08 : 0.025));
        }

        // Depth-sort back-to-front so closer remnants feel genuinely 3D
        remnants.sort((a, b) => a.z - b.z);

        const chunkAlpha =
          t >= BLAST_TIME
            ? smoothstep(clamp((t - BLAST_TIME) / 0.25, 0, 1)) * fadeOut
            : 0;

        // Back layer: planetary remnants drifting behind Doctor Doom
        if (chunkAlpha > 0.005) {
          for (let i = 0; i < remnants.length; i++) {
            if (remnants[i].z >= 0) break;
            drawRemnantChunk(
              fxCtx,
              remnants[i],
              cx,
              cy,
              pointerSmoothRef.current.x,
              pointerSmoothRef.current.y,
              coolToEmerald,
              chunkAlpha
            );
          }
        }

        // Classic comic Doctor Doom reveal (t = 17.8s -> 28s)
        if (t >= DOOM_PHASE_START) {
          drawDoctorDoom(
            fxCtx,
            cx,
            cy,
            viewW,
            viewH,
            t,
            pointerSmoothRef.current.x,
            pointerSmoothRef.current.y,
            reducedMotion,
            fadeOut
          );
        }

        // Front layer: planetary remnants drifting in front of Doctor Doom
        if (chunkAlpha > 0.005) {
          for (let i = 0; i < remnants.length; i++) {
            if (remnants[i].z < 0) continue;
            drawRemnantChunk(
              fxCtx,
              remnants[i],
              cx,
              cy,
              pointerSmoothRef.current.x,
              pointerSmoothRef.current.y,
              coolToEmerald,
              chunkAlpha
            );
          }
        }

        // Update & render incandescent blast sparks + persistent swirling embers
        fxCtx.save();
        fxCtx.globalCompositeOperation = 'lighter';
        for (let i = embers.length - 1; i >= 0; i--) {
          const e = embers[i];
          e.life += dt;

          if (!e.persistent && e.life >= e.maxLife) {
            embers.splice(i, 1);
            continue;
          }

          const dragFactor = Math.pow(e.drag, dt * 60);
          e.vx *= dragFactor;
          e.vy *= dragFactor;

          // Gentle upward & swirling cosmic drift for persistent aftermath embers
          if (e.persistent && t > BLAST_TIME + 1.4) {
            e.vx += Math.sin(t * 0.8 + e.phase) * 14 * dt * motionScale;
            e.vy += (-12 + Math.cos(t * 0.65 + e.phase) * 10) * dt * motionScale;
            // Wrap around screen smoothly so aftermath stays alive all around Doom
            if (e.x < -20) e.x = viewW + 15;
            if (e.x > viewW + 20) e.x = -15;
            if (e.y < -20) e.y = viewH + 15;
            if (e.y > viewH + 20) e.y = -15;
          }

          e.x += e.vx * dt;
          e.y += e.vy * dt;

          const lifeNorm = e.persistent
            ? 0.55 + 0.45 * Math.sin(t * 1.6 + e.phase)
            : 1 - e.life / e.maxLife;
          const temp = clamp(e.heat * lifeNorm, 0, 1);

          let r = 255;
          let g = Math.round(lerp(56, 240, temp));
          let b = Math.round(lerp(18, 190, temp * temp));
          if (coolToEmerald > 0.05) {
            r = Math.round(lerp(r, 38, coolToEmerald));
            g = Math.round(lerp(g, 214, coolToEmerald));
            b = Math.round(lerp(b, 148, coolToEmerald));
          }

          const alpha = e.alpha * lifeNorm * fadeOut;
          if (alpha <= 0.01) continue;

          const speed = Math.hypot(e.vx, e.vy);
          if (speed > 26 && !reducedMotion) {
            const tail = clamp(speed * 0.028, 2, 22);
            const nx = e.vx / speed;
            const ny = e.vy / speed;
            fxCtx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            fxCtx.lineWidth = e.size * 0.85;
            fxCtx.lineCap = 'round';
            fxCtx.beginPath();
            fxCtx.moveTo(e.x, e.y);
            fxCtx.lineTo(e.x - nx * tail, e.y - ny * tail);
            fxCtx.stroke();
          } else {
            fxCtx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
            fxCtx.beginPath();
            fxCtx.arc(e.x, e.y, e.size * 0.68, 0, Math.PI * 2);
            fxCtx.fill();
          }
        }
        fxCtx.restore();

        // Soft brief white-gold blast flash if WebGL fallback is active
        if (!gl && t >= BLAST_TIME - 0.15 && t <= BLAST_TIME + 1.4) {
          const flash =
            Math.exp(-Math.pow((t - BLAST_TIME) / 0.34, 2)) *
            (reducedMotion ? 0.25 : 0.72) *
            fadeOut;
          if (flash > 0.01) {
            const g = fxCtx.createRadialGradient(
              cx,
              cy,
              0,
              cx,
              cy,
              Math.max(viewW, viewH) * 0.7
            );
            g.addColorStop(0, `rgba(255, 246, 214, ${flash})`);
            g.addColorStop(0.45, `rgba(255, 140, 36, ${flash * 0.5})`);
            g.addColorStop(1, 'rgba(0, 0, 0, 0)');
            fxCtx.fillStyle = g;
            fxCtx.fillRect(0, 0, viewW, viewH);
          }
        }

        // Topmost layer: animated Stormbreaker axe cursor with crackling yellow lightning
        if (pointerScreenRef.current.inside && !hoveringControlsRef.current) {
          drawStormbreakerCursor(
            fxCtx,
            pointerScreenRef.current.x,
            pointerScreenRef.current.y,
            t,
            reducedMotion
          );
        }
      }

      rafRef.current = window.requestAnimationFrame(frame);
    };

    rafRef.current = window.requestAnimationFrame(frame);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      window.removeEventListener('resize', scheduleResize);
      if (resizeRafId) window.cancelAnimationFrame(resizeRafId);
      if (resizeObserver) resizeObserver.disconnect();
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (gl && glBundle) {
        gl.deleteBuffer(glBundle.buffer);
        gl.deleteShader(glBundle.vert);
        gl.deleteShader(glBundle.frag);
        gl.deleteProgram(glBundle.program);
      }
      stopAudio();
    };
  }, [finish, stopAudio]);

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label="Incursion sequence"
      style={{ cursor: 'none' }}
      className="fixed inset-0 z-[120] overflow-hidden bg-[#020308] select-none"
    >
      {/* Fallback deep-space radial gradient if WebGL is unavailable */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(16,44,34,0.35) 0%, rgba(2,3,8,0.96) 62%, #020308 100%)',
        }}
      />

      {/* Primary PBR WebGL shader layer */}
      <canvas ref={glCanvasRef} className="absolute inset-0 block w-full h-full" />

      {/* Layered 2D Canvas 3D-projected Earth remnants & debris system */}
      <canvas
        ref={fxCanvasRef}
        className="pointer-events-none absolute inset-0 block w-full h-full"
      />

      {/* Quiet floating controls (top-right) */}
      <div
        className="absolute top-5 right-5 z-10 flex items-center gap-2.5"
        onMouseEnter={() => {
          hoveringControlsRef.current = true;
        }}
        onMouseLeave={() => {
          hoveringControlsRef.current = false;
        }}
      >
        <button
          type="button"
          onClick={toggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white/75 backdrop-blur-sm transition-colors hover:border-white/35 hover:text-white cursor-pointer"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={finish}
          aria-label="Skip sequence"
          className="rounded-full border border-white/15 bg-black/45 px-3.5 py-1.5 font-mono text-[11px] tracking-[0.14em] uppercase text-white/75 backdrop-blur-sm transition-colors hover:border-white/35 hover:text-white cursor-pointer"
        >
          Skip · Esc
        </button>
      </div>

      {/* Minimal corner HUD label (bottom-left) */}
      <div
        ref={hudLabelRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute bottom-7 left-6 z-10 flex items-center gap-2.5 font-mono text-[10px] sm:text-[11px] tracking-[0.26em] uppercase text-white/75 transition-opacity duration-200"
      >
        <span
          ref={hudDotRef}
          className="h-1.5 w-1.5 rounded-full bg-[#FF8C24] shadow-[0_0_8px_#FF8C24] animate-pulse"
        />
        <span ref={hudTextRef}>Incursion Detected</span>
      </div>

      {/* Whisper-thin hairline progress bar */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-10 h-[2px] bg-white/10"
      >
        <div
          ref={progressFillRef}
          className="h-full w-full origin-left bg-[#FF8C24]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>
    </div>
  );
}
