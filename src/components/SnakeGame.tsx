import { useState, useEffect, useCallback, useRef } from 'react';
import { Trophy, Play, RotateCcw } from 'lucide-react';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const INITIAL_SNAKE: Point[] = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };
const SPEED = 120;

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    const isOnSnake = snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y);
    if (!isOnSnake) break;
  }
  return newFood;
};

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Point>({ x: 15, y: 5 });
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isStarted, setIsStarted] = useState(false);

  const directionRef = useRef<Point>(INITIAL_DIRECTION);
  const nextDirectionRef = useRef<Point>(INITIAL_DIRECTION);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Reset game
  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    directionRef.current = INITIAL_DIRECTION;
    nextDirectionRef.current = INITIAL_DIRECTION;
    setFood(generateFood(INITIAL_SNAKE));
    setGameOver(false);
    setScore(0);
    setIsStarted(true);
  };

  // Game loop
  useEffect(() => {
    if (!isStarted || gameOver) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        directionRef.current = nextDirectionRef.current;
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          setScore((s) => {
            const newScore = s + 10;
            setHighScore((hs) => Math.max(hs, newScore));
            return newScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, SPEED);
    return () => clearInterval(intervalId);
  }, [isStarted, gameOver, food]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default scrolling for arrow keys and space
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (!isStarted && e.key === ' ') {
        resetGame();
        return;
      }

      const { x, y } = directionRef.current;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (y !== 1) nextDirectionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (y !== -1) nextDirectionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (x !== 1) nextDirectionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (x !== -1) nextDirectionRef.current = { x: 1, y: 0 };
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown, { passive: false });
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isStarted]);

  // Touch controls for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStartRef.current || !isStarted || gameOver) return;

    const touchEndX = e.touches[0].clientX;
    const touchEndY = e.touches[0].clientY;

    const dx = touchEndX - touchStartRef.current.x;
    const dy = touchEndY - touchStartRef.current.y;

    if (Math.abs(dx) > Math.abs(dy)) {
      // Horizontal swipe
      if (dx > 30 && directionRef.current.x !== -1) nextDirectionRef.current = { x: 1, y: 0 };
      else if (dx < -30 && directionRef.current.x !== 1) nextDirectionRef.current = { x: -1, y: 0 };
    } else {
      // Vertical swipe
      if (dy > 30 && directionRef.current.y !== -1) nextDirectionRef.current = { x: 0, y: 1 };
      else if (dy < -30 && directionRef.current.y !== 1) nextDirectionRef.current = { x: 0, y: -1 };
    }

    if (Math.abs(dx) > 30 || Math.abs(dy) > 30) {
      touchStartRef.current = { x: touchEndX, y: touchEndY };
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full">
      {/* Score Board */}
      <div className="flex gap-4 sm:gap-8 text-[#00ffff] font-digital text-3xl sm:text-4xl screen-tear">
        <div className="flex items-center gap-2 bg-black px-4 py-2 border-2 border-[#ff00ff] shadow-[4px_4px_0_#00ffff]">
          <span className="glitch" data-text="SCORE:">SCORE:</span>
          <span className="text-white glitch" data-text={score.toString().padStart(4, '0')}>{score.toString().padStart(4, '0')}</span>
        </div>
        <div className="flex items-center gap-2 bg-black px-4 py-2 border-2 border-[#00ffff] shadow-[4px_4px_0_#ff00ff]">
          <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-[#ff00ff]" />
          <span className="text-white glitch" data-text={highScore.toString().padStart(4, '0')}>{highScore.toString().padStart(4, '0')}</span>
        </div>
      </div>

      {/* Game Board */}
      <div
        className="relative bg-black border-4 border-[#00ffff] p-1 shadow-[8px_8px_0_#ff00ff] touch-none mt-4"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
      >
        <div
          className="grid bg-black w-[90vw] max-w-[400px] aspect-square"
          style={{
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnake = snake.some((segment) => segment.x === x && segment.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={i}
                className={`w-full h-full border border-[#00ffff]/20 ${
                  isHead
                    ? 'bg-white shadow-[0_0_10px_#fff] z-10'
                    : isSnake
                    ? 'bg-[#00ffff]'
                    : isFood
                    ? 'bg-[#ff00ff] animate-pulse'
                    : 'bg-transparent'
                }`}
              />
            );
          })}
        </div>

        {/* Overlays */}
        {!isStarted && !gameOver && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-20">
            <button
              onClick={resetGame}
              className="flex items-center gap-2 px-6 py-3 bg-black text-[#00ffff] border-2 border-[#00ffff] font-digital text-2xl tracking-widest hover:bg-[#00ffff] hover:text-black transition-colors shadow-[4px_4px_0_#ff00ff] glitch"
              data-text="INITIATE_SEQUENCE"
            >
              <Play className="w-6 h-6" /> INITIATE_SEQUENCE
            </button>
          </div>
        )}

        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-20 screen-tear">
            <h2 className="text-5xl sm:text-6xl font-digital text-[#ff00ff] mb-2 glitch" data-text="FATAL_ERROR">
              FATAL_ERROR
            </h2>
            <p className="text-[#00ffff] font-digital text-2xl mb-6 glitch" data-text={`DATA_CORRUPTED: ${score}`}>
              DATA_CORRUPTED: {score}
            </p>
            <button
              onClick={resetGame}
              className="flex items-center gap-2 px-6 py-3 bg-black text-[#ff00ff] border-2 border-[#ff00ff] font-digital text-2xl tracking-widest hover:bg-[#ff00ff] hover:text-black transition-colors shadow-[4px_4px_0_#00ffff] glitch"
              data-text="REBOOT_SYSTEM"
            >
              <RotateCcw className="w-6 h-6" /> REBOOT_SYSTEM
            </button>
          </div>
        )}
      </div>

      <div className="text-[#00ffff]/60 font-digital text-xl flex flex-col sm:flex-row items-center gap-2 sm:gap-4 text-center mt-4">
        <span className="glitch" data-text="[W][A][S][D] / ARROWS / SWIPE to move">[W][A][S][D] / ARROWS / SWIPE to move</span>
        <span className="hidden sm:inline text-[#ff00ff]">|</span>
        <span className="glitch" data-text="[SPACE] to start/restart">[SPACE] to start/restart</span>
      </div>
    </div>
  );
}
