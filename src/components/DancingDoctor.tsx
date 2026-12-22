import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function DoctorModel() {
  const body = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const stage = useRef<THREE.Mesh>(null);
  const smile = useMemo(() => {
    const points = Array.from({ length: 18 }, (_, index) => {
      const x = (index / 17 - 0.5) * 0.2;
      return new THREE.Vector3(x, -0.035 - 0.045 * (1 - (x / 0.1) ** 2), 0.3);
    });
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);

  useFrame(({ clock }, delta) => {
    const time = clock.elapsedTime;
    if (body.current) {
      body.current.position.y = Math.sin(time * 2.2) * 0.055;
      body.current.rotation.z = Math.sin(time * 1.1) * 0.055;
      body.current.rotation.y = Math.sin(time * 0.55) * 0.12;
    }
    if (leftArm.current) {
      leftArm.current.rotation.z = -0.32 - Math.sin(time * 2.1 + 0.7) * 0.48;
      leftArm.current.rotation.x = Math.sin(time * 1.5) * 0.16;
    }
    if (rightArm.current) {
      const greeting = time < 3.2 ? Math.sin(time * 6) * 0.45 : Math.sin(time * 2.1 + 1.8) * 0.46;
      rightArm.current.rotation.z = 0.28 + greeting;
      rightArm.current.rotation.x = Math.sin(time * 1.6 + 0.8) * 0.17;
    }
    if (leftLeg.current) leftLeg.current.rotation.x = Math.sin(time * 2.2) * 0.13;
    if (rightLeg.current) rightLeg.current.rotation.x = -Math.sin(time * 2.2) * 0.13;
    if (stage.current) stage.current.rotation.z += delta * 0.12;
  });

  return (
    <group position={[0, -0.95, 0]}>
      <mesh ref={stage} position={[0, 0.02, -0.03]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.92, 0.018, 8, 80]} />
        <meshStandardMaterial color="#b9a15e" metalness={0.45} roughness={0.32} />
      </mesh>
      <group ref={body}>
        <group ref={leftLeg} position={[-0.2, 0.64, 0]}>
          <mesh position={[0, -0.25, 0]}>
            <capsuleGeometry args={[0.105, 0.46, 4, 8]} />
            <meshStandardMaterial color="#31584e" roughness={0.72} />
          </mesh>
          <mesh position={[-0.025, -0.53, 0.04]} rotation={[0, 0.1, 0]}>
            <boxGeometry args={[0.27, 0.12, 0.38]} />
            <meshStandardMaterial color="#263f39" roughness={0.6} />
          </mesh>
        </group>
        <group ref={rightLeg} position={[0.2, 0.64, 0]}>
          <mesh position={[0, -0.25, 0]}>
            <capsuleGeometry args={[0.105, 0.46, 4, 8]} />
            <meshStandardMaterial color="#31584e" roughness={0.72} />
          </mesh>
          <mesh position={[0.025, -0.53, 0.04]} rotation={[0, 0.1, 0]}>
            <boxGeometry args={[0.27, 0.12, 0.38]} />
            <meshStandardMaterial color="#263f39" roughness={0.6} />
          </mesh>
        </group>
        <mesh position={[0, 1.2, 0]}>
          <capsuleGeometry args={[0.36, 0.68, 6, 12]} />
          <meshPhysicalMaterial color="#fffdf7" roughness={0.38} clearcoat={0.45} />
        </mesh>
        <mesh position={[0, 1.2, 0.31]}>
          <planeGeometry args={[0.27, 0.77]} />
          <meshStandardMaterial color="#e5f1e8" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[-0.14, 1.68, 0.29]} rotation={[0, 0, -0.3]}>
          <coneGeometry args={[0.14, 0.27, 3]} />
          <meshStandardMaterial color="#fffdf7" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.14, 1.68, 0.29]} rotation={[0, 0, 0.3]}>
          <coneGeometry args={[0.14, 0.27, 3]} />
          <meshStandardMaterial color="#fffdf7" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1.49, 0.345]}>
          <sphereGeometry args={[0.045, 12, 12]} />
          <meshStandardMaterial color="#bb9953" metalness={0.3} roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.12, 0]}>
          <cylinderGeometry args={[0.19, 0.19, 0.17, 24]} />
          <meshStandardMaterial color="#e5b994" roughness={0.82} />
        </mesh>
        <mesh position={[0, 2.42, 0]}>
          <sphereGeometry args={[0.31, 32, 24]} />
          <meshStandardMaterial color="#dcae89" roughness={0.78} />
        </mesh>
        <mesh position={[0, 2.61, -0.015]}>
          <sphereGeometry args={[0.29, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48]} />
          <meshStandardMaterial color="#283d38" roughness={0.92} />
        </mesh>
        <mesh position={[-0.105, 2.43, 0.271]}>
          <sphereGeometry args={[0.026, 12, 12]} />
          <meshStandardMaterial color="#263d36" />
        </mesh>
        <mesh position={[0.105, 2.43, 0.271]}>
          <sphereGeometry args={[0.026, 12, 12]} />
          <meshStandardMaterial color="#263d36" />
        </mesh>
        <lineSegments geometry={smile}>
          <lineBasicMaterial color="#8d554d" />
        </lineSegments>
        <group ref={leftArm} position={[-0.39, 1.55, 0]}>
          <mesh position={[0, -0.3, 0]}>
            <capsuleGeometry args={[0.105, 0.42, 4, 8]} />
            <meshStandardMaterial color="#fffdf7" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.62, 0]}>
            <sphereGeometry args={[0.1, 16, 12]} />
            <meshStandardMaterial color="#dcae89" roughness={0.75} />
          </mesh>
        </group>
        <group ref={rightArm} position={[0.39, 1.55, 0]}>
          <mesh position={[0, -0.3, 0]}>
            <capsuleGeometry args={[0.105, 0.42, 4, 8]} />
            <meshStandardMaterial color="#fffdf7" roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.62, 0]}>
            <sphereGeometry args={[0.1, 16, 12]} />
            <meshStandardMaterial color="#dcae89" roughness={0.75} />
          </mesh>
        </group>
        <mesh position={[-0.39, 1.27, 0.112]}>
          <torusGeometry args={[0.17, 0.018, 8, 28, Math.PI]} />
          <meshStandardMaterial color="#538c83" metalness={0.28} roughness={0.42} />
        </mesh>
        <mesh position={[-0.39, 1.1, 0.13]}>
          <sphereGeometry args={[0.047, 12, 12]} />
          <meshStandardMaterial color="#c7a86b" metalness={0.5} roughness={0.32} />
        </mesh>
      </group>
      <mesh position={[0, 3.22, 0]} rotation={[0, 0, Math.PI / 4]}>
        <torusGeometry args={[0.13, 0.014, 8, 4]} />
        <meshStandardMaterial color="#d5b568" emissive="#d5b568" emissiveIntensity={0.16} />
      </mesh>
    </group>
  );
}

export default function DancingDoctor() {
  const reducedMotion = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  return (
    <div className="dancing-doctor-canvas" role="img" aria-label="Friendly three-dimensional doctor character greeting visitors with gentle movements">
      <Canvas camera={{ position: [0, 1.15, 6], fov: 34 }} dpr={[1, 1.2]} frameloop={reducedMotion ? "demand" : "always"} gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}>
        <ambientLight intensity={1.6} />
        <directionalLight position={[3, 5, 5]} intensity={2.2} color="#fff1d2" />
        <pointLight position={[-3, 1, 2]} intensity={1.6} color="#81d4b8" />
        <DoctorModel />
      </Canvas>
    </div>
  );
}
