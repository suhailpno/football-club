"use client";

import { useEffect, useRef, useState, useCallback } from "react";

interface FrameSequenceCanvasProps {
  onLoaded?: () => void;
  className?: string;
}

export default function FrameSequenceCanvas({ onLoaded, className = "" }: FrameSequenceCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const currentFrameRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  // Draw a specific frame on the canvas with cover-style rendering
  const drawFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const images = imagesRef.current;

    if (!canvas || !ctx || images.length === 0) return;

    const idx = Math.max(0, Math.min(frameIndex, images.length - 1));
    const img = images[idx];
    if (!img || !img.complete) return;

    const dpr = window.devicePixelRatio || 1;
    const cw = canvas.width / dpr;
    const ch = canvas.height / dpr;

    // Cover-style: preserve aspect ratio, fill viewport
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = cw / ch;

    let drawW: number, drawH: number, drawX: number, drawY: number;

    if (imgRatio > canvasRatio) {
      // Image is wider than canvas ratio — fit height, crop width
      drawH = ch;
      drawW = ch * imgRatio;
      drawX = (cw - drawW) / 2;
      drawY = 0;
    } else {
      // Image is taller — fit width, crop height
      drawW = cw;
      drawH = cw / imgRatio;
      drawX = 0;
      drawY = (ch - drawH) / 2;
    }

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    currentFrameRef.current = idx;
  }, []);

  // Resize canvas to match container with high-DPI support
  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = container.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.scale(dpr, dpr);
    }

    // Redraw current frame after resize
    drawFrame(currentFrameRef.current);
  }, [drawFrame]);

  // Load all frames
  useEffect(() => {
    let cancelled = false;

    async function loadFrames() {
      try {
        const res = await fetch("/frames/manifest.json");
        const manifest = await res.json();
        const frameFiles: string[] = manifest.frames;

        if (cancelled || frameFiles.length === 0) return;

        const total = frameFiles.length;
        let loaded = 0;
        const images: HTMLImageElement[] = new Array(total);

        await new Promise<void>((resolve) => {
          frameFiles.forEach((file, i) => {
            const img = new Image();
            img.src = `/frames/${file}`;
            img.onload = () => {
              if (cancelled) return;
              images[i] = img;
              loaded++;
              setLoadingProgress(Math.round((loaded / total) * 100));
              if (loaded === total) resolve();
            };
            img.onerror = () => {
              if (cancelled) return;
              loaded++;
              setLoadingProgress(Math.round((loaded / total) * 100));
              if (loaded === total) resolve();
            };
          });
        });

        if (cancelled) return;

        imagesRef.current = images.filter(Boolean);
        resizeCanvas();
        drawFrame(0);
        setIsLoaded(true);
        onLoaded?.();
      } catch (err) {
        console.error("Failed to load frame sequence:", err);
      }
    }

    loadFrames();

    return () => {
      cancelled = true;
    };
  }, [drawFrame, resizeCanvas, onLoaded]);

  // Handle resize
  useEffect(() => {
    if (!isLoaded) return;

    let resizeTimeout: ReturnType<typeof setTimeout>;
    const handleResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(resizeCanvas, 100);
    };

    window.addEventListener("resize", handleResize);
    resizeCanvas();

    return () => {
      window.removeEventListener("resize", handleResize);
      clearTimeout(resizeTimeout);
    };
  }, [isLoaded, resizeCanvas]);

  // Cleanup RAF on unmount
  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, []);

  // Expose methods for parent (GSAP) to call
  // We use a data attribute approach + imperative handle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Attach the drawFrame function to the canvas element so the parent can call it
    (canvas as any).__drawFrame = drawFrame;
    (canvas as any).__getFrameCount = () => imagesRef.current.length;
  }, [drawFrame, isLoaded]);

  return (
    <div ref={containerRef} className={`absolute inset-0 ${className}`}>
      {/* Loading overlay */}
      {!isLoaded && (
        <div className="frame-loading-overlay">
          <div className="frame-loading-content">
            <div className="frame-loading-title">Film Sequence Loading</div>
            <div className="frame-loading-bar-container">
              <div
                className="frame-loading-bar"
                style={{ width: `${loadingProgress}%` }}
              />
            </div>
            <div className="frame-loading-percent">{loadingProgress}%</div>
          </div>
        </div>
      )}

      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ display: isLoaded ? "block" : "none" }}
      />
    </div>
  );
}
