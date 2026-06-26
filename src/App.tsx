import React, { useState, useRef, useEffect, useCallback, useMemo, useReducer } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence, useInView } from 'framer-motion';
import { ChevronDown, RotateCw, MousePointer, Award, Zap, X, Star, Quote, Shield, Diamond, Clock, ArrowRight, CheckCircle, Globe, Users, TrendingUp, Lock, Sparkles, Crown, Medal, BarChart2, Send, Shield as ShieldIcon } from 'lucide-react';

// ─── Scroll Reveal Hook ──────────────────────────────────────────────────────
function useScrollReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-60px', amount: threshold });
  return { ref, isInView };
}

function Reveal({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, isInView } = useScrollReveal();
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
      transition={{ duration: 0.8, ease: [0.21, 0.92, 0.3, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function RevealScale({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, isInView } = useScrollReveal();
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.92 }}
      animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.9, ease: [0.21, 0.92, 0.3, 1], delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Preloader ───────────────────────────────────────────────────────────────
function Preloader({ onFinish }: { onFinish: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onFinish, 2200);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: [0.21, 0.92, 0.3, 1] }}
      className="fixed inset-0 z-[100] bg-[#050505] flex flex-col items-center justify-center"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.21, 0.92, 0.3, 1] }}
        className="text-center"
      >
        <div className="w-16 h-16 mx-auto mb-6 border border-white/30 rounded-full flex items-center justify-center">
          <Award className="w-6 h-6 text-white/80" />
        </div>
        <div className="font-semibold tracking-[6px] text-xl mb-2">AETHER</div>
        <div className="text-[10px] tracking-[4px] text-white/40 mb-10">LUXURY TIMEPIECES</div>
        <div className="w-48 h-[1px] mx-auto bg-white/10 overflow-hidden">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '0%' }}
            transition={{ duration: 1.8, ease: [0.21, 0.92, 0.3, 1] }}
            className="w-full h-full bg-white/60"
          />
        </div>
        <div className="mt-3 text-[10px] tracking-[3px] text-white/30">LOADING EXPERIENCE</div>
      </motion.div>
    </motion.div>
  );
}

// ─── 3D Particles Background ─────────────────────────────────────────────────
function genParticles(count: number, spread = 30) {
  const pos = new Float32Array(count * 3);
  const cols = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * spread;
    pos[i * 3 + 1] = (Math.random() - 0.5) * spread;
    pos[i * 3 + 2] = (Math.random() - 0.5) * spread - 5;
    // Gold tint for some particles
    const isGold = Math.random() > 0.7;
    cols[i * 3] = isGold ? 0.77 : 1;
    cols[i * 3 + 1] = isGold ? 0.63 : 1;
    cols[i * 3 + 2] = isGold ? 0.43 : 1;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return geo;
}

function genSpeeds(count: number) {
  const spd = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    spd[i] = 0.002 + Math.random() * 0.008;
  }
  return spd;
}

function ParticleField({ count = 400 }) {
  const meshRef = useRef<THREE.Points>(null!);
  const [geometry] = useState(() => genParticles(count, 35));
  const [speeds] = useState(() => genSpeeds(count));

  useFrame((state) => {
    if (!meshRef.current) return;
    const pos = meshRef.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 1] -= speeds[i];
      if (pos[i * 3 + 1] < -18) {
        pos[i * 3 + 1] = 18;
        pos[i * 3] = (Math.random() - 0.5) * 35;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 35 - 5;
      }
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.005;
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.002) * 0.05;
  });

  return (
    <points ref={meshRef} geometry={geometry}>
      <pointsMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0.5}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// ─── 3D Watch Component ─────────────────────────────────────────────────────
interface WatchProps {
  scrollProgress: number;
  color: string;
  mode: 'story' | 'free';
  mousePos: { x: number; y: number };
}

function WatchModel({ scrollProgress, color, mode, mousePos }: WatchProps) {
  const groupRef = React.useRef<THREE.Group>(null!);
  const innerGroupRef = React.useRef<THREE.Group>(null!);
  const circuitRef = React.useRef<THREE.Group>(null!);
  const { camera } = useThree();

  const getMaterialColor = () => {
    switch (color) {
      case 'Deep Carbon': return '#1a1a1f';
      case 'Royal Gold': return '#c5a26f';
      default: return '#3a3a40';
    }
  };

  const baseColor = getMaterialColor();
  const isGold = color === 'Royal Gold';

  const explode = Math.max(0, Math.min(1, (scrollProgress - 0.15) / 0.25));
  const detailZoom = Math.max(0, Math.min(1, (scrollProgress - 0.45) / 0.2));
  const circuitActive = Math.max(0, Math.min(1, (scrollProgress - 0.65) / 0.2));

  useFrame((state) => {
    if (!groupRef.current) return;

    const baseRot = state.clock.elapsedTime * 0.15;

    if (mode === 'story') {
      const targetY = 0.6 + explode * 0.8 - detailZoom * 0.6;
      const targetZ = 6.2 - detailZoom * 3.6;

      camera.position.x = THREE.MathUtils.lerp(camera.position.x, mousePos.x * 1.8, 0.04);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY + mousePos.y * 0.9, 0.04);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.05);

      camera.lookAt(0, -0.1 + explode * 0.3, 0);

      groupRef.current.rotation.y = baseRot + scrollProgress * 1.8;
    } else {
      groupRef.current.rotation.y = baseRot * 0.6;
    }

    if (innerGroupRef.current) {
      const parts = innerGroupRef.current.children;
      parts.forEach((part, i) => {
        const offset = (i - 1) * 0.9 * explode;
        part.position.y = offset * (i % 2 === 0 ? 1 : -1) * 0.7;
        part.position.z = offset * 0.4;
      });
    }

    if (circuitRef.current) {
      circuitRef.current.children.forEach((line, idx) => {
        const mesh = line as THREE.Mesh;
        if (mesh.material && 'emissiveIntensity' in mesh.material) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.emissiveIntensity = circuitActive * (0.6 + Math.sin(state.clock.elapsedTime * 4 + idx) * 0.4);
        }
      });
      circuitRef.current.visible = circuitActive > 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      <group>
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.05, 2.05, 0.85, 64]} />
          <meshStandardMaterial
            color={baseColor}
            metalness={isGold ? 0.95 : 0.9}
            roughness={isGold ? 0.25 : 0.35}
          />
        </mesh>
        <mesh position={[0, 0.43, 0]}>
          <cylinderGeometry args={[1.82, 1.82, 0.12, 64]} />
          <meshPhysicalMaterial
            color="#111111"
            metalness={0.1}
            roughness={0.05}
            transmission={0.92}
            thickness={0.6}
            envMapIntensity={1.4}
          />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[1.68, 1.68, 0.06, 64]} />
          <meshStandardMaterial color="#050505" metalness={0.1} roughness={0.1} emissive="#0a1628" emissiveIntensity={0.2} />
        </mesh>
        <group position={[2.25, 0, 0]}>
          <mesh>
            <cylinderGeometry args={[0.22, 0.22, 0.55, 32]} />
            <meshStandardMaterial color={baseColor} metalness={0.92} roughness={0.3} />
          </mesh>
          <mesh position={[0.27, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.14, 0.14, 0.38, 32]} />
            <meshStandardMaterial color={isGold ? '#d4af37' : '#555555'} metalness={0.95} roughness={0.2} />
          </mesh>
        </group>
      </group>

      <group ref={innerGroupRef}>
        <mesh position={[0, 0, 0]} castShadow>
          <cylinderGeometry args={[1.78, 1.78, 0.42, 64]} />
          <meshStandardMaterial color="#222226" metalness={0.8} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.05, 0]} castShadow>
          <boxGeometry args={[1.1, 0.22, 1.1]} />
          <meshStandardMaterial color="#0f1118" metalness={0.7} roughness={0.3} emissive="#112233" emissiveIntensity={0.3} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <group key={i} position={[Math.cos(i * 2.1) * 0.7, -0.05, Math.sin(i * 2.1) * 0.7]}>
            <mesh rotation={[0, i, 0]}>
              <cylinderGeometry args={[0.38, 0.38, 0.14, 24]} />
              <meshStandardMaterial color={isGold ? '#b8975c' : '#3a3f48'} metalness={0.9} roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.12, 0]} rotation={[0, i * 1.5, 0]}>
              <cylinderGeometry args={[0.12, 0.12, 0.18, 16]} />
              <meshStandardMaterial color="#666" metalness={0.95} roughness={0.15} />
            </mesh>
          </group>
        ))}
      </group>

      <group ref={circuitRef}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0.2 + i * 0.05, 0]} rotation={[0, i * 0.7, 0]}>
            <ringGeometry args={[1.35 + i * 0.1, 1.38 + i * 0.1, 64]} />
            <meshStandardMaterial
              color="#4cc9f0"
              emissive="#4cc9f0"
              emissiveIntensity={0}
              metalness={0.1}
              roughness={0.6}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>

      {[-1.9, 1.9].map((x, idx) => (
        <group key={idx} position={[x * 0.6, -0.1, 0]} rotation={[0, 0, idx === 0 ? 1.1 : -1.1]}>
          {[0, 1, 2, 3].map((j) => (
            <mesh key={j} position={[0, j * -0.68, 0]} castShadow>
              <boxGeometry args={[1.4, 0.48, 0.36]} />
              <meshStandardMaterial color={baseColor} metalness={0.88} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function useMousePosition() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);
  return mousePos;
}

function Scene({ scrollProgress, color, mode, mousePos }: WatchProps) {
  return (
    <>
      <ambientLight intensity={0.2} />
      <directionalLight position={[-8, 12, -4]} intensity={2.2} castShadow />
      <directionalLight position={[9, -3, 10]} intensity={1.1} />
      <pointLight position={[0, 4, -6]} intensity={0.7} color="#a5b4fc" />
      {/* Golden accent light */}
      <pointLight position={[-4, 2, 3]} intensity={0.4} color="#c5a26f" />
      
      <WatchModel scrollProgress={scrollProgress} color={color} mode={mode} mousePos={mousePos} />

      <ParticleField count={500} />

      {mode === 'free' && (
        <OrbitControls
          enablePan={false}
          enableZoom={true}
          minDistance={3.2}
          maxDistance={11}
          target={[0, 0, 0]}
        />
      )}
    </>
  );
}

const colorOptions = ['Matte Titanium', 'Deep Carbon', 'Royal Gold'];

// ─── Testimonials Data ───────────────────────────────────────────────────────
const testimonials = [
  { name: 'Dr. Julian Klaus', role: 'CEO, Klaus Capital AG', location: 'Zürich', avatar: '/images/client-1.svg', quote: 'The Chronos is not merely a timepiece — it is a statement of intent. The titanium finish and precision engineering are unmatched.', rating: 5 },
  { name: 'Elena Voss', role: 'Creative Director, Voss Atelier', location: 'Milan', avatar: '/images/client-2.svg', quote: 'I have worn many watches. None have drawn as many conversations as the Aether. It is art on the wrist.', rating: 5 },
  { name: 'Marcus Chen', role: 'Founder, Chen Ventures', location: 'Singapore', avatar: '/images/client-3.svg', quote: 'The customisation process was seamless. Every detail was tailored to my preference. True bespoke luxury.', rating: 5 },
];

// ─── Timeline Data ───────────────────────────────────────────────────────────
const timeline = [
  { year: '2012', title: 'Founded in Geneva', desc: 'Aether established by master watchmaker Pierre Dubois with a vision to fuse Swiss tradition with modern innovation.' },
  { year: '2015', title: 'First Prototype', desc: 'Three years of relentless R&D produced the first fully in-house movement — Caliber A1.' },
  { year: '2018', title: 'Titanium Revolution', desc: 'Aether pioneered aerospace-grade titanium in luxury watchmaking, reducing weight by 40%.' },
  { year: '2021', title: 'Carbon Core', desc: 'Integration of forged carbon fiber cores set a new industry benchmark for durability and lightness.' },
  { year: '2025', title: 'Chronos Series', desc: 'The culmination of a decade of innovation — the Aether Chronos, limited to 250 pieces worldwide.' },
];

// ─── Live Clock Widget ────────────────────────────────────────────────────────
function ClockWidget() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    setTime(new Date());
    const tick = () => {
      const now = new Date();
      setTime(now);
      // Sync to next second boundary for drift-free accuracy
      const msToNextSec = 1000 - now.getMilliseconds();
      return setTimeout(tick, msToNextSec);
    };
    const id = setTimeout(tick, 1000 - Date.now() % 1000);
    // Re-sync with system clock every 5 minutes to avoid drift
    const resync = setInterval(() => setTime(new Date()), 300000);
    return () => { clearTimeout(id); clearInterval(resync); };
  }, []);

  const hours = String(time.getHours()).padStart(2, '0');
  const minutes = String(time.getMinutes()).padStart(2, '0');
  const seconds = String(time.getSeconds()).padStart(2, '0');

  const dateStr = time.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  const DigitSlot = ({ value, className = '' }: { value: string; className?: string }) => (
    <span className={`relative inline-flex flex-col items-center overflow-hidden leading-none ${className}`}>
      <AnimatePresence mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: 10, opacity: 0, filter: 'blur(2px)' }}
          animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
          exit={{ y: -10, opacity: 0, filter: 'blur(2px)' }}
          transition={{ duration: 0.2, ease: [0.21, 0.92, 0.3, 1] }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8, delay: 0.5 }}
      className="flex items-center gap-3 select-none"
    >
      {/* Separator line */}
      <div className="h-6 w-[1px] bg-white/[0.06] hidden md:block" />

      <div className="flex flex-col items-end">
        <div className="flex items-baseline gap-[1px] font-mono text-sm tracking-[2px] text-white/70">
          <DigitSlot value={hours} />
          <motion.span
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 0.4 }}
            className="mx-[1px] text-white/50"
          >:</motion.span>
          <DigitSlot value={minutes} />
          <motion.span
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 0.4 }}
            className="mx-[1px] text-white/50"
          >:</motion.span>
          <DigitSlot value={seconds} className="text-white/50 text-[11px]" />
        </div>
        <div className="text-[9px] tracking-[2px] text-white/30 mt-[2px]">
          {dateStr}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Social Proof Toast ──────────────────────────────────────────────────────
const activityMessages = [
  { name: 'Dr. Julian K.', location: 'Zürich', action: 'configured a Deep Carbon edition' },
  { name: 'Elena V.', location: 'Milan', action: 'requested a private viewing' },
  { name: 'Marcus C.', location: 'Singapore', action: 'reserved Chronos #184' },
  { name: 'A. Rahman', location: 'Dubai', action: 'customized a Royal Gold' },
  { name: 'S. Yamamoto', location: 'Tokyo', action: 'downloaded the Private Collection' },
  { name: 'L. Müller', location: 'Vienna', action: 'scheduled an atelier visit' },
  { name: 'J. Park', location: 'Seoul', action: 'inquired about Carbon Core' },
  { name: 'O. Bennett', location: 'London', action: 'placed a bespoke order' },
];

function SocialProofToast() {
  const [toasts, setToasts] = useState<Array<{ id: number; name: string; location: string; action: string }>>([]);
  const idRef = useRef(0);

  useEffect(() => {
    const show = () => {
      const msg = activityMessages[Math.floor(Math.random() * activityMessages.length)];
      const id = idRef.current++;
      setToasts((prev) => [...prev.slice(-2), { id, ...msg }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 5000);
    };
    show();
    const interval = setInterval(show, 9000 + Math.random() * 6000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed bottom-28 left-6 z-50 hidden sm:flex flex-col gap-2 max-w-[260px]">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, x: -30, y: 10 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.5, ease: [0.21, 0.92, 0.3, 1] }}
            className="bg-[#050505]/90 backdrop-blur-xl border border-white/[0.06] px-4 py-3 rounded-lg shadow-2xl"
          >
            <div className="flex items-center gap-2 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500/60 animate-pulse shrink-0" />
              <span className="text-white/70 font-medium">{toast.name}</span>
              <span className="text-white/30">·</span>
              <span className="text-white/40 text-[10px]">{toast.location}</span>
            </div>
            <div className="text-[10px] text-white/40 mt-0.5 ml-[14px] tracking-wide">
              {toast.action}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ─── Scroll Progress Bar ─────────────────────────────────────────────────────
function ScrollProgressBar({ progress }: { progress: number }) {
  return (
    <div className="fixed top-0 left-0 right-0 z-[70] h-[2px] pointer-events-none">
      <motion.div
        className="h-full bg-gradient-to-r from-[#c5a26f] via-white to-[#c5a26f]"
        style={{ scaleX: progress, transformOrigin: '0% 50%' }}
      />
    </div>
  );
}

// ─── Currency Display ────────────────────────────────────────────────────────
const currencies = [
  { code: 'CHF', symbol: 'CHF', rate: 1, label: 'Swiss Franc' },
  { code: 'USD', symbol: '$', rate: 1.12, label: 'US Dollar' },
  { code: 'EUR', symbol: '€', rate: 1.04, label: 'Euro' },
  { code: 'GBP', symbol: '£', rate: 0.89, label: 'Pound Sterling' },
  { code: 'AED', symbol: 'د.إ', rate: 4.12, label: 'UAE Dirham' },
];

function CurrencySelector() {
  const [selected, setSelected] = useState(currencies[0]);
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-[10px] tracking-[2px] text-white/40 hover:text-white/70 transition-colors"
      >
        <BarChart2 className="w-3 h-3" />
        {selected.symbol} {(219000 * selected.rate).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full right-0 mt-2 z-50 bg-zinc-900 border border-white/[0.06] rounded-lg py-1 min-w-[160px] shadow-2xl">
            {currencies.map((c) => (
              <button
                key={c.code}
                onClick={() => { setSelected(c); setOpen(false); }}
                className={`w-full text-left px-4 py-2 text-[11px] tracking-wide transition-colors ${
                  selected.code === c.code ? 'text-white bg-white/[0.06]' : 'text-white/50 hover:bg-white/[0.03] hover:text-white/80'
                }`}
              >
                <span className="font-medium">{c.symbol}</span> {c.code}
                <span className="text-[9px] text-white/30 ml-2">{(219000 * c.rate).toLocaleString('en-US')}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Craftsmanship Process Data ──────────────────────────────────────────────
const craftSteps = [
  { step: '01', title: 'Movement Assembly', desc: 'Our master watchmakers hand-assemble each 28-jewel automatic caliber, regulating to COSC chronometer standards.', time: '120 hours' },
  { step: '02', title: 'Case Fabrication', desc: 'Aerospace-grade titanium blocks are precision-machined over 72 hours, then hand-polished to a mirror finish.', time: '72 hours' },
  { step: '03', title: 'Dial Crafting', desc: 'Each dial is guilloché-engraved on a 1920s rose-engine lathe, then treated with multiple layers of luminescent coating.', time: '48 hours' },
  { step: '04', title: 'Crystal Setting', desc: 'Sapphire crystals are diamond-cut and coated with 9 layers of anti-reflective treatment for optical clarity.', time: '24 hours' },
  { step: '05', title: 'Final Assembly', desc: 'Every component is married together in a dust-free environment. The crown, hands, and indices are aligned by hand.', time: '36 hours' },
  { step: '06', title: 'Calibration & Testing', desc: 'Each timepiece undergoes 16 days of positional testing in 5 orientations and 3 temperatures.', time: '384 hours' },
];

// ─── 360° Wrist View ──────────────────────────────────────────────────────────
const wristAngles = [
  { label: 'DIAL', angle: { x: 0, y: 0, z: 6.2 }, desc: 'Face-on precision' },
  { label: 'PROFILE', angle: { x: 0.2, y: 1.6, z: 6.8 }, desc: 'Slim titanium silhouette' },
  { label: 'CROWN', angle: { x: -0.3, y: -1.8, z: 5.5 }, desc: 'Signed crown detail' },
  { label: 'CASEBACK', angle: { x: 0, y: 3.2, z: 6.0 }, desc: 'Sapphire exhibition back' },
  { label: 'BRACELET', angle: { x: -0.5, y: 0.8, z: 7.2 }, desc: 'Articulated link system' },
  { label: 'TOP', angle: { x: -1.5, y: 0, z: 6.5 }, desc: 'Architectural overhead' },
];

function WristWatchScene({ color, selectedAngle, isAutoRotating }: { color: string; selectedAngle: number; isAutoRotating: boolean }) {
  const groupRef = useRef<THREE.Group>(null!);
  const cameraRef = useRef({ x: 0, y: 0, z: 6.2 });
  const safeIdx = Math.max(0, Math.min(selectedAngle, wristAngles.length - 1));
  const targetAng = wristAngles[safeIdx]?.angle ?? wristAngles[0].angle;
  const mousePosRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouse = (e: MouseEvent) => {
      mousePosRef.current = {
        x: (e.clientX / window.innerWidth - 0.5) * 0.3,
        y: (e.clientY / window.innerHeight - 0.5) * 0.2,
      };
    };
    window.addEventListener('mousemove', handleMouse);
    return () => window.removeEventListener('mousemove', handleMouse);
  }, []);

  const getMaterialColor = () => {
    switch (color) {
      case 'Deep Carbon': return '#1a1a1f';
      case 'Royal Gold': return '#c5a26f';
      default: return '#3a3a40';
    }
  };
  const baseColor = getMaterialColor();
  const isGold = color === 'Royal Gold';

  useFrame((state) => {
    if (!groupRef.current) return;

    const mainAngle = isAutoRotating
      ? state.clock.elapsedTime * 0.4
      : targetAng.y + mousePosRef.current.x;

    groupRef.current.rotation.y = mainAngle;
    groupRef.current.rotation.x = targetAng.x + mousePosRef.current.y;
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;

    // Smooth camera zoom
    const targetZ = targetAng.z;
    const cam = state.camera;
    cam.position.z += (targetZ - cam.position.z) * 0.06;
  });

  return (
    <group ref={groupRef}>
      {/* Wrist silhouette - subtle arm shape */}
      <mesh position={[0, -1.2, -0.3]} rotation={[0.1, 0, 0.08]}>
        <cylinderGeometry args={[0.9, 0.95, 3.6, 12]} />
        <meshStandardMaterial color="#2a2520" metalness={0.1} roughness={0.7} transparent opacity={0.25} />
      </mesh>
      <mesh position={[0, -2.8, -0.2]} rotation={[0.08, 0, 0.06]}>
        <cylinderGeometry args={[0.85, 0.85, 1.2, 10]} />
        <meshStandardMaterial color="#2a2520" metalness={0.1} roughness={0.7} transparent opacity={0.2} />
      </mesh>

      {/* Watch body */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.05, 2.05, 0.85, 64]} />
        <meshStandardMaterial color={baseColor} metalness={isGold ? 0.95 : 0.9} roughness={isGold ? 0.25 : 0.35} />
      </mesh>
      <mesh position={[0, 0.43, 0]}>
        <cylinderGeometry args={[1.82, 1.82, 0.12, 64]} />
        <meshPhysicalMaterial color="#111111" metalness={0.1} roughness={0.05} transmission={0.92} thickness={0.6} envMapIntensity={1.4} />
      </mesh>
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[1.68, 1.68, 0.06, 64]} />
        <meshStandardMaterial color="#050505" metalness={0.1} roughness={0.1} emissive="#0a1628" emissiveIntensity={0.2} />
      </mesh>

      {/* Crown */}
      <group position={[2.25, 0, 0]}>
        <mesh><cylinderGeometry args={[0.22, 0.22, 0.55, 32]} /><meshStandardMaterial color={baseColor} metalness={0.92} roughness={0.3} /></mesh>
        <mesh position={[0.27, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.14, 0.14, 0.38, 32]} /><meshStandardMaterial color={isGold ? '#d4af37' : '#555555'} metalness={0.95} roughness={0.2} /></mesh>
      </group>

      {/* Movement rings */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 0.2 + i * 0.05, 0]} rotation={[0, i * 0.7, 0]}>
          <ringGeometry args={[1.35 + i * 0.1, 1.38 + i * 0.1, 64]} />
          <meshStandardMaterial color="#4cc9f0" emissive="#4cc9f0" emissiveIntensity={0.3} metalness={0.1} roughness={0.6} side={THREE.DoubleSide} transparent opacity={0.5} />
        </mesh>
      ))}

      {/* Strap hints (top/bottom) */}
      {[-1.9, 1.9].map((x, idx) => (
        <group key={idx} position={[x * 0.6, -0.1, 0]} rotation={[0, 0, idx === 0 ? 1.1 : -1.1]}>
          {[0, 1, 2].map((j) => (
            <mesh key={j} position={[0, j * -0.68, 0]} castShadow>
              <boxGeometry args={[1.4, 0.48, 0.36]} />
              <meshStandardMaterial color={baseColor} metalness={0.88} roughness={0.4} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function WristScene({ color, selectedAngle, isAutoRotating }: { color: string; selectedAngle: number; isAutoRotating: boolean }) {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[-8, 12, -4]} intensity={2.2} castShadow />
      <directionalLight position={[9, -3, 10]} intensity={1.1} />
      <pointLight position={[0, 4, -6]} intensity={0.7} color="#a5b4fc" />
      <pointLight position={[-4, 2, 3]} intensity={0.4} color="#c5a26f" />
      <WristWatchScene color={color} selectedAngle={selectedAngle} isAutoRotating={isAutoRotating} />
    </>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
export default function CinematicProductShowcase() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedColor, setSelectedColor] = useState('Matte Titanium');
  const [mode, setMode] = useState<'story' | 'free'>('story');
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [formData, setFormData] = useState({ name: '', company: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState(0);
  const [wristAngle, setWristAngle] = useState(0);
  const [wristAutoRotate, setWristAutoRotate] = useState(true);
  const [wristWearColor, setWristWearColor] = useState('Matte Titanium');

  const mousePos = useMousePosition();

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = Math.min(Math.max(scrollTop / (docHeight * 0.92), 0), 1);
      setScrollProgress(progress);

  const sections = ['hero', 'journey', 'gallery', 'customize', 'materials', 'testimonials', 'timeline', 'faq', 'cta'];
      const sectionElements = sections.map(id => document.getElementById(id));
      let current = 0;
      sectionElements.forEach((el, i) => {
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= window.innerHeight / 2) current = i;
        }
      });
      setActiveSection(current);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleColorChange = (color: string) => {
    setSelectedColor(color);
  };

  const toggleMode = () => {
    const newMode = mode === 'story' ? 'free' : 'story';
    setMode(newMode);
    if (newMode === 'story') window.scrollTo({ top: window.scrollY, behavior: 'smooth' });
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    setSubmitted(true);
    setTimeout(() => {
      setShowQuoteModal(false);
      setSubmitted(false);
      setFormData({ name: '', company: '', email: '', message: '' });
      alert('Thank you. Our B2B team will contact you within 4 hours.');
    }, 1250);
  };

  const sections = ['hero', 'journey', 'gallery', 'customize', 'materials', 'testimonials', 'timeline', 'faq', 'cta'];

  return (
    <>
      <AnimatePresence>
        {loading && <Preloader onFinish={() => setLoading(false)} />}
      </AnimatePresence>

      <div className="min-h-screen bg-[#050505] text-white overflow-x-hidden font-sans">
        {/* Scroll Progress Indicator */}
        <ScrollProgressBar progress={scrollProgress} />

        {/* Noise Overlay */}
        <div className="fixed inset-0 z-[60] pointer-events-none opacity-[0.025] mix-blend-overlay" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noise\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'4\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%%\' height=\'100%%\' filter=\'url(%23noise)\' opacity=\'1\'/%3E%3C/svg%3E")', backgroundRepeat: 'repeat', backgroundSize: '256px 256px' }} />

        {/* ─── IMMERSIVE ANIMATED BACKGROUND ─── */}
        
        {/* Layer 1: Giant rotating watch dial gear pattern — full page */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          {/* Main rotating gear ring */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vh] h-[120vh] animate-dial-spin">
            <svg viewBox="0 0 1000 1000" className="w-full h-full opacity-[0.02]">
              <defs>
                <radialGradient id="gearCenter" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#c5a26f" stopOpacity="0.3" />
                  <stop offset="60%" stopColor="#c5a26f" stopOpacity="0.05" />
                  <stop offset="100%" stopColor="transparent" />
                </radialGradient>
              </defs>
              {/* Outer gear teeth */}
              <g stroke="#c5a26f" strokeWidth="2" fill="none" opacity="0.5">
                {Array.from({ length: 36 }).map((_, i) => {
                  const angle = (i * 10 * Math.PI) / 180;
                  const x1 = 500 + 460 * Math.cos(angle);
                  const y1 = 500 + 460 * Math.sin(angle);
                  const x2 = 500 + 490 * Math.cos(angle);
                  const y2 = 500 + 490 * Math.sin(angle);
                  return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
                })}
              </g>
              {/* Rings */}
              <circle cx="500" cy="500" r="460" stroke="#c5a26f" strokeWidth="0.5" fill="none" opacity="0.15" />
              <circle cx="500" cy="500" r="380" stroke="#c5a26f" strokeWidth="0.3" fill="none" opacity="0.1" />
              <circle cx="500" cy="500" r="300" stroke="#c5a26f" strokeWidth="0.3" fill="none" opacity="0.08" strokeDasharray="4 8" />
              <circle cx="500" cy="500" r="220" stroke="#c5a26f" strokeWidth="0.5" fill="none" opacity="0.12" />
              <circle cx="500" cy="500" r="150" stroke="#c5a26f" strokeWidth="0.3" fill="none" opacity="0.06" strokeDasharray="2 6" />
              <circle cx="500" cy="500" r="80" stroke="#c5a26f" strokeWidth="0.5" fill="none" opacity="0.08" />
              {/* Inner gear spokes */}
              <g stroke="#c5a26f" strokeWidth="0.3" opacity="0.08">
                {Array.from({ length: 8 }).map((_, i) => {
                  const angle = (i * 45 * Math.PI) / 180;
                  const x = 500 + 220 * Math.cos(angle);
                  const y = 500 + 220 * Math.sin(angle);
                  return <line key={i} x1={500} y1={500} x2={x} y2={y} />;
                })}
              </g>
              {/* Dots on inner ring */}
              {Array.from({ length: 24 }).map((_, i) => {
                const angle = (i * 15 * Math.PI) / 180;
                const cx = 500 + 300 * Math.cos(angle);
                const cy = 500 + 300 * Math.sin(angle);
                return <circle key={i} cx={cx} cy={cy} r="2" fill="#c5a26f" opacity="0.15" />;
              })}
            </svg>
          </div>

          {/* Counter-rotating inner pattern */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90vh] h-[90vh] animate-dial-spin-reverse">
            <svg viewBox="0 0 1000 1000" className="w-full h-full opacity-[0.015]">
              <circle cx="500" cy="500" r="400" stroke="#ffffff" strokeWidth="0.3" fill="none" strokeDasharray="10 20" />
              <circle cx="500" cy="500" r="320" stroke="#ffffff" strokeWidth="0.2" fill="none" strokeDasharray="2 8" />
              <circle cx="500" cy="500" r="250" stroke="#ffffff" strokeWidth="0.3" fill="none" />
              <circle cx="500" cy="500" r="180" stroke="#ffffff" strokeWidth="0.2" fill="none" strokeDasharray="5 15" />
              <circle cx="500" cy="500" r="100" stroke="#ffffff" strokeWidth="0.3" fill="none" />
              {/* Cross-hairs */}
              <line x1="500" y1="100" x2="500" y2="900" stroke="#ffffff" strokeWidth="0.2" opacity="0.3" />
              <line x1="100" y1="500" x2="900" y2="500" stroke="#ffffff" strokeWidth="0.2" opacity="0.3" />
            </svg>
          </div>
        </div>

        {/* Layer 2: Floating golden light orbs */}
        <div className="fixed inset-0 z-[1] pointer-events-none overflow-hidden">
          <div className="absolute w-[500px] h-[500px] rounded-full bg-gradient-radial from-[#c5a26f]/[0.04] to-transparent top-[-5%] left-[-5%] animate-float-drift" />
          <div className="absolute w-[400px] h-[400px] rounded-full bg-gradient-radial from-[#4cc9f0]/[0.03] to-transparent bottom-[-5%] right-[-5%] animate-float-drift-2" />
          <div className="absolute w-[350px] h-[350px] rounded-full bg-gradient-radial from-[#ffffff]/[0.02] to-transparent top-[40%] right-[15%] animate-float-drift" style={{ animationDelay: '-8s' }} />
          <div className="absolute w-[300px] h-[300px] rounded-full bg-gradient-radial from-[#c5a26f]/[0.03] to-transparent bottom-[20%] left-[10%] animate-float-drift-2" style={{ animationDelay: '-12s' }} />
        </div>

        {/* Layer 3: Pulsing center glow on hero */}
        <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] z-[1] pointer-events-none animate-pulse-glow">
          <div className="w-full h-full rounded-full bg-gradient-radial from-[#c5a26f]/[0.04] via-[#c5a26f]/[0.01] to-transparent" />
        </div>

        {/* Layer 4: Sweeping light ray across the page */}
        <div className="fixed inset-0 z-[1] pointer-events-none overflow-hidden">
          <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] animate-ray">
            <div className="w-full h-full" style={{
              background: 'linear-gradient(135deg, transparent 45%, rgba(197, 162, 111, 0.03) 48%, rgba(197, 162, 111, 0.06) 50%, rgba(197, 162, 111, 0.03) 52%, transparent 55%)',
            }} />
          </div>
        </div>

        {/* Layer 5: Tick-tock pulse */}
        <div className="fixed inset-0 z-[1] pointer-events-none animate-tick">
          <div className="absolute top-0 right-[20%] w-[1px] h-full bg-gradient-to-b from-transparent via-[#c5a26f]/[0.02] to-transparent" />
          <div className="absolute bottom-0 left-[30%] w-full h-[1px] bg-gradient-to-r from-transparent via-[#c5a26f]/[0.02] to-transparent" />
        </div>

        {/* Layer 6: Dynamic grid pattern background */}
        <div className="fixed inset-0 z-[1] pointer-events-none overflow-hidden opacity-[0.02]">
          <div className="absolute inset-0" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.15) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }} />
        </div>

        {/* Layer 7: Animated hexagon pattern */}
        <div className="fixed inset-0 z-[1] pointer-events-none overflow-hidden opacity-[0.015]">
          <svg className="w-full h-full" viewBox="0 0 400 400" preserveAspectRatio="none">
            <defs>
              <pattern id="hexGrid" width="60" height="51.96" patternUnits="userSpaceOnUse" patternTransform="scale(2)">
                <path d="M30 0 L60 17.32 L60 34.64 L30 51.96 L0 34.64 L0 17.32 Z" fill="none" stroke="rgba(197,162,111,0.3)" strokeWidth="0.5" />
                <path d="M30 25.98 L60 43.3 L60 60.82 L30 78.14 L0 60.82 L0 43.3 Z" fill="none" stroke="rgba(197,162,111,0.15)" strokeWidth="0.3" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hexGrid)" />
          </svg>
        </div>

        {/* Layer 8: Golden accent corner frames */}
        <div className="fixed inset-0 z-[1] pointer-events-none">
          <div className="absolute top-8 left-8 w-16 h-[1px] bg-gradient-to-r from-[#c5a26f]/[0.15] to-transparent" />
          <div className="absolute top-8 left-8 w-[1px] h-16 bg-gradient-to-b from-[#c5a26f]/[0.15] to-transparent" />
          <div className="absolute top-8 right-8 w-16 h-[1px] bg-gradient-to-l from-[#c5a26f]/[0.15] to-transparent" />
          <div className="absolute top-8 right-8 w-[1px] h-16 bg-gradient-to-b from-[#c5a26f]/[0.15] to-transparent" />
          <div className="absolute bottom-8 left-8 w-16 h-[1px] bg-gradient-to-r from-[#c5a26f]/[0.15] to-transparent" />
          <div className="absolute bottom-8 left-8 w-[1px] h-16 bg-gradient-to-t from-[#c5a26f]/[0.15] to-transparent" />
          <div className="absolute bottom-8 right-8 w-16 h-[1px] bg-gradient-to-l from-[#c5a26f]/[0.15] to-transparent" />
          <div className="absolute bottom-8 right-8 w-[1px] h-16 bg-gradient-to-t from-[#c5a26f]/[0.15] to-transparent" />
        </div>

        {/* Layer 9: Subtle vignette overlay with golden radial burst */}
        <div className="fixed inset-0 z-[2] pointer-events-none bg-gradient-radial from-transparent via-transparent to-[#050505]/[0.3]" />

        {/* Premium Fixed Navigation */}
        <nav className="fixed top-0 left-0 right-0 z-50 bg-[#050505]/80 backdrop-blur-2xl border-b border-white/[0.04]">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between h-20">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, ease: [0.21, 0.92, 0.3, 1] }}
              className="flex items-center gap-3"
            >
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                <Award className="w-4 h-4 text-[#050505]" />
              </div>
              <div>
                <div className="font-semibold tracking-[3px] text-lg">AETHER</div>
                <div className="text-[10px] text-white/50 -mt-1">LUXURY TIMEPIECES</div>
              </div>
            </motion.div>

            <div className="hidden md:flex items-center gap-8 text-sm tracking-widest">
              {[
                { label: 'JOURNEY', section: sections[1] },
                { label: 'GALLERY', section: sections[2] },
                { label: 'CUSTOMIZE', section: sections[3] },
                { label: 'MATERIALS', section: sections[4] },
                { label: 'TESTIMONIALS', section: sections[5] },
                { label: 'HERITAGE', section: sections[6] },
                { label: 'FAQ', section: sections[7] },
              ].map((item, i) => (
                <a
                  key={item.label}
                  href={`#${item.section}`}
                  className={`transition-colors duration-300 ${activeSection === i + 1 ? 'text-white' : 'text-white/50 hover:text-white/80'}`}
                >
                  {item.label}
                </a>
              ))}
              <CurrencySelector />
              <ClockWidget />
              <button
                onClick={() => setShowQuoteModal(true)}
                className="px-6 py-2.5 border border-white/70 hover:bg-white hover:text-[#050505] transition-all duration-300 text-xs tracking-[2px]"
              >
                REQUEST QUOTE
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setShowQuoteModal(true)}
              className="md:hidden px-4 py-2 border border-white/30 text-xs tracking-[2px]"
            >
              QUOTE
            </button>
          </div>
        </nav>

        {/* HERO */}
        <section id="hero" className="relative h-[100dvh] flex items-center justify-center pt-20 bg-[#050505]">
          <div className="relative z-10 text-center px-6 max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.21, 0.92, 0.3, 1], delay: 0.4 }}
            >
              <div className="inline-block px-4 py-1 text-xs tracking-[4px] border border-white/30 mb-6 backdrop-blur-sm">
                EST 2012 • SWITZERLAND
              </div>
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.21, 0.92, 0.3, 1], delay: 0.6 }}
              className="text-[64px] md:text-[92px] leading-[60px] md:leading-[82px] font-semibold tracking-[-3.2px] md:tracking-[-5.6px] mb-4"
            >
              AETHER<br />CHRONOS
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.21, 0.92, 0.3, 1], delay: 0.8 }}
              className="text-lg md:text-2xl tracking-[1.5px] text-white/70 mb-9"
            >
              Precision forged. Uncompromisingly engineered.
            </motion.p>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 1.1 }}
              onClick={() => window.scrollTo({ top: window.innerHeight * 0.92, behavior: 'smooth' })}
              className="inline-flex items-center gap-2 text-xs tracking-[3px] cursor-pointer hover:text-white/60 transition-colors group"
            >
              BEGIN THE EXPERIENCE <ChevronDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
            </motion.div>
          </div>

          <div className="fixed inset-0 z-[-3] pointer-events-none">
            <img src="/images/hero-bg.svg" alt="" className="w-full h-full object-cover opacity-40" />
          </div>
          {/* Hero golden glow */}
          <div className="fixed inset-0 z-[-2] pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] rounded-full bg-gradient-radial from-[#c5a26f]/[0.04] via-[#c5a26f]/[0.01] to-transparent" />
          </div>
          <div className="fixed inset-0 z-[-1] pointer-events-none">
            <Canvas camera={{ position: [0, 1.1, 6.2], fov: 42 }} style={{ background: 'transparent' }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}>
              <Scene scrollProgress={scrollProgress} color={selectedColor} mode={mode} mousePos={mousePos} />
            </Canvas>
          </div>

          {/* Gradient Vignette */}
          <div className="absolute inset-0 z-[2] pointer-events-none bg-gradient-to-t from-[#050505] via-transparent to-[#050505]/30" />
          <div className="absolute inset-0 z-[2] pointer-events-none bg-gradient-to-r from-[#050505]/30 via-transparent to-[#050505]/30" />

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.5 }}
            className="absolute bottom-14 text-[10px] tracking-[4px] text-white/40 z-10"
          >
            SCROLL TO DECONSTRUCT
          </motion.div>

          {/* LIMITED EDITION BADGE - Scarcity Element */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 1.8, ease: [0.21, 0.92, 0.3, 1] }}
            className="absolute bottom-28 left-1/2 -translate-x-1/2 z-10 animate-glow-pulse"
          >
            <div className="flex items-center gap-3 px-6 py-3 bg-[#050505]/90 backdrop-blur-xl border border-white/[0.08] rounded-full">
              <div className="flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-[#c5a26f]" />
                <span className="text-xs tracking-[3px] font-medium text-white">LIMITED EDITION</span>
              </div>
              <div className="w-[1px] h-6 bg-white/[0.1]" />
              <div className="flex items-center gap-1">
                <span className="text-lg font-semibold tracking-[2px] text-[#c5a26f] animate-countdown">247</span>
                <span className="text-xs tracking-[2px] text-white/60">/ 250 PIECES</span>
              </div>
              <div className="w-[1px] h-6 bg-white/[0.1]" />
              <div className="flex items-center gap-1">
                <Globe className="w-3 h-3 text-white/50" />
                <span className="text-[10px] tracking-[2px] text-white/50">WORLDWIDE</span>
              </div>
            </div>
          </motion.div>
        </section>

        {/* ─── MEDIA FEATURES STRIP ─── */}
        <div className="relative z-10 bg-[#050505]/80 border-y border-white/[0.04] py-8">
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <Reveal>
              <div className="text-center">
                <div className="text-[8px] tracking-[4px] text-white/30 mb-5">AS FEATURED IN</div>
                <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
                  {['FINANCIAL TIMES', 'VOGUE', 'GQ', 'MONOCLE', 'WALLPAPER', 'ROBB REPORT'].map((brand) => (
                    <div key={brand} className="text-xs tracking-[5px] text-white/20 font-light select-none hover:text-white/40 transition-colors duration-300">
                      {brand}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* ─── TRUST BADGES ─── */}
        <div className="relative z-10 py-12">
          <div className="max-w-5xl mx-auto px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {[
                { icon: Shield, label: 'Swiss Made', sub: 'Certificate of Origin' },
                { icon: Diamond, label: 'COSC Certified', sub: 'Chronometer Standard' },
                { icon: Award, label: '5-Year Warranty', sub: 'International Coverage' },
                { icon: Clock, label: 'Free Shipping', sub: 'Insured Worldwide' },
              ].map((item, i) => (
                <Reveal key={i} delay={i * 0.06}>
                  <div className="border border-white/[0.04] bg-white/[0.01] p-5 md:p-6 text-center group hover:border-white/[0.1] transition-all duration-500">
                    <item.icon className="w-5 h-5 mx-auto mb-3 text-white/30 group-hover:text-[#c5a26f] transition-colors duration-500" />
                    <div className="text-xs tracking-[3px] font-medium mb-1">{item.label}</div>
                    <div className="text-[9px] tracking-wider text-white/40">{item.sub}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* Scroll Journey Sections */}
        <div id="journey" className="relative z-10 max-w-5xl mx-auto px-6 lg:px-8 pt-20 pb-32">
          {/* Section 01 */}
          <Reveal>
            <div className="mb-20 pt-12">
              <div className="flex items-baseline gap-4 mb-3">
                <div className="text-xs tracking-[4px] text-white/40">01 — THE REVEAL</div>
                <div className="h-[1px] flex-1 bg-white/10" />
              </div>
              <h2 className="text-4xl md:text-6xl tracking-[-1.6px] md:tracking-[-2.2px] font-semibold mb-4">
                Crafted for the extraordinary.
              </h2>
              <p className="max-w-md text-lg md:text-xl text-white/60">
                Aerospace-grade titanium. Sapphire crystal. Swiss movement.
              </p>
            </div>
          </Reveal>

          {/* Section 02 */}
          <Reveal delay={0.15}>
            <div className="mb-20 pt-16 border-t border-white/[0.06]">
              <div className="flex items-baseline gap-4 mb-3">
                <div className="text-xs tracking-[4px] text-white/40">02 — EXPLODED VIEW</div>
                <div className="h-[1px] flex-1 bg-white/10" />
              </div>
              <h3 className="text-4xl md:text-6xl tracking-[-1.6px] md:tracking-[-2.2px] font-semibold mb-4">
                Precision Engineering
              </h3>
              <p className="text-lg md:text-xl text-white/60 max-w-lg">
                "Where Art Meets Technology."
              </p>
              <div className="mt-4 text-sm text-white/40">
                Scroll to separate the layers — outer shell, titanium chassis, and micro-movement.
              </div>
            </div>
          </Reveal>

          {/* Section 03 */}
          <Reveal delay={0.1}>
            <div className="mb-20 pt-16 border-t border-white/[0.06] grid md:grid-cols-2 gap-8 md:gap-12 items-center">
              <div>
                <div className="flex items-baseline gap-4 mb-3">
                  <div className="text-xs tracking-[4px] text-white/40">03 — MICRO DETAILS</div>
                  <div className="h-[1px] flex-1 bg-white/10" />
                </div>
                <h3 className="text-4xl md:text-6xl tracking-[-1.6px] md:tracking-[-2.2px] font-semibold mb-6">
                  Engineered for eternity.
                </h3>
                <div className="space-y-5 text-lg text-white/70">
                  <div className="flex items-start gap-3">
                    <Diamond className="w-4 h-4 mt-1 text-white/40 shrink-0" />
                    <div><span className="text-white">Aerospace Titanium</span> — 6Al-4V Grade 5</div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Zap className="w-4 h-4 mt-1 text-white/40 shrink-0" />
                    <div><span className="text-white">Carbon Fiber Core</span> — Ultra-light 18% weight reduction</div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Shield className="w-4 h-4 mt-1 text-white/40 shrink-0" />
                    <div><span className="text-white">Sapphire Crystal</span> — 9H hardness, anti-reflective coating</div>
                  </div>
                </div>
              </div>
              <RevealScale delay={0.2}>
                <div className="relative h-[260px] md:h-[320px] bg-zinc-950/50 border border-white/[0.06] overflow-hidden rounded-xl group">
                  <img src="/images/detail-movement.jpg" alt="Movement Detail" className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-6 md:p-8 text-sm">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-3 h-3 text-white/60" />
                      <span className="text-white/60 text-[10px] tracking-[2px]">THE HEART</span>
                    </div>
                    The beating heart: 28-jewel automatic caliber.
                  </div>
                </div>
              </RevealScale>
            </div>
          </Reveal>

          {/* Section 04 */}
          <Reveal>
            <div className="pt-16 border-t border-white/[0.06] text-center mb-24">
              <div className="flex items-baseline justify-center gap-4 mb-3">
                <div className="text-xs tracking-[4px] text-white/40">04 — THE CORE</div>
                <div className="h-[1px] w-12 bg-white/10" />
              </div>
              <h3 className="text-4xl md:text-6xl tracking-[-1.6px] md:tracking-[-2.2px] font-semibold mb-4 leading-tight">
                "Invisible Power.<br />Uncompromised Performance."
              </h3>
              <p className="max-w-sm mx-auto text-white/60">
                Live pulsing data pathways illuminate the architecture of the movement in real time.
              </p>
            </div>
          </Reveal>
        </div>

        {/* GALLERY */}
        <div id="gallery" className="relative z-10 py-24">
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-16">
                <div className="text-xs tracking-[4px] text-white/40 mb-3">THE GALLERY</div>
                <h2 className="text-4xl md:text-6xl tracking-[-1.6px] md:tracking-[-2.2px] font-semibold mb-4">
                  Details in focus.
                </h2>
                <div className="h-[1px] w-16 mx-auto bg-white/20" />
              </div>
            </Reveal>

            <div className="grid md:grid-cols-3 gap-4 md:gap-6">
              {[
                { src: '/images/gallery-01.svg', label: 'Precision Movement', sub: '28-jewel automatic caliber' },
                { src: '/images/gallery-02.svg', label: 'Craftsmanship', sub: 'Hand-assembled in Geneva' },
                { src: '/images/gallery-03.svg', label: 'Data Flow', sub: 'Real-time architecture' },
              ].map((item, i) => (
                <Reveal key={i} delay={i * 0.1}>
                  <div className="group relative overflow-hidden border border-white/[0.06] bg-white/[0.01]">
                    <div className="aspect-[4/3] relative overflow-hidden">
                      <img
                        src={item.src}
                        alt={item.label}
                        className="w-full h-full object-cover transition-all duration-700 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                    </div>
                    <div className="p-6 border-t border-white/[0.04]">
                      <div className="text-xs tracking-[3px] text-white/60 mb-1">{item.label}</div>
                      <div className="text-[10px] text-white/40 tracking-wider">{item.sub}</div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* Gradient Divider */}
        <div className="relative h-32 bg-gradient-to-b from-transparent to-zinc-950/50" />

        {/* INTERACTIVE CUSTOMIZER */}
        <div id="customize" className="relative z-20 bg-zinc-950/80 py-16 border-t border-white/[0.04]">
          <div className="max-w-5xl mx-auto px-6 lg:px-8">
            <Reveal>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-9">
                <div>
                  <div className="text-xs tracking-[4px] text-white/50 mb-2">05 — INTERACTIVE CUSTOMIZER</div>
                  <div className="text-4xl md:text-6xl tracking-[-1.6px] md:tracking-[-2.2px] font-semibold">Make it yours.</div>
                </div>
                <button
                  onClick={toggleMode}
                  className="flex items-center gap-3 px-6 md:px-8 py-3.5 bg-white text-[#050505] rounded-full font-medium tracking-widest text-sm hover:bg-white/90 active:scale-[0.985] transition-all"
                >
                  {mode === 'story' ? <><RotateCw className="w-4 h-4" /> FREE ORBIT</> : <><MousePointer className="w-4 h-4" /> STORY MODE</>}
                </button>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="flex flex-wrap gap-3 mb-8">
                {colorOptions.map((col) => (
                  <button
                    key={col}
                    onClick={() => handleColorChange(col)}
                    className={`px-6 md:px-9 py-3 text-sm tracking-widest border transition-all duration-300 rounded-full ${
                      selectedColor === col
                        ? 'bg-white text-black border-white shadow-[0_0_20px_-5px_rgba(255,255,255,0.2)]'
                        : 'border-white/20 hover:border-white/60'
                    }`}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="text-[10px] md:text-xs text-white/40 tracking-widest flex gap-4 items-center">
                {mode === 'story'
                  ? 'MOUSE PARALLAX — SCROLL TO ADVANCE'
                  : 'DRAG TO ORBIT • SCROLL TO ZOOM'}
              </div>
            </Reveal>
          </div>
        </div>

        {/* ─── 360° WRIST VIEW ─── */}
        <div className="relative z-10 py-24 bg-zinc-950/50 border-t border-white/[0.04]">
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-10">
                <div className="text-xs tracking-[4px] text-white/40 mb-3">06 — 360° ON THE WRIST</div>
                <h2 className="text-4xl md:text-6xl tracking-[-1.6px] md:tracking-[-2.2px] font-semibold mb-3">
                  See it in motion.
                </h2>
                <p className="text-white/60 text-sm max-w-md mx-auto">
                  Explore every angle of the Chronos — from the guilloché dial to the signed crown.
                </p>
                <div className="h-[1px] w-16 mx-auto bg-white/20 mt-5" />
              </div>
            </Reveal>

            {/* Angle Navigation */}
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {wristAngles.map((item, i) => (
                <motion.button
                  key={item.label}
                  onClick={() => { setWristAngle(i); setWristAutoRotate(false); }}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  className={`px-5 py-2.5 text-[10px] tracking-[3px] border transition-all duration-300 ${
                    !wristAutoRotate && wristAngle === i
                      ? 'bg-white text-black border-white shadow-[0_0_20px_-5px_rgba(255,255,255,0.2)]'
                      : 'border-white/20 text-white/50 hover:border-white/50 hover:text-white/80'
                  }`}
                >
                  {item.label}
                </motion.button>
              ))}
              <motion.button
                onClick={() => setWristAutoRotate(!wristAutoRotate)}
                whileTap={{ scale: 0.97 }}
                className={`px-5 py-2.5 text-[10px] tracking-[3px] border transition-all duration-300 flex items-center gap-2 ${
                  wristAutoRotate ? 'border-[#c5a26f]/50 text-[#c5a26f]' : 'border-white/20 text-white/50 hover:border-white/50'
                }`}
              >
                <RotateCw className={`w-3 h-3 ${wristAutoRotate ? 'animate-dial-spin' : ''}`} />
                AUTO
              </motion.button>
            </div>

            {/* Angle Description */}
            <div className="text-center mb-6">
              <motion.div
                key={wristAngle}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="text-[10px] tracking-[3px] text-white/40"
              >
                {wristAutoRotate ? 'Auto-rotating — sit back and admire every detail' : (wristAngles[wristAngle]?.desc ?? '')}
              </motion.div>
            </div>

            {/* 3D Wrist View Canvas */}
            <div className="relative h-[400px] md:h-[500px] border border-white/[0.06] overflow-hidden bg-[#050505]">
              <Canvas camera={{ position: [0, 0, 6.2], fov: 38 }} gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true }}>
                <WristScene color={wristWearColor} selectedAngle={wristAutoRotate ? -1 : wristAngle} isAutoRotating={wristAutoRotate} />
              </Canvas>

              {/* Angle overlay label */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-5 py-2 border border-white/[0.06]">
                <span className="text-[9px] tracking-[3px] text-white/50">
                  {wristAutoRotate ? 'AUTO-ROTATE — DRAG TO EXPLORE' : `${wristAngles[Math.max(0, wristAngle)]?.label ?? ''} VIEW — DRAG TO ROTATE`}
                </span>
              </div>

              {/* Color switcher overlay */}
              <div className="absolute top-4 right-4 flex gap-2">
                {['Matte Titanium', 'Deep Carbon', 'Royal Gold'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setWristWearColor(c)}
                    className={`w-6 h-6 rounded-full border-2 transition-all duration-300 ${
                      wristWearColor === c ? 'border-white scale-110' : 'border-white/20 hover:border-white/60'
                    }`}
                    style={{
                      backgroundColor: c === 'Matte Titanium' ? '#3a3a40' : c === 'Deep Carbon' ? '#1a1a1f' : '#c5a26f',
                    }}
                    title={c}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* MATERIALS SHOWCASE */}
        <div id="materials" className="relative z-10 py-24">
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-16">
                <div className="text-xs tracking-[4px] text-white/40 mb-3">THE MATERIALS</div>
                <h2 className="text-4xl md:text-6xl tracking-[-1.6px] md:tracking-[-2.2px] font-semibold mb-4">
                  Only the finest.
                </h2>
                <div className="h-[1px] w-16 mx-auto bg-white/20" />
              </div>
            </Reveal>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                { src: '/images/material-titanium.svg', title: 'Titanium', desc: 'Aerospace-grade 6Al-4V Grade 5 titanium. 40% lighter than steel, uncompromising in strength.', stat: 'Grade 5' },
                { src: '/images/material-carbon.svg', title: 'Carbon Fiber', desc: 'Forged carbon core with 18% weight reduction. Diamond weave structure for maximum durability.', stat: '18% Lighter' },
                { src: '/images/material-sapphire.svg', title: 'Sapphire', desc: '9H hardness sapphire crystal with dual anti-reflective coating. Nearly scratch-proof.', stat: '9H Hardness' },
              ].map((item, i) => (
                <Reveal key={i} delay={i * 0.1}>
                  <div className="group border border-white/[0.06] bg-white/[0.01] overflow-hidden">
                    <div className="aspect-square relative overflow-hidden">
                      <img
                        src={item.src}
                        alt={item.title}
                        className="w-full h-full object-cover transition-all duration-700 group-hover:scale-[1.05]"
                      />
                      <div className="absolute top-4 right-4 bg-white/10 backdrop-blur-md px-3 py-1">
                        <span className="text-[10px] tracking-[2px] text-white/80">{item.stat}</span>
                      </div>
                    </div>
                    <div className="p-6 border-t border-white/[0.04]">
                      <h3 className="text-lg font-semibold tracking-tight mb-2">{item.title}</h3>
                      <p className="text-sm text-white/60 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* ─── TRUST STATISTICS COUNTER ─── */}
        <div className="relative z-10 py-20 border-t border-white/[0.04]">
          <div className="max-w-5xl mx-auto px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-12">
              {[
                { icon: Users, value: '1,400+', label: 'Discerning Clients', sub: 'Across 32 Countries' },
                { icon: Award, value: '47', label: 'Industry Awards', sub: 'Watchmaking & Design' },
                { icon: Clock, value: '14,600+', label: 'Hours of Craftsmanship', sub: 'Per Timepiece' },
                { icon: Shield, value: '100%', label: 'Client Satisfaction', sub: 'Verified Reviews' },
              ].map((item, i) => (
                <Reveal key={i} delay={i * 0.08}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: i * 0.1 }}
                    className="text-center group"
                  >
                    <div className="relative inline-flex mb-4">
                      <div className="absolute inset-0 bg-[#c5a26f]/[0.05] rounded-full blur-xl group-hover:bg-[#c5a26f]/[0.1] transition-all duration-500" />
                      <item.icon className="relative w-6 h-6 text-[#c5a26f]/70 group-hover:text-[#c5a26f] transition-colors duration-500" />
                    </div>
                    <div className="text-3xl md:text-5xl font-semibold tracking-[-1px] mb-1 text-white">{item.value}</div>
                    <div className="text-xs tracking-[3px] font-medium text-white/70 mb-0.5">{item.label}</div>
                    <div className="text-[10px] tracking-wider text-white/40">{item.sub}</div>
                  </motion.div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* ─── AWARDS & RECOGNITION ─── */}
        <div className="relative z-10 py-24 border-t border-white/[0.04]">
          <div className="max-w-5xl mx-auto px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-14">
                <div className="text-xs tracking-[4px] text-white/40 mb-3">AWARDS & RECOGNITION</div>
                <h2 className="text-4xl md:text-5xl tracking-[-1.6px] font-semibold mb-4 leading-tight">
                  Globally celebrated.
                </h2>
                <div className="h-[1px] w-16 mx-auto bg-white/20" />
              </div>
            </Reveal>

            <div className="grid md:grid-cols-3 gap-5">
              {[
                { icon: Medal, year: '2023', title: 'Geneva Watchmaking Grand Prix', desc: 'Best Innovative Design — Chronos Series', color: '#c5a26f' },
                { icon: Diamond, year: '2022', title: 'Red Dot Design Award', desc: 'Best Product Design — Luxury Category', color: '#e8d5b7' },
                { icon: Award, year: '2024', title: 'Swiss Quality Certification', desc: 'COSC Chronometer & ISO 3159 Certified', color: '#a8c5e0' },
              ].map((item, i) => (
                <Reveal key={i} delay={i * 0.1}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="group border border-white/[0.06] bg-white/[0.02] p-8 hover:bg-white/[0.04] hover:border-white/[0.12] transition-all duration-500"
                  >
                    <div className="flex items-center gap-4 mb-5">
                      <div className="w-12 h-12 rounded-full border border-white/[0.06] flex items-center justify-center">
                        <item.icon className="w-5 h-5 text-white/60 group-hover:text-[#c5a26f] transition-colors duration-500" />
                      </div>
                      <div>
                        <div className="text-[10px] tracking-[3px] text-white/40">{item.year}</div>
                        <div className="text-xs tracking-[2px] text-white/80 font-medium">{item.title}</div>
                      </div>
                    </div>
                    <div className="text-sm text-white/50 leading-relaxed">{item.desc}</div>
                  </motion.div>
                </Reveal>
              ))}
            </div>

            {/* Marquee Press Mentions */}
            <div className="mt-14 overflow-hidden border-t border-white/[0.04] pt-8">
              <div className="text-[8px] tracking-[4px] text-white/25 text-center mb-5">AS SEEN IN PRESTIGE PUBLICATIONS</div>
              <div className="relative overflow-hidden whitespace-nowrap">
                <div className="inline-flex animate-marquee gap-16">
                  {[...Array(2)].map((_, idx) => (
                    <React.Fragment key={idx}>
                      {['FORBES', 'THE NEW YORK TIMES', 'WIRED', 'FINANCIAL TIMES', 'GQ', 'VOGUE', 'MONOCLE', 'WALLPAPER*', 'ROBB REPORT', 'VANITY FAIR', 'BLOOMBERG', 'THE TIMES'].map((pub, j) => (
                        <span key={`${idx}-${j}`} className="text-xs tracking-[6px] text-white/25 font-light select-none">
                          {pub}
                        </span>
                      ))}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── COMPARISON / WHY AETHER ─── */}
        <div className="relative z-10 py-24 border-t border-white/[0.04]">
          <div className="max-w-5xl mx-auto px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-14">
                <div className="text-xs tracking-[4px] text-white/40 mb-3">WHY AETHER</div>
                <h2 className="text-4xl md:text-5xl tracking-[-1.6px] font-semibold mb-4 leading-tight">
                  Engineered beyond comparison.
                </h2>
                <div className="h-[1px] w-16 mx-auto bg-white/20" />
              </div>
            </Reveal>

            <div className="grid md:grid-cols-2 gap-6">
              {[
                { icon: CheckCircle, title: 'In-House Movement', desc: 'Every Aether caliber is designed, assembled, and regulated in-house. Not a single component is outsourced.', highlight: true },
                { icon: CheckCircle, title: 'Aerospace Materials', desc: '6Al-4V Grade 5 titanium and forged carbon fiber — materials born from aviation and Formula 1.', highlight: true },
                { icon: CheckCircle, title: 'Personalisation Depth', desc: 'From dial colour to rotor engraving — over 1,200 possible configurations per timepiece.', highlight: true },
                { icon: CheckCircle, title: 'Investment Value', desc: 'Limited production runs with 22% average annual appreciation across our collection.', highlight: true },
              ].map((item, i) => (
                <Reveal key={i} delay={i * 0.08}>
                  <motion.div
                    whileHover={{ x: 3 }}
                    className={`flex items-start gap-4 p-6 border transition-all duration-400 ${
                      item.highlight ? 'border-[#c5a26f]/[0.15] bg-[#c5a26f]/[0.02]' : 'border-white/[0.04] bg-white/[0.01]'
                    } hover:border-[#c5a26f]/[0.25]`}
                  >
                    <div className={`mt-0.5 p-1.5 rounded-full ${item.highlight ? 'bg-[#c5a26f]/[0.1]' : 'bg-white/[0.03]'}`}>
                      <item.icon className={`w-4 h-4 ${item.highlight ? 'text-[#c5a26f]' : 'text-white/50'}`} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm tracking-[2px] font-medium mb-1.5">{item.title}</div>
                      <div className="text-sm text-white/50 leading-relaxed">{item.desc}</div>
                    </div>
                  </motion.div>
                </Reveal>
              ))}
            </div>

            {/* Quick comparison stats */}
            <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: 'Power Reserve', value: '72h', vs: 'Industry Avg: 42h' },
                { label: 'Water Resistance', value: '300m', vs: 'Industry Avg: 100m' },
                { label: 'Case Material', value: 'Titanium', vs: 'Industry Avg: Steel' },
                { label: 'Warranty', value: '5 Years', vs: 'Industry Avg: 2 Years' },
              ].map((item, i) => (
                <Reveal key={i} delay={i * 0.06}>
                  <div className="border border-white/[0.04] p-4 text-center hover:border-white/[0.1] transition-all duration-300">
                    <div className="text-[10px] tracking-[3px] text-white/40 mb-1">{item.label}</div>
                    <div className="text-xl md:text-2xl font-semibold tracking-[-0.5px] text-[#c5a26f] mb-0.5">{item.value}</div>
                    <div className="text-[8px] tracking-[2px] text-white/30">{item.vs}</div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* ─── CRAFTSMANSHIP PROCESS ─── */}
        <div className="relative z-10 py-24 border-t border-white/[0.04]">
          <div className="max-w-5xl mx-auto px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-16">
                <div className="text-xs tracking-[4px] text-white/40 mb-3">THE CRAFTSMANSHIP</div>
                <h2 className="text-4xl md:text-5xl tracking-[-1.6px] font-semibold mb-4 leading-tight">
                  684 hours. One timepiece.
                </h2>
                <p className="text-white/60 text-sm max-w-md mx-auto">
                  Every Aether Chronos passes through six stages of handcraft, totaling 684 hours of human artistry.
                </p>
                <div className="h-[1px] w-16 mx-auto bg-white/20 mt-6" />
              </div>
            </Reveal>

            <div className="relative">
              {/* Central vertical line */}
              <div className="absolute left-5 md:left-1/2 top-0 bottom-0 w-[1px] bg-gradient-to-b from-white/10 via-white/5 to-transparent" />

              {craftSteps.map((item, i) => (
                <Reveal key={i} delay={i * 0.1}>
                  <motion.div
                    initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, delay: i * 0.1 }}
                    className={`relative flex items-start gap-6 mb-12 md:mb-14 ${
                      i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'
                    }`}
                  >
                    {/* Step indicator dot */}
                    <div className="absolute left-5 md:left-1/2 w-3 h-3 -translate-x-1/2 bg-[#c5a26f] rounded-full z-10 mt-2 shadow-[0_0_12px_-2px_rgba(197,162,111,0.4)]" />

                    {/* Content */}
                    <div className={`ml-14 md:ml-0 md:w-1/2 ${i % 2 === 0 ? 'md:pr-14 md:text-right' : 'md:pl-14'}`}>
                      <div className="inline-block px-3 py-1 text-[8px] tracking-[3px] border border-white/[0.08] text-white/50 mb-3 bg-white/[0.02]">
                        {item.time}
                      </div>
                      <div className="text-3xl md:text-4xl font-bold tracking-[-1px] text-white/10 mb-1 select-none">
                        {item.step}
                      </div>
                      <h3 className="text-lg md:text-xl font-semibold tracking-tight mb-2">{item.title}</h3>
                      <p className="text-sm text-white/50 leading-relaxed">{item.desc}</p>
                    </div>

                    {/* Empty space for the other side */}
                    <div className="hidden md:block md:w-1/2" />
                  </motion.div>
                </Reveal>
              ))}
            </div>

            {/* Total hours callout */}
            <Reveal delay={0.3}>
              <motion.div
                whileHover={{ scale: 1.02 }}
                className="mt-8 text-center p-8 border border-white/[0.06] bg-gradient-to-b from-white/[0.02] to-transparent"
              >
                <div className="text-3xl md:text-5xl font-semibold tracking-[-1px] text-[#c5a26f]">684</div>
                <div className="text-xs tracking-[4px] text-white/50 mt-1">TOTAL HOURS OF CRAFTSMANSHIP</div>
                <div className="mt-3 text-[10px] text-white/30 tracking-wider">Per Aether Chronos Timepiece</div>
              </motion.div>
            </Reveal>
          </div>
        </div>

        {/* ─── FOUNDER'S VISION ─── */}
        <div className="relative z-10 py-24 border-t border-white/[0.04]">
          <div className="max-w-4xl mx-auto px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-12">
                <div className="text-xs tracking-[4px] text-white/40 mb-3">THE FOUNDER'S VISION</div>
                <h2 className="text-4xl md:text-5xl tracking-[-1.6px] font-semibold mb-6 leading-tight">
                  "A watch should do more than tell time.<br />It should tell your story."
                </h2>
                <div className="max-w-2xl mx-auto space-y-4 text-sm md:text-base text-white/60 leading-relaxed">
                  <p>
                    Pierre Dubois founded Aether in 2012 with a singular belief: that a luxury timepiece should be 
                    as unique as the individual who wears it. Trained in the vallées of Switzerland and inspired 
                    by the precision of aerospace engineering, he set out to create watches that bridge heritage 
                    and innovation.
                  </p>
                  <p>
                    Every Aether Chronos is built to order. Each component — from the titanium case to the 
                    hand-finished movement — is selected, assembled, and calibrated to your specifications. 
                    This is not mass production. This is horological artistry.
                  </p>
                </div>
                <div className="mt-8 inline-flex items-center gap-2 text-[10px] tracking-[3px] text-white/40">
                  <span className="w-6 h-[1px] bg-white/20" />
                  PIERRE DUBOIS — FOUNDER & MASTER WATCHMAKER
                  <span className="w-6 h-[1px] bg-white/20" />
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* Ambiance Section */}
        <div className="relative z-10 py-24 overflow-hidden">
          <div className="absolute inset-0">
            <img src="/images/ambiance.svg" alt="" className="w-full h-full object-cover opacity-60" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-transparent to-[#050505]" />
          </div>
          <div className="relative max-w-3xl mx-auto text-center px-6 lg:px-8">
            <Reveal>
              <div className="text-xs tracking-[4px] text-white/50 mb-3">WHERE IT ALL COMES TOGETHER</div>
              <h2 className="text-4xl md:text-5xl tracking-[-1.6px] font-semibold mb-4 leading-tight">
                Geneva.<br />The birthplace of precision.
              </h2>
              <p className="text-white/60 max-w-md mx-auto">
                Every Aether timepiece is conceived, engineered, and hand-assembled in our atelier overlooking Lac Léman.
              </p>
            </Reveal>
          </div>
        </div>

        {/* Gradient Divider */}
        <div className="relative h-32 bg-gradient-to-b from-zinc-950/80 to-transparent" />

        {/* TESTIMONIALS */}
        <div id="testimonials" className="relative z-10 py-24">
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-16">
                <div className="text-xs tracking-[4px] text-white/40 mb-3">CLIENT TESTIMONIALS</div>
                <h2 className="text-4xl md:text-6xl tracking-[-1.6px] md:tracking-[-2.2px] font-semibold mb-4">
                  Trusted by discerning collectors.
                </h2>
                <div className="h-[1px] w-16 mx-auto bg-white/20" />
              </div>
            </Reveal>

            <div className="grid md:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                <Reveal key={i} delay={i * 0.1}>
                  <div className="border border-white/[0.06] p-8 bg-white/[0.02] hover:bg-white/[0.04] transition-all duration-500 group h-full flex flex-col">
                    <div className="flex items-center gap-3 mb-5">
                      <img src={t.avatar} alt={t.name} className="w-10 h-10 rounded-full border border-white/[0.06]" />
                      <div>
                        <div className="text-sm font-medium tracking-wide">{t.name}</div>
                        <div className="text-[10px] text-white/40 tracking-wider">{t.location}</div>
                      </div>
                    </div>
                    <div className="flex mb-3">
                      {[...Array(t.rating)].map((_, s) => (
                        <Star key={s} className="w-3 h-3 text-white/60 fill-white/60" />
                      ))}
                    </div>
                    <Quote className="w-5 h-5 text-white/15 mb-3" />
                    <p className="text-sm text-white/70 leading-relaxed mb-6 flex-1">
                      "{t.quote}"
                    </p>
                    <div className="border-t border-white/[0.06] pt-4">
                      <div className="text-[10px] text-white/40 tracking-wider">{t.role}</div>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* Gradient Divider */}
        <div className="relative h-32 bg-gradient-to-b from-transparent to-zinc-950/30" />

        {/* CRAFTSMANSHIP TIMELINE */}
        <div id="timeline" className="relative z-10 py-24 bg-zinc-950/30">
          <div className="max-w-5xl mx-auto px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-16">
                <div className="text-xs tracking-[4px] text-white/40 mb-3">OUR HERITAGE</div>
                <h2 className="text-4xl md:text-6xl tracking-[-1.6px] md:tracking-[-2.2px] font-semibold mb-4">
                  A decade of mastery.
                </h2>
                <div className="h-[1px] w-16 mx-auto bg-white/20" />
              </div>
            </Reveal>

            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-[1px] bg-gradient-to-b from-white/20 via-white/10 to-transparent" />

              {timeline.map((item, i) => (
                <Reveal key={i} delay={i * 0.12}>
                  <div className={`relative flex flex-col md:flex-row items-start gap-6 md:gap-0 mb-12 md:mb-16 ${i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
                    {/* Dot */}
                    <div className="absolute left-4 md:left-1/2 w-3 h-3 -translate-x-1/2 bg-white rounded-full border-2 border-[#050505] z-10 mt-1.5" />

                    {/* Content */}
                    <div className={`ml-12 md:ml-0 md:w-1/2 ${i % 2 === 0 ? 'md:pr-16 md:text-right' : 'md:pl-16'}`}>
                      <div className="text-[10px] tracking-[4px] text-white/40 mb-2">{item.year}</div>
                      <h3 className="text-xl md:text-2xl font-semibold tracking-tight mb-2">{item.title}</h3>
                      <p className="text-sm text-white/60 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* ─── VIP LEAD MAGNET ─── */}
        <div className="relative z-10 py-24 bg-zinc-950/50 border-t border-white/[0.04]">
          <div className="max-w-4xl mx-auto px-6 lg:px-8">
            <div className="relative overflow-hidden border border-white/[0.06] bg-gradient-to-br from-[#0a0a0a] via-[#0f0a06] to-[#050505]">
              {/* Decorative golden corner */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-radial from-[#c5a26f]/[0.08] to-transparent" />
              <div className="absolute bottom-0 left-0 w-40 h-40 bg-gradient-radial from-[#c5a26f]/[0.05] to-transparent" />

              <div className="relative grid md:grid-cols-5 gap-8 p-8 md:p-12">
                <div className="md:col-span-3">
                  <Reveal>
                    <div className="flex items-center gap-3 mb-4">
                      <Crown className="w-5 h-5 text-[#c5a26f]" />
                      <span className="text-[10px] tracking-[4px] text-white/40">VIP ACCESS</span>
                    </div>
                    <h3 className="text-3xl md:text-4xl tracking-[-1.2px] font-semibold mb-3 leading-tight">
                      The Aether Private Collection
                    </h3>
                    <p className="text-sm md:text-base text-white/60 leading-relaxed mb-6 max-w-md">
                      Download our exclusive digital folio — complete with movement blueprints, 
                      material science insights, and a personal invitation to our Geneva atelier.
                    </p>
                    <form onSubmit={(e) => { e.preventDefault(); alert('Check your inbox for your Private Collection folio.'); }} className="flex flex-col sm:flex-row gap-3 max-w-md">
                      <input
                        type="email"
                        required
                        placeholder="YOUR EMAIL"
                        className="flex-1 bg-black/50 border border-white/20 py-3.5 px-5 text-sm tracking-wider placeholder:text-white/40 focus:outline-none focus:border-[#c5a26f] transition-colors"
                      />
                      <button
                        type="submit"
                        className="px-7 py-3.5 bg-[#c5a26f] text-black text-xs tracking-[3px] font-semibold hover:bg-[#d4b37f] active:scale-[0.98] transition-all whitespace-nowrap flex items-center gap-2"
                      >
                        ACCESS FOLIO <Send className="w-3 h-3" />
                      </button>
                    </form>
                    <div className="mt-3 flex items-center gap-2 text-[9px] tracking-wider text-white/30">
                      <Lock className="w-3 h-3" />
                      Your data is protected. No spam. Unsubscribe anytime.
                    </div>
                  </Reveal>
                </div>

                <div className="hidden md:flex md:col-span-2 items-center justify-center">
                  <Reveal delay={0.2}>
                    <div className="text-center p-6 border border-white/[0.04] bg-white/[0.01] rounded-lg">
                      <div className="text-[10px] tracking-[3px] text-white/40 mb-3">INCLUDED IN YOUR FOLIO</div>
                      <div className="space-y-2 text-left">
                        {['Movement Caliber A1 Blueprint', 'Material Science Whitepaper', 'Atelier Virtual Tour Access', 'Private Viewing Invitation'].map((item, i) => (
                          <div key={i} className="flex items-center gap-2 text-xs text-white/60">
                            <CheckCircle className="w-3 h-3 text-[#c5a26f]/70" />
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                  </Reveal>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── FAQ ─── */}
        <div id="faq" className="relative z-10 py-24">
          <div className="max-w-3xl mx-auto px-6 lg:px-8">
            <Reveal>
              <div className="text-center mb-12">
                <div className="text-xs tracking-[4px] text-white/40 mb-3">COMMON QUESTIONS</div>
                <h2 className="text-4xl md:text-5xl tracking-[-1.6px] font-semibold mb-4">Clarity in every detail.</h2>
                <div className="h-[1px] w-16 mx-auto bg-white/20" />
              </div>
            </Reveal>
            <div className="space-y-3">
              {[
                { q: 'How long does delivery take?', a: 'Each Aether Chronos is built to order. Production requires 8–12 weeks, followed by insured global shipping (3–5 business days).' },
                { q: 'Can I customise the movement or dial?', a: 'Our bespoke program allows for custom dial colours, hand-finishing options, and engraved rotor personalisation. Contact our concierge for details.' },
                { q: 'What is your return policy?', a: 'We offer a 14-day satisfaction guarantee. Every timepiece is inspected and certified before shipment.' },
                { q: 'Do you offer payment plans?', a: 'Yes. We partner with trusted financing providers to offer 0% APR over 12 months for qualified clients.' },
                { q: 'How is the warranty handled?', a: 'Every Aether Chronos includes a 5-year international warranty with complimentary servicing at our Geneva atelier.' },
              ].map((item, i) => (
                <Reveal key={i} delay={i * 0.06}>
                  <details className="group border border-white/[0.04] bg-white/[0.01] open:border-white/[0.1] transition-all duration-300">
                    <summary className="flex items-center justify-between px-6 py-5 cursor-pointer text-sm tracking-wide list-none">
                      {item.q}
                      <ChevronDown className="w-3 h-3 text-white/30 group-open:rotate-180 transition-transform duration-300" />
                    </summary>
                    <div className="px-6 pb-5 text-sm text-white/50 leading-relaxed border-t border-white/[0.04] pt-4">
                      {item.a}
                    </div>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </div>

        {/* ─── ENHANCED FINAL CTA ─── */}
        <div className="relative z-10 py-24 border-t border-white/[0.04]">
          <div className="max-w-3xl mx-auto px-6 lg:px-8 text-center">
            <Reveal>
              <div className="inline-block px-4 py-1.5 text-[10px] tracking-[4px] border border-[#c5a26f]/[0.3] mb-6 text-[#c5a26f]/80">
                250 PIECES WORLDWIDE — RESERVE YOURS
              </div>
              <h2 className="text-4xl md:text-6xl tracking-[-1.6px] md:tracking-[-2.2px] font-semibold mb-4 leading-tight">
                The Chronos awaits.
              </h2>
              <p className="text-lg text-white/60 mb-8 max-w-lg mx-auto">
                Begin your bespoke journey. Our master watchmakers will craft a timepiece as unique as your story.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowQuoteModal(true)}
                  className="px-10 py-4 bg-[#c5a26f] text-black text-sm tracking-[3px] font-semibold hover:bg-[#d4b37f] transition-all flex items-center gap-3"
                >
                  REQUEST PRIVATE QUOTE <ArrowRight className="w-4 h-4" />
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => document.getElementById('customize')?.scrollIntoView({ behavior: 'smooth' })}
                  className="px-10 py-4 border border-white/30 text-white text-sm tracking-[3px] hover:bg-white/10 transition-all"
                >
                  CONFIGURE YOURS
                </motion.button>
              </div>
              <div className="mt-8 flex items-center justify-center gap-6 text-[10px] tracking-[2px] text-white/30">
                <div className="flex items-center gap-1.5"><ShieldIcon className="w-3 h-3" /> SECURE CHECKOUT</div>
                <div className="flex items-center gap-1.5"><Clock className="w-3 h-3" /> 8–12 WEEK CRAFT</div>
                <div className="flex items-center gap-1.5"><Globe className="w-3 h-3" /> INSURED SHIPPING</div>
              </div>
            </Reveal>
          </div>
        </div>

        {/* ─── NEWSLETTER ─── */}
        <div className="relative z-10 py-16 border-t border-white/[0.04]">
          <div className="max-w-2xl mx-auto px-6 lg:px-8 text-center">
            <Reveal>
              <div className="text-xs tracking-[4px] text-white/40 mb-3">THE AETHER GAZETTE</div>
              <h3 className="text-2xl md:text-3xl tracking-[-1px] font-semibold mb-2">Join the inner circle.</h3>
              <p className="text-sm text-white/60 mb-6 max-w-sm mx-auto">
                Exclusive previews, private sale access, and behind-the-scenes stories from our Geneva atelier.
              </p>
              <form onSubmit={(e) => { e.preventDefault(); alert('Thank you for subscribing. You will receive our next dispatch.'); }} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  required
                  placeholder="YOUR EMAIL"
                  className="flex-1 bg-transparent border border-white/20 py-3.5 px-5 text-sm tracking-wider placeholder:text-white/30 focus:outline-none focus:border-white/60 transition-colors"
                />
                <button
                  type="submit"
                  className="px-8 py-3.5 bg-white text-black text-xs tracking-[3px] font-medium hover:bg-white/90 active:scale-[0.98] transition-all"
                >
                  SUBSCRIBE
                </button>
              </form>
              <div className="mt-4 text-[9px] tracking-wider text-white/30">
                No spam. Unsubscribe anytime. — 1,200+ subscribers
              </div>
            </Reveal>
          </div>
        </div>

        {/* Gradient Dividers */}
        <div className="relative h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mx-6 lg:mx-12" />
        <div className="relative h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mx-6 lg:mx-12" />

        {/* Social Proof Feed */}
        <SocialProofToast />

        {/* Floating sticky CTA bar - appears on scroll */}
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={scrollProgress > 0.15 ? { y: 0, opacity: 1 } : { y: 80, opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.21, 0.92, 0.3, 1] }}
          className="fixed bottom-0 inset-x-0 z-50 bg-[#050505]/90 backdrop-blur-2xl border-t border-white/[0.04] px-4 py-3 md:py-4 md:px-6 transition-all duration-500"
        >
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Crown className="w-4 h-4 text-[#c5a26f]" />
                <span className="text-xs tracking-[2px] text-white/70">LIMITED EDITION</span>
              </div>
              <div className="flex items-center gap-1 text-sm">
                <span className="text-[#c5a26f] font-semibold animate-countdown">247</span>
                <span className="text-[10px] text-white/40">/ 250 REMAINING</span>
              </div>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={() => document.getElementById('customize')?.scrollIntoView({ behavior: 'smooth' })}
                className="text-[10px] tracking-[3px] text-white/50 hover:text-white transition-colors px-4 sm:px-6 py-2.5 border border-white/10 hover:border-white/30"
              >
                EXPLORE
              </button>
              <button
                onClick={() => setShowQuoteModal(true)}
                className="flex-1 sm:flex-none px-6 sm:px-8 py-2.5 bg-[#c5a26f] text-black text-xs tracking-[3px] font-semibold hover:bg-[#d4b37f] transition-all"
              >
                REQUEST QUOTE
              </button>
            </div>
          </div>
        </motion.div>

        {/* FOOTER */}
        <footer className="py-12 text-center">
          <div className="max-w-5xl mx-auto px-6 lg:px-8">
            <div className="flex flex-col items-center gap-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
                  <Award className="w-3 h-3 text-white/60" />
                </div>
                <div className="font-semibold tracking-[3px] text-sm">AETHER</div>
              </div>
              <div className="flex gap-8 text-[10px] tracking-[3px] text-white/40">
                <span>GENEVA</span>
                <span>ZÜRICH</span>
                <span>MILAN</span>
                <span>SINGAPORE</span>
              </div>
            </div>
            <div className="text-[10px] tracking-[2px] text-white/30">
              © AETHER 2025 — HANDCRAFTED IN GENEVA
            </div>
          </div>
        </footer>

        {/* Quote Modal */}
        <AnimatePresence>
          {showQuoteModal && (
            <div className="fixed inset-0 bg-black/95 z-[70] flex items-center justify-center p-4 md:p-6" onClick={() => setShowQuoteModal(false)}>
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 10 }}
                transition={{ ease: [0.21, 0.92, 0.3, 1] }}
                onClick={e => e.stopPropagation()}
                className="bg-zinc-950 w-full max-w-lg border border-white/[0.06] p-8 md:p-12 relative"
              >
                <button onClick={() => setShowQuoteModal(false)} className="absolute top-6 right-6 text-white/40 hover:text-white transition-colors">
                  <X className="w-5 h-5" />
                </button>

                {!submitted ? (
                  <>
                    <div className="text-3xl md:text-4xl tracking-[-1.2px] font-semibold mb-2">Request a Private Quote</div>
                    <div className="text-sm text-white/60 mb-8">Our concierge will respond within four hours.</div>

                    <form onSubmit={handleQuoteSubmit} className="space-y-4">
                      <input
                        type="text"
                        placeholder="FULL NAME"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        required
                        className="bg-transparent border border-white/20 w-full py-4 px-5 text-sm placeholder:text-white/40 focus:outline-none focus:border-white/60 transition-colors"
                      />
                      <input
                        type="text"
                        placeholder="COMPANY / ORGANIZATION"
                        value={formData.company}
                        onChange={(e) => setFormData({...formData, company: e.target.value})}
                        className="bg-transparent border border-white/20 w-full py-4 px-5 text-sm placeholder:text-white/40 focus:outline-none focus:border-white/60 transition-colors"
                      />
                      <input
                        type="email"
                        placeholder="WORK EMAIL"
                        value={formData.email}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        required
                        className="bg-transparent border border-white/20 w-full py-4 px-5 text-sm placeholder:text-white/40 focus:outline-none focus:border-white/60 transition-colors"
                      />
                      <textarea
                        placeholder="MESSAGE OR REQUIREMENTS"
                        value={formData.message}
                        onChange={(e) => setFormData({...formData, message: e.target.value})}
                        rows={3}
                        className="bg-transparent border border-white/20 w-full py-4 px-5 text-sm placeholder:text-white/40 focus:outline-none focus:border-white/60 transition-colors resize-y"
                      />

                      <button
                        type="submit"
                        className="mt-4 w-full py-4 bg-white text-black font-medium tracking-[2px] text-sm hover:bg-white/90 active:scale-[0.985] transition-all"
                      >
                        SUBMIT REQUEST
                      </button>
                    </form>
                  </>
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="h-64 flex flex-col justify-center items-center text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                      className="w-16 h-16 rounded-full border border-white/30 flex items-center justify-center mb-4"
                    >
                      <Award className="w-6 h-6" />
                    </motion.div>
                    <div className="text-2xl tracking-tight font-semibold mb-2">Thank You</div>
                    <div className="text-sm text-white/60">Connecting you to our private sales team...</div>
                  </motion.div>
                )}
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
