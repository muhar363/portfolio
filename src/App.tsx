import React from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Projects from './components/Projects';
import Stack from './components/Stack';
import Contact from './components/Contact';
import Footer from './components/Footer';
import StatsStrip from './components/StatsStrip';
import { ClipReveal, RiftDivider, LiquidWipe } from './components/motion';
import { MiniVinylPlayer } from './components/MiniVinylPlayer';
import { InteractiveMascot } from './components/InteractiveMascot';
import { InteractiveCursor } from './components/InteractiveCursor';

const App: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-foreground selection:text-primary flex flex-col font-sans relative">
      <ClipReveal />
      <InteractiveCursor />
      <Navbar />
      <main id="main-content" className="flex-1">
        <Hero />
        <RiftDivider />
        <StatsStrip />
        <LiquidWipe>
          <About />
        </LiquidWipe>
        <LiquidWipe>
          <Projects />
        </LiquidWipe>
        <RiftDivider />
        <LiquidWipe>
          <Stack />
        </LiquidWipe>
        <RiftDivider />
        <Contact />
      </main>
      <Footer />
      <MiniVinylPlayer />
      <InteractiveMascot />
    </div>
  );
};

export default App;
