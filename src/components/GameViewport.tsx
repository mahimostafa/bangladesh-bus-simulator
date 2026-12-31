import { useEffect, useRef } from 'react';
import { GameEngine } from '../game/core/GameEngine';
import type {
  AssetLoadState,
  EngineSnapshot,
  GraphicsSettings,
  LoadProgress,
} from '../game/types';

interface GameViewportProps {
  initialSettings: GraphicsSettings;
  onEngineReady: (engine: GameEngine | null) => void;
  onLoadProgress: (progress: LoadProgress) => void;
  onSnapshot: (snapshot: EngineSnapshot) => void;
  onAssetState: (state: AssetLoadState) => void;
  onContextLost: () => void;
  onContextRestored: () => void;
  onError: (message: string) => void;
}

/**
 * React bridge that mounts the full-screen Babylon.js <canvas>, instantiates
 * the headless GameEngine module, and strictly disposes all GPU resources on unmount.
 */
export function GameViewport({
  initialSettings,
  onEngineReady,
  onLoadProgress,
  onSnapshot,
  onAssetState,
  onContextLost,
  onContextRestored,
  onError,
}: GameViewportProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const callbacksRef = useRef({
    onEngineReady,
    onLoadProgress,
    onSnapshot,
    onAssetState,
    onContextLost,
    onContextRestored,
    onError,
  });

  useEffect(() => {
    callbacksRef.current = {
      onEngineReady,
      onLoadProgress,
      onSnapshot,
      onAssetState,
      onContextLost,
      onContextRestored,
      onError,
    };
  });

  const initialSettingsRef = useRef(initialSettings);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const engine = new GameEngine(canvas, initialSettingsRef.current);

    const offProgress = engine.events.on('loadProgress', (payload) => {
      callbacksRef.current.onLoadProgress(payload);
    });
    const offSnapshot = engine.events.on('snapshot', (payload) => {
      callbacksRef.current.onSnapshot(payload);
    });
    const offAsset = engine.events.on('assetState', (payload) => {
      callbacksRef.current.onAssetState(payload);
    });
    const offLost = engine.events.on('contextLost', () => {
      callbacksRef.current.onContextLost();
    });
    const offRestored = engine.events.on('contextRestored', () => {
      callbacksRef.current.onContextRestored();
    });
    const offError = engine.events.on('error', ({ message }) => {
      callbacksRef.current.onError(message);
    });

    callbacksRef.current.onEngineReady(engine);
    void engine.initialize();

    return () => {
      offProgress();
      offSnapshot();
      offAsset();
      offLost();
      offRestored();
      offError();
      callbacksRef.current.onEngineReady(null);
      engine.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="block h-full w-full touch-none select-none outline-none"
      aria-label="Bangladesh Bus Simulator 3D Viewport"
    />
  );
}
