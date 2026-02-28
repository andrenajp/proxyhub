"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

// Floating badge component with parallax
function FloatingBadge({
  children,
  className = "",
  delay = 0,
  offsetX = 0,
  offsetY = 0,
  mousePos,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  offsetX?: number;
  offsetY?: number;
  mousePos: { x: number; y: number };
}) {
  const parallaxX = mousePos.x * 15 + offsetX;
  const parallaxY = mousePos.y * 10 + offsetY;

  return (
    <div
      className={`absolute opacity-0 animate-badge-float ${className}`}
      style={{
        transform: `translate(${parallaxX}px, ${parallaxY}px)`,
        animationDelay: `${delay}ms`,
        animationFillMode: "forwards",
        transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {children}
    </div>
  );
}

// 3D Proxy node component
function ProxyNode({
  x,
  y,
  z,
  size = 8,
  color = "accent",
  pulse = false,
  delay = 0,
}: {
  x: number;
  y: number;
  z: number;
  size?: number;
  color?: "accent" | "secondary" | "pure";
  pulse?: boolean;
  delay?: number;
}) {
  const colorMap = {
    accent: "var(--color-accent)",
    secondary: "var(--color-secondary)",
    pure: "var(--color-pure)",
  };

  return (
    <div
      className="absolute rounded-full opacity-0"
      style={{
        width: size,
        height: size,
        left: `calc(50% + ${x}px)`,
        top: `calc(50% + ${y}px)`,
        transform: `translateZ(${z}px)`,
        background: colorMap[color],
        boxShadow: `0 0 ${size * 2}px ${colorMap[color]}`,
        animation: `node-appear 0.6s var(--ease-out-expo) ${delay}ms forwards${pulse ? `, node-pulse 3s ease-in-out ${delay + 600}ms infinite` : ""}`,
      }}
    />
  );
}

// Connection line between nodes
function ConnectionLine({
  x1,
  y1,
  x2,
  y2,
  delay = 0,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  delay?: number;
}) {
  const length = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
  const angle = Math.atan2(y2 - y1, x2 - x1) * (180 / Math.PI);

  return (
    <div
      className="absolute origin-left"
      style={{
        left: `calc(50% + ${x1}px)`,
        top: `calc(50% + ${y1}px)`,
        width: length,
        height: 1,
        background: `linear-gradient(90deg, var(--color-accent) 0%, transparent 100%)`,
        transform: `rotate(${angle}deg)`,
        opacity: 0,
        animation: `line-draw 0.8s var(--ease-out-expo) ${delay}ms forwards`,
      }}
    />
  );
}

export default function HomePage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [scrollY, setScrollY] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true);

    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    const handleMouseMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      const { innerWidth, innerHeight } = window;
      setMousePos({
        x: (clientX / innerWidth - 0.5) * 2,
        y: (clientY / innerHeight - 0.5) * 2,
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  // 3D rotation based on mouse
  const rotateX = mousePos.y * 8;
  const rotateY = mousePos.x * 12;

  // Generate proxy network nodes
  const networkNodes = [
    // Central cluster
    { x: 0, y: 0, z: 50, size: 24, color: "accent" as const, pulse: true },
    { x: -40, y: -30, z: 30, size: 12, color: "accent" as const, pulse: true },
    { x: 50, y: -20, z: 40, size: 10, color: "secondary" as const, pulse: false },
    { x: -30, y: 40, z: 20, size: 8, color: "pure" as const, pulse: false },
    { x: 60, y: 35, z: 35, size: 14, color: "accent" as const, pulse: true },
    // Outer ring
    { x: -90, y: -60, z: 10, size: 6, color: "secondary" as const, pulse: false },
    { x: 100, y: -50, z: 15, size: 8, color: "accent" as const, pulse: false },
    { x: -80, y: 70, z: 5, size: 6, color: "pure" as const, pulse: false },
    { x: 110, y: 60, z: 20, size: 10, color: "secondary" as const, pulse: true },
    { x: -120, y: 10, z: 0, size: 5, color: "accent" as const, pulse: false },
    { x: 130, y: 0, z: 25, size: 7, color: "pure" as const, pulse: false },
    // Far outer
    { x: -150, y: -80, z: -10, size: 4, color: "secondary" as const, pulse: false },
    { x: 160, y: -70, z: -5, size: 5, color: "accent" as const, pulse: false },
    { x: -140, y: 90, z: -15, size: 4, color: "pure" as const, pulse: false },
    { x: 170, y: 80, z: 0, size: 6, color: "accent" as const, pulse: false },
  ];

  // Connection lines
  const connections = [
    { x1: 0, y1: 0, x2: -40, y2: -30 },
    { x1: 0, y1: 0, x2: 50, y2: -20 },
    { x1: 0, y1: 0, x2: -30, y2: 40 },
    { x1: 0, y1: 0, x2: 60, y2: 35 },
    { x1: -40, y1: -30, x2: -90, y2: -60 },
    { x1: 50, y1: -20, x2: 100, y2: -50 },
    { x1: -30, y1: 40, x2: -80, y2: 70 },
    { x1: 60, y1: 35, x2: 110, y2: 60 },
    { x1: -90, y1: -60, x2: -150, y2: -80 },
    { x1: 100, y1: -50, x2: 160, y2: -70 },
    { x1: -80, y1: 70, x2: -140, y2: 90 },
    { x1: 110, y1: 60, x2: 170, y2: 80 },
  ];

  return (
    <div className="relative">
      {/* Custom keyframes for this page */}
      <style jsx global>{`
        @keyframes badge-float {
          0% {
            opacity: 0;
            transform: translateY(30px) scale(0.9);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes node-appear {
          0% {
            opacity: 0;
            transform: scale(0);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes node-pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.2);
            opacity: 0.8;
          }
        }

        @keyframes line-draw {
          0% {
            opacity: 0;
            clip-path: inset(0 100% 0 0);
          }
          100% {
            opacity: 0.4;
            clip-path: inset(0 0 0 0);
          }
        }

        @keyframes curve-draw {
          0% {
            stroke-dashoffset: 1000;
          }
          100% {
            stroke-dashoffset: 0;
          }
        }

        @keyframes orbit {
          0% {
            transform: rotate(0deg) translateX(180px) rotate(0deg);
          }
          100% {
            transform: rotate(360deg) translateX(180px) rotate(-360deg);
          }
        }

        @keyframes orbit-reverse {
          0% {
            transform: rotate(0deg) translateX(240px) rotate(0deg);
          }
          100% {
            transform: rotate(-360deg) translateX(240px) rotate(360deg);
          }
        }

        @keyframes gradient-shift {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .animate-badge-float {
          animation: badge-float 0.8s var(--ease-out-expo) forwards;
        }

        .animate-curve-draw {
          stroke-dasharray: 1000;
          stroke-dashoffset: 1000;
          animation: curve-draw 2s var(--ease-out-expo) forwards;
        }

        .animate-orbit {
          animation: orbit 25s linear infinite;
        }

        .animate-orbit-reverse {
          animation: orbit-reverse 30s linear infinite;
        }

        .animate-gradient-shift {
          background-size: 200% 200%;
          animation: gradient-shift 8s ease infinite;
        }
      `}</style>

      {/* Hero Section - Split Layout */}
      <section
        ref={heroRef}
        className="relative min-h-screen bg-[var(--color-void)] overflow-hidden grain"
      >
        {/* Grid Pattern Background */}
        <div className="absolute inset-0 grid-pattern opacity-30" />

        {/* Ambient gradient orbs */}
        <div
          className="absolute top-0 left-1/4 w-[800px] h-[800px] rounded-full blur-3xl opacity-10"
          style={{
            background: "radial-gradient(circle, var(--color-accent) 0%, transparent 60%)",
            transform: `translate(${mousePos.x * 30}px, ${mousePos.y * 20}px)`,
            transition: "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        />
        <div
          className="absolute bottom-0 right-1/4 w-[600px] h-[600px] rounded-full blur-3xl opacity-8"
          style={{
            background: "radial-gradient(circle, var(--color-secondary) 0%, transparent 60%)",
            transform: `translate(${-mousePos.x * 20}px, ${-mousePos.y * 15}px)`,
            transition: "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        />

        {/* Decorative Curved Line - Orange/Accent */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="curveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--color-accent)" stopOpacity="0" />
              <stop offset="30%" stopColor="var(--color-accent)" stopOpacity="0.8" />
              <stop offset="70%" stopColor="#FF6B35" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#FF6B35" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-100,600 Q200,700 500,550 T900,400 T1300,350 T1600,450"
            fill="none"
            stroke="url(#curveGradient)"
            strokeWidth="3"
            className={isLoaded ? "animate-curve-draw" : ""}
            style={{ animationDelay: "800ms" }}
          />
          <path
            d="M-100,620 Q200,720 500,570 T900,420 T1300,370 T1600,470"
            fill="none"
            stroke="url(#curveGradient)"
            strokeWidth="1"
            strokeOpacity="0.3"
            className={isLoaded ? "animate-curve-draw" : ""}
            style={{ animationDelay: "1000ms" }}
          />
        </svg>

        {/* Main Content - Split Layout */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12 min-h-screen flex items-center">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-8 items-center w-full py-20 lg:py-0">

            {/* LEFT SIDE - Text Content */}
            <div className="relative z-20 order-2 lg:order-1">
              {/* Eyebrow badge */}
              <div
                className={`inline-flex items-center gap-3 px-5 py-2.5 bg-[var(--color-ink)] border border-[var(--color-graphite)] mb-8 ${isLoaded ? "animate-fade-in-up opacity-0" : "opacity-0"}`}
                style={{ animationDelay: "0ms", animationFillMode: "forwards" }}
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--color-success)] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--color-success)]" />
                </span>
                <span className="text-[var(--color-fog)] text-sm font-medium tracking-wide">
                  Enterprise-Grade Proxy Network
                </span>
              </div>

              {/* Main Headline */}
              <h1
                className={`font-display text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-[var(--color-pure)] leading-[0.92] mb-6 ${isLoaded ? "animate-fade-in-up opacity-0" : "opacity-0"}`}
                style={{ animationDelay: "100ms", animationFillMode: "forwards" }}
              >
                The Network
                <br />
                <span className="text-gradient-accent">That Never</span>
                <br />
                Sleeps
              </h1>

              {/* Inspirational quote */}
              <p
                className={`text-lg md:text-xl text-[var(--color-fog)] max-w-lg leading-relaxed mb-4 italic border-l-2 border-[var(--color-accent)] pl-4 ${isLoaded ? "animate-fade-in-up opacity-0" : "opacity-0"}`}
                style={{ animationDelay: "200ms", animationFillMode: "forwards" }}
              >
                "Scale without limits. Connect without borders.
                <span className="text-[var(--color-pure)]"> Dominate</span> without compromise."
              </p>

              {/* Subheadline */}
              <p
                className={`text-base md:text-lg text-[var(--color-slate)] max-w-md leading-relaxed mb-10 ${isLoaded ? "animate-fade-in-up opacity-0" : "opacity-0"}`}
                style={{ animationDelay: "300ms", animationFillMode: "forwards" }}
              >
                50M+ residential IPs across 195 countries. Built for enterprises
                that demand perfection.
              </p>

              {/* CTA Buttons - Side by Side */}
              <div
                className={`flex flex-col sm:flex-row gap-4 ${isLoaded ? "animate-fade-in-up opacity-0" : "opacity-0"}`}
                style={{ animationDelay: "400ms", animationFillMode: "forwards" }}
              >
                {/* Primary CTA - Solid Black */}
                <Link
                  href="/register"
                  className="group relative inline-flex items-center justify-center px-8 py-4 bg-[var(--color-pure)] text-[var(--color-void)] font-display font-semibold text-lg border-brutal overflow-hidden transition-all duration-300 hover:translate-x-[-4px] hover:translate-y-[-4px] hover:bg-[var(--color-accent)]"
                  style={{
                    boxShadow: "6px 6px 0 var(--color-accent)",
                  }}
                >
                  <span className="relative z-10">Get Started</span>
                  <svg
                    className="ml-2 w-5 h-5 transform group-hover:translate-x-1.5 transition-transform duration-300"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>

                {/* Secondary CTA - Outline with Play Icon */}
                <Link
                  href="/pricing"
                  className="group inline-flex items-center justify-center gap-3 px-8 py-4 text-[var(--color-pure)] font-display font-semibold text-lg border-2 border-[var(--color-graphite)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent)]/5 transition-all duration-300"
                >
                  <span className="relative flex items-center justify-center w-8 h-8 rounded-full border-2 border-[var(--color-accent)] group-hover:bg-[var(--color-accent)] group-hover:scale-110 transition-all duration-300">
                    <svg
                      className="w-3 h-3 text-[var(--color-accent)] group-hover:text-[var(--color-void)] transition-colors ml-0.5"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                  <span>View Pricing</span>
                </Link>
              </div>
            </div>

            {/* RIGHT SIDE - 3D Visualization */}
            <div className="relative order-1 lg:order-2 h-[400px] lg:h-[600px]">
              {/* 3D Scene Container */}
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ perspective: "1200px" }}
              >
                {/* Main 3D Network */}
                <div
                  className="relative w-full h-full preserve-3d"
                  style={{
                    transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                    transition: "transform 0.15s ease-out",
                  }}
                >
                  {/* Connection lines */}
                  {connections.map((conn, i) => (
                    <ConnectionLine
                      key={`conn-${i}`}
                      {...conn}
                      delay={800 + i * 50}
                    />
                  ))}

                  {/* Proxy nodes */}
                  {networkNodes.map((node, i) => (
                    <ProxyNode
                      key={`node-${i}`}
                      {...node}
                      delay={600 + i * 80}
                    />
                  ))}

                  {/* Central hub glow ring */}
                  <div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-[var(--color-accent)] opacity-0"
                    style={{
                      animation: isLoaded ? "node-appear 1s var(--ease-out-expo) 400ms forwards, pulse-glow 4s ease-in-out 1.4s infinite" : "none",
                    }}
                  />
                  <div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 rounded-full border border-[var(--color-accent)]/30 opacity-0"
                    style={{
                      animation: isLoaded ? "node-appear 1s var(--ease-out-expo) 500ms forwards" : "none",
                    }}
                  />

                  {/* Orbiting elements */}
                  <div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4"
                    style={{
                      animation: isLoaded ? "orbit 25s linear infinite" : "none",
                    }}
                  >
                    <div className="w-4 h-4 bg-[var(--color-accent)] rounded-full shadow-[0_0_15px_var(--color-accent)]" />
                  </div>
                  <div
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3"
                    style={{
                      animation: isLoaded ? "orbit-reverse 30s linear infinite" : "none",
                    }}
                  >
                    <div className="w-3 h-3 bg-[var(--color-secondary)] rounded-full shadow-[0_0_12px_var(--color-secondary)]" />
                  </div>
                </div>
              </div>

              {/* Floating Stat Badges */}
              <FloatingBadge
                className="top-8 right-4 lg:top-12 lg:right-8"
                delay={700}
                offsetX={10}
                offsetY={5}
                mousePos={mousePos}
              >
                <div className="flex items-center gap-3 px-5 py-3 bg-[var(--color-ink)] border border-[var(--color-graphite)] backdrop-blur-md hover:border-[var(--color-accent)] hover:translate-y-[-4px] transition-all duration-300 cursor-default">
                  <div className="flex items-center justify-center w-10 h-10 bg-[var(--color-accent)] animate-gradient-shift">
                    <svg className="w-5 h-5 text-[var(--color-void)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold text-[var(--color-accent)]">195</div>
                    <div className="text-xs text-[var(--color-fog)] uppercase tracking-wider">Countries</div>
                  </div>
                </div>
              </FloatingBadge>

              <FloatingBadge
                className="top-1/3 right-0 lg:top-1/4 lg:-right-4"
                delay={900}
                offsetX={15}
                offsetY={-5}
                mousePos={mousePos}
              >
                <div className="flex items-center gap-3 px-5 py-3 bg-[var(--color-ink)] border border-[var(--color-graphite)] backdrop-blur-md hover:border-[var(--color-secondary)] hover:translate-y-[-4px] transition-all duration-300 cursor-default">
                  <div className="flex items-center justify-center w-10 h-10 bg-[var(--color-secondary)]">
                    <svg className="w-5 h-5 text-[var(--color-pure)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold text-[var(--color-pure)]">50M+</div>
                    <div className="text-xs text-[var(--color-fog)] uppercase tracking-wider">IP Pool</div>
                  </div>
                </div>
              </FloatingBadge>

              <FloatingBadge
                className="bottom-1/4 right-8 lg:bottom-1/3 lg:right-0"
                delay={1100}
                offsetX={-10}
                offsetY={10}
                mousePos={mousePos}
              >
                <div className="flex items-center gap-3 px-5 py-3 bg-[var(--color-ink)] border border-[var(--color-graphite)] backdrop-blur-md hover:border-[var(--color-success)] hover:translate-y-[-4px] transition-all duration-300 cursor-default">
                  <div className="flex items-center justify-center w-10 h-10 bg-[var(--color-success)]">
                    <svg className="w-5 h-5 text-[var(--color-void)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold text-[var(--color-success)]">99.9%</div>
                    <div className="text-xs text-[var(--color-fog)] uppercase tracking-wider">Uptime SLA</div>
                  </div>
                </div>
              </FloatingBadge>

              <FloatingBadge
                className="bottom-12 left-4 lg:bottom-16 lg:left-8"
                delay={1300}
                offsetX={5}
                offsetY={-8}
                mousePos={mousePos}
              >
                <div className="flex items-center gap-3 px-5 py-3 bg-[var(--color-ink)] border border-[var(--color-graphite)] backdrop-blur-md hover:border-[var(--color-accent)] hover:translate-y-[-4px] transition-all duration-300 cursor-default">
                  <div className="flex items-center justify-center w-10 h-10 border-2 border-[var(--color-accent)]">
                    <svg className="w-5 h-5 text-[var(--color-accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <div className="font-display text-2xl font-bold text-[var(--color-accent)]">&lt;50ms</div>
                    <div className="text-xs text-[var(--color-fog)] uppercase tracking-wider">Latency</div>
                  </div>
                </div>
              </FloatingBadge>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-0"
          style={{
            animation: isLoaded ? "fadeInUp 0.8s var(--ease-out-expo) 1.5s forwards" : "none",
          }}
        >
          <span className="text-[var(--color-fog)] text-xs uppercase tracking-widest">Scroll</span>
          <div className="w-6 h-10 rounded-full border-2 border-[var(--color-graphite)] flex justify-center pt-2">
            <div className="w-1 h-2 bg-[var(--color-accent)] rounded-full animate-bounce" />
          </div>
        </div>
      </section>

      {/* Products Section - Light */}
      <section className="relative py-32 bg-[var(--color-snow)]">
        {/* Section Header */}
        <div className="max-w-7xl mx-auto px-6 lg:px-12 mb-20">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div>
              <span className="text-[var(--color-accent-dim)] font-display font-semibold text-sm uppercase tracking-wider">
                Products
              </span>
              <h2 className="font-display text-4xl md:text-6xl font-bold text-[var(--color-void)] mt-4 leading-tight">
                Choose Your
                <br />
                <span className="text-[var(--color-slate)]">Proxy Type</span>
              </h2>
            </div>
            <p className="text-lg text-[var(--color-slate)] max-w-md lg:text-right">
              Three distinct proxy solutions engineered for different use cases.
              Pick what fits your workflow.
            </p>
          </div>
        </div>

        {/* Product Cards */}
        <div className="max-w-7xl mx-auto px-6 lg:px-12">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Residential Card */}
            <div className="group relative bg-[var(--color-pure)] border-brutal p-8 lg:p-10 card-lift">
              {/* Card Number */}
              <span className="absolute top-6 right-6 font-display text-6xl font-bold text-[var(--color-mist)]">
                01
              </span>

              {/* Icon */}
              <div className="w-16 h-16 bg-[var(--color-void)] border-brutal flex items-center justify-center mb-8 group-hover:bg-[var(--color-accent)] transition-colors duration-300">
                <svg className="w-8 h-8 text-[var(--color-pure)] group-hover:text-[var(--color-void)] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>

              <h3 className="font-display text-2xl font-bold text-[var(--color-void)] mb-4">
                Residential Proxies
              </h3>

              <p className="text-[var(--color-slate)] mb-8 leading-relaxed">
                Real residential IPs from ISPs worldwide. Perfect for web scraping,
                ad verification, and geo-restricted content.
              </p>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {["Rotating & Sticky sessions", "City-level targeting", "HTTP/HTTPS/SOCKS5"].map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm">
                    <span className="w-1.5 h-1.5 bg-[var(--color-accent)]" />
                    <span className="text-[var(--color-void)]">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Price */}
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-sm text-[var(--color-slate)]">From</span>
                <span className="font-display text-3xl font-bold text-[var(--color-void)]">$1.50</span>
                <span className="text-[var(--color-slate)]">/GB</span>
              </div>

              <Link
                href="/pricing?category=residential-rotating"
                className="inline-flex items-center gap-2 font-display font-semibold text-[var(--color-void)] group-hover:text-[var(--color-accent)] transition-colors"
              >
                Configure Plan
                <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>

            {/* Datacenter Card - Highlighted */}
            <div className="group relative bg-[var(--color-void)] border-brutal border-[var(--color-accent)] p-8 lg:p-10 card-lift">
              {/* Popular Badge */}
              <div className="absolute -top-4 left-8 px-4 py-1 bg-[var(--color-accent)] text-[var(--color-void)] font-display text-xs font-bold uppercase tracking-wider">
                Most Popular
              </div>

              {/* Card Number */}
              <span className="absolute top-6 right-6 font-display text-6xl font-bold text-[var(--color-graphite)]">
                02
              </span>

              {/* Icon */}
              <div className="w-16 h-16 bg-[var(--color-accent)] flex items-center justify-center mb-8">
                <svg className="w-8 h-8 text-[var(--color-void)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                </svg>
              </div>

              <h3 className="font-display text-2xl font-bold text-[var(--color-pure)] mb-4">
                Datacenter Proxies
              </h3>

              <p className="text-[var(--color-fog)] mb-8 leading-relaxed">
                High-speed datacenter IPs with unlimited bandwidth. Built for
                speed-critical and high-volume operations.
              </p>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {["Unlimited bandwidth", "Ultra-fast speeds", "Dedicated static IPs"].map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm">
                    <span className="w-1.5 h-1.5 bg-[var(--color-accent)]" />
                    <span className="text-[var(--color-mist)]">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Price */}
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-sm text-[var(--color-fog)]">From</span>
                <span className="font-display text-3xl font-bold text-[var(--color-accent)]">$5.00</span>
                <span className="text-[var(--color-fog)]">/IP/mo</span>
              </div>

              <Link
                href="/pricing?category=datacenter"
                className="inline-flex items-center gap-2 font-display font-semibold text-[var(--color-accent)] hover:text-[var(--color-pure)] transition-colors"
              >
                Configure Plan
                <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>

            {/* Static Residential Card */}
            <div className="group relative bg-[var(--color-pure)] border-brutal p-8 lg:p-10 card-lift">
              {/* Card Number */}
              <span className="absolute top-6 right-6 font-display text-6xl font-bold text-[var(--color-mist)]">
                03
              </span>

              {/* Icon */}
              <div className="w-16 h-16 bg-[var(--color-void)] border-brutal flex items-center justify-center mb-8 group-hover:bg-[var(--color-accent)] transition-colors duration-300">
                <svg className="w-8 h-8 text-[var(--color-pure)] group-hover:text-[var(--color-void)] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>

              <h3 className="font-display text-2xl font-bold text-[var(--color-void)] mb-4">
                Static Residential
              </h3>

              <p className="text-[var(--color-slate)] mb-8 leading-relaxed">
                Dedicated residential IPs that never rotate. Perfect for account
                management and consistent identity.
              </p>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {["Fixed IP addresses", "Real ISP assignment", "Included traffic"].map((feature) => (
                  <li key={feature} className="flex items-center gap-3 text-sm">
                    <span className="w-1.5 h-1.5 bg-[var(--color-accent)]" />
                    <span className="text-[var(--color-void)]">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* Price */}
              <div className="flex items-baseline gap-2 mb-6">
                <span className="text-sm text-[var(--color-slate)]">From</span>
                <span className="font-display text-3xl font-bold text-[var(--color-void)]">$8.00</span>
                <span className="text-[var(--color-slate)]">/IP/mo</span>
              </div>

              <Link
                href="/pricing?category=residential-sticky"
                className="inline-flex items-center gap-2 font-display font-semibold text-[var(--color-void)] group-hover:text-[var(--color-accent)] transition-colors"
              >
                Configure Plan
                <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section className="relative py-32 bg-[var(--color-void)] grain overflow-hidden">
        <div className="absolute inset-0 grid-pattern" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-12">
          {/* Section Header */}
          <div className="text-center mb-20">
            <span className="text-[var(--color-accent)] font-display font-semibold text-sm uppercase tracking-wider">
              Why ProxyHub
            </span>
            <h2 className="font-display text-4xl md:text-6xl font-bold text-[var(--color-pure)] mt-4">
              Built for Scale
            </h2>
          </div>

          {/* Features Bento Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Feature 1 - Large */}
            <div className="lg:col-span-2 bg-[var(--color-ink)] border border-[var(--color-graphite)] p-10 group hover:border-[var(--color-accent)] transition-colors">
              <div className="flex items-start justify-between mb-8">
                <div className="w-12 h-12 bg-[var(--color-accent)] flex items-center justify-center">
                  <svg className="w-6 h-6 text-[var(--color-void)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="font-display text-5xl font-bold text-[var(--color-graphite)]">01</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[var(--color-pure)] mb-4">
                Lightning Fast Response
              </h3>
              <p className="text-[var(--color-fog)] leading-relaxed max-w-lg">
                Sub-50ms average latency across our global network. Optimized routing ensures
                your requests reach their destination via the fastest path available.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-[var(--color-ink)] border border-[var(--color-graphite)] p-8 group hover:border-[var(--color-accent)] transition-colors">
              <div className="w-12 h-12 bg-[var(--color-secondary)] flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-[var(--color-pure)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-display text-xl font-bold text-[var(--color-pure)] mb-3">
                Global Coverage
              </h3>
              <p className="text-[var(--color-fog)] text-sm leading-relaxed">
                195+ countries with city-level targeting. Access any geo-restricted content worldwide.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-[var(--color-ink)] border border-[var(--color-graphite)] p-8 group hover:border-[var(--color-accent)] transition-colors">
              <div className="w-12 h-12 border-2 border-[var(--color-accent)] flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-[var(--color-accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="font-display text-xl font-bold text-[var(--color-pure)] mb-3">
                Enterprise Security
              </h3>
              <p className="text-[var(--color-fog)] text-sm leading-relaxed">
                SOC2 compliant infrastructure. End-to-end encryption. IP whitelisting & 2FA.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-[var(--color-ink)] border border-[var(--color-graphite)] p-8 group hover:border-[var(--color-accent)] transition-colors">
              <div className="w-12 h-12 border-2 border-[var(--color-accent)] flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-[var(--color-accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-display text-xl font-bold text-[var(--color-pure)] mb-3">
                Instant Setup
              </h3>
              <p className="text-[var(--color-fog)] text-sm leading-relaxed">
                Get your proxies instantly after purchase. No waiting, no delays.
              </p>
            </div>

            {/* Feature 5 - Large */}
            <div className="lg:col-span-2 bg-gradient-to-br from-[var(--color-accent)] to-[#9EF01A] p-10 group">
              <div className="flex items-start justify-between mb-8">
                <div className="w-12 h-12 bg-[var(--color-void)] flex items-center justify-center">
                  <svg className="w-6 h-6 text-[var(--color-accent)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                </div>
                <span className="font-display text-5xl font-bold text-[var(--color-void)]/20">05</span>
              </div>
              <h3 className="font-display text-2xl font-bold text-[var(--color-void)] mb-4">
                99.9% Uptime Guaranteed
              </h3>
              <p className="text-[var(--color-void)]/80 leading-relaxed max-w-lg">
                Enterprise-grade reliability backed by our SLA. Automatic failover across multiple
                data centers ensures your operations never stop.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-32 bg-[var(--color-snow)] overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-64 h-64 border-l-[3px] border-t-[3px] border-[var(--color-mist)]" />
        <div className="absolute bottom-0 right-0 w-64 h-64 border-r-[3px] border-b-[3px] border-[var(--color-mist)]" />

        <div className="relative max-w-4xl mx-auto px-6 lg:px-12 text-center">
          <span className="text-[var(--color-accent-dim)] font-display font-semibold text-sm uppercase tracking-wider">
            Get Started
          </span>

          <h2 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-[var(--color-void)] mt-6 mb-8 leading-tight">
            Ready to Scale
            <br />
            <span className="text-[var(--color-slate)]">Your Operations?</span>
          </h2>

          <p className="text-xl text-[var(--color-slate)] max-w-2xl mx-auto mb-12">
            Join thousands of businesses that trust ProxyHub for their proxy infrastructure.
            Get started in minutes with instant proxy activation.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              href="/register"
              className="group relative inline-flex items-center justify-center px-10 py-5 bg-[var(--color-void)] text-[var(--color-pure)] font-display font-semibold text-lg border-brutal overflow-hidden transition-all duration-300 hover:translate-x-[-4px] hover:translate-y-[-4px]"
              style={{
                boxShadow: "4px 4px 0 var(--color-charcoal)",
              }}
            >
              Get Started Now
              <svg
                className="ml-2 w-5 h-5 transform group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>

            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-10 py-5 text-[var(--color-void)] font-display font-semibold text-lg border-brutal hover:bg-[var(--color-mist)] transition-colors"
            >
              Contact Sales
            </Link>
          </div>

          {/* Trust badges */}
          <div className="mt-16 pt-12 border-t border-[var(--color-mist)]">
            <p className="text-sm text-[var(--color-fog)] mb-6 uppercase tracking-wider">
              Trusted by teams at
            </p>
            <div className="flex flex-wrap justify-center items-center gap-12 opacity-40 grayscale">
              {["TechCorp", "DataFlow", "ScaleAI", "CloudNine", "MetaData"].map((company) => (
                <span key={company} className="font-display text-xl font-bold text-[var(--color-void)]">
                  {company}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
