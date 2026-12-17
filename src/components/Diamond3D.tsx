"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial, Float } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

/** Briliáns csiszolású gyémánt Lathe-geometriából: kevés szegmens + flat shading = fazetták. */
function useDiamondGeometry() {
  return useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0.62),
      new THREE.Vector2(0.56, 0.62), // tábla
      new THREE.Vector2(0.92, 0.3), // korona
      new THREE.Vector2(1, 0.14), // rundiszt
      new THREE.Vector2(1, 0.06),
      new THREE.Vector2(0, -1.05), // pavilon csúcs
    ];
    const g = new THREE.LatheGeometry(pts, 16);
    const ng = g.toNonIndexed();
    ng.computeVertexNormals();
    return ng;
  }, []);
}

/** A gyémánt mögötti fényes elemek: ezeket töri meg és szórja szét a kő. */

function Gem() {
  const ref = useRef<THREE.Mesh>(null);
  const geo = useDiamondGeometry();
  const { pointer, viewport } = useThree();
  const wide = viewport.width > 5.5;
  const scale = wide ? Math.min(1.05, viewport.height / 4.6) : Math.min(0.8, viewport.width / 4.8);
  const x = wide ? viewport.width * 0.22 : 0;
  const y = wide ? 0 : viewport.height * 0.22;

  useFrame((_, dt) => {
    const m = ref.current;
    if (!m) return;
    m.rotation.y += dt * 0.32;
    m.rotation.x = THREE.MathUtils.damp(m.rotation.x, 0.35 + pointer.y * 0.35, 3, dt);
    m.rotation.z = THREE.MathUtils.damp(m.rotation.z, -pointer.x * 0.3, 3, dt);
  });

  return (
    <>
    <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.6}>
      <mesh ref={ref} geometry={geo} scale={scale} position={[x, y, 0]}>
        <MeshTransmissionMaterial
          samples={6}
          resolution={512}
          thickness={1.1}
          roughness={0}
          ior={2.2}
          chromaticAberration={0.6}
          anisotropicBlur={0.1}
          distortion={0.1}
          distortionScale={0.3}
          temporalDistortion={0}
          backside
          backsideThickness={0.6}
          color="#fff4f2"
          attenuationColor="#ff6665"
          attenuationDistance={4}
          flatShading
        />
      </mesh>
    </Float>
    </>
  );
}

export default function Diamond3D({ active }: { active: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      camera={{ position: [0, 0, 5.2], fov: 35 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      frameloop={active ? "always" : "never"}
    >
      <Gem />
      <Environment resolution={256} frames={1}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer form="circle" intensity={4} position={[0, 5, -9]} scale={6} color="#ffffff" />
          <Lightformer form="rect" intensity={3} position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[20, 2, 1]} color="#ff6665" />
          <Lightformer form="rect" intensity={2} position={[5, -1, -1]} rotation-y={-Math.PI / 2} scale={[20, 2, 1]} color="#ffd2a8" />
          <Lightformer form="ring" intensity={2.5} position={[0, 0, 6]} scale={4} color="#ffffff" />
        </group>
      </Environment>
    </Canvas>
  );
}
