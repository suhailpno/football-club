"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { ChevronDown, ArrowRight, MapPin, Gift } from "lucide-react";
import Container from "@/components/ui/Container";
import FrameSequenceCanvas from "@/components/ui/FrameSequenceCanvas";

const WHATSAPP_NUMBER = "6589160656";
const WHATSAPP_MESSAGE = "Welcome to Absolute Football Academy. Ready to take your game to the Absolute Standard? Let us know your child's age and experience level to book a trial.";

export default function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const canvasWrapperRef = useRef<HTMLCanvasElement | null>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const subtextRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const contentGroupRef = useRef<HTMLDivElement>(null);

  const [framesLoaded, setFramesLoaded] = useState(false);
  const gsapInitialized = useRef(false);

  const handleWhatsApp = () => {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleFramesLoaded = useCallback(() => {
    setFramesLoaded(true);
  }, []);

  // Initialize GSAP ScrollTrigger after frames are loaded
  useEffect(() => {
    if (!framesLoaded || gsapInitialized.current) return;

    let scrollTriggerInstances: any[] = [];
    let gsapModule: any;

    async function initGSAP() {
      // Lazy-load GSAP
      const gsapImport = await import("gsap");
      const { ScrollTrigger } = await import("gsap/ScrollTrigger");

      gsapModule = gsapImport.gsap;
      gsapModule.registerPlugin(ScrollTrigger);

      const hero = heroRef.current;
      const canvas = document.querySelector<HTMLCanvasElement>(".frame-sequence-canvas canvas");

      if (!hero || !canvas) return;

      const drawFrame = (canvas as any).__drawFrame;
      const getFrameCount = (canvas as any).__getFrameCount;

      if (!drawFrame || !getFrameCount) return;

      const frameCount = getFrameCount();
      const frameObj = { frame: 0 };

      // Main frame sequence animation driven by scroll
      const frameTween = gsapModule.to(frameObj, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
          trigger: hero,
          start: "top top",
          end: "bottom bottom",
          scrub: 2,
          onUpdate: (self: any) => {
            const idx = Math.round(frameObj.frame);
            drawFrame(idx);
          },
        },
      });

      scrollTriggerInstances.push(frameTween.scrollTrigger);

      // Pin the sticky content area
      const pinTrigger = ScrollTrigger.create({
        trigger: hero,
        start: "top top",
        end: "bottom bottom",
        pin: stickyRef.current,
        pinSpacing: false,
      });
      scrollTriggerInstances.push(pinTrigger);

      // Text animations — badge
      if (badgeRef.current) {
        const badgeTl = gsapModule.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "20% top",
            scrub: 1,
          },
        });
        badgeTl.fromTo(
          badgeRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.5 }
        );
        scrollTriggerInstances.push(badgeTl.scrollTrigger);
      }

      // Headline — stagger each line
      if (headlineRef.current) {
        const lines = headlineRef.current.querySelectorAll(".hero-headline-line");
        const headlineTl = gsapModule.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "2% top",
            end: "25% top",
            scrub: 1.2,
          },
        });
        headlineTl.fromTo(
          lines,
          { opacity: 0, y: 40 },
          { opacity: 1, y: 0, stagger: 0.08, duration: 0.3 }
        );
        scrollTriggerInstances.push(headlineTl.scrollTrigger);
      }

      // Subtext — slide from right
      if (subtextRef.current) {
        const subtextTl = gsapModule.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "10% top",
            end: "30% top",
            scrub: 1.2,
          },
        });
        subtextTl.fromTo(
          subtextRef.current,
          { opacity: 0, x: 60 },
          { opacity: 1, x: 0, duration: 0.5 }
        );
        scrollTriggerInstances.push(subtextTl.scrollTrigger);
      }

      // CTA — fade up
      if (ctaRef.current) {
        const ctaTl = gsapModule.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "15% top",
            end: "35% top",
            scrub: 1.2,
          },
        });
        ctaTl.fromTo(
          ctaRef.current,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.5 }
        );
        scrollTriggerInstances.push(ctaTl.scrollTrigger);
      }

      // Fade out all content in the second half
      if (contentGroupRef.current) {
        const fadeOutTl = gsapModule.timeline({
          scrollTrigger: {
            trigger: hero,
            start: "55% top",
            end: "80% top",
            scrub: 1,
          },
        });
        fadeOutTl.to(contentGroupRef.current, {
          opacity: 0,
          y: -40,
          duration: 0.5,
        });
        scrollTriggerInstances.push(fadeOutTl.scrollTrigger);
      }

      gsapInitialized.current = true;
    }

    initGSAP();

    return () => {
      scrollTriggerInstances.forEach((st) => st?.kill());
      gsapInitialized.current = false;
    };
  }, [framesLoaded]);

  return (
    <>
      {/* Outer scroll container — height drives the scroll animation */}
      <section ref={heroRef} className="relative hero-scroll-container">

        {/* Pinned viewport-height layer */}
        <div
          ref={stickyRef}
          className="relative w-full h-screen overflow-hidden"
        >
          {/* Frame Sequence Canvas — z-0 */}
          <div className="frame-sequence-canvas absolute inset-0 z-0">
            <FrameSequenceCanvas onLoaded={handleFramesLoaded} />
          </div>

          {/* Cinematic overlays */}
          <div className="absolute inset-0 z-[1] pointer-events-none">
            {/* Vignette */}
            <div className="hero-vignette absolute inset-0" />

            {/* Dark gradient for readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent sm:via-background/30" />
            <div className="absolute top-0 left-0 w-full h-[35%] bg-gradient-to-b from-background/80 to-transparent" />

            {/* Radial glow behind text area */}
            <div className="hero-text-glow" />
          </div>

          {/* Atmospheric particles (CSS only) */}
          <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden">
            <div className="hero-particle hero-particle-1" />
            <div className="hero-particle hero-particle-2" />
            <div className="hero-particle hero-particle-3" />
            <div className="hero-particle hero-particle-4" />
            <div className="hero-particle hero-particle-5" />
            <div className="hero-particle hero-particle-6" />
            <div className="hero-particle hero-particle-7" />
            <div className="hero-particle hero-particle-8" />
          </div>

          {/* Existing Hero content — z-10 */}
          <div ref={contentGroupRef} className="relative z-10 h-full flex flex-col justify-center">
            <Container className="relative pointer-events-auto h-full flex flex-col justify-center max-w-7xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">

                {/* Left Side: Main Content */}
                <div className="flex flex-col items-start w-full">

                  {/* Location Badge */}
                  <div ref={badgeRef} className="w-full sm:w-auto opacity-0">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-coffee-bean-800 bg-coffee-bean-950/60 shadow-md mb-8 backdrop-blur-sm">
                      <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-coffee-bean-400" />
                      <span className="text-coffee-bean-300 font-display font-bold uppercase tracking-[0.1em] text-[8px] sm:text-xs">
                        SINGAPORE&apos;S PREMIER YOUTH ACADEMY
                      </span>
                    </div>
                  </div>

                  {/* Stacked Headline */}
                  <div
                    ref={headlineRef}
                    className="font-display font-black uppercase flex flex-col text-[12vw] sm:text-5xl lg:text-7xl leading-[0.95] tracking-tight mb-8 drop-shadow-lg"
                  >
                    <span className="hero-headline-line text-white opacity-0">BUILD</span>
                    <span className="hero-headline-line text-accent opacity-0">CONFIDENCE,</span>
                    <span className="hero-headline-line text-white opacity-0">ABSOLUTE</span>
                    <span className="hero-headline-line flex items-center gap-2 opacity-0">
                      <span className="text-accent">DISCIPLINE</span>
                      <span className="text-white font-serif italic font-normal">&amp;</span>
                    </span>
                    <span className="hero-headline-line text-white opacity-0">FOOTBALL</span>
                    <span className="hero-headline-line text-accent opacity-0">SKILLS.</span>
                  </div>

                  {/* Subtext */}
                  <div
                    ref={subtextRef}
                    className="text-white/80 font-body text-[15px] sm:text-xl leading-relaxed mb-10 max-w-sm flex flex-col gap-0.5 drop-shadow-md opacity-0"
                  >
                    <span>Developing young athletes.</span>
                    <span>Building champions.</span>
                    <span className="text-accent font-semibold">For the future.</span>
                  </div>

                  {/* Primary CTA */}
                  <div ref={ctaRef} className="w-full sm:w-auto mb-16 opacity-0">
                    <button
                      onClick={handleWhatsApp}
                      className="group relative flex items-center justify-between w-full sm:w-80 h-[72px] bg-gradient-to-r from-accent to-accent-dim rounded-full p-2 shadow-[0_0_30px_rgba(95,194,211,0.3)] hover:shadow-[0_0_50px_rgba(95,194,211,0.6)] transition-all duration-300"
                    >
                      {/* Gift Icon Box */}
                      <div className="flex items-center justify-center w-[56px] h-[56px] rounded-full bg-background/40">
                        <Gift className="w-7 h-7 text-background" />
                      </div>

                      {/* Text Content */}
                      <div className="flex flex-col items-center justify-center flex-1 px-2">
                        <span className="text-background font-black font-display text-[22px] uppercase tracking-widest leading-none mb-1">
                          FREE TRIAL
                        </span>
                        <span className="text-background/80 font-bold font-display text-[9px] uppercase tracking-[0.2em] leading-none">
                          START YOUR JOURNEY
                        </span>
                      </div>

                      {/* Arrow Icon */}
                      <div className="flex items-center justify-center w-10 h-10 mr-4">
                        <ArrowRight className="w-7 h-7 text-background group-hover:translate-x-1.5 transition-transform" />
                      </div>
                    </button>
                  </div>

                </div>

                {/* Right Side: Visual graphics to populate desktop space */}
                <div className="hidden lg:flex justify-end items-center relative z-10">
                  <div className="w-full max-w-md bg-background/40 backdrop-blur-xl border border-white/15 rounded-3xl p-7 shadow-[0_20px_50px_rgba(0,0,0,0.5)] relative overflow-hidden animate-float">
                    {/* Inner glowing accent */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
                    
                    {/* Dashboard Header */}
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                      <div className="flex flex-col">
                        <span className="text-[10px] font-display font-black tracking-[0.2em] text-accent">LIVE METRICS</span>
                        <span className="text-white font-display font-bold text-sm tracking-wide mt-0.5">PLAYER TRACKING DASHBOARD</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-accent/10 border border-accent/20">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-accent" />
                        </span>
                        <span className="text-[8px] font-display font-bold tracking-widest text-accent uppercase">SYNCED</span>
                      </div>
                    </div>

                    {/* Overall Score Circle + Headline Stats */}
                    <div className="flex items-center gap-6 mb-7 bg-surface/50 border border-white/5 rounded-2xl p-4">
                      <div className="relative w-16 h-16 flex items-center justify-center rounded-full bg-background/60 border border-accent/30 shadow-[0_0_15px_rgba(95,194,211,0.2)]">
                        <svg className="absolute inset-0 w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <path
                            className="text-white/10"
                            strokeWidth="2.5"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                          <path
                            className="text-accent"
                            strokeWidth="2.5"
                            strokeDasharray="92.5, 100"
                            strokeLinecap="round"
                            stroke="currentColor"
                            fill="none"
                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                          />
                        </svg>
                        <span className="text-white font-display font-black text-sm">92.5</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[9px] font-display font-bold tracking-widest text-foreground-3 uppercase">ACADEMY INDEX</span>
                        <span className="text-white font-display font-black text-lg">ELITE RATING</span>
                        <span className="text-[10px] text-accent font-semibold mt-0.5">Top 5% of National Pool</span>
                      </div>
                    </div>

                    {/* Skill Bars */}
                    <div className="space-y-4">
                      {[
                        { name: "Technical Precision", val: 94, color: "bg-accent" },
                        { name: "Tactical IQ & Positions", val: 88, color: "bg-steel-azure-400" },
                        { name: "Explosive SAQ Speed", val: 92, color: "bg-coffee-bean-400" },
                        { name: "Mental Resiliency", val: 95, color: "bg-light-cyan-300" }
                      ].map((skill, index) => (
                        <div key={index} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-foreground-2 font-display font-medium">{skill.name}</span>
                            <span className="text-white font-display font-bold">{skill.val}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-background/50 rounded-full overflow-hidden border border-white/5">
                            <div className={`h-full rounded-full ${skill.color}`} style={{ width: `${skill.val}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Recent Feed/Milestones */}
                    <div className="mt-6 pt-5 border-t border-white/10 space-y-2">
                      <span className="text-[9px] font-display font-black tracking-widest text-foreground-3 uppercase block mb-1">RECENT ACCOMPLISHMENTS</span>
                      <div className="flex items-center justify-between text-[10px] bg-background/30 rounded-lg p-2 border border-white/5">
                        <span className="text-foreground-2">🏆 1v1 Dominance Challenge</span>
                        <span className="text-accent font-bold uppercase">GOLD TIER</span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] bg-background/30 rounded-lg p-2 border border-white/5">
                        <span className="text-foreground-2">⚡ SAQ Acceleration Assessment</span>
                        <span className="text-light-cyan-400 font-bold uppercase">98th PCTL</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </Container>
          </div>
        </div>
      </section>

      {/* Sticky Bottom Bar for Mobile Only */}
      <div className="fixed bottom-0 left-0 right-0 z-[100] sm:hidden">
        <div className="relative">
          {/* Scroll down indicator floating above */}
          <div className="absolute -top-7 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-lg border border-black/10 cursor-pointer">
            <ChevronDown className="w-5 h-5 text-[#020817]" />
          </div>
          {/* Main sticky banner */}
          <button onClick={handleWhatsApp} className="w-full h-14 bg-accent flex items-center justify-center gap-3 active:bg-accent-dim transition-colors">
            <span className="text-background font-display font-black uppercase text-[15px] tracking-widest mt-0.5">
              BOOK FREE TRIAL SESSION
            </span>
            <ArrowRight className="w-4 h-4 text-background" />
          </button>
        </div>
      </div>
    </>
  );
}
