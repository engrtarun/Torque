// ═══════════════════════════════════════════════════════════════════════════
// src/components/TorqueLogo3D.tsx — 3D Animated TorusKnot Logo
//
// Ye component @react-three/fiber ka Canvas use karta hai React Native mein.
// expo-gl ke through WebGL context milti hai jisme Three.js render karta hai.
//
// Architecture:
//   [TorqueLogo3D] → [Canvas (R3F/native)] → [expo-gl GLView] → [WebGL]
//                                                      ↓
//                                            [AnimatedKnot mesh]
//                                            [Lights setup]
//
// Design choices:
//   - TorusKnot: premium tech vibe, smooth rotation, no font dependency
//   - Purple primary color (#7B2FBE) + Orange point light (#FF7139)
//   - Dual-axis rotation for dynamic feel
//   - Emissive glow for depth
//
// License: Mozilla Public License 2.0 (MPL-2.0)
// ═══════════════════════════════════════════════════════════════════════════

import React, { useRef } from 'react';
import type { ViewStyle } from 'react-native';

// @react-three/fiber ka React Native specific Canvas — expo-gl internally use karta hai
import { Canvas, useFrame } from '@react-three/fiber/native';
import type { RootState } from '@react-three/fiber';

// Three.js Mesh type — ref ke liye
import type { Mesh, WebGLRenderer } from 'three';

// ─── Three.js JSX Element Declarations ───────────────────────────────────────
// node_modules nahi hone par bhi TypeScript ko batao ki ye elements valid hain.
// @react-three/fiber apne JSX namespace mein Three objects declare karta hai.
// Ye declarations tab kaam aati hain jab moduleResolution strict ho.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      // R3F Three.js elements — lowercase = R3F convention
      mesh: object;
      torusKnotGeometry: { args?: [number?, number?, number?, number?, number?, number?] };
      meshStandardMaterial: {
        color?: string;
        metalness?: number;
        roughness?: number;
        emissive?: string;
        emissiveIntensity?: number;
      };
      ambientLight: { intensity?: number; color?: string };
      pointLight: { position?: [number, number, number]; intensity?: number; color?: string };
    }
  }
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface TorqueLogo3DProps {
  /** Canvas ka style — width/height explicitly dena zaroori hai RN mein */
  style?: ViewStyle;
  /** Animation speed multiplier — default 1.0 */
  speed?: number;
}

// ─── Animated TorusKnot Mesh ─────────────────────────────────────────────────
// Ye inner component sirf R3F scene ke andar render hota hai (Canvas ke child)

interface AnimatedKnotProps {
  speed: number;
}

const AnimatedKnot: React.FC<AnimatedKnotProps> = ({ speed }: AnimatedKnotProps) => {
  // mesh ref — useFrame mein directly mutate karte hain (state update nahi karte)
  // Ye performance ke liye zaroori hai — har frame pe re-render nahi hoga
  const meshRef = useRef<Mesh>(null);

  // useFrame — R3F ka animation loop (requestAnimationFrame wrapper)
  // _state: RootState (camera, gl, scene etc.) — hum use nahi karte isliye underscore
  // delta: time since last frame in seconds (frame-rate independent animation)
  useFrame((_state: RootState, delta: number) => {
    if (!meshRef.current) return;

    // X aur Y dono axis pe rotate karo — complex orbital motion milti hai
    // Alag speeds se rotation tumbling effect deta hai (static nahi lagta)
    meshRef.current.rotation.x += delta * 0.35 * speed;
    meshRef.current.rotation.y += delta * 0.55 * speed;

    // Subtle float effect — Y position sine wave pe oscillate karta hai
    meshRef.current.position.y = Math.sin(Date.now() * 0.001) * 0.08;
  });

  return (
    // mesh — Three.js ka basic renderable object
    <mesh ref={meshRef}>
      {/*
        TorusKnot geometry args: [radius, tube, tubularSegments, radialSegments, p, q]
        - radius: 1.0 (logo ka overall size)
        - tube: 0.32 (knot ki thickness — thoda thin = elegant lagta hai)
        - tubularSegments: 128 (smooth curve — jitna zyada, utna smooth)
        - radialSegments: 32 (tube cross-section smoothness)
        p aur q default (2, 3) — standard trefoil knot shape
      */}
      <torusKnotGeometry args={[1.0, 0.32, 128, 32]} />

      {/*
        MeshStandardMaterial — PBR (physically based) material
        - color: Torque brand purple (#7B2FBE)
        - metalness: 0.75 — metallic sheen, premium feel
        - roughness: 0.15 — almost mirror-like (low = shinier)
        - emissive: dark purple glow — logo apne aap glow kare even in shadow
        - emissiveIntensity: subtle, overdone nahi karo
      */}
      <meshStandardMaterial
        color="#7B2FBE"
        metalness={0.75}
        roughness={0.15}
        emissive="#2D0F50"
        emissiveIntensity={0.5}
      />
    </mesh>
  );
};

// ─── Main Exported Component ──────────────────────────────────────────────────

const TorqueLogo3D: React.FC<TorqueLogo3DProps> = ({ style, speed = 1.0 }: TorqueLogo3DProps) => {
  return (
    /*
      Canvas — R3F ka root component
      - camera: PerspectiveCamera at z=4.5, fov=55 (logo achhi tarah frame hoga)
      - gl: antialias=true for smooth edges on Android
      - style: parent se aata hai (SplashScreen width/height deta hai)
    */
    <Canvas
      // exactOptionalPropertyTypes: undefined pass nahi karte — sirf value ho toh pass karo
      {...(style !== undefined ? { style } : {})}
      camera={{ position: [0, 0, 4.5], fov: 55 }}
      gl={{ antialias: true }}
      // onCreated - canvas ready hone pe callback (future use: loading state)
      onCreated={({ gl }: { gl: WebGLRenderer }) => {
        // Background transparent rakho — React Native View ki background dikhegi
        gl.setClearColor(0x000000, 0);
      }}
    >
      {/* Ambient light — overall soft purple tint deta hai scene ko */}
      <ambientLight intensity={0.25} color="#7B2FBE" />

      {/*
        Main key light — Firefox Orange point light
        - Position [4, 4, 4]: upar-right-front se aa raha hai
        - intensity: 3.0 — strong, metallic surface pe dramatic reflection
      */}
      <pointLight position={[4, 4, 4]} intensity={3.0} color="#FF7139" />

      {/*
        Fill light — purple, opposite side se
        - Shadows ko completely dark hone se rokta hai
        - Purple tint brand identity maintain karta hai dark side pe bhi
      */}
      <pointLight position={[-3, -2, 2]} intensity={1.8} color="#9B4FDE" />

      {/*
        Rim light — pure white, peeche se
        - 3D depth aur silhouette effect ke liye
        - Metallic surface pe sundar highlight deta hai
      */}
      <pointLight position={[0, 0, -4]} intensity={0.8} color="#FFFFFF" />

      {/* Animated TorusKnot — actually render hone wala 3D object */}
      <AnimatedKnot speed={speed} />
    </Canvas>
  );
};

export default TorqueLogo3D;
