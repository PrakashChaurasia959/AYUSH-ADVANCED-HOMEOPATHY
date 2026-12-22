import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

type FloatingObjectProps = {
  index: number;
};

function seedValue(index: number) {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function createLeafVeins() {
  const positions: number[] = [];
  const centerAt = (t: number) => [0.12 * t, 1.05 * t, 0.06] as const;
  for (let segment = 0; segment < 8; segment += 1) {
    const start = centerAt(segment / 8);
    const end = centerAt((segment + 1) / 8);
    positions.push(...start, ...end);
  }
  for (const t of [0.18, 0.34, 0.5, 0.66, 0.82]) {
    const [x, y, z] = centerAt(t);
    const width = 0.42 * Math.sin(Math.PI * t);
    positions.push(x, y, z, x - width, y + 0.075, z);
    positions.push(x, y, z, x + width, y + 0.075, z);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeBoundingSphere();
  return geometry;
}

function FloatingLeaf({ index }: FloatingObjectProps) {
  const leaf = useRef<THREE.Group>(null);
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.bezierCurveTo(0.55, 0.32, 0.75, 0.78, 0.12, 1.05);
    shape.bezierCurveTo(-0.54, 0.77, -0.5, 0.31, 0, 0);
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.035,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.025,
      bevelThickness: 0.018,
    });
  }, []);
  const veins = useMemo(createLeafVeins, []);
  const seed = index * 1.53;
  const angle = index * 2.399;
  const radius = 3.25 + (index % 4) * 0.72;
  const x = Math.cos(angle) * radius;
  const y = Math.sin(angle) * 2.45;
  const z = -2.35 + (index % 5) * 0.34;
  const color = ["#55b88b", "#9bd5a8", "#33a9a0", "#d9bd70", "#b8ddca"][index % 5];

  useFrame(({ clock }) => {
    const object = leaf.current;
    if (!object) return;
    const time = clock.elapsedTime;
    object.position.y = y + Math.sin(time * 0.38 + seed) * 0.42;
    object.position.x = x + Math.cos(time * 0.23 + seed) * 0.34;
    object.rotation.x = Math.sin(time * 0.2 + seed) * 0.38;
    object.rotation.y = Math.sin(time * 0.17 + seed) * 0.56;
    object.rotation.z = Math.sin(time * 0.24 + seed) * 0.3 + seed;
  });

  return (
    <group ref={leaf} position={[x, y, z]} rotation={[0.3, 0.25, seed]} scale={0.37 + (index % 4) * 0.14}>
      <mesh geometry={geometry}>
        <meshPhysicalMaterial
          color={color}
          side={THREE.DoubleSide}
          transparent
          opacity={0.82}
          roughness={0.28}
          metalness={0.05}
          clearcoat={1}
          iridescence={0.42}
          iridescenceIOR={1.3}
          iridescenceThicknessRange={[120, 420]}
        />
      </mesh>
      <lineSegments geometry={veins} position={[0, 0, 0.015]}>
        <lineBasicMaterial color="#e8f7cf" transparent opacity={0.68} />
      </lineSegments>
    </group>
  );
}

function FloatingFlower({ index }: FloatingObjectProps) {
  const flower = useRef<THREE.Group>(null);
  const seed = index * 2.18;
  const x = Math.cos(seed) * (3.4 + (index % 3) * 0.7);
  const y = Math.sin(seed) * 2.65;
  const petalColors = ["#f7e6bd", "#f2c8a9", "#d8efe0", "#e7d8f2"];

  useFrame(({ clock }) => {
    const object = flower.current;
    if (!object) return;
    const time = clock.elapsedTime;
    object.position.y = y + Math.sin(time * 0.34 + seed) * 0.32;
    object.position.x = x + Math.cos(time * 0.2 + seed) * 0.22;
    object.rotation.z = time * 0.12 + seed;
    object.rotation.x = Math.sin(time * 0.18 + seed) * 0.2;
  });

  return (
    <group
      ref={flower}
      position={[x, y, -1.4 + (index % 3) * 0.35]}
      scale={0.7 + (index % 3) * 0.16}
    >
      {Array.from({ length: 6 }, (_, petal) => {
        const angle = (petal / 6) * Math.PI * 2;
        return (
          <mesh
            key={petal}
            position={[Math.cos(angle) * 0.2, Math.sin(angle) * 0.2, 0]}
            rotation={[0, 0, angle]}
            scale={[0.7, 1.35, 0.5]}
          >
            <sphereGeometry args={[0.13, 16, 12]} />
            <meshPhysicalMaterial
              color={petalColors[index % petalColors.length]}
              emissive={petalColors[index % petalColors.length]}
              emissiveIntensity={0.06}
              roughness={0.25}
              metalness={0.02}
              clearcoat={1}
              iridescence={0.22}
            />
          </mesh>
        );
      })}
      <mesh position={[0, 0, 0.08]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial color="#d4aa50" roughness={0.28} metalness={0.35} />
      </mesh>
    </group>
  );
}

function FloatingCross({ index }: FloatingObjectProps) {
  const cross = useRef<THREE.Group>(null);
  const seed = index * 2.7;
  const x = index % 2 === 0 ? -5.3 : 5.2;
  const y = index - 1;
  const color = index % 2 === 0 ? "#315dc7" : "#e7c976";

  useFrame(({ clock }) => {
    if (!cross.current) return;
    cross.current.position.y = y + Math.sin(clock.elapsedTime * 0.3 + seed) * 0.24;
    cross.current.rotation.z = Math.sin(clock.elapsedTime * 0.18 + seed) * 0.2;
    cross.current.rotation.y = Math.sin(clock.elapsedTime * 0.2 + seed) * 0.35;
  });

  return (
    <group ref={cross} position={[x, y, -0.6]} scale={0.38}>
      <mesh>
        <boxGeometry args={[0.24, 0.78, 0.14]} />
        <meshPhysicalMaterial color={color} roughness={0.28} metalness={0.2} clearcoat={0.8} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.78, 0.24, 0.14]} />
        <meshPhysicalMaterial color={color} roughness={0.28} metalness={0.2} clearcoat={0.8} />
      </mesh>
    </group>
  );
}

function FloatingBottle() {
  const bottle = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!bottle.current) return;
    bottle.current.rotation.y = Math.sin(clock.elapsedTime * 0.26) * 0.4;
    bottle.current.position.y = Math.sin(clock.elapsedTime * 0.38) * 0.16 - 0.28;
  });

  return (
    <group ref={bottle} position={[3.15, -0.3, 0.1]} rotation={[0.05, -0.2, -0.12]} scale={0.86}>
      <mesh position={[0, -0.04, 0]} castShadow>
        <cylinderGeometry args={[0.32, 0.37, 0.92, 24]} />
        <meshPhysicalMaterial color="#a96c36" roughness={0.24} metalness={0.14} clearcoat={0.7} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.19, 20]} />
        <meshStandardMaterial color="#e2d0ad" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <cylinderGeometry args={[0.17, 0.18, 0.42, 18]} />
        <meshStandardMaterial color="#92704f" roughness={0.76} />
      </mesh>
      <mesh position={[0, 0.73, 0.18]}>
        <planeGeometry args={[0.3, 0.24]} />
        <meshStandardMaterial color="#f0ead4" side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.74, 0.192]}>
        <sphereGeometry args={[0.065, 12, 12]} />
        <meshStandardMaterial color="#466d49" />
      </mesh>
    </group>
  );
}

function GlowParticles({ color, offset }: { color: string; offset: number }) {
  const points = useRef<THREE.Points>(null);
  const material = useRef<THREE.PointsMaterial>(null);
  const positions = useMemo(() => {
    const count = 150;
    const values = new Float32Array(count * 3);
    for (let index = 0; index < count; index += 1) {
      values[index * 3] = (seedValue(index + offset) - 0.5) * 14;
      values[index * 3 + 1] = (seedValue(index + offset + 61) - 0.5) * 8;
      values[index * 3 + 2] = (seedValue(index + offset + 109) - 0.5) * 4;
    }
    return values;
  }, [offset]);

  useFrame(({ clock }) => {
    if (points.current) {
      points.current.rotation.y = clock.elapsedTime * 0.014;
      points.current.rotation.z = Math.sin(clock.elapsedTime * 0.08) * 0.04;
    }
    if (material.current) {
      material.current.opacity = 0.66 + Math.sin(clock.elapsedTime * 1.25 + offset) * 0.14;
    }
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={positions.length / 3} />
      </bufferGeometry>
      <pointsMaterial ref={material} color={color} size={0.045} transparent opacity={0.72} sizeAttenuation />
    </points>
  );
}

function CameraDrift() {
  const pointer = useRef(new THREE.Vector2());

  useEffect(() => {
    function trackPointer(event: PointerEvent) {
      pointer.current.set(
        (event.clientX / window.innerWidth - 0.5) * 2,
        (event.clientY / window.innerHeight - 0.5) * 2,
      );
    }
    window.addEventListener("pointermove", trackPointer, { passive: true });
    return () => window.removeEventListener("pointermove", trackPointer);
  }, []);

  useFrame(({ camera, clock }, delta) => {
    const time = clock.elapsedTime;
    const targetX = Math.sin(time * 0.12) * 0.2 + pointer.current.x * 0.16;
    const targetY = Math.cos(time * 0.16) * 0.12 - pointer.current.y * 0.09;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetX, 1.2, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 1.2, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, 9 + Math.sin(time * 0.09) * 0.12, 1, delta);
    camera.lookAt(pointer.current.x * 0.08, pointer.current.y * -0.05, 0);
  });

  return null;
}

function Scene() {
  return (
    <>
      <CameraDrift />
      <ambientLight intensity={1.55} />
      <directionalLight position={[4, 5, 6]} intensity={2.1} color="#fff6df" />
      <pointLight position={[-3, 1, 3]} color="#64d8be" intensity={2.5} />
      <pointLight position={[4, -1, 2]} color="#6684ed" intensity={1.6} />
      <pointLight position={[4, -2, 2]} color="#f1c96e" intensity={1.9} />
      <pointLight position={[0, 3, -2]} color="#ffffff" intensity={1.15} />
      {Array.from({ length: 18 }, (_, index) => (
        <FloatingLeaf key={`leaf-${index}`} index={index} />
      ))}
      {Array.from({ length: 7 }, (_, index) => (
        <FloatingFlower key={`flower-${index}`} index={index} />
      ))}
      {Array.from({ length: 3 }, (_, index) => (
        <FloatingCross key={`cross-${index}`} index={index} />
      ))}
      <FloatingBottle />
      <GlowParticles color="#f2d47f" offset={0} />
      <GlowParticles color="#5578e8" offset={170} />
    </>
  );
}

export default function LeafCanvas() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return (
    <div className="leaf-canvas" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 9], fov: 50 }}
        dpr={[1, 1.35]}
        frameloop={prefersReducedMotion ? "demand" : "always"}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
