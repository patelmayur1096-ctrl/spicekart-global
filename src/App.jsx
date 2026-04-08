import React, { useEffect, useMemo, useRef, useState, Suspense, Component } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MeshDistortMaterial, Stars } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import * as THREE from 'three'

// ─────────────────────────────────────────────
// ERROR BOUNDARY — prevents 3D crash from killing the app
// ─────────────────────────────────────────────
class CanvasErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false } }
  static getDerivedStateFromError() { return { hasError: true } }
  render() {
    if (this.state.hasError) return <div className="canvas-fallback" aria-hidden="true" />
    return this.props.children
  }
}

// ─────────────────────────────────────────────
// DATA
// ─────────────────────────────────────────────
// Image map: category + accent → public asset
const productImages = {
  'Sprinklers-gold':  '/img-sprinkler-gold.png',
  'Sprinklers-red':   '/img-sprinkler-red.png',
  'Sprinklers-green': '/img-sprinkler-green.png',
  'Ground Spices-gold':  '/img-ground-gold.png',
  'Ground Spices-red':   '/img-sprinkler-red.png',
  'Ground Spices-green': '/img-sprinkler-green.png',
  'Blends-gold':  '/img-blend-bowl.png',
  'Blends-red':   '/img-blend-bowl.png',
  'Blends-green': '/img-blend-bowl.png',
  'Combos-gold':  '/img-combo-box.png',
  'Combos-red':   '/img-combo-box.png',
  'Combos-green': '/img-combo-box.png',
}

const productCatalog = [
  { id: 1,  name: 'Chat Masala 100g Sprinkler',        category: 'Sprinklers',   price: 67,  originalPrice: 94,  rating: 5,    accent: 'gold',  description: 'Tangy finishing masala for fruit chaat, fries, and street-food style snacks.' },
  { id: 2,  name: 'Chhach Masala',                     category: 'Sprinklers',   price: 56,  originalPrice: 70,  rating: 5,    accent: 'green', description: 'Authentic buttermilk masala with cooling spice notes and sharp, savory lift.' },
  { id: 3,  name: 'CrunchTime Sprinkler Combo',         category: 'Combos',       price: 154, originalPrice: 224, rating: 5,    accent: 'red',   description: 'Chat, Jeeravan, and Sandwich Masala bundled as a fast flavor trio.' },
  { id: 4,  name: 'Jal Jeera 100g Sprinkler',          category: 'Sprinklers',   price: 44,  originalPrice: 55,  rating: 5,    accent: 'green', description: 'Cooling cumin-forward blend for sharbats, pani, and summer drinks.' },
  { id: 5,  name: 'Jeeravan (Poha) Masala 100g Sprinkler', category: 'Sprinklers', price: 44, originalPrice: 65,  rating: 5,    accent: 'gold',  description: 'Classic Indori-style poha masala with chatpata brightness and warmth.' },
  { id: 6,  name: 'Sandwich Masala 100g Sprinkler',    category: 'Sprinklers',   price: 49,  originalPrice: 65,  rating: 4.86, accent: 'red',   description: 'Layered masala for toasted sandwiches, rolls, and grilled vegetables.' },
  { id: 7,  name: 'Red Chili Powder',                  category: 'Ground Spices', price: 79, originalPrice: 99,  rating: 4.9,  accent: 'red',   description: 'Bright red chili powder for color, heat, and daily tadka use.' },
  { id: 8,  name: 'Turmeric Powder',                   category: 'Ground Spices', price: 69, originalPrice: 89,  rating: 4.8,  accent: 'gold',  description: 'Golden turmeric with earthy warmth for curries, milk, and marinades.' },
  { id: 9,  name: 'Coriander Powder',                  category: 'Ground Spices', price: 59, originalPrice: 75,  rating: 4.7,  accent: 'green', description: 'Fresh coriander powder with citrusy depth for gravies and stuffing.' },
  { id: 10, name: 'Cumin Powder',                      category: 'Ground Spices', price: 62, originalPrice: 80,  rating: 4.8,  accent: 'gold',  description: 'Roasty cumin notes ideal for raita, tadka, chaats, and masala bases.' },
  { id: 11, name: 'Black Pepper Powder',               category: 'Ground Spices', price: 95, originalPrice: 120, rating: 4.8,  accent: 'red',   description: 'Sharp pepper finish with warm heat for soups, salads, and seasoning.' },
  { id: 12, name: 'Kitchen King Masala',               category: 'Blends',        price: 89, originalPrice: 120, rating: 4.9,  accent: 'gold',  description: 'All-round curry masala for mixed veg, paneer, and restaurant-style gravies.' },
  { id: 13, name: 'Garam Masala',                      category: 'Blends',        price: 84, originalPrice: 110, rating: 4.9,  accent: 'red',   description: 'Warm finishing masala with roasted whole-spice depth and aroma.' },
  { id: 14, name: 'Shahi Paneer Masala',               category: 'Blends',        price: 92, originalPrice: 118, rating: 4.7,  accent: 'gold',  description: 'Rich and creamy curry masala tuned for paneer, kofta, and festive dishes.' },
  { id: 15, name: 'Pav Bhaji Masala',                  category: 'Blends',        price: 74, originalPrice: 99,  rating: 4.8,  accent: 'red',   description: 'Bold butter-friendly blend for pav bhaji, tawa pulao, and potato snacks.' },
  { id: 16, name: 'Chole Masala',                      category: 'Blends',        price: 78, originalPrice: 104, rating: 4.8,  accent: 'green', description: 'North-style chickpea masala with dark tangy notes and slow-cooked depth.' },
  { id: 17, name: 'Sabji Masala',                      category: 'Blends',        price: 76, originalPrice: 96,  rating: 4.6,  accent: 'green', description: 'Daily-cooking sabji masala for fast weeknight vegetables and stir-fries.' },
  { id: 18, name: 'Tea Masala',                        category: 'Blends',        price: 71, originalPrice: 90,  rating: 4.7,  accent: 'gold',  description: 'Fragrant chai spice blend with cardamom warmth and sweet spice lift.' },
  { id: 19, name: 'Combo Starter Box',                 category: 'Combos',        price: 299, originalPrice: 399, rating: 5,   accent: 'gold',  description: 'A starter pantry set of daily essentials for first-time buyers.' },
  { id: 20, name: 'Street Food Combo',                 category: 'Combos',        price: 249, originalPrice: 340, rating: 4.9, accent: 'red',   description: 'Snack-first combo designed for sandwiches, chaats, poha, and drinks.' },
  { id: 21, name: 'Daily Masala Box',                  category: 'Combos',        price: 349, originalPrice: 470, rating: 4.9, accent: 'green', description: 'Core home-cooking blends packed together for everyday Indian meals.' },
  { id: 22, name: 'Premium Spice Bundle',              category: 'Combos',        price: 499, originalPrice: 650, rating: 5,   accent: 'gold',  description: 'Higher-value flavor bundle for gifting or stocking a full pantry shelf.' }
]

const paymentOptions = [
  { id: 'upi', label: 'UPI / QR', detail: 'Pay instantly via PhonePe, GPay, Paytm' },
  { id: 'card', label: 'Card / Netbanking', detail: 'Visa, Mastercard, all major banks' },
  { id: 'cod', label: 'Cash on Delivery', detail: 'Pay when your order arrives' }
]

const tickerItems = [
  '🌶️ Catalog of premium Indian spices',
  '✨ Animated 3D storefront',
  '🛒 Cart and checkout built in',
  '💳 UPI, card, and COD flow',
  '🚚 Free shipping above Rs 299',
  '⭐ 4.8+ rated products'
]

const accentColors = {
  gold: '#f5a623',
  red: '#e63946',
  green: '#2dc653'
}

const categoryOrder = ['All', ...new Set(productCatalog.map(p => p.category))]

function formatPrice(amount) {
  return `Rs ${amount}`
}

// ─────────────────────────────────────────────
// 3D SCENE COMPONENTS
// ─────────────────────────────────────────────

function ParticleField() {
  const ref = useRef()
  const count = 900

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const palette = [
      [0.96, 0.65, 0.14], // gold
      [0.9, 0.22, 0.27],  // red
      [0.18, 0.78, 0.33], // green
      [0.8, 0.4, 0.1],    // amber
    ]
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 40
      pos[i * 3 + 1] = (Math.random() - 0.5) * 40
      pos[i * 3 + 2] = (Math.random() - 0.5) * 30
      const c = palette[Math.floor(Math.random() * palette.length)]
      col[i * 3] = c[0]
      col[i * 3 + 1] = c[1]
      col[i * 3 + 2] = c[2]
    }
    return [pos, col]
  }, [])

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.03
      ref.current.rotation.x += delta * 0.01
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.12} vertexColors transparent opacity={0.7} sizeAttenuation />
    </points>
  )
}

function FloatingOrb({ position, color, scale = 1, speed = 1 }) {
  const ref = useRef()
  const offset = useMemo(() => Math.random() * Math.PI * 2, [])

  useFrame((state) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * speed + offset) * 0.5
      ref.current.rotation.x += 0.005 * speed
      ref.current.rotation.z += 0.003 * speed
    }
  })

  return (
    <mesh ref={ref} position={position} scale={scale}>
      <icosahedronGeometry args={[1, 1]} />
      <MeshDistortMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.4}
        distort={0.4}
        speed={2}
        roughness={0.1}
        metalness={0.8}
        transparent
        opacity={0.85}
      />
    </mesh>
  )
}

function FloatingRing({ position, color, speed = 1 }) {
  const ref = useRef()
  const offset = useMemo(() => Math.random() * Math.PI * 2, [])

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.x = state.clock.elapsedTime * speed * 0.5 + offset
      ref.current.rotation.y = state.clock.elapsedTime * speed * 0.3
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime + offset) * 0.4
    }
  })

  return (
    <mesh ref={ref} position={position}>
      <torusGeometry args={[1.2, 0.2, 16, 60]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.5}
        metalness={0.9}
        roughness={0.1}
        transparent
        opacity={0.7}
      />
    </mesh>
  )
}

function CentralSpherePulse() {
  const ref = useRef()

  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.elapsedTime
      ref.current.scale.setScalar(1 + Math.sin(t * 1.5) * 0.08)
      ref.current.rotation.y = t * 0.2
    }
  })

  return (
    <mesh ref={ref} position={[0, 0, -2]}>
      <sphereGeometry args={[1.8, 64, 64]} />
      <MeshDistortMaterial
        color="#7c2d8e"
        emissive="#9d3fb0"
        emissiveIntensity={0.6}
        distort={0.3}
        speed={1.5}
        metalness={0.5}
        roughness={0.2}
        transparent
        opacity={0.7}
      />
    </mesh>
  )
}

function SceneRig({ mouseX, mouseY }) {
  const { camera } = useThree()
  const groupRef = useRef()

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += (mouseX * 0.3 - groupRef.current.rotation.y) * 0.05
      groupRef.current.rotation.x += (-mouseY * 0.2 - groupRef.current.rotation.x) * 0.05
    }
  })

  return (
    <group ref={groupRef}>
      <Stars radius={60} depth={30} count={3000} factor={3} saturation={0.5} fade speed={0.5} />
      <ParticleField />
      <CentralSpherePulse />

      <FloatingOrb position={[-5, 2, -3]} color="#f5a623" scale={0.7} speed={0.8} />
      <FloatingOrb position={[5, -1, -2]} color="#e63946" scale={0.5} speed={1.2} />
      <FloatingOrb position={[3, 3, -5]} color="#2dc653" scale={0.9} speed={0.6} />
      <FloatingOrb position={[-4, -2, -1]} color="#f5a623" scale={0.4} speed={1.5} />
      <FloatingOrb position={[0, 4, -4]} color="#e63946" scale={0.6} speed={0.9} />
      <FloatingOrb position={[-6, 0, -6]} color="#2dc653" scale={0.55} speed={1.1} />

      <FloatingRing position={[-3, 1, -4]} color="#f5a623" speed={0.6} />
      <FloatingRing position={[4, -2, -3]} color="#e63946" speed={0.8} />
      <FloatingRing position={[0, -3, -5]} color="#2dc653" speed={0.5} />

      <ambientLight intensity={0.3} />
      <pointLight position={[5, 5, 5]} intensity={2} color="#f5a623" />
      <pointLight position={[-5, -5, -5]} intensity={1.5} color="#9d3fb0" />
      <pointLight position={[0, 0, 5]} intensity={1} color="#e63946" />
    </group>
  )
}

function HeroCanvas({ mouseX, mouseY }) {
  return (
    <CanvasErrorBoundary>
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.setPixelRatio(Math.min(window.devicePixelRatio, 2))
        }}
      >
        <Suspense fallback={null}>
          <SceneRig mouseX={mouseX} mouseY={mouseY} />
          <EffectComposer>
            <Bloom luminanceThreshold={0.2} luminanceSmoothing={0.9} intensity={1.5} />
          </EffectComposer>
        </Suspense>
      </Canvas>
    </CanvasErrorBoundary>
  )
}

// ─────────────────────────────────────────────
// SPICE PARTICLE BURST on click
// ─────────────────────────────────────────────
function createSpiceBurst(x, y) {
  const colors = ['#f5a623', '#e63946', '#2dc653', '#f0b429', '#ff6b35', '#ffd700']
  const emojis = ['🌶️', '✨', '⭐', '🌟', '🔥', '💫']
  const container = document.getElementById('particle-root')
  if (!container) return

  const ring = document.createElement('div')
  ring.className = 'click-ripple'
  ring.style.left = x + 'px'
  ring.style.top = y + 'px'
  container.appendChild(ring)
  setTimeout(() => ring.remove(), 900)

  for (let i = 0; i < 14; i++) {
    const dot = document.createElement('div')
    dot.className = 'burst-dot'
    const angle = (i / 14) * Math.PI * 2
    const dist = 60 + Math.random() * 60
    const color = colors[Math.floor(Math.random() * colors.length)]
    dot.style.cssText = `left:${x}px;top:${y}px;background:${color};--tx:${Math.cos(angle)*dist}px;--ty:${Math.sin(angle)*dist}px;width:${5+Math.random()*6}px;height:${5+Math.random()*6}px;animation-delay:${Math.random()*0.08}s;`
    container.appendChild(dot)
    setTimeout(() => dot.remove(), 900)
  }

  for (let i = 0; i < 5; i++) {
    const em = document.createElement('span')
    em.className = 'burst-emoji'
    const angle = Math.random() * Math.PI * 2
    const dist = 50 + Math.random() * 80
    em.textContent = emojis[Math.floor(Math.random() * emojis.length)]
    em.style.cssText = `left:${x}px;top:${y}px;--tx:${Math.cos(angle)*dist}px;--ty:${Math.sin(angle)*dist}px;font-size:${16+Math.random()*14}px;animation-delay:${Math.random()*0.05}s;`
    container.appendChild(em)
    setTimeout(() => em.remove(), 1000)
  }
}

// ─────────────────────────────────────────────
// SCROLL-DRIVEN VIDEO SECTION
// ─────────────────────────────────────────────
function ScrollVideoSection() {
  const sectionRef = useRef(null)
  const videoRef = useRef(null)
  const progressRef = useRef(null)
  const outerRingRef = useRef(null)
  const midRingRef = useRef(null)
  const innerRingRef = useRef(null)
  const rafRef = useRef(null)
  const scrollYRef = useRef(0)
  const rotationRef = useRef(0)

  useEffect(() => {
    const section = sectionRef.current
    const video = videoRef.current
    if (!section || !video) return

    video.muted = true
    video.playsInline = true
    video.preload = 'auto'

    function update() {
      const rect = section.getBoundingClientRect()
      const scrollH = section.offsetHeight - window.innerHeight
      if (scrollH <= 0) return

      const scrolled = -rect.top
      const progress = Math.max(0, Math.min(1, scrolled / scrollH))

      // Scrub video
      if (video.duration && isFinite(video.duration)) {
        video.currentTime = progress * video.duration
      }

      // Progress arc
      if (progressRef.current) {
        const circumference = 2 * Math.PI * 48
        progressRef.current.style.strokeDasharray = `${circumference}`
        progressRef.current.style.strokeDashoffset = `${circumference * (1 - progress)}`
      }

      // Spin rings differently based on progress
      rotationRef.current = progress * 720  // 2 full spins
      if (outerRingRef.current) {
        outerRingRef.current.style.transform = `rotateX(72deg) rotateZ(${rotationRef.current * 0.5}deg)`
      }
      if (midRingRef.current) {
        midRingRef.current.style.transform = `rotateX(72deg) rotateZ(${-rotationRef.current * 0.7}deg)`
      }
      if (innerRingRef.current) {
        innerRingRef.current.style.transform = `rotateX(72deg) rotateZ(${rotationRef.current * 1.1}deg)`
      }
    }

    function onScroll() {
      scrollYRef.current = window.scrollY
      cancelAnimationFrame(rafRef.current)
      rafRef.current = requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    rafRef.current = requestAnimationFrame(update)

    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    <section className="scroll-video-section" ref={sectionRef} aria-label="Cinematic spice world">
      {/* STICKY container that stays pinned while section scrolls */}
      <div className="svs-sticky">
        {/* Background ambient glow */}
        <div className="svs-ambient" />

        {/* Outer orbit ring */}
        <div className="svs-orbit-ring svs-orbit-outer" ref={outerRingRef}>
          <svg viewBox="0 0 200 200" className="svs-orbit-svg">
            <ellipse cx="100" cy="100" rx="98" ry="28" fill="none" stroke="rgba(245,166,35,0.22)" strokeWidth="1"
              strokeDasharray="6 4" />
          </svg>
        </div>

        {/* Mid orbit ring */}
        <div className="svs-orbit-ring svs-orbit-mid" ref={midRingRef}>
          <svg viewBox="0 0 200 200" className="svs-orbit-svg">
            <ellipse cx="100" cy="100" rx="98" ry="28" fill="none" stroke="rgba(230,57,70,0.28)" strokeWidth="1"
              strokeDasharray="3 8" />
          </svg>
        </div>

        {/* Inner orbit ring */}
        <div className="svs-orbit-ring svs-orbit-inner" ref={innerRingRef}>
          <svg viewBox="0 0 200 200" className="svs-orbit-svg">
            <ellipse cx="100" cy="100" rx="98" ry="28" fill="none" stroke="rgba(45,198,83,0.24)" strokeWidth="1.5"
              strokeDasharray="2 6" />
          </svg>
        </div>

        {/* THE VIDEO FRAME (circular) — badges orbit this element */}
        <div className="svs-video-frame">
          {/* Progress arc SVG */}
          <svg className="svs-progress-svg" viewBox="0 0 110 110" aria-hidden="true">
            <circle cx="55" cy="55" r="48" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />
            <circle
              ref={progressRef}
              cx="55" cy="55" r="48"
              fill="none"
              stroke="url(#arcGrad)"
              strokeWidth="2.5"
              strokeLinecap="round"
              transform="rotate(-90 55 55)"
              style={{ transition: 'stroke-dashoffset 0.05s linear' }}
            />
            <defs>
              <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#f5a623" />
                <stop offset="50%" stopColor="#e63946" />
                <stop offset="100%" stopColor="#2dc653" />
              </linearGradient>
            </defs>
          </svg>

          <div className="svs-video-circle">
            <video
              ref={videoRef}
              src="/miniature-video.mp4"
              className="svs-video-el"
              muted
              playsInline
              preload="auto"
              poster="/miniature-video.jpeg"
              aria-label="Spice world cinematic video"
            />
            <div className="svs-video-gloss" />
          </div>

          {/* Center overlay label — inside the frame */}
          <div className="svs-center-label">
            <p className="svs-cl-eyebrow">Interactive</p>
            <strong className="svs-cl-title">Scroll ↓</strong>
            <p className="svs-cl-sub">to reveal the world</p>
          </div>

          {/* Orbit badges — positioned relative to this frame */}
          <div className="svs-badge svs-badge-top">
            <span className="svs-badge-dot" />
            Artisan Spice World
          </div>
          <div className="svs-badge svs-badge-right">
            <span className="svs-badge-dot svs-dot-red" />
            Scroll to Explore
          </div>
          <div className="svs-badge svs-badge-bottom">
            <span className="svs-badge-dot svs-dot-green" />
            22 Premium Blends
          </div>
          <div className="svs-badge svs-badge-left">
            <span className="svs-badge-dot" />
            SpiceKart Global
          </div>
        </div>

        {/* Section heading — pinned alongside */}
        <div className="svs-copy">
          <p className="eyebrow glow-text">Miniature Spice Universe</p>
          <h2 className="svs-heading">
            Where Spices<br />
            <span className="gradient-text">Come Alive</span>
          </h2>
          <p className="svs-subtext">
            Giant turmeric mountains, rivers of cardamom, and worlds built
            entirely from the finest Indian spices. Scroll to journey through
            our artisan universe.
          </p>
          <div className="svs-stats">
            <div className="svs-stat">
              <strong>100%</strong>
              <span>Pure Origin</span>
            </div>
            <div className="svs-stat">
              <strong>Hand</strong>
              <span>Curated</span>
            </div>
            <div className="svs-stat">
              <strong>Fresh</strong>
              <span>Ground Daily</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────────────────────────
// ANIMATED BACKGROUND WALLPAPER
// ─────────────────────────────────────────────
function BgWallpaper() {
  const bgRef = useRef(null)
  const scrollY = useRef(0)
  const mouseXRef = useRef(0)
  const mouseYRef = useRef(0)
  const rafRef = useRef(null)

  useEffect(() => {
    const bg = bgRef.current
    if (!bg) return

    function update() {
      const parallaxY = scrollY.current * 0.3
      const tiltX = mouseXRef.current * 14
      const tiltY = mouseYRef.current * 8
      bg.style.transform = `translateY(${parallaxY}px) translateX(${tiltX}px) scale(1.2)`
      rafRef.current = requestAnimationFrame(update)
    }

    function onScroll() { scrollY.current = window.scrollY }
    function onMouse(e) {
      mouseXRef.current = (e.clientX / window.innerWidth - 0.5)
      mouseYRef.current = (e.clientY / window.innerHeight - 0.5)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('mousemove', onMouse, { passive: true })
    rafRef.current = requestAnimationFrame(update)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('mousemove', onMouse)
      cancelAnimationFrame(rafRef.current)
    }
  }, [])

  return (
    <div className="bg-wallpaper-wrap" aria-hidden="true">
      <div className="bg-wallpaper-img" ref={bgRef} />
      <div className="bg-wallpaper-overlay" />
      {Array.from({ length: 24 }).map((_, i) => (
        <div key={i} className="dust-mote" style={{
          left: `${(i * 4.2) % 100}%`,
          bottom: `${Math.random() * 60}%`,
          animationDelay: `${(i * 0.4) % 8}s`,
          animationDuration: `${7 + (i % 5) * 2}s`,
          width: `${2 + (i % 3)}px`,
          height: `${2 + (i % 3)}px`,
        }} />
      ))}
    </div>
  )
}

// ─────────────────────────────────────────────
// 3D PRODUCT CARD  (with animated masala image)
// ─────────────────────────────────────────────
// 3D PRODUCT CARD  (with animated masala image)
// ─────────────────────────────────────────────
function ProductCard3D({ product, onAdd }) {
  const [flipped, setFlipped] = useState(false)
  const [hovered, setHovered] = useState(false)
  const imgSrc = productImages[`${product.category}-${product.accent}`]
  const discountPct = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)

  // Detect touch device — hover events don't fire reliably on mobile
  const isTouchDevice = typeof window !== 'undefined' &&
    window.matchMedia('(pointer: coarse)').matches

  const handleMouseEnter = () => { if (!isTouchDevice) setHovered(true) }
  const handleMouseLeave = () => {
    if (!isTouchDevice) { setHovered(false); setFlipped(false) }
  }
  const handleTouchStart = () => {
    // On touch: activate hovered state for animations (sprinkle, etc.)
    setHovered(true)
    setTimeout(() => setHovered(false), 1800) // reset after animation plays
  }
  const handleClick = () => setFlipped(f => !f)

  return (
    <div
      className={`product-card-3d accent-${product.accent} ${flipped ? 'is-flipped' : ''} ${hovered ? 'is-hovered' : ''} ${product.id === 1 ? 'is-chat-masala' : ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && setFlipped(f => !f)}
      aria-label={`${product.name} - tap to flip and see details`}
    >
      <div className="card-inner">
        {/* ── FRONT ── */}
        <div className="card-face card-front">
          <div className="card-glow" />

          {/* Animated product image */}
          <div className="card-img-wrap">
            <img
              src={imgSrc}
              alt={product.name}
              className={`card-img card-img-${product.accent}`}
              loading="lazy"
            />
            <div className="card-img-shine" />
            {/* floating spice dust particles */}
            <div className="card-dust card-dust-1" />
            <div className="card-dust card-dust-2" />
            <div className="card-dust card-dust-3" />

            {/* ── Chat Masala: falling powder-pour particles ── */}
            {product.id === 1 && (
              <div className="sprinkle-wrap" aria-hidden="true">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className={`sprinkle-grain grain-${i + 1}`} />
                ))}
                <div className="sprinkle-bottle-tilt" />
              </div>
            )}
          </div>

          <div className="card-topline">
            <span className="product-tag">{product.category}</span>
            <span className="rating">★ {product.rating}</span>
          </div>

          <h3 className="card-name">{product.name}</h3>

          <div className="price-line">
            <strong>{formatPrice(product.price)}</strong>
            <small>{formatPrice(product.originalPrice)}</small>
          </div>
          <div className="card-bottom-row">
            <div className="discount-badge">Save {discountPct}%</div>
            <div className="flip-hint">Tap to flip ↩</div>
          </div>
        </div>

        {/* ── BACK ── */}
        <div className="card-face card-back">
          <div className="card-glow" />

          {/* Smaller back image */}
          <div className="card-back-img-wrap">
            <img src={imgSrc} alt={product.name} className="card-back-img" loading="lazy" />
            <div className="card-back-img-overlay" />
          </div>

          <span className="back-category">{product.category}</span>
          <h3>{product.name}</h3>
          <p className="card-description">{product.description}</p>
          <div className="price-line back-price">
            <strong>{formatPrice(product.price)}</strong>
            <small>{formatPrice(product.originalPrice)}</small>
          </div>
          <button
            type="button"
            className="add-button"
            onClick={e => { e.stopPropagation(); onAdd(product) }}
          >
            Add to Cart 🛒
          </button>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────
export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [activeProductId, setActiveProductId] = useState(productCatalog[0].id)
  const [cart, setCart] = useState([])
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [isGatewayReady, setIsGatewayReady] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [mouseX, setMouseX] = useState(0)
  const [mouseY, setMouseY] = useState(0)
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '', city: '' })

  useEffect(() => {
    const onMove = (e) => {
      setMouseX((e.clientX / window.innerWidth - 0.5) * 2)
      setMouseY(-(e.clientY / window.innerHeight - 0.5) * 2)
      document.documentElement.style.setProperty('--cursor-x', `${(e.clientX / window.innerWidth) * 100}%`)
      document.documentElement.style.setProperty('--cursor-y', `${(e.clientY / window.innerHeight) * 100}%`)
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveProductId(id => {
        const idx = productCatalog.findIndex(p => p.id === id)
        return productCatalog[(idx + 1) % productCatalog.length].id
      })
    }, 2800)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!isCheckoutOpen) return
    const key = import.meta.env.VITE_RAZORPAY_KEY_ID
    if (!key) { setIsGatewayReady(false); return }
    if (window.Razorpay) { setIsGatewayReady(true); return }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => setIsGatewayReady(true)
    script.onerror = () => setIsGatewayReady(false)
    document.body.appendChild(script)
    return () => { if (script.parentNode) script.parentNode.removeChild(script) }
  }, [isCheckoutOpen])

  const filteredProducts = useMemo(() =>
    productCatalog.filter(p => {
      const catOk = selectedCategory === 'All' || p.category === selectedCategory
      const searchOk = p.name.toLowerCase().includes(search.toLowerCase())
      return catOk && searchOk
    }), [search, selectedCategory])

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0)
  const subtotal = cart.reduce((s, i) => s + i.price * i.quantity, 0)
  const shipping = subtotal === 0 ? 0 : subtotal < 299 ? 99 : 0
  const total = subtotal + shipping
  const activeProduct = productCatalog.find(p => p.id === activeProductId) ?? productCatalog[0]

  function addToCart(product) {
    setCart(cart => {
      const existing = cart.find(i => i.id === product.id)
      if (existing) return cart.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i)
      return [...cart, { ...product, quantity: 1 }]
    })
  }

  function updateQuantity(id, qty) {
    setCart(cart => qty <= 0 ? cart.filter(i => i.id !== id) : cart.map(i => i.id === id ? { ...i, quantity: qty } : i))
  }

  function handleCheckout(e) {
    e.preventDefault()
    if (!cart.length) return
    const useGateway = paymentMethod !== 'cod' && isGatewayReady && import.meta.env.VITE_RAZORPAY_KEY_ID
    if (useGateway) {
      new window.Razorpay({
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: total * 100, currency: 'INR', name: 'SpiceKart Global',
        description: 'SpiceKart pantry order',
        handler: () => { setOrderPlaced(true); setCart([]); setIsCheckoutOpen(false) },
        prefill: { name: customer.name, contact: customer.phone },
        notes: { address: customer.address, city: customer.city },
        theme: { color: '#f5a623' }
      }).open()
      return
    }
    setOrderPlaced(true); setCart([]); setIsCheckoutOpen(false)
  }

  return (
    <div
      className="page-shell"
      onClick={e => createSpiceBurst(e.clientX, e.clientY)}
    >
      <BgWallpaper />
      <div id="particle-root" className="particle-root" />
      {/* ── HEADER ── */}
      <header className="site-header glass-header">
        <div className="brand-lockup">
          <img src="/logo.png" alt="SpiceKart Global Logo" className="brand-logo-img" />
          <div>
            <p className="brand-name">SpiceKart Global</p>
            <p className="brand-subtitle">Premium 3D Spice Storefront</p>
          </div>
        </div>
        <nav className="site-nav" aria-label="Primary">
          <a href="#catalog">Catalog</a>
          <a href="#checkout">Checkout</a>
          <button type="button" className="nav-cart" onClick={() => setIsCheckoutOpen(true)}>
            🛒 Cart {cartCount ? `(${cartCount})` : ''}
          </button>
        </nav>
      </header>

      <main>
        {/* ── HERO 3D SECTION ── */}
        <section className="hero-section hero-3d">
          <div className="hero-canvas-wrap" aria-hidden="true">
            <HeroCanvas mouseX={mouseX} mouseY={mouseY} />
          </div>

          <div className="hero-content-overlay">
            <div className="hero-copy">
              <p className="eyebrow glow-text">Premium Indian Spices · Delivered Fresh</p>
              <h1 className="hero-title">
                <span className="title-line t1">Taste the</span>
                <span className="title-line t2 gradient-text">Universe</span>
                <span className="title-line t3">of Spice</span>
              </h1>
              <p className="hero-text">
                22 hand-selected masalas and spice blends. Animated browsing, live cart,
                seamless checkout with UPI, cards or cash on delivery.
              </p>
              <div className="hero-actions">
                <a className="button button-primary glow-button" href="#catalog">Browse Spices →</a>
                <button type="button" className="button button-ghost" onClick={() => setIsCheckoutOpen(true)}>
                  View Cart ({cartCount})
                </button>
              </div>
              <div className="hero-stats">
                <div className="stat-orb">
                  <strong>{productCatalog.length}+</strong>
                  <span>Products</span>
                </div>
                <div className="stat-orb">
                  <strong>4.8★</strong>
                  <span>Avg Rating</span>
                </div>
                <div className="stat-orb">
                  <strong>Free</strong>
                  <span>Ship ≥ Rs 299</span>
                </div>
              </div>
            </div>

            <div className="hero-visual-stack">
              <div className="circular-reference-card" aria-hidden="true">
                <div className="circular-reference-shell">
                  <div className="circular-ring ring-a" />
                  <div className="circular-ring ring-b" />
                  <div className="circular-ring ring-c" />
                  <div className="circular-center">
                    <img
                      src="/miniature-video.jpeg"
                      alt="Miniature spice market scene"
                      className="circular-center-image"
                    />
                    <div className="circular-center-gloss" />
                  </div>
                  <div className="circular-core-label">
                    <span>SpiceKart Global</span>
                    <strong>Pure &amp; Fresh</strong>
                  </div>
                  <div className="orbit-label orbit-label-one">Artisan</div>
                  <div className="orbit-label orbit-label-two">22 Blends</div>
                  <div className="orbit-label orbit-label-three">Farm Fresh</div>
                </div>
              </div>

              <div className="hero-live-card" aria-live="polite">
                <div className={`live-card-inner accent-${activeProduct.accent}`}>
                  <span className="live-badge">● LIVE</span>
                  <strong>{activeProduct.name}</strong>
                  <p>{activeProduct.description}</p>
                  <div className="live-price">
                    <b>{formatPrice(activeProduct.price)}</b>
                    <del>{formatPrice(activeProduct.originalPrice)}</del>
                  </div>
                  <button type="button" className="add-button-sm" onClick={() => addToCart(activeProduct)}>
                    + Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── TICKER ── */}
        <div className="ticker-band">
          <div className="ticker-track">
            {[...tickerItems, ...tickerItems, ...tickerItems].map((item, i) => (
              <span key={i}>{item}</span>
            ))}
          </div>
        </div>

        {/* ── SCROLL VIDEO SECTION ── */}
        <ScrollVideoSection />

        {/* ── FEATURE STRIP ── */}
        <section className="features-strip">
          {[
            { icon: '🌶️', title: '100% Pure', desc: 'No additives, no fillers' },
            { icon: '📦', title: 'Fast Delivery', desc: '5–7 day guaranteed' },
            { icon: '⭐', title: '4.8 Star Rated', desc: 'Thousands of happy kitchens' },
            { icon: '🔄', title: 'Easy Returns', desc: 'Hassle-free policy' },
          ].map((f, i) => (
            <div key={i} className="feature-block">
              <span className="feature-icon">{f.icon}</span>
              <strong>{f.title}</strong>
              <p>{f.desc}</p>
            </div>
          ))}
        </section>

        {/* ── 3D MARQUEE GALLERY ── */}
        <section className="marquee-gallery-3d" aria-label="Featured flavors">
          <div className="gallery-track gallery-track-forward">
            {[...productCatalog.slice(0, 11), ...productCatalog.slice(0, 11)].map((p, i) => (
              <div key={i} className={`gallery-chip-3d accent-${p.accent}`}>
                <span>{p.category}</span>
                <strong>{p.name}</strong>
              </div>
            ))}
          </div>
          <div className="gallery-track gallery-track-reverse">
            {[...productCatalog.slice(11), ...productCatalog.slice(11)].map((p, i) => (
              <div key={i} className={`gallery-chip-3d accent-${p.accent}`}>
                <span>{p.category}</span>
                <strong>{p.name}</strong>
              </div>
            ))}
          </div>
        </section>

        {/* ── CATALOG ── */}
        <section className="store-layout" id="catalog">
          <div className="catalog-panel">
            <div className="section-heading">
              <p className="eyebrow">Full Catalog</p>
              <h2>22 Premium Spice Products</h2>
              <p>Hover each card to explore. Click to flip and add to cart.</p>
            </div>

            <div className="toolbar">
              <input
                className="search-input"
                type="search"
                placeholder="🔍 Search spices..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <div className="category-pills">
                {categoryOrder.map(cat => (
                  <button
                    key={cat}
                    type="button"
                    className={cat === selectedCategory ? 'pill is-active' : 'pill'}
                    onClick={() => setSelectedCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="product-grid-3d">
              {filteredProducts.map(product => (
                <ProductCard3D key={product.id} product={product} onAdd={addToCart} />
              ))}
            </div>
          </div>

          {/* ── SIDEBAR CHECKOUT ── */}
          <aside className="checkout-panel" id="checkout">
            <div className="section-heading compact">
              <p className="eyebrow">Order Summary</p>
              <h2>Payment-Ready Cart</h2>
            </div>
            <div className="summary-box">
              <div className="summary-row"><span>Items</span><strong>{cartCount}</strong></div>
              <div className="summary-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
              <div className="summary-row"><span>Shipping</span><strong>{formatPrice(shipping)}</strong></div>
              <div className="summary-row total-row"><span>Total</span><strong>{formatPrice(total)}</strong></div>
            </div>
            <div className="payment-box">
              <p className="payment-title">Payment Method</p>
              {paymentOptions.map(o => (
                <button key={o.id} type="button"
                  className={paymentMethod === o.id ? 'payment-pill is-active' : 'payment-pill'}
                  onClick={() => setPaymentMethod(o.id)}
                >
                  <strong>{o.label}</strong>
                  <span>{o.detail}</span>
                </button>
              ))}
            </div>
            <div className="policy-box">
              <p>Orders under Rs 299 incur Rs 99 shipping.</p>
              <p>Estimated delivery: 5–7 days.</p>
            </div>
            <button type="button" className="button button-primary panel-cta glow-button"
              onClick={() => setIsCheckoutOpen(true)}>
              {cartCount ? `Checkout ${formatPrice(total)}` : 'Open Checkout'}
            </button>
          </aside>
        </section>
      </main>

      {/* ── CHECKOUT MODAL ── */}
      {isCheckoutOpen && (
        <div className="checkout-modal" role="dialog" aria-modal="true">
          <div className="checkout-sheet modal-3d-enter">
            <div className="modal-header">
              <div>
                <p className="eyebrow">Checkout</p>
                <h2>Finish Your Order</h2>
              </div>
              <button type="button" className="close-button" onClick={() => setIsCheckoutOpen(false)}>✕</button>
            </div>
            <div className="modal-layout">
              <form className="checkout-form" onSubmit={handleCheckout}>
                <label>Full Name
                  <input required value={customer.name} onChange={e => setCustomer(c => ({ ...c, name: e.target.value }))} />
                </label>
                <label>Phone
                  <input required value={customer.phone} onChange={e => setCustomer(c => ({ ...c, phone: e.target.value }))} />
                </label>
                <label>Address
                  <textarea required rows={3} value={customer.address} onChange={e => setCustomer(c => ({ ...c, address: e.target.value }))} />
                </label>
                <label>City
                  <input required value={customer.city} onChange={e => setCustomer(c => ({ ...c, city: e.target.value }))} />
                </label>
                <div className="payment-box modal-payments">
                  <p className="payment-title">Choose Payment</p>
                  {paymentOptions.map(o => (
                    <button key={o.id} type="button"
                      className={paymentMethod === o.id ? 'payment-pill is-active' : 'payment-pill'}
                      onClick={() => setPaymentMethod(o.id)}
                    >
                      <strong>{o.label}</strong>
                      <span>{o.detail}</span>
                    </button>
                  ))}
                </div>
                <button type="submit" className="button button-primary submit-button glow-button" disabled={!cartCount}>
                  {paymentMethod === 'cod' || !isGatewayReady ? `Place Order ${formatPrice(total)}` : `Pay ${formatPrice(total)}`}
                </button>
              </form>
              <div className="order-review">
                <p className="payment-title">Order Review</p>
                <div className="cart-list">
                  {cart.length ? cart.map(item => (
                    <div key={item.id} className="cart-row">
                      <div>
                        <strong>{item.name}</strong>
                        <span>{formatPrice(item.price)} each</span>
                      </div>
                      <div className="qty-controls">
                        <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button>
                        <span>{item.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                      </div>
                    </div>
                  )) : <p className="empty-cart">Your cart is empty.</p>}
                </div>
                <div className="summary-box modal-summary">
                  <div className="summary-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
                  <div className="summary-row"><span>Shipping</span><strong>{formatPrice(shipping)}</strong></div>
                  <div className="summary-row total-row"><span>Total Payable</span><strong>{formatPrice(total)}</strong></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── ORDER SUCCESS ── */}
      {orderPlaced && (
        <div className="success-toast toast-bounce" role="status">
          ✅ Order placed successfully! We'll deliver in 5–7 days.
        </div>
      )}
    </div>
  )
}
