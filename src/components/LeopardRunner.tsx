import React, { useEffect, useRef } from 'react';

/**
 * Articulated SVG White Leopard performing a continuous biomechanical loop:
 * RUN -> ACCELERATE -> CROUCH -> JUMP -> LAND -> RUN AGAIN
 *
 * Uses direct DOM ref mutations inside a 30 FPS requestAnimationFrame loop
 * for zero React re-renders, crisp vector fur/spots, and seamless looping.
 */

const LOOP_DURATION = 4.6; // seconds per full sequence

interface Vec2 {
  x: number;
  y: number;
}

function deg2rad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Builds a tapered muscular limb path between joint A -> joint B -> paw C
 * so the leopard's legs have authentic feline anatomy rather than stick lines.
 */
function buildTaperedLimbPath(
  a: Vec2,
  b: Vec2,
  c: Vec2,
  wA: number,
  wB: number,
  wC: number,
): string {
  const abLen = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const n1x = -(b.y - a.y) / abLen;
  const n1y = (b.x - a.x) / abLen;

  const bcLen = Math.hypot(c.x - b.x, c.y - b.y) || 1;
  const n2x = -(c.y - b.y) / bcLen;
  const n2y = (c.x - b.x) / bcLen;

  // Average normal at middle joint
  const mx = (n1x + n2x) * 0.5;
  const my = (n1y + n2y) * 0.5;
  const mLen = Math.hypot(mx, my) || 1;
  const nmX = mx / mLen;
  const nmY = my / mLen;

  const aTop = { x: a.x + n1x * wA, y: a.y + n1y * wA };
  const aBot = { x: a.x - n1x * wA, y: a.y - n1y * wA };
  const bTop = { x: b.x + nmX * wB, y: b.y + nmY * wB };
  const bBot = { x: b.x - nmX * wB, y: b.y - nmY * wB };
  const cTop = { x: c.x + n2x * wC, y: c.y + n2y * wC };
  const cBot = { x: c.x - n2x * wC, y: c.y - n2y * wC };

  // Paw extension forward (+X slightly)
  const pawTip = { x: c.x + 4.2, y: c.y + 1.2 };

  return [
    `M ${aTop.x.toFixed(1)} ${aTop.y.toFixed(1)}`,
    `Q ${((aTop.x + bTop.x) * 0.5).toFixed(1)} ${((aTop.y + bTop.y) * 0.5).toFixed(1)} ${bTop.x.toFixed(1)} ${bTop.y.toFixed(1)}`,
    `L ${cTop.x.toFixed(1)} ${cTop.y.toFixed(1)}`,
    `Q ${pawTip.x.toFixed(1)} ${cTop.y.toFixed(1)} ${pawTip.x.toFixed(1)} ${pawTip.y.toFixed(1)}`,
    `Q ${c.x.toFixed(1)} ${(cBot.y + 1.5).toFixed(1)} ${cBot.x.toFixed(1)} ${cBot.y.toFixed(1)}`,
    `L ${bBot.x.toFixed(1)} ${bBot.y.toFixed(1)}`,
    `Q ${((aBot.x + bBot.x) * 0.5).toFixed(1)} ${((aBot.y + bBot.y) * 0.5).toFixed(1)} ${aBot.x.toFixed(1)} ${aBot.y.toFixed(1)}`,
    'Z',
  ].join(' ');
}

/**
 * Computes front leg joints (shoulder -> elbow -> paw) from gait angles.
 */
function solveFrontLeg(
  shoulder: Vec2,
  upperDeg: number,
  lowerDeg: number,
  l1 = 10.5,
  l2 = 10.5,
): { a: Vec2; b: Vec2; c: Vec2 } {
  const r1 = deg2rad(upperDeg);
  const elbow: Vec2 = {
    x: shoulder.x + Math.sin(r1) * l1,
    y: shoulder.y + Math.cos(r1) * l1,
  };
  const r2 = deg2rad(upperDeg + lowerDeg);
  const paw: Vec2 = {
    x: elbow.x + Math.sin(r2) * l2,
    y: elbow.y + Math.cos(r2) * l2,
  };
  return { a: shoulder, b: elbow, c: paw };
}

/**
 * Computes hind leg joints (hip -> knee/hock -> paw) from gait angles.
 */
function solveHindLeg(
  hip: Vec2,
  thighDeg: number,
  shinDeg: number,
  l1 = 11.5,
  l2 = 12,
): { a: Vec2; b: Vec2; c: Vec2 } {
  const r1 = deg2rad(thighDeg);
  const knee: Vec2 = {
    x: hip.x + Math.sin(r1) * l1,
    y: hip.y + Math.cos(r1) * l1,
  };
  const r2 = deg2rad(thighDeg + shinDeg);
  const paw: Vec2 = {
    x: knee.x + Math.sin(r2) * l2,
    y: knee.y + Math.cos(r2) * l2,
  };
  return { a: hip, b: knee, c: paw };
}

export const LeopardRunner: React.FC<{ className?: string }> = ({ className = '' }) => {
  const rootGroupRef = useRef<SVGGElement>(null);
  const torsoPathRef = useRef<SVGPathElement>(null);
  const torsoShadeRef = useRef<SVGPathElement>(null);
  const torsoClipPathRef = useRef<SVGPathElement>(null);
  const spotsGroupRef = useRef<SVGGElement>(null);
  const headGroupRef = useRef<SVGGElement>(null);
  const tailPathRef = useRef<SVGPathElement>(null);
  const tailSpotsRef = useRef<SVGGElement>(null);

  const frontFarRef = useRef<SVGPathElement>(null);
  const frontNearRef = useRef<SVGPathElement>(null);
  const frontNearSpotsRef = useRef<SVGGElement>(null);

  const hindFarRef = useRef<SVGPathElement>(null);
  const hindNearRef = useRef<SVGPathElement>(null);
  const hindNearSpotsRef = useRef<SVGGElement>(null);

  const shadowRef = useRef<SVGEllipseElement>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let startTime = performance.now();
    let lastDrawTime = 0;
    const FRAME_INTERVAL = 1000 / 30; // Smooth 30 FPS

    const renderFrame = (timeSec: number) => {
      const t = timeSec % LOOP_DURATION;

      // Determine continuous stride phase + jump state
      // 0.0 -> 1.85 : steady run
      // 1.85 -> 2.65 : accelerate (faster strides + lower dynamic stance)
      // 2.65 -> 3.00 : crouch coil before takeoff
      // 3.00 -> 3.85 : airborne leap arc (front reach, hind extend)
      // 3.85 -> 4.25 : landing compression
      // 4.25 -> 4.60 : smooth recovery stride back into t=0

      const crouchBlend =
        smoothstep(2.6, 2.9, t) * (1 - smoothstep(2.98, 3.12, t));
      const jumpArcBlend =
        smoothstep(2.95, 3.12, t) * (1 - smoothstep(3.8, 3.96, t));
      const landBlend =
        smoothstep(3.82, 3.98, t) * (1 - smoothstep(4.22, 4.45, t));

      // Continuous stride phase integrator so frequency accelerates smoothly without phase jumps
      const accelBoost = smoothstep(1.6, 2.6, t) * (1 - smoothstep(2.6, 3.0, t));
      // Integral approximation keeping seamless continuity at t=0 and t=LOOP_DURATION
      const stridePhase =
        (t / LOOP_DURATION) * (Math.PI * 2 * 8) + accelBoost * 1.4;

      // Running gait blend (1 during run/accel, 0 during crouch/jump/land)
      const runWeight = clamp(1 - crouchBlend - jumpArcBlend - landBlend, 0, 1);

      // Vertical body bounce (2 peaks per rotary gallop cycle) + jump lift + crouch/land dip
      const gallopBounce = Math.sin(stridePhase * 2 - 0.5) * 2.1 * runWeight;
      const jumpParabolic = Math.sin(clamp((t - 2.98) / 0.9, 0, 1) * Math.PI);
      const jumpLift = -9.5 * jumpParabolic * jumpArcBlend;
      const crouchDip = 4.2 * crouchBlend;
      const landDip = 3.5 * landBlend;

      const bodyYOffset = gallopBounce + jumpLift + crouchDip + landDip;

      // Horizontal surge during acceleration & forward leap, easing seamlessly back
      const surgeX =
        smoothstep(1.8, 3.4, t) * 7.5 * (1 - smoothstep(3.9, 4.58, t));

      // Body pitch (nose up at takeoff, level at apex, nose slightly down on landing)
      const takeoffPitch =
        smoothstep(2.92, 3.18, t) * (1 - smoothstep(3.38, 3.65, t)) * -14;
      const landingPitch =
        smoothstep(3.55, 3.88, t) * (1 - smoothstep(4.1, 4.4, t)) * 10;
      const runPitch = Math.cos(stridePhase) * 3.5 * runWeight;
      const crouchPitch = -4 * crouchBlend;
      const bodyPitch = runPitch + crouchPitch + takeoffPitch + landingPitch;

      // Spine flexion (arch during tuck, extend during reach/leap)
      const runFlex = Math.sin(stridePhase) * 3.2 * runWeight;
      const leapStretch = 4.5 * jumpArcBlend - 3.5 * crouchBlend;
      const spineFlex = runFlex + leapStretch;

      // Core anchor points in local 140x56 SVG space
      const shoulderAnchor: Vec2 = { x: 89 + spineFlex * 0.5, y: 26.5 };
      const hipAnchor: Vec2 = { x: 46 - spineFlex * 0.5, y: 27.5 };

      // ---------------- LEG KINEMATICS ----------------
      // Rotary gallop phase offsets
      const pFN = stridePhase; // Front near
      const pFF = stridePhase + 0.65; // Front far
      const pHN = stridePhase + Math.PI; // Hind near
      const pHF = stridePhase + Math.PI + 0.6; // Hind far

      // Running leg angles (upperDeg: + swings forward, - pushes backward; lowerDeg: - bends knee back)
      const calcRunFront = (p: number) => {
        const upper = Math.sin(p) * 44 + 8;
        // Tuck forearm tightly on forward recovery, extend straight on strike
        const recoveryTuck = Math.max(0, Math.cos(p));
        const lower = -14 - recoveryTuck * 58;
        return { upper, lower };
      };

      const calcRunHind = (p: number) => {
        const upper = Math.sin(p) * 46 - 10;
        const pushPhase = Math.max(0, -Math.sin(p));
        const tuckPhase = Math.max(0, Math.sin(p));
        const lower = 28 + tuckPhase * 46 - pushPhase * 22;
        return { upper, lower };
      };

      const rfNear = calcRunFront(pFN);
      const rfFar = calcRunFront(pFF);
      const rhNear = calcRunHind(pHN);
      const rhFar = calcRunHind(pHF);

      // Pose targets for Crouch, Jump, and Land
      const blendPose = (
        runVal: number,
        crouchVal: number,
        jumpVal: number,
        landVal: number,
      ) =>
        runVal * runWeight +
        crouchVal * crouchBlend +
        jumpVal * jumpArcBlend +
        landVal * landBlend;

      // Front Near Leg
      const fnUpper = blendPose(rfNear.upper, 18, 64, 34);
      const fnLower = blendPose(rfNear.lower, -68, -16, -34);
      // Front Far Leg (slightly offset for natural stride depth)
      const ffUpper = blendPose(rfFar.upper, 8, 52, 20);
      const ffLower = blendPose(rfFar.lower, -60, -24, -42);

      // Hind Near Leg (pushing off during crouch->takeoff, extended backward in jump, swinging forward at land)
      const hnUpper = blendPose(rhNear.upper, 34, -56, 22);
      const hnLower = blendPose(rhNear.lower, 58, 12, 40);
      // Hind Far Leg
      const hfUpper = blendPose(rhFar.upper, 24, -46, 10);
      const hfLower = blendPose(rhFar.lower, 54, 16, 48);

      const frontNearJoints = solveFrontLeg(
        { x: shoulderAnchor.x + 1, y: shoulderAnchor.y + 3 },
        fnUpper,
        fnLower,
      );
      const frontFarJoints = solveFrontLeg(
        { x: shoulderAnchor.x - 2, y: shoulderAnchor.y + 2 },
        ffUpper,
        ffLower,
      );
      const hindNearJoints = solveHindLeg(
        { x: hipAnchor.x, y: hipAnchor.y + 2 },
        hnUpper,
        hnLower,
      );
      const hindFarJoints = solveHindLeg(
        { x: hipAnchor.x + 2.5, y: hipAnchor.y + 1.5 },
        hfUpper,
        hfLower,
      );

      // Update Leg Paths
      if (frontFarRef.current) {
        frontFarRef.current.setAttribute(
          'd',
          buildTaperedLimbPath(
            frontFarJoints.a,
            frontFarJoints.b,
            frontFarJoints.c,
            4.2,
            2.4,
            1.7,
          ),
        );
      }
      if (frontNearRef.current) {
        frontNearRef.current.setAttribute(
          'd',
          buildTaperedLimbPath(
            frontNearJoints.a,
            frontNearJoints.b,
            frontNearJoints.c,
            4.6,
            2.6,
            1.8,
          ),
        );
      }
      if (hindFarRef.current) {
        hindFarRef.current.setAttribute(
          'd',
          buildTaperedLimbPath(
            hindFarJoints.a,
            hindFarJoints.b,
            hindFarJoints.c,
            5.0,
            2.8,
            1.8,
          ),
        );
      }
      if (hindNearRef.current) {
        hindNearRef.current.setAttribute(
          'd',
          buildTaperedLimbPath(
            hindNearJoints.a,
            hindNearJoints.b,
            hindNearJoints.c,
            5.4,
            3.0,
            1.9,
          ),
        );
      }

      // Move spot clusters on near legs cleanly with midpoints of upper & lower segments
      if (frontNearSpotsRef.current) {
        const spots = frontNearSpotsRef.current.children;
        const m1x = (frontNearJoints.a.x + frontNearJoints.b.x) * 0.5;
        const m1y = (frontNearJoints.a.y + frontNearJoints.b.y) * 0.5;
        const m2x = (frontNearJoints.b.x + frontNearJoints.c.x) * 0.5;
        const m2y = (frontNearJoints.b.y + frontNearJoints.c.y) * 0.5;
        if (spots[0]) {
          spots[0].setAttribute('cx', (m1x - 1).toFixed(1));
          spots[0].setAttribute('cy', (m1y - 1).toFixed(1));
        }
        if (spots[1]) {
          spots[1].setAttribute('cx', (m1x + 1.5).toFixed(1));
          spots[1].setAttribute('cy', (m1y + 2).toFixed(1));
        }
        if (spots[2]) {
          spots[2].setAttribute('cx', m2x.toFixed(1));
          spots[2].setAttribute('cy', m2y.toFixed(1));
        }
      }

      if (hindNearSpotsRef.current) {
        const spots = hindNearSpotsRef.current.children;
        const m1x = (hindNearJoints.a.x + hindNearJoints.b.x) * 0.5;
        const m1y = (hindNearJoints.a.y + hindNearJoints.b.y) * 0.5;
        const m2x = (hindNearJoints.b.x + hindNearJoints.c.x) * 0.5;
        const m2y = (hindNearJoints.b.y + hindNearJoints.c.y) * 0.5;
        if (spots[0]) {
          spots[0].setAttribute('cx', (m1x - 1).toFixed(1));
          spots[0].setAttribute('cy', (m1y - 1).toFixed(1));
        }
        if (spots[1]) {
          spots[1].setAttribute('cx', (m1x + 1.8).toFixed(1));
          spots[1].setAttribute('cy', (m1y + 1.5).toFixed(1));
        }
        if (spots[2]) {
          spots[2].setAttribute('cx', m2x.toFixed(1));
          spots[2].setAttribute('cy', m2y.toFixed(1));
        }
      }

      // ---------------- TORSO & SPINE ----------------
      const backArchY = 20.5 - spineFlex * 0.55;
      const bellyArchY = 31.5 - spineFlex * 0.35;
      const neckX = shoulderAnchor.x + 8;
      const neckY = shoulderAnchor.y - 3;

      const torsoD = [
        `M ${(hipAnchor.x - 6).toFixed(1)} ${(hipAnchor.y - 4).toFixed(1)}`,
        // Muscular rump to mid-spine
        `C ${(hipAnchor.x + 8).toFixed(1)} ${(backArchY - 1.5).toFixed(1)}, ${(shoulderAnchor.x - 16).toFixed(1)} ${backArchY.toFixed(1)}, ${shoulderAnchor.x.toFixed(1)} ${(shoulderAnchor.y - 6.5).toFixed(1)}`,
        // Shoulder crest to neck base
        `Q ${(neckX - 1).toFixed(1)} ${(neckY - 4.5).toFixed(1)}, ${(neckX + 4).toFixed(1)} ${(neckY - 2).toFixed(1)}`,
        // Throat down to deep chest
        `L ${(neckX + 3).toFixed(1)} ${(neckY + 5.5).toFixed(1)}`,
        `Q ${(shoulderAnchor.x + 2).toFixed(1)} ${(shoulderAnchor.y + 8).toFixed(1)}, ${(shoulderAnchor.x - 8).toFixed(1)} ${(shoulderAnchor.y + 6.5).toFixed(1)}`,
        // Tucked feline waist back to haunch
        `C ${(shoulderAnchor.x - 20).toFixed(1)} ${(bellyArchY + 2).toFixed(1)}, ${(hipAnchor.x + 10).toFixed(1)} ${(bellyArchY - 1).toFixed(1)}, ${(hipAnchor.x - 4).toFixed(1)} ${(hipAnchor.y + 5.5).toFixed(1)}`,
        `Q ${(hipAnchor.x - 9).toFixed(1)} ${(hipAnchor.y + 1).toFixed(1)}, ${(hipAnchor.x - 6).toFixed(1)} ${(hipAnchor.y - 4).toFixed(1)}`,
        'Z',
      ].join(' ');

      const shadeD = [
        `M ${(hipAnchor.x - 2).toFixed(1)} ${(hipAnchor.y + 2).toFixed(1)}`,
        `C ${(hipAnchor.x + 10).toFixed(1)} ${(bellyArchY - 2).toFixed(1)}, ${(shoulderAnchor.x - 18).toFixed(1)} ${(bellyArchY + 1).toFixed(1)}, ${(shoulderAnchor.x - 5).toFixed(1)} ${(shoulderAnchor.y + 5.5).toFixed(1)}`,
        `L ${(shoulderAnchor.x + 4).toFixed(1)} ${(shoulderAnchor.y + 6.5).toFixed(1)}`,
        `Q ${(shoulderAnchor.x - 18).toFixed(1)} ${(bellyArchY + 3.5).toFixed(1)}, ${(hipAnchor.x - 4).toFixed(1)} ${(hipAnchor.y + 5.5).toFixed(1)}`,
        'Z',
      ].join(' ');

      if (torsoPathRef.current) torsoPathRef.current.setAttribute('d', torsoD);
      if (torsoClipPathRef.current) torsoClipPathRef.current.setAttribute('d', torsoD);
      if (torsoShadeRef.current) torsoShadeRef.current.setAttribute('d', shadeD);

      if (spotsGroupRef.current) {
        spotsGroupRef.current.setAttribute(
          'transform',
          `translate(${(spineFlex * 0.1).toFixed(1)}, ${(-spineFlex * 0.25).toFixed(1)})`,
        );
      }

      // ---------------- HEAD & SHOULDER POISE ----------------
      if (headGroupRef.current) {
        // Counter-pitch slightly so head stays locked forward like a real leopard
        const headCounterPitch = -bodyPitch * 0.45 + Math.sin(stridePhase) * 1.5 * runWeight;
        headGroupRef.current.setAttribute(
          'transform',
          `translate(${(neckX + 2.5).toFixed(1)}, ${(neckY - 2.5).toFixed(1)}) rotate(${headCounterPitch.toFixed(1)})`,
        );
      }

      // ---------------- FLUID WHIPPING TAIL ----------------
      if (tailPathRef.current && tailSpotsRef.current) {
        const tailStart: Vec2 = { x: hipAnchor.x - 6, y: hipAnchor.y - 3 };
        const tailWave1 = Math.sin(stridePhase - 0.8) * 5.5 + jumpArcBlend * -3;
        const tailWave2 = Math.sin(stridePhase - 2.2) * 7.5 + crouchBlend * 4;
        const tailEnd: Vec2 = {
          x: tailStart.x - 29 - jumpArcBlend * 4,
          y: tailStart.y - 7 + tailWave2,
        };
        const c1: Vec2 = {
          x: tailStart.x - 10,
          y: tailStart.y - 1 + tailWave1 * 0.5,
        };
        const c2: Vec2 = {
          x: tailStart.x - 21,
          y: tailStart.y - 10 + tailWave1,
        };

        tailPathRef.current.setAttribute(
          'd',
          `M ${tailStart.x.toFixed(1)} ${tailStart.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${tailEnd.x.toFixed(1)} ${tailEnd.y.toFixed(1)}`,
        );

        // Place black spots along the tail bezier curve
        const tSpots = tailSpotsRef.current.children;
        const sampleCubic = (u: number): Vec2 => {
          const inv = 1 - u;
          return {
            x:
              inv * inv * inv * tailStart.x +
              3 * inv * inv * u * c1.x +
              3 * inv * u * u * c2.x +
              u * u * u * tailEnd.x,
            y:
              inv * inv * inv * tailStart.y +
              3 * inv * inv * u * c1.y +
              3 * inv * u * u * c2.y +
              u * u * u * tailEnd.y,
          };
        };
        const us = [0.22, 0.45, 0.68, 0.88, 0.98];
        us.forEach((u, idx) => {
          const pt = sampleCubic(u);
          if (tSpots[idx]) {
            tSpots[idx].setAttribute('cx', pt.x.toFixed(1));
            tSpots[idx].setAttribute('cy', pt.y.toFixed(1));
          }
        });
      }

      // ---------------- ROOT BODY TRANSFORM ----------------
      if (rootGroupRef.current) {
        rootGroupRef.current.setAttribute(
          'transform',
          `translate(${surgeX.toFixed(2)}, ${bodyYOffset.toFixed(2)}) rotate(${bodyPitch.toFixed(2)}, 68, 28)`,
        );
      }

      // ---------------- GROUND SHADOW ----------------
      if (shadowRef.current) {
        const shadowScale = clamp(1 - jumpParabolic * jumpArcBlend * 0.45, 0.5, 1.05);
        const shadowOpacity = clamp(0.45 - jumpParabolic * jumpArcBlend * 0.25, 0.15, 0.5);
        shadowRef.current.setAttribute('cx', (68 + surgeX).toFixed(1));
        shadowRef.current.setAttribute('rx', (30 * shadowScale).toFixed(1));
        shadowRef.current.setAttribute('opacity', shadowOpacity.toFixed(2));
      }
    };

    if (prefersReduced) {
      renderFrame(0.35);
      return;
    }

    const tick = (now: number) => {
      if (now - lastDrawTime >= FRAME_INTERVAL) {
        lastDrawTime = now;
        const elapsedSec = (now - startTime) / 1000;
        renderFrame(elapsedSec);
      }
      rafId = requestAnimationFrame(tick);
    };

    renderFrame(0);
    rafId = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 select-none ${className}`}
      aria-label="Animated running and jumping White Leopard"
    >
      <svg
        viewBox="0 0 140 56"
        className="w-full h-full overflow-visible"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="wl-torso-clip">
            <path ref={torsoClipPathRef} d="M 40 23 L 95 23 L 95 36 L 40 36 Z" />
          </clipPath>
        </defs>

        {/* Ground Shadow Track */}
        <ellipse
          ref={shadowRef}
          cx="68"
          cy="50"
          rx="30"
          ry="2.2"
          fill="#000000"
          opacity="0.45"
        />

        {/* Subtle crimson ground speed track line */}
        <line
          x1="12"
          y1="50"
          x2="128"
          y2="50"
          stroke="#DC2626"
          strokeWidth="0.6"
          strokeOpacity="0.3"
        />

        <g ref={rootGroupRef}>
          {/* Far-Side Legs (Slightly shaded silver-grey for 3D depth) */}
          <path
            ref={hindFarRef}
            fill="#D4D4D8"
            stroke="#18181B"
            strokeWidth="0.4"
          />
          <path
            ref={frontFarRef}
            fill="#D4D4D8"
            stroke="#18181B"
            strokeWidth="0.4"
          />

          {/* Articulated White Tail with Black Spots */}
          <path
            ref={tailPathRef}
            fill="none"
            stroke="#F4F4F5"
            strokeWidth="3.3"
            strokeLinecap="round"
          />
          <g ref={tailSpotsRef}>
            <circle r="1.15" fill="#09090B" />
            <circle r="1.2" fill="#09090B" />
            <circle r="1.15" fill="#09090B" />
            <circle r="1.25" fill="#09090B" />
            <circle r="1.6" fill="#09090B" />
          </g>

          {/* Torso Base (Pure White Fur) */}
          <path
            ref={torsoPathRef}
            fill="#FAFAFA"
            stroke="#27272A"
            strokeWidth="0.35"
          />
          {/* Subtle Belly Muscle Shading */}
          <path ref={torsoShadeRef} fill="#E4E4E7" opacity="0.65" />

          {/* Black Leopard Rosettes Clipped Cleanly to Torso */}
          <g ref={spotsGroupRef} clipPath="url(#wl-torso-clip)">
            <circle cx="50" cy="24" r="1.4" fill="#09090B" />
            <circle cx="55" cy="26.5" r="1.6" fill="#09090B" />
            <circle cx="52" cy="29.5" r="1.2" fill="#09090B" />
            <circle cx="60" cy="23.5" r="1.5" fill="#09090B" />
            <circle cx="63" cy="28" r="1.8" fill="#09090B" />
            <circle cx="59" cy="31" r="1.2" fill="#09090B" />
            <circle cx="68" cy="24" r="1.6" fill="#09090B" />
            <circle cx="71" cy="28.5" r="1.5" fill="#09090B" />
            <circle cx="67" cy="32" r="1.2" fill="#09090B" />
            <circle cx="76" cy="23" r="1.7" fill="#09090B" />
            <circle cx="79" cy="27.5" r="1.5" fill="#09090B" />
            <circle cx="75" cy="31.5" r="1.2" fill="#09090B" />
            <circle cx="84" cy="24.5" r="1.6" fill="#09090B" />
            <circle cx="86" cy="29" r="1.4" fill="#09090B" />
            <circle cx="82" cy="32" r="1.1" fill="#09090B" />
            <circle cx="91" cy="25.5" r="1.3" fill="#09090B" />
            <circle cx="90" cy="30.5" r="1.2" fill="#09090B" />
          </g>

          {/* Near-Side Hind Leg + Spots */}
          <path
            ref={hindNearRef}
            fill="#FAFAFA"
            stroke="#27272A"
            strokeWidth="0.35"
          />
          <g ref={hindNearSpotsRef}>
            <circle r="1.3" fill="#09090B" />
            <circle r="1.15" fill="#09090B" />
            <circle r="0.95" fill="#09090B" />
          </g>

          {/* Near-Side Front Leg + Spots */}
          <path
            ref={frontNearRef}
            fill="#FAFAFA"
            stroke="#27272A"
            strokeWidth="0.35"
          />
          <g ref={frontNearSpotsRef}>
            <circle r="1.2" fill="#09090B" />
            <circle r="1.1" fill="#09090B" />
            <circle r="0.95" fill="#09090B" />
          </g>

          {/* Fierce Right-Facing Leopard Head */}
          <g ref={headGroupRef}>
            {/* Back Ear */}
            <path d="M 1.5 -3.5 L 3.8 -7.2 L 6.2 -3.8 Z" fill="#E4E4E7" />
            {/* Front Ear with Black Tip */}
            <path d="M 0 -3 L 2 -7.8 L 5.2 -3.5 Z" fill="#FAFAFA" />
            <path d="M 1.8 -6.6 L 2 -7.8 L 3.4 -6 Z" fill="#09090B" />

            {/* Skull, Brow & Snout Facing Right */}
            <path
              d="M -2 -3.2 C 2 -6.2, 8.5 -5.8, 12.2 -3.2 L 16.5 -1.6 C 17.5 -1.1, 17.5 0.6, 16.2 1.2 L 13.5 1.8 L 15.6 3.5 C 15.8 4.4, 13.2 4.8, 10.5 4.2 L 4.5 4.4 C 0.5 4.5, -2.5 2.2, -2 -3.2 Z"
              fill="#FAFAFA"
              stroke="#27272A"
              strokeWidth="0.3"
            />
            {/* Open Snarl Mouth Accent */}
            <path d="M 11.8 1.5 L 15.6 1.6 L 14.5 3.1 L 11.5 2.6 Z" fill="#7F1D1D" />
            <path d="M 14.8 1.5 L 15.1 2.4 L 14.3 1.7 Z" fill="#FFFFFF" />
            {/* Nose Tip */}
            <path d="M 16.0 -1.4 L 17.1 -0.8 L 16.3 -0.2 Z" fill="#18181B" />
            {/* Piercing Eye */}
            <path d="M 8.8 -2.3 L 11.4 -2.0 L 10.2 -1.2 Z" fill="#DC2626" />
            <circle cx="10.2" cy="-1.8" r="0.45" fill="#09090B" />
            {/* Facial Spots */}
            <circle cx="3.5" cy="-1.2" r="0.85" fill="#09090B" />
            <circle cx="5.8" cy="-2.5" r="0.75" fill="#09090B" />
            <circle cx="6.2" cy="0.6" r="0.8" fill="#09090B" />
            <circle cx="2.5" cy="1.5" r="0.75" fill="#09090B" />
            {/* Whiskers */}
            <line x1="14.5" y1="0.4" x2="19.5" y2="-0.2" stroke="#D4D4D8" strokeWidth="0.3" />
            <line x1="14.5" y1="1.0" x2="19.2" y2="1.4" stroke="#D4D4D8" strokeWidth="0.3" />
          </g>
        </g>
      </svg>
    </div>
  );
};
