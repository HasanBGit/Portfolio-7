'use client'

import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Text, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { pivots, type Stop, type Track } from '@/lib/journey'

const INK = '#14181f'
const MUTE = '#5d6675'
const GROUND = '#f1f3f5'
const TRACK_HEX: Record<Track, string> = {
  experience: '#2f5bea',
  education: '#0f8a6b',
  projects: '#e4572e',
  research: '#b07d00',
  awards: '#c2305d',
  events: '#0a7f96',
}
// One line colour per era, split at the pivots.
const ERA_HEX = ['#9a8f7c', INK, '#0a7f96']

const DISPLAY = '/fonts/display-600.woff'
const BODY = '/fonts/body-400.woff'
const GAP = 8 // distance between stops along x

/** Everything that depends on which stops are shown: the short or the full journey. */
type Scene = {
  list: Stop[]
  N: number
  span: number
  points: THREE.Vector3[]
  curve: THREE.CatmullRomCurve3
  pivots: { at: number; when: string; label: string }[]
}

// Side-on path: runs left to right, waves gently, and steps in z so stops have depth.
function buildScene(list: Stop[]): Scene {
  const N = list.length
  const points = list.map((_, i) => new THREE.Vector3(i * GAP, Math.sin(i * 0.9) * 0.7, i % 2 === 0 ? 0.5 : -1.2))
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5)
  const cuts = pivots
    .map((p) => ({ at: list.findIndex((s) => s.id === p.after), when: p.when, label: p.label }))
    .filter((p) => p.at >= 0 && p.at < N - 1)
  return { list, N, span: Math.max(N - 1, 1) * GAP, points, curve, pivots: cuts }
}

function Line({ scene }: { scene: Scene }) {
  const tubes = useMemo(() => {
    const { N, curve } = scene
    const cuts = [0, ...scene.pivots.map((p) => p.at / (N - 1)), 1]
    return cuts.slice(0, -1).map((from, k) => {
      const to = cuts[k + 1]
      const pts = Array.from({ length: 48 }, (_, j) => curve.getPoint(from + ((to - from) * j) / 47))
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.03, 8, false)
    })
  }, [scene])
  return (
    <>
      {tubes.map((g, k) => (
        <mesh key={k} geometry={g}>
          <meshBasicMaterial color={ERA_HEX[k] ?? INK} />
        </mesh>
      ))}
    </>
  )
}

function LogoImage({ src, opacity }: { src: string; opacity: number }) {
  const tex = useTexture(src)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const img = tex.image as { width?: number; height?: number } | undefined
  const w = img?.width || 1
  const h = img?.height || 1
  const k = Math.min(1.7 / w, 0.8 / h) // floats on the ground: no card, aspect ratio kept
  return (
    <mesh position={[(w * k) / 2, 0, 0]}>
      <planeGeometry args={[w * k, h * k]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} alphaTest={0.02} />
    </mesh>
  )
}

function Mark({ s, opacity }: { s: Stop; opacity: number }) {
  if (s.logo) {
    return (
      <Suspense fallback={null}>
        <LogoImage src={s.logo} opacity={opacity} />
      </Suspense>
    )
  }
  return (
    <group position={[0.32, 0, 0]}>
      <mesh>
        <circleGeometry args={[0.32, 40]} />
        <meshBasicMaterial color={TRACK_HEX[s.track]} transparent opacity={opacity} />
      </mesh>
      <Text position={[0, 0, 0.01]} font={DISPLAY} fontSize={0.32} color="#ffffff" fillOpacity={opacity} anchorX="center" anchorY="middle">
        {s.org.charAt(0).toUpperCase()}
      </Text>
    </group>
  )
}

function Node({ s, at, active, current }: { s: Stop; at: THREE.Vector3; active: boolean; current: boolean }) {
  const o = !active ? 0.08 : current ? 1 : 0.14
  return (
    <group position={at}>
      <mesh>
        <sphereGeometry args={[0.2, 24, 24]} />
        <meshBasicMaterial color={TRACK_HEX[s.track]} transparent opacity={o} />
      </mesh>
      <group position={[0.55, 2.4, 0]}>
        <Mark s={s} opacity={o} />
      </group>
      <Text position={[0.55, 1.1, 0]} font={DISPLAY} fontSize={0.95} anchorX="left" anchorY="middle" color={INK} fillOpacity={o}>
        {s.big.value}
      </Text>
      <Text position={[0.55, 0.42, 0]} font={BODY} fontSize={0.17} anchorX="left" anchorY="middle" color={MUTE} fillOpacity={o} maxWidth={3.4}>
        {s.big.label}
      </Text>
      <Text position={[0.55, -0.45, 0]} font={DISPLAY} fontSize={0.26} anchorX="left" anchorY="top" color={INK} fillOpacity={o} maxWidth={4.2} lineHeight={1.15}>
        {s.title}
      </Text>
      <Text position={[0.55, -1.15, 0]} font={BODY} fontSize={0.17} anchorX="left" anchorY="top" color={MUTE} fillOpacity={o} maxWidth={4.2}>
        {`${s.org}, ${s.when}`}
      </Text>
    </group>
  )
}

/** The dashed labels of the two changes of direction, set on the line between two stops. */
function PivotLabels({ scene }: { scene: Scene }) {
  return (
    <>
      {scene.pivots.map((p) => {
        const at = scene.curve.getPoint((p.at + 0.78) / (scene.N - 1))
        return (
          <group key={p.label} position={[at.x, at.y, at.z]}>
            <mesh position={[0, 0.35, 0]}>
              <boxGeometry args={[0.02, 0.7, 0.02]} />
              <meshBasicMaterial color={MUTE} />
            </mesh>
            <Text position={[0, 0.85, 0]} font={BODY} fontSize={0.22} anchorX="center" anchorY="bottom" color={MUTE} maxWidth={2.6} textAlign="center">
              {`${p.when}. ${p.label}`}
            </Text>
          </group>
        )
      })}
    </>
  )
}

function Rig({ progress, scene }: { progress: MutableRefObject<number>; scene: Scene }) {
  const smooth = useRef(0)
  useFrame((state, delta) => {
    smooth.current += (progress.current - smooth.current) * (1 - Math.exp(-delta * 5))
    const p = THREE.MathUtils.clamp(smooth.current, 0, 1)
    const here = scene.curve.getPoint(p)
    // Side-on: the camera slides along the line at a fixed distance, a little ahead so the node sits left of centre.
    state.camera.position.set(here.x + 1.9, here.y * 0.5 + 0.3, 10.5)
    state.camera.lookAt(here.x + 1.9, here.y * 0.5 + 0.3, 0)
  })
  return null
}

type Props = {
  list: Stop[] // the stops of the short or the full journey
  progress: MutableRefObject<number>
  active: Set<Track>
  running: boolean
  onFail: () => void
  index: number // the current stop of the chosen category (position in list)
  focus: number // the stop nearest the camera (position in list)
}

export default function PathScene({ list, progress, active, running, onFail, index, focus }: Props) {
  const scene = useMemo(() => buildScene(list), [list])
  // Taking a scene down (switching versions) also reports a lost context. That is not a failure, so only a loss
  // that happens while the scene is still on screen sends the page to the plain list.
  const gone = useRef(false)
  useEffect(() => {
    gone.current = false
    return () => {
      gone.current = true
    }
  }, [])
  const lost = () => setTimeout(() => !gone.current && onFail(), 80)
  return (
    <Canvas
      aria-hidden
      dpr={[1, 1.5]}
      frameloop={running ? 'always' : 'never'}
      camera={{ fov: 45, near: 0.1, far: 80, position: [1.9, 0.3, 10.5] }}
      gl={{ antialias: true, powerPreference: 'low-power' }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', lost)}
    >
      <color attach="background" args={[GROUND]} />
      <Line scene={scene} />
      <PivotLabels scene={scene} />
      {list.map((s, i) =>
        Math.abs(i - focus) <= 3 ? <Node key={s.id} s={s} at={scene.points[i]} active={active.has(s.track)} current={i === index} /> : null,
      )}
      <Rig progress={progress} scene={scene} />
    </Canvas>
  )
}
