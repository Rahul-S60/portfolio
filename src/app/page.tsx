import { Scene01Void } from '@/scenes/Scene01Void';
import { Scene02Consciousness } from '@/scenes/Scene02Consciousness';
import { Scene03Identity } from '@/scenes/Scene03Identity';

export default function Home() {
  return (
    <main className="relative bg-background">
      {/* SCENE 01: The Void */}
      {/* 150vh gives the user time to read before scrolling away */}
      <div className="relative h-[150vh]">
        <div className="sticky top-0 h-screen">
          <Scene01Void />
        </div>
      </div>

      {/* SCENE 02 & 03: Neural Network & Identity */}
      {/* 400vh for a slow, majestic progression through the phases */}
      <div id="neural-sequence-container" className="relative h-[400vh] bg-background">
        <div className="sticky top-0 h-screen overflow-hidden">
          <Scene02Consciousness />
          <Scene03Identity />
        </div>
      </div>
      
      {/* Placeholder for future scenes (Phase 5) */}
      <div className="h-screen bg-background border-t border-white/5 flex items-center justify-center">
        <p className="text-technical text-foreground-muted">NEXT SCENE</p>
      </div>
    </main>
  );
}
