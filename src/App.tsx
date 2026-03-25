import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-black text-white font-digital overflow-hidden flex flex-col items-center justify-center relative selection:bg-[#ff00ff]/50 crt-flicker">
      {/* Background effects */}
      <div className="absolute inset-0 static-noise z-0" />
      <div className="absolute inset-0 scanlines z-50 mix-blend-overlay" />

      <header className="absolute top-6 sm:top-10 text-center z-10 w-full px-4 screen-tear">
        <h1 
          className="text-5xl sm:text-7xl font-black tracking-widest uppercase text-[#00ffff] glitch drop-shadow-[4px_4px_0_#ff00ff]"
          data-text="NEON_SNAKE.EXE"
        >
          NEON_SNAKE.EXE
        </h1>
        <p 
          className="text-[#ff00ff] font-digital text-2xl sm:text-4xl mt-2 tracking-[0.2em] glitch"
          data-text="SYS.OVERRIDE_ACTIVE"
        >
          SYS.OVERRIDE_ACTIVE
        </p>
      </header>

      <main className="z-10 w-full max-w-2xl flex flex-col items-center px-4 mt-28 sm:mt-16 pb-32 sm:pb-0">
        <SnakeGame />
      </main>

      <MusicPlayer />
    </div>
  );
}
