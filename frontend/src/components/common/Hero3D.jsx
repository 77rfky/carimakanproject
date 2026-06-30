import { useRef, Suspense, useState, useEffect, useCallback } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, ContactShadows } from '@react-three/drei'
import { motion, AnimatePresence } from 'framer-motion'
import * as THREE from 'three'

// ─── Typewriter Hook ──────────────────────────────────────────────────────────
const useTypewriter = (words, typingSpeed = 80, deleteSpeed = 50, pauseMs = 1800) => {
  const [display, setDisplay] = useState('')
  const [wordIdx, setWordIdx] = useState(0)
  const [phase, setPhase] = useState('typing') // typing | pausing | deleting

  useEffect(() => {
    const word = words[wordIdx % words.length]
    let timer

    if (phase === 'typing') {
      if (display.length < word.length) {
        timer = setTimeout(() => setDisplay(word.slice(0, display.length + 1)), typingSpeed)
      } else {
        timer = setTimeout(() => setPhase('pausing'), pauseMs)
      }
    } else if (phase === 'pausing') {
      setPhase('deleting')
    } else if (phase === 'deleting') {
      if (display.length > 0) {
        timer = setTimeout(() => setDisplay(display.slice(0, -1)), deleteSpeed)
      } else {
        setWordIdx(i => i + 1)
        setPhase('typing')
      }
    }
    return () => clearTimeout(timer)
  }, [display, phase, wordIdx, words, typingSpeed, deleteSpeed, pauseMs])

  return display
}

// ─── Floating Particles CSS ───────────────────────────────────────────────────
const FloatingParticle = ({ x, y, size, duration, delay, color }) => (
  <motion.div
    style={{
      position: 'absolute',
      left: `${x}%`,
      top: `${y}%`,
      width: size,
      height: size,
      borderRadius: '50%',
      background: color,
      filter: `blur(${size / 3}px)`,
      pointerEvents: 'none',
    }}
    animate={{
      y: [0, -30, 0, 20, 0],
      x: [0, 15, -10, 5, 0],
      scale: [1, 1.2, 0.9, 1.1, 1],
      opacity: [0.4, 0.7, 0.5, 0.8, 0.4],
    }}
    transition={{
      duration,
      delay,
      repeat: Infinity,
      ease: 'easeInOut',
    }}
  />
)

const PARTICLES = [
  { x: 10, y: 20, size: 60, duration: 8,  delay: 0,   color: 'rgba(139,92,246,0.3)'  },
  { x: 80, y: 10, size: 40, duration: 6,  delay: 1,   color: 'rgba(244,114,182,0.25)' },
  { x: 60, y: 70, size: 80, duration: 10, delay: 2,   color: 'rgba(99,102,241,0.2)'  },
  { x: 30, y: 80, size: 35, duration: 7,  delay: 0.5, color: 'rgba(34,211,238,0.2)'  },
  { x: 85, y: 55, size: 55, duration: 9,  delay: 3,   color: 'rgba(251,191,36,0.15)' },
  { x: 5,  y: 60, size: 30, duration: 5,  delay: 1.5, color: 'rgba(167,139,250,0.25)'},
  { x: 50, y: 15, size: 50, duration: 11, delay: 0.8, color: 'rgba(248,113,113,0.15)'},
  { x: 92, y: 80, size: 45, duration: 8,  delay: 2.5, color: 'rgba(52,211,153,0.2)'  },
]

// ─── Mini floating sparkles ───────────────────────────────────────────────────
const Sparkle = ({ x, y, delay }) => (
  <motion.div
    style={{
      position: 'absolute',
      left: `${x}%`,
      top: `${y}%`,
      width: 4,
      height: 4,
      borderRadius: '50%',
      background: 'white',
      pointerEvents: 'none',
      boxShadow: '0 0 6px 2px rgba(255,255,255,0.8)',
    }}
    animate={{ opacity: [0, 1, 0], scale: [0, 1.5, 0] }}
    transition={{ duration: 2.5, delay, repeat: Infinity, ease: 'easeInOut' }}
  />
)

const SPARKLES = [
  { x: 20, y: 30, delay: 0 }, { x: 75, y: 20, delay: 0.7 }, { x: 45, y: 75, delay: 1.4 },
  { x: 88, y: 45, delay: 0.3 }, { x: 12, y: 55, delay: 1.8 }, { x: 60, y: 88, delay: 2.1 },
  { x: 33, y: 12, delay: 0.9 }, { x: 68, y: 60, delay: 1.2 },
]

// ─── Bubbles 3D Model ─────────────────────────────────────────────────────────
const Bubbles = () => {
  const groupRef = useRef()

  useFrame(({ clock }) => {
    if (groupRef.current) {
      groupRef.current.rotation.y = clock.getElapsedTime() * 0.25
      groupRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.4) * 0.12
    }
  })

  const mats = [
    new THREE.MeshStandardMaterial({ color: '#a78bfa', roughness: 0.15, metalness: 0.2 }),
    new THREE.MeshStandardMaterial({ color: '#818cf8', roughness: 0.15, metalness: 0.2 }),
    new THREE.MeshStandardMaterial({ color: '#f472b6', roughness: 0.15, metalness: 0.2 }),
    new THREE.MeshStandardMaterial({ color: '#34d399', roughness: 0.15, metalness: 0.2 }),
  ]

  return (
    <group ref={groupRef} scale={1.2}>
      <mesh material={mats[0]} castShadow receiveShadow>
        <sphereGeometry args={[1.2, 64, 64]} />
      </mesh>
      <mesh position={[1.8, 0.5, 0]} material={mats[1]} castShadow>
        <sphereGeometry args={[0.5, 32, 32]} />
      </mesh>
      <mesh position={[-1.2, 1.2, 0.8]} material={mats[2]} castShadow>
        <sphereGeometry args={[0.4, 32, 32]} />
      </mesh>
      <mesh position={[0.5, -1.5, -1.0]} material={mats[1]} castShadow>
        <sphereGeometry args={[0.6, 32, 32]} />
      </mesh>
      <mesh position={[-1.5, -0.8, -0.5]} material={mats[3]} castShadow>
        <sphereGeometry args={[0.35, 32, 32]} />
      </mesh>
    </group>
  )
}

const BubblesScene = () => (
  <Canvas
    camera={{ position: [0, 1, 5.5], fov: 40 }}
    style={{ width: '100%', height: '100%', cursor: 'grab' }}
    gl={{ antialias: true, alpha: true }}
    shadows
  >
    <Suspense fallback={null}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 8, 5]} intensity={2} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 3, -2]} intensity={0.6} color="#a5b4fc" />
      <pointLight position={[0, 6, 2]} intensity={0.8} />
      <pointLight position={[0, -3, 3]} intensity={0.3} color="#c7d2fe" />
      <ContactShadows position={[0, -1.5, 0]} opacity={0.3} scale={8} blur={2.5} far={4} color="#4f46e5" />
      <Float speed={1.5} rotationIntensity={0.5} floatIntensity={0.8}>
        <Bubbles />
      </Float>
    </Suspense>
  </Canvas>
)

// ─── Stagger animation variants ───────────────────────────────────────────────
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
}

const itemVariants = {
  hidden: { opacity: 0, y: 28, filter: 'blur(4px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
}

// ─── Hero Section ─────────────────────────────────────────────────────────────
const Hero3D = ({ onSearch, q, setQ, popularSearches, navigate }) => {
  const TYPEWRITER_WORDS = [
    'makanan favorit',
    'nasi goreng enak',
    'soto yang hangat',
    'pizza premium',
    'mie ayam spesial',
  ]
  const typed = useTypewriter(TYPEWRITER_WORDS, 75, 40, 1800)

  return (
    <div
      className="relative rounded-3xl overflow-hidden mb-8"
      style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)',
        minHeight: 400,
      }}
    >
      {/* ── Animated background blobs ── */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {PARTICLES.map((p, i) => <FloatingParticle key={i} {...p} />)}
        {SPARKLES.map((s, i) => <Sparkle key={i} {...s} />)}

        {/* Aurora streaks */}
        <motion.div
          className="absolute top-0 left-0 right-0"
          style={{
            height: 2,
            background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.6), rgba(34,211,238,0.6), transparent)',
            filter: 'blur(1px)',
          }}
          animate={{ scaleX: [1, 1.3, 0.8, 1], opacity: [0.4, 1, 0.6, 0.4] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-0 left-0 right-0"
          style={{
            height: 2,
            background: 'linear-gradient(90deg, transparent, rgba(244,114,182,0.5), rgba(99,102,241,0.5), transparent)',
            filter: 'blur(1px)',
          }}
          animate={{ scaleX: [1, 0.7, 1.2, 1], opacity: [0.3, 0.8, 0.5, 0.3] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        />
      </div>

      <div className="relative z-10 flex flex-col lg:flex-row items-stretch" style={{ minHeight: 400 }}>
        {/* Left: Content */}
        <div className="flex-1 p-8 lg:p-12 flex flex-col justify-center">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Status badge */}
            <motion.div variants={itemVariants}>
              <div
                className="inline-flex items-center gap-2 mb-5 px-3.5 py-1.5 rounded-full"
                style={{
                  background: 'rgba(255,255,255,0.07)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                <motion.div
                  className="w-1.5 h-1.5 rounded-full bg-emerald-400"
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  style={{ boxShadow: '0 0 8px #34d399' }}
                />
                <span className="text-white/70 text-xs font-medium tracking-wide">
                  Eksklusif beroperasi di Bandar Lampung
                </span>
              </div>
            </motion.div>

            {/* Heading with typewriter */}
            <motion.h1
              variants={itemVariants}
              className="text-white text-3xl lg:text-[2.6rem] font-black mb-3 leading-[1.2] tracking-tight"
            >
              Pesan{' '}
              <span
                style={{
                  background: 'linear-gradient(90deg, #818cf8, #a78bfa 50%, #c4b5fd)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {typed}
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                  style={{
                    display: 'inline-block',
                    width: '3px',
                    height: '0.9em',
                    background: '#a78bfa',
                    borderRadius: 2,
                    marginLeft: 3,
                    verticalAlign: 'middle',
                    WebkitTextFillColor: 'initial',
                  }}
                />
              </span>
              <br />
              <motion.span
                variants={itemVariants}
                style={{ color: 'rgba(255,255,255,0.9)' }}
              >
                dari mana saja
              </motion.span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={itemVariants}
              className="mb-7 max-w-sm leading-relaxed"
              style={{ color: 'rgba(255,255,255,0.5)', fontSize: 15 }}
            >
              Ratusan restoran siap melayani. Estimasi pengiriman 25–45 menit langsung ke lokasi kamu.
            </motion.p>

            {/* Search */}
            <motion.div variants={itemVariants}>
              <form onSubmit={onSearch} className="flex gap-2.5 max-w-md mb-5">
                <div className="flex-1 relative">
                  <svg
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
                    fill="none" viewBox="0 0 24 24" stroke="currentColor"
                    style={{ color: 'rgba(255,255,255,0.35)' }}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text" value={q} onChange={(e) => setQ(e.target.value)}
                    className="w-full pl-10 pr-4 py-3.5 rounded-xl text-sm font-medium outline-none transition-all"
                    style={{
                      background: 'rgba(255,255,255,0.07)',
                      backdropFilter: 'blur(20px)',
                      border: '1px solid rgba(255,255,255,0.12)',
                      color: 'white',
                    }}
                    onFocus={e => e.target.style.borderColor = 'rgba(139,92,246,0.6)'}
                    onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.12)'}
                    placeholder="Cari menu atau restoran..."
                  />
                </div>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.05, boxShadow: '0 4px 30px rgba(139,92,246,0.7)' }}
                  whileTap={{ scale: 0.95 }}
                  className="font-bold text-sm px-5 rounded-xl flex-shrink-0"
                  style={{
                    background: 'linear-gradient(135deg, #6366f1, #7c3aed)',
                    color: 'white',
                    boxShadow: '0 4px 20px rgba(99,102,241,0.5)',
                  }}
                >
                  Cari
                </motion.button>
              </form>
            </motion.div>

            {/* Tags */}
            <motion.div variants={itemVariants} className="flex flex-wrap gap-2">
              <span className="text-xs font-medium self-center" style={{ color: 'rgba(255,255,255,0.35)' }}>
                Populer:
              </span>
              {popularSearches.map((tag, i) => (
                <motion.button
                  key={tag}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + i * 0.07, duration: 0.3 }}
                  whileHover={{
                    scale: 1.08,
                    background: 'rgba(139,92,246,0.2)',
                    borderColor: 'rgba(139,92,246,0.5)',
                  }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => navigate(`/search?q=${tag}`)}
                  className="text-xs font-medium px-3 py-1.5 rounded-lg transition-all"
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    backdropFilter: 'blur(10px)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: 'rgba(255,255,255,0.7)',
                  }}
                >
                  {tag}
                </motion.button>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Right: Bubbles 3D */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1.0, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="hidden lg:flex items-center justify-center w-[320px] flex-shrink-0 relative"
          style={{ height: 360 }}
        >
          <div
            className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-medium"
            style={{
              background: 'rgba(255,255,255,0.06)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.45)',
            }}
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3" />
            </svg>
            Geser untuk memutar
          </div>
          <BubblesScene />
        </motion.div>
      </div>
    </div>
  )
}

export { Hero3D }
export default BubblesScene
