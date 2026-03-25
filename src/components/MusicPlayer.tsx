import { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music } from 'lucide-react';

const TRACKS = [
  { 
    id: 1, 
    title: 'Cybernetic Horizon', 
    artist: 'AI Synth', 
    url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3' 
  },
  { 
    id: 2, 
    title: 'Neon Overdrive', 
    artist: 'AI Synth', 
    url: 'https://cdn.pixabay.com/download/audio/2022/10/14/audio_9939f792cb.mp3' 
  },
  { 
    id: 3, 
    title: 'Digital Dreams', 
    artist: 'AI Synth', 
    url: 'https://cdn.pixabay.com/download/audio/2021/11/25/audio_91b3cb81ed.mp3' 
  }
];

export default function MusicPlayer() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(() => setIsPlaying(false));
    } else if (!isPlaying && audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);

  const playNext = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length);
    setIsPlaying(true);
  };

  const playPrev = () => {
    setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length);
    setIsPlaying(true);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) {
        setProgress((current / duration) * 100);
      }
    }
  };

  const handleTrackEnd = () => {
    playNext();
  };

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = x / bounds.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
    }
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[95%] sm:w-[90%] max-w-md bg-black border-2 border-[#00ffff] p-4 shadow-[8px_8px_0_#ff00ff] z-50 flex flex-col gap-3 font-digital screen-tear">
      <audio
        ref={audioRef}
        src={currentTrack.url}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleTrackEnd}
      />
      
      {/* Track Info */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-12 h-12 bg-[#ff00ff] flex items-center justify-center border-2 border-[#00ffff] shrink-0">
            <Music className="w-6 h-6 text-black" />
          </div>
          <div className="flex flex-col truncate pr-2">
            <span className="text-[#00ffff] text-2xl truncate glitch" data-text={currentTrack.title}>{currentTrack.title}</span>
            <span className="text-[#ff00ff] text-xl truncate">[{currentTrack.artist}]</span>
          </div>
        </div>

        {/* Volume Control */}
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={() => setIsMuted(!isMuted)} className="text-[#00ffff] hover:text-[#ff00ff] transition-colors">
            {isMuted || volume === 0 ? <VolumeX className="w-6 h-6" /> : <Volume2 className="w-6 h-6" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              setIsMuted(false);
            }}
            className="w-20 h-2 bg-black border border-[#00ffff] appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-[#ff00ff] cursor-pointer hidden sm:block"
          />
        </div>
      </div>

      {/* Progress Bar */}
      <div 
        className="w-full h-4 bg-black border border-[#00ffff] cursor-pointer overflow-hidden relative"
        onClick={handleProgressClick}
      >
        <div 
          className="h-full bg-[#ff00ff] transition-all duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
        <div className="absolute inset-0 scanlines opacity-50 pointer-events-none" />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-8 mt-2">
        <button onClick={playPrev} className="text-[#00ffff] hover:text-[#ff00ff] transition-colors">
          <SkipBack className="w-8 h-8" />
        </button>
        <button 
          onClick={togglePlay} 
          className="w-12 h-12 flex items-center justify-center bg-[#00ffff] text-black border-2 border-[#ff00ff] hover:bg-[#ff00ff] hover:border-[#00ffff] transition-colors"
        >
          {isPlaying ? <Pause className="w-6 h-6 fill-current" /> : <Play className="w-6 h-6 fill-current ml-1" />}
        </button>
        <button onClick={playNext} className="text-[#00ffff] hover:text-[#ff00ff] transition-colors">
          <SkipForward className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
}
