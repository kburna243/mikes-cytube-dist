import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { BufferGeometry, Float32BufferAttribute, MathUtils, Object3D, Vector2, Vector3, type Group, type InstancedMesh, type Mesh } from "three";

const MINT = "#98ffb5";
const BEZEL_PROFILE = [[1.24, -.075], [1.51, -.075], [1.59, -.03], [1.59, .035], [1.54, .085], [1.28, .085], [1.24, .035], [1.24, -.075]].map(([x, y]) => new Vector2(x, y));

function fieldHeight(x: number, z: number) {
  return Math.sin(x * 2.1) * Math.cos(z * 1.9) * .24 + Math.cos((z + x) * 2.5) * .08 + .02;
}

function createField(mobile: boolean) {
  const points: number[] = [];
  const nodes: number[] = [];
  const size = mobile ? 18 : 32;
  const limit = 1.29;
  for (let row = 0; row <= size; row++) {
    for (let col = 0; col <= size; col++) {
      const x = (col / size * 2 - 1) * limit;
      const z = (row / size * 2 - 1) * limit;
      if (x * x + z * z > limit * limit) continue;
      const y = fieldHeight(x, z);
      nodes.push(x, y, z);
      const step = limit * 2 / size;
      if ((x + step) ** 2 + z * z <= limit * limit) points.push(x, y, z, x + step, fieldHeight(x + step, z), z);
      if (x * x + (z + step) ** 2 <= limit * limit) points.push(x, y, z, x, fieldHeight(x, z + step), z + step);
    }
  }
  const lines = new BufferGeometry();
  lines.setAttribute("position", new Float32BufferAttribute(points, 3));
  const dots = new BufferGeometry();
  dots.setAttribute("position", new Float32BufferAttribute(nodes, 3));
  return { lines, dots };
}

function Ring({ radius, y, thickness = .012, color = "#71846d", opacity = 1 }: { radius: number; y: number; thickness?: number; color?: string; opacity?: number }) {
  return <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[radius, thickness, 8, 96]} /><meshBasicMaterial color={color} transparent={opacity < 1} opacity={opacity} /></mesh>;
}

function BezelTicks({ mobile }: { mobile: boolean }) {
  const mesh = useRef<InstancedMesh>(null);
  const count = mobile ? 32 : 64;
  useEffect(() => {
    const instance = mesh.current;
    if (!instance) return;
    const cursor = new Object3D();
    for (let i = 0; i < count; i++) {
      const angle = i / count * Math.PI * 2;
      cursor.position.set(Math.cos(angle) * 1.505, 1.448, Math.sin(angle) * 1.505);
      cursor.rotation.set(0, -angle, 0);
      cursor.scale.set(i % 4 === 0 ? .09 : .045, 1, 1);
      cursor.updateMatrix();
      instance.setMatrixAt(i, cursor.matrix);
    }
    instance.instanceMatrix.needsUpdate = true;
  }, [count]);
  return <instancedMesh ref={mesh} args={[undefined, undefined, count]}><boxGeometry args={[1, .002, .006]} /><meshBasicMaterial color="#aab99a" transparent opacity={.55} /></instancedMesh>;
}

function Chamber({ mobile }: { mobile: boolean }) {
  const group = useRef<Group>(null);
  const field = useRef<Group>(null);
  const scan = useRef<Group>(null);
  const pulse = useRef<Mesh>(null);
  const elapsed = useRef(0);
  const pointer = useRef({ x: 0, y: 0, scroll: 0 });
  const geometry = useMemo(() => createField(mobile), [mobile]);
  const { camera } = useThree();
  const viewTarget = useMemo(() => new Vector3(0, -.05, 0), []);

  useEffect(() => {
    camera.lookAt(viewTarget);
    const move = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth - .5) * 2;
      pointer.current.y = (event.clientY / window.innerHeight - .5) * 2;
    };
    const scroll = () => { pointer.current.scroll = Math.min(window.scrollY / window.innerHeight, 1); };
    const tilt = (event: DeviceOrientationEvent) => {
      if (event.gamma !== null) pointer.current.x = MathUtils.clamp(event.gamma / 35, -1, 1);
      if (event.beta !== null) pointer.current.y = MathUtils.clamp((event.beta - 40) / 45, -1, 1);
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("deviceorientation", tilt, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("deviceorientation", tilt);
      geometry.lines.dispose(); geometry.dots.dispose();
    };
  }, [camera, geometry, viewTarget]);

  useFrame((_, delta) => {
    elapsed.current += Math.min(delta, .05);
    const t = elapsed.current;
    if (group.current) {
      group.current.rotation.y = MathUtils.damp(group.current.rotation.y, -.15 + pointer.current.x * .09 + pointer.current.scroll * .2, 2.5, delta);
      group.current.rotation.z = MathUtils.damp(group.current.rotation.z, pointer.current.y * .025, 2.5, delta);
      group.current.position.y = MathUtils.damp(group.current.position.y, pointer.current.scroll * -.15, 2.5, delta);
    }
    if (field.current) { field.current.position.y = Math.sin(t * .35) * .025; field.current.rotation.y = Math.sin(t * .15) * .04; }
    if (scan.current) scan.current.position.y = Math.sin(t * .45) * .72;
    if (pulse.current) pulse.current.position.y = -1.06 + ((t * .18) % 1) * 2.34;
  });

  return (
    <group ref={group} rotation={[0, -.15, 0]}>
      <mesh position={[0, -1.24, 0]}><cylinderGeometry args={[1.6, 1.6, .22, mobile ? 64 : 96]} /><meshStandardMaterial color="#45543f" metalness={.48} roughness={.32} /></mesh>
      <mesh position={[0, -1.105, 0]}><cylinderGeometry args={[1.51, 1.55, .05, 80]} /><meshStandardMaterial color="#4d6146" metalness={.8} roughness={.4} /></mesh>
      <mesh position={[0, -1.07, 0]}><cylinderGeometry args={[1.43, 1.43, .025, 80]} /><meshStandardMaterial color="#101d13" metalness={.65} roughness={.45} /></mesh>
      <Ring radius={1.58} y={-1.34} thickness={.012} color="#4c674e" />
      <Ring radius={1.49} y={-1.07} thickness={.008} color={MINT} />
      <Ring radius={1.28} y={-1.05} thickness={.006} color="#6b976b" opacity={.6} />

      <mesh position={[0, .06, 0]}><cylinderGeometry args={[1.43, 1.43, 2.25, 64, 1, true]} /><meshBasicMaterial color="#b9f5c5" transparent opacity={.022} depthWrite={false} side={2} /></mesh>
      {[0, 2.09, 4.18].map((angle, index) => (
        <group key={index} position={[Math.cos(angle) * 1.41, 0, Math.sin(angle) * 1.41]}>
          <mesh position={[0, .06, 0]}><cylinderGeometry args={[.025, .025, 2.3, 10]} /><meshStandardMaterial color="#7c8b74" metalness={.9} roughness={.3} /></mesh>
          <mesh position={[.018, .06, .018]}><cylinderGeometry args={[.0045, .0045, 2.21, 6]} /><meshBasicMaterial color="#7adf99" /></mesh>
          <mesh position={[0, -1.04, 0]}><cylinderGeometry args={[.064, .064, .1, 12]} /><meshStandardMaterial color="#445440" metalness={.8} roughness={.35} /></mesh>
        </group>
      ))}

      <group ref={field}>
        <lineSegments geometry={geometry.lines}><lineBasicMaterial color={MINT} transparent opacity={.62} /></lineSegments>
        <points geometry={geometry.dots}><pointsMaterial size={mobile ? .014 : .01} color="#c1ffcf" transparent opacity={.78} sizeAttenuation /></points>
        <Ring radius={1.31} y={-.37} color="#9cdd9f" thickness={.004} opacity={.22} />
      </group>
      <mesh position={[0, .1, 0]}><cylinderGeometry args={[.006, .006, 2.18, 6]} /><meshBasicMaterial color="#aaffbc" transparent opacity={.55} /></mesh>
      <mesh ref={pulse} position={[0, -.6, 0]}><sphereGeometry args={[.034, 12, 8]} /><meshBasicMaterial color="#d4ffe2" /></mesh>
      <group ref={scan}><Ring radius={1.39} y={0} thickness={.004} color="#75df96" opacity={.24} /></group>

      <mesh position={[0, 1.36, 0]}><latheGeometry args={[BEZEL_PROFILE, mobile ? 64 : 96]} /><meshStandardMaterial color="#67765b" metalness={.48} roughness={.3} /></mesh>
      <Ring radius={1.58} y={1.445} thickness={.009} color="#a0b092" />
      <Ring radius={1.245} y={1.443} thickness={.009} color="#88b986" />
      <Ring radius={1.42} y={1.278} thickness={.01} color="#b5ffbb" />
      <BezelTicks mobile={mobile} />
      {[0, 2.09, 4.18].map((angle, index) => <group key={`fastener-${index}`} position={[Math.cos(angle) * 1.4, 1.452, Math.sin(angle) * 1.4]} rotation={[0, angle, 0]}><mesh><cylinderGeometry args={[.043, .043, .009, 16]} /><meshStandardMaterial color="#a1af91" metalness={.5} roughness={.3} /></mesh><mesh position={[0, .006, 0]}><boxGeometry args={[.045, .003, .006]} /><meshBasicMaterial color="#142118" /></mesh></group>)}
      {[-1, 1].flatMap((x) => [-1, 1].map((z) => <mesh key={`${x}${z}`} position={[x * .82, -1.4, z * .82]}><cylinderGeometry args={[.12, .12, .13, 16]} /><meshStandardMaterial color="#111c14" metalness={.5} roughness={.8} /></mesh>))}
      <gridHelper args={[12, mobile ? 20 : 40, "#233d29", "#1d3021"]} position={[0, -1.51, 0]} />
    </group>
  );
}

export default function MeasurementChamber({ active, mobile, onReady, onFailure }: { active: boolean; mobile: boolean; onReady: () => void; onFailure: () => void }) {
  const ready = useRef(false);
  return (
    <Canvas
      className="hero-scene-live is-ready"
      dpr={mobile ? [1, 1.25] : [1, 1.5]}
      camera={{ position: [5.2, 3.7, 6.8], fov: mobile ? 37 : 35, near: .1, far: 40 }}
      frameloop={active ? "always" : "never"}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      fallback={null}
      onCreated={({ gl }) => {
        gl.setClearColor("#0e1514", 0);
        gl.domElement.addEventListener("webglcontextlost", onFailure, { once: true });
        if (!ready.current) { ready.current = true; onReady(); }
      }}
    >
      <ambientLight intensity={1.6} color="#afc5a7" />
      <directionalLight position={[-3, 6, 4]} intensity={4} color="#deedce" />
      <directionalLight position={[4, 2, -3]} intensity={3.8} color="#83c08c" />
      <pointLight position={[0, .7, 0]} intensity={3} color="#83ffad" distance={4} decay={2} />
      <Chamber mobile={mobile} />
    </Canvas>
  );
}