import type { LoadProgress } from '../game/types';

interface LoadingScreenProps {
  progress: LoadProgress;
  visible: boolean;
}

export function LoadingScreen({ progress, visible }: LoadingScreenProps) {
  const percentage = Math.round(Math.max(0, Math.min(1, progress.progress)) * 100);

  return (
    <div
      className={`bbs-transition fixed inset-0 z-50 flex flex-col justify-between bg-[#0e1314] p-6 sm:p-10 transition-opacity duration-300 ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!visible}
    >
      <div className="flex items-center justify-between text-xs text-[#a9b0ad]">
        <span className="tracking-wide">Bangladesh Bus Simulator</span>
        <span>Proving Ground</span>
      </div>

      <div className="mx-auto w-full max-w-lg">
        <h1 className="bbs-font-display text-5xl sm:text-6xl font-bold tracking-tight text-[#f4f1ea] leading-none [text-wrap:balance]">
          Bangladesh Bus Simulator
        </h1>
        <p className="mt-3 text-sm text-[#a9b0ad] max-w-md leading-relaxed">
          Preparing the Babylon.js 3D renderer, lighting rig, and modular proving ground environment.
        </p>

        <div className="mt-10">
          <div className="flex items-baseline justify-between gap-4 text-xs">
            <span className="text-[#d6d3cb] truncate">{progress.stage}</span>
            <span className="bbs-font-mono text-[#f59e0b] shrink-0">{percentage}%</span>
          </div>
          <div className="mt-2.5 h-[2px] w-full overflow-hidden bg-white/12">
            <div
              className="h-full origin-left bg-[#d97706] transition-transform duration-200 ease-out"
              style={{ transform: `scaleX(${Math.max(0.02, progress.progress)})` }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#7d8683]">
        <span>WebGL Renderer · GLB / glTF Ready</span>
        <span>Iteration 1 Foundation</span>
      </div>
    </div>
  );
}
