import { Canvas, useFrame } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { deckAudio } from '../audio/engine'

const BAR_COUNT = 64
const REDUCED =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* ---------------------------------- shaders --------------------------------- */

const skyVertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const skyFragment = /* glsl */ `
  varying vec3 vDir;
  void main() {
    float h = clamp(vDir.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 low  = vec3(0.020, 0.012, 0.045);
    vec3 mid  = vec3(0.150, 0.030, 0.180);
    vec3 top  = vec3(0.015, 0.010, 0.040);
    vec3 col = mix(low, mid, smoothstep(0.34, 0.63, h));
    col = mix(col, top, smoothstep(0.63, 1.0, h));
    float horizon = exp(-pow((h - 0.50) * 22.0, 2.0));
    col += vec3(0.95, 0.20, 0.36) * horizon * 0.22;
    gl_FragColor = vec4(col, 1.0);
  }
`

const sunVertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const sunFragment = /* glsl */ `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uBass;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    if (d > 1.0) discard;

    float edge = smoothstep(1.0, 0.965, d);

    vec3 bottom = vec3(0.68, 0.09, 0.32);
    vec3 middle = vec3(1.00, 0.32, 0.36);
    vec3 top    = vec3(1.00, 0.76, 0.34);

    vec3 col = mix(bottom, middle, smoothstep(0.02, 0.52, vUv.y));
    col = mix(col, top, smoothstep(0.50, 0.98, vUv.y));

    // Classic horizontal slats, wider as they fall toward the horizon.
    float stripes = fract(vUv.y * 24.0 - uTime * 0.35);
    float slat = smoothstep(0.38, 0.52, stripes);
    float lower = 1.0 - smoothstep(0.06, 0.64, vUv.y);
    float cut = 1.0 - lower * slat * 0.96;
    if (cut < 0.45) discard;

    col *= 1.0 + uBass * 0.45;
    gl_FragColor = vec4(col, edge);
  }
`

const gridVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const gridFragment = /* glsl */ `
  varying vec3 vWorld;
  uniform float uTime;
  uniform float uBass;

  void main() {
    vec2 c = vWorld.xz * 0.42;
    c.y -= uTime * 0.55;

    vec2 grid = abs(fract(c - 0.5) - 0.5) / max(fwidth(c), vec2(0.0001));
    float line = 1.0 - min(min(grid.x, grid.y), 1.0);

    float dist = length(vWorld.xz);
    float fade = 1.0 - smoothstep(5.0, 58.0, dist);
    float near = smoothstep(58.0, 8.0, dist);

    vec3 teal = vec3(0.36, 1.00, 0.84);
    vec3 pink = vec3(1.00, 0.24, 0.55);
    vec3 col = mix(pink, teal, smoothstep(2.0, 34.0, dist));

    float intensity = 0.30 + uBass * 0.85;
    float alpha = line * fade * intensity + fade * 0.045;

    gl_FragColor = vec4(col * (0.8 + uBass * 0.7), alpha * (0.55 + near * 0.45));
  }
`

/* --------------------------------- helpers --------------------------------- */

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildRidge(seed: number, z: number, height: number, baseY: number, segments: number) {
  const rand = mulberry32(seed)
  const xs: number[] = []
  const ys: number[] = []
  let walk = 0
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    walk = walk * 0.7 + (rand() - 0.5) * height * 0.9
    const envelope = 0.2 + 0.8 * Math.pow(Math.abs(t - 0.5) * 2, 0.7)
    xs.push(-72 + t * 144)
    ys.push(baseY + Math.max(0.12, height * 0.34 + walk) * envelope)
  }
  const positions: number[] = []
  for (let i = 0; i < segments; i++) {
    positions.push(xs[i], ys[i], z, xs[i + 1], ys[i + 1], z)
  }
  for (let i = 0; i <= segments; i += 4) {
    positions.push(xs[i], baseY, z, xs[i], ys[i], z)
  }
  return new Float32Array(positions)
}

function useGlowTexture() {
  const texture = useMemo(() => {
    const size = 256
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')!
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    gradient.addColorStop(0, 'rgba(255, 210, 130, 0.95)')
    gradient.addColorStop(0.3, 'rgba(255, 120, 110, 0.42)')
    gradient.addColorStop(0.65, 'rgba(220, 40, 120, 0.14)')
    gradient.addColorStop(1, 'rgba(120, 0, 90, 0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])

  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

/* --------------------------------- pieces ---------------------------------- */

function Sky() {
  return (
    <mesh renderOrder={-2} frustumCulled={false}>
      <sphereGeometry args={[90, 32, 24]} />
      <shaderMaterial
        vertexShader={skyVertex}
        fragmentShader={skyFragment}
        side={THREE.BackSide}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

function Stars() {
  const ref = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const rand = mulberry32(862)
    const count = 900
    const array = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2
      const y = 0.05 + rand() * 0.9
      const r = 55 + rand() * 24
      const horizontal = Math.sqrt(1 - y * y)
      array[i * 3] = Math.cos(theta) * horizontal * r
      array[i * 3 + 1] = y * r * 0.9 + 4
      array[i * 3 + 2] = Math.sin(theta) * horizontal * r
    }
    return array
  }, [])

  useFrame((_, delta) => {
    if (!ref.current || REDUCED) return
    ref.current.rotation.y += delta * 0.006
  })

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.42}
        sizeAttenuation
        color="#d8f3ff"
        transparent
        opacity={0.72}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </points>
  )
}

function Ridge({
  seed,
  z,
  height,
  color,
  opacity,
}: {
  seed: number
  z: number
  height: number
  color: string
  opacity: number
}) {
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(buildRidge(seed, z, height, -1.1, 96), 3))
    return geo
  }, [seed, z, height])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <lineSegments geometry={geometry} frustumCulled={false}>
      <lineBasicMaterial
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </lineSegments>
  )
}

function Sun() {
  const glow = useGlowTexture()
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBass: { value: 0 },
    }),
    [],
  )

  useFrame((_, delta) => {
    const levels = deckAudio.read()
    uniforms.uTime.value += delta
    uniforms.uBass.value += (levels.bass - uniforms.uBass.value) * 0.12
  })

  return (
    <group position={[0, 2.35, -18]}>
      <sprite scale={[17, 17, 1]} position={[0, 0, -1.2]}>
        <spriteMaterial
          map={glow}
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
      <mesh>
        <planeGeometry args={[9.4, 9.4, 1, 1]} />
        <shaderMaterial
          vertexShader={sunVertex}
          fragmentShader={sunFragment}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  )
}

function Grid() {
  const uniforms = useMemo(() => ({ uTime: { value: 0 }, uBass: { value: 0 } }), [])
  useFrame((_, delta) => {
    const levels = deckAudio.read()
    uniforms.uTime.value += delta
    uniforms.uBass.value += (levels.bass - uniforms.uBass.value) * 0.08
  })
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.1, 0]} frustumCulled={false}>
      <planeGeometry args={[240, 240, 1, 1]} />
      <shaderMaterial
        vertexShader={gridVertex}
        fragmentShader={gridFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  )
}

function SpectrumBars({ playing }: { playing: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const data = useMemo(() => new Float32Array(BAR_COUNT), [])
  const smoothed = useMemo(() => new Float32Array(BAR_COUNT), [])
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const color = useMemo(() => new THREE.Color(), [])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const teal = new THREE.Color('#48f5d2')
    const amber = new THREE.Color('#ffb648')
    for (let i = 0; i < BAR_COUNT; i++) {
      const t = i / (BAR_COUNT - 1)
      color.copy(teal).lerp(amber, 1 - Math.abs(t - 0.5) * 2)
      mesh.setColorAt(i, color)
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [color])

  useFrame((state, delta) => {
    const mesh = ref.current
    if (!mesh) return
    deckAudio.spectrum(data)
    const t = state.clock.elapsedTime
    const step = Math.min(1, delta * 18)

    for (let i = 0; i < BAR_COUNT; i++) {
      const idle = 0.035 + 0.018 * Math.sin(t * 1.3 + i * 0.35)
      const target = playing ? Math.max(data[i], 0.012) : idle
      const current = smoothed[i]
      smoothed[i] = current + (target - current) * (target > current ? step : step * 0.35)

      const height = 0.16 + smoothed[i] * 3.6
      const x = (i / (BAR_COUNT - 1) - 0.5) * 23
      dummy.position.set(x, -1.1 + height / 2, -13.5)
      dummy.scale.set(1, height, 1)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, BAR_COUNT]} frustumCulled={false}>
      <boxGeometry args={[0.19, 1, 0.19]} />
      <meshBasicMaterial toneMapped={false} transparent opacity={0.92} />
    </instancedMesh>
  )
}

function Rig() {
  useFrame((state, delta) => {
    if (REDUCED) return
    const t = state.clock.elapsedTime
    const camera = state.camera
    const targetX = state.pointer.x * 0.9 + Math.sin(t * 0.11) * 0.22
    const targetY = 2.15 + state.pointer.y * 0.4 + Math.sin(t * 0.17) * 0.06
    const ease = Math.min(1, delta * 2.4)
    camera.position.x += (targetX - camera.position.x) * ease
    camera.position.y += (targetY - camera.position.y) * ease
    camera.lookAt(0, 1.35, -14)
  })
  return null
}

/* ---------------------------------- scene ---------------------------------- */

export function Scene({ playing }: { playing: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 2.15, 9], fov: 52, near: 0.1, far: 220 }}
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      frameloop="always"
    >
      <color attach="background" args={['#070310']} />
      <Sky />
      <Stars />
      <Ridge seed={11} z={-30} height={4.2} color="#ff5c8a" opacity={0.32} />
      <Ridge seed={29} z={-38} height={6.0} color="#a468ff" opacity={0.22} />
      <Ridge seed={47} z={-48} height={8.5} color="#3fe0c5" opacity={0.16} />
      <Sun />
      <Grid />
      <SpectrumBars playing={playing} />
      <Rig />
    </Canvas>
  )
}
