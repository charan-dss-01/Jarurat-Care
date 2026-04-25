"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Line,
  PerformanceMonitor,
  Sparkles,
  Trail,
  Text,
} from "@react-three/drei";
import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

/* eslint-disable react-hooks/immutability */

const INTRO_DURATION_MS = 6800;

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function HoloCard({ label, position, rotationY = 0 }) {
  const groupRef = useRef(null);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    const t = clock.getElapsedTime();
    group.position.y = position[1] + Math.sin(t * 1.3 + position[0]) * 0.08;
    group.rotation.y = rotationY + Math.sin(t * 0.7 + position[2]) * 0.15;
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh rotation={[0, rotationY, 0]}>
        <planeGeometry args={[1.6, 0.9, 1, 1]} />
        <meshStandardMaterial
          color="#0b1220"
          metalness={0.6}
          roughness={0.1}
          transparent
          opacity={0.65}
          emissive="#22d3ee"
          emissiveIntensity={0.25}
        />
      </mesh>
      <Text
        position={[0, 0.02, 0.02]}
        fontSize={0.18}
        color="#7dd3fc"
        anchorX="center"
        anchorY="middle"
      >
        {label}
      </Text>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[1.62, 0.92]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0.08}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

function AICore({ progress }) {
  const coreRef = useRef(null);

  useFrame(({ clock }) => {
    const core = coreRef.current;
    if (!core) {
      return;
    }

    const t = clock.getElapsedTime();
    const pulse = 1 + Math.sin(t * 3.2) * 0.06;
    core.scale.setScalar(pulse);
    core.rotation.y = t * 0.6;
  });

  const intensity = useMemo(() => 1.6 + progress * 1.2, [progress]);

  return (
    <group ref={coreRef}>
      <mesh>
        <sphereGeometry args={[0.6, 48, 48]} />
        <meshStandardMaterial
          color="#0b1220"
          emissive="#22d3ee"
          emissiveIntensity={intensity}
          metalness={0.2}
          roughness={0.12}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.95, 32, 32]} />
        <meshBasicMaterial
          color="#38bdf8"
          transparent
          opacity={0.12}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <pointLight color="#22d3ee" intensity={2.2} distance={8} />
    </group>
  );
}

function LightTrailOrb() {
  const orbRef = useRef(null);
  const radius = 1.65;

  useFrame(({ clock }) => {
    const orb = orbRef.current;
    if (!orb) {
      return;
    }

    const t = clock.getElapsedTime();
    const x = Math.cos(t * 1.05) * radius;
    const z = Math.sin(t * 1.05) * radius;
    const y = 0.25 + Math.sin(t * 1.7) * 0.25;
    orb.position.set(x, y, z);
  });

  return (
    <Trail
      width={0.28}
      length={3.2}
      color="#22d3ee"
      attenuation={(t) => t * t}
    >
      <mesh ref={orbRef}>
        <sphereGeometry args={[0.08, 18, 18]} />
        <meshBasicMaterial
          color="#67e8f9"
          transparent
          opacity={0.95}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </Trail>
  );
}

function PortalRing({ progress }) {
  const ringRef = useRef(null);

  useFrame(({ clock }) => {
    const ring = ringRef.current;
    if (!ring) {
      return;
    }

    const t = clock.getElapsedTime();
    ring.rotation.z = t * 0.35;
    ring.rotation.x = Math.sin(t * 0.5) * 0.1;
  });

  const portalScale = 0.4 + progress * 7.2;
  const opacity = 0.55 * (1 - smoothstep(0.82, 1, progress));

  return (
    <group ref={ringRef} scale={portalScale} position={[0, 0.05, -1.1]}>
      <mesh>
        <torusGeometry args={[0.55, 0.06, 32, 128]} />
        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={opacity}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
      <mesh>
        <torusGeometry args={[0.72, 0.018, 16, 96]} />
        <meshBasicMaterial
          color="#60a5fa"
          transparent
          opacity={opacity * 0.75}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

function HoloGlobe() {
  const globeRef = useRef(null);

  useFrame(({ clock }) => {
    const globe = globeRef.current;
    if (!globe) {
      return;
    }

    const t = clock.getElapsedTime();
    globe.rotation.y = t * 0.25;
    globe.rotation.x = Math.sin(t * 0.25) * 0.08;
  });

  return (
    <group ref={globeRef} position={[0, 0.35, -0.1]}>
      <mesh>
        <sphereGeometry args={[2.3, 28, 28]} />
        <meshStandardMaterial
          color="#0b1220"
          metalness={0.3}
          roughness={0.35}
          wireframe
          transparent
          opacity={0.18}
          emissive="#38bdf8"
          emissiveIntensity={0.35}
        />
      </mesh>
    </group>
  );
}

function HeartbeatWave() {
  const lineRef = useRef(null);

  const points = useMemo(() => {
    const result = [];
    const length = 4.2;
    const segments = 120;
    for (let i = 0; i <= segments; i += 1) {
      const x = (i / segments - 0.5) * length;
      const spike = Math.exp(-Math.pow((x - 0.2) * 3.2, 2)) * 1.15;
      const wave = Math.sin((x + 1.2) * 4) * 0.08;
      const y = wave + spike * Math.sin((x + 0.3) * 12) * 0.15;
      result.push(new THREE.Vector3(x, y, 0));
    }
    return result;
  }, []);

  useFrame(({ clock }) => {
    const line = lineRef.current;
    if (!line) {
      return;
    }

    const t = clock.getElapsedTime();
    line.position.y = -1.25 + Math.sin(t * 0.8) * 0.05;
    line.rotation.y = Math.sin(t * 0.35) * 0.12;
  });

  return (
    <group ref={lineRef} position={[0, -1.25, 0.6]}>
      <Line
        points={points}
        color="#22d3ee"
        lineWidth={1.4}
        transparent
        opacity={0.75}
      />
    </group>
  );
}

function FloatingLabels() {
  const groupRef = useRef(null);

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (!group) {
      return;
    }

    const t = clock.getElapsedTime();
    group.rotation.y = Math.sin(t * 0.2) * 0.12;
  });

  return (
    <group ref={groupRef} position={[0, 1.8, 0.6]}>
      <Text position={[-1.5, 0.2, 0]} fontSize={0.22} color="#7dd3fc">
        AI Symptom Analysis
      </Text>
      <Text position={[1.65, -0.05, 0]} fontSize={0.22} color="#67e8f9">
        Emergency Detection
      </Text>
      <Text position={[-1.6, -0.35, 0]} fontSize={0.22} color="#60a5fa">
        Volunteer Support
      </Text>
      <Text position={[1.55, 0.35, 0]} fontSize={0.22} color="#22d3ee">
        Real-Time Assistance
      </Text>
    </group>
  );
}

function CameraRig({ durationMs, onProgress }) {
  const { camera } = useThree();
  const startRef = useRef(0);

  const startPos = useMemo(() => new THREE.Vector3(0.6, 0.3, 10.5), []);
  const endPos = useMemo(() => new THREE.Vector3(0, 0.25, 4.4), []);
  const target = useMemo(() => new THREE.Vector3(0, 0.2, 0), []);

  useEffect(() => {
    startRef.current = performance.now();
  }, []);

  useFrame(({ clock }) => {
    const elapsedMs = performance.now() - startRef.current;
    const tRaw = clamp01(elapsedMs / durationMs);
    const t = easeInOutCubic(tRaw);

    const portalPunch = smoothstep(0.7, 1, tRaw);

    camera.position.copy(startPos).lerp(endPos, t);
    camera.position.z -= portalPunch * 1.6;

    camera.rotation.z = Math.sin(clock.getElapsedTime() * 0.35) * 0.05;
    camera.lookAt(target);

    onProgress?.(tRaw);
  });

  return null;
}

function IntroScene({ durationMs, onProgress, portalProgress }) {
  return (
    <>
      <color attach="background" args={["#050b14"]} />
      <fog attach="fog" args={["#050b14", 6, 16]} />

      <ambientLight intensity={0.22} />
      <directionalLight
        position={[4.5, 4.5, 6]}
        intensity={0.4}
        color="#93c5fd"
      />

      <CameraRig durationMs={durationMs} onProgress={onProgress} />

      <Sparkles
        count={70}
        speed={0.25}
        size={2.1}
        opacity={0.35}
        scale={[10, 6, 10]}
        color="#22d3ee"
      />

      <HoloGlobe />
      <HeartbeatWave />
      <FloatingLabels />

      <AICore progress={portalProgress} />
      <LightTrailOrb />
      <PortalRing progress={portalProgress} />

      <HoloCard label="Patient Support" position={[-2.3, -0.1, 0.1]} rotationY={0.2} />
      <HoloCard label="Emergency Alerts" position={[2.3, 0.15, 0]} rotationY={-0.2} />
      <HoloCard label="Volunteer Network" position={[-2.0, -0.95, -0.2]} rotationY={0.25} />
      <HoloCard label="AI Insights" position={[2.1, -0.85, -0.25]} rotationY={-0.25} />

      <ContactShadows
        position={[0, -1.75, 0]}
        opacity={0.25}
        blur={2.4}
        scale={8}
        far={5}
      />
    </>
  );
}

function useAmbientSound(enabled) {
  const audioRef = useRef(null);

  useEffect(() => {
    if (!enabled) {
      if (audioRef.current) {
        try {
          audioRef.current.stop?.();
        } catch {
          // ignore
        }
        audioRef.current = null;
      }
      return;
    }

    let context;
    let oscillator;
    let oscillator2;
    let gain;
    let filter;

    try {
      context = new (window.AudioContext || window.webkitAudioContext)();
      oscillator = context.createOscillator();
      oscillator2 = context.createOscillator();
      gain = context.createGain();
      filter = context.createBiquadFilter();

      oscillator.type = "sine";
      oscillator.frequency.value = 92;

      oscillator2.type = "sine";
      oscillator2.frequency.value = 184;

      filter.type = "lowpass";
      filter.frequency.value = 420;

      gain.gain.value = 0.0;

      oscillator.connect(filter);
      oscillator2.connect(filter);
      filter.connect(gain);
      gain.connect(context.destination);

      oscillator.start();
      oscillator2.start();

      const startTime = context.currentTime;
      gain.gain.linearRampToValueAtTime(0.03, startTime + 0.4);

      audioRef.current = {
        stop: () => {
          try {
            gain.gain.linearRampToValueAtTime(0.0, context.currentTime + 0.25);
          } catch {
            // ignore
          }
          setTimeout(() => {
            try {
              oscillator.stop();
              oscillator2.stop();
              context.close?.();
            } catch {
              // ignore
            }
          }, 320);
        },
      };
    } catch {
      audioRef.current = null;
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.stop?.();
        audioRef.current = null;
      }
    };
  }, [enabled]);
}

export default function IntroOverlay({ onDone }) {
  const [isExiting, setIsExiting] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [dpr, setDpr] = useState(1.25);
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const lastProgressUpdateRef = useRef(0);
  const doneRef = useRef(false);

  useAmbientSound(soundEnabled);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (doneRef.current) {
        return;
      }
      doneRef.current = true;
      setIsExiting(true);
      setTimeout(() => onDone?.(), 650);
    }, INTRO_DURATION_MS);

    return () => clearTimeout(timer);
  }, [onDone]);

  const handleSkip = () => {
    if (doneRef.current) {
      return;
    }

    doneRef.current = true;
    setSoundEnabled(false);
    setIsExiting(true);
    setTimeout(() => onDone?.(), 450);
  };

  const wrapperClassName = `fixed inset-0 z-50 bg-gray-950/95 transition-opacity duration-700 ${
    isExiting ? "opacity-0" : "opacity-100"
  }`;

  const portalProgress = smoothstep(0.62, 0.98, progress);

  const mascotDocked = progress >= 0.86;
  const mascotShellClass = mascotDocked
    ? "fixed bottom-5 right-5 sm:bottom-6 sm:right-6"
    : "fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2";
  const mascotScaleClass = mascotDocked ? "scale-90 sm:scale-95" : "scale-100";

  return (
    <div className={wrapperClassName} aria-label="Jarurat Care intro animation">
      <div className="absolute inset-0">
        <Canvas
          shadows
          dpr={[1, dpr]}
          camera={{ position: [0.6, 0.3, 10.5], fov: 52 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <PerformanceMonitor
            onDecline={() => setDpr(1)}
            onIncline={() => setDpr(1.35)}
          />
          <IntroScene
            durationMs={INTRO_DURATION_MS}
            portalProgress={portalProgress}
            onProgress={(tRaw) => {
              progressRef.current = tRaw;

              const now = performance.now();
              if (now - lastProgressUpdateRef.current < 40) {
                return;
              }

              lastProgressUpdateRef.current = now;
              setProgress(tRaw);
            }}
          />
        </Canvas>
      </div>

      <div className="absolute inset-0 flex flex-col">
        <div className="flex items-center justify-between px-4 pt-4 sm:px-6 sm:pt-6">
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-gray-100 backdrop-blur-xl transition hover:border-cyan-300/30 hover:text-cyan-100"
            aria-label={soundEnabled ? "Disable intro sound" : "Enable intro sound"}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            <span className="hidden sm:inline">Sound</span>
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="focus-ring inline-flex items-center rounded-full border border-cyan-300/25 bg-white/5 px-4 py-2 text-xs font-semibold text-cyan-100 backdrop-blur-xl transition hover:border-cyan-300/45 hover:bg-cyan-500/10"
          >
            Skip Intro →
          </button>
        </div>

        <div
          className={`pointer-events-none ${mascotShellClass} ${
            mascotDocked ? "translate-x-0 translate-y-0" : ""
          } transition-all duration-700 ease-in-out ${mascotScaleClass}`}
        >
          <div className={mascotDocked ? "max-w-[16rem]" : "max-w-xl text-center"}>
            <div className="inline-flex items-center gap-3 rounded-2xl border border-white/10 bg-gray-900/40 px-5 py-4 backdrop-blur-2xl">
              <div className="relative h-12 w-12">
                <div className="absolute inset-0 rounded-full bg-linear-to-br from-cyan-300/35 via-sky-400/25 to-blue-500/20 blur-lg" />
                <div className="absolute inset-0 rounded-full border border-cyan-200/30 bg-gray-950/50" />
                <div className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-200" />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold tracking-[0.18em] text-cyan-200 uppercase">
                  AI Assistant
                </p>
                <p className="mt-1 text-sm text-gray-100 sm:text-base">
                  {mascotDocked
                    ? "Assistant ready."
                    : "Welcome to Jarurat Care. Let's understand your health needs."}
                </p>
              </div>
            </div>

            {!mascotDocked ? (
              <div className="mt-4 text-xs text-gray-300">
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5">
                  Entering the AI health lab...
                </span>
              </div>
            ) : null}
          </div>
        </div>

        <div className="pointer-events-none pb-10">
          <div
            className={`mx-auto h-1 w-[min(520px,85vw)] overflow-hidden rounded-full border border-white/10 bg-white/5 ${
              isExiting ? "opacity-0" : "opacity-100"
            } transition-opacity duration-500`}
          >
            <div
              className="h-full bg-linear-to-r from-blue-500 via-sky-400 to-cyan-300"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
