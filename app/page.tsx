"use client";

import Hero from "@/components/sections/Hero";
import Stats from "@/components/sections/Stats";
import Coach from "@/components/sections/Coach";
import Pathway from "@/components/sections/Pathway";
import VideoShowcase from "@/components/sections/VideoShowcase";
import CTA from "@/components/sections/CTA";
import InstagramFeed from "@/components/sections/InstagramFeed";

export default function Home() {
  return (
    <main>
      <Hero />
      <Stats />
      <Coach />
      <Pathway />
      <VideoShowcase />
      <CTA />
      <InstagramFeed />
    </main>
  );
}

