import { Keyboard, SlidersHorizontal, Upload } from 'lucide-react';
import type { AssetLoadState } from '../game/types';

interface MainMenuProps {
  assetState: AssetLoadState;
  onEnterTestGround: () => void;
  onOpenSettings: () => void;
  onOpenControls: () => void;
  onTriggerAssetUpload: () => void;
  onClearAsset: () => void;
}

export function MainMenu({
  assetState,
  onEnterTestGround,
  onOpenSettings,
  onOpenControls,
  onTriggerAssetUpload,
  onClearAsset,
}: MainMenuProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
      {/* Subtle edge gradient scrim ensuring crisp legibility without obstructing the 3D scene */}
      <div className="pointer-events-none fixed inset-0 bg-gradient-to-r from-[#0b1011]/85 via-[#0b1011]/35 to-transparent" />
      <div className="pointer-events-none fixed inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0b1011]/70 to-transparent" />

      {/* Top row metadata */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10 sm:py-7">
        <span className="bbs-font-display text-xl font-bold tracking-tight text-[#f4f1ea] whitespace-nowrap shrink-0">
          BBS
        </span>
        <div className="flex items-center gap-2 text-xs text-[#c7ccc9]">
          <span>Proving Ground</span>
          <span aria-hidden="true">·</span>
          <span>Babylon.js</span>
        </div>
      </header>

      {/* Main title & actions anchored left, keeping right 3D scene unobstructed */}
      <main className="relative z-10 px-6 sm:px-10 my-auto max-w-xl">
        <p className="text-xs font-medium tracking-wide text-[#f59e0b]">
          Simulation Foundation
        </p>
        <h1 className="bbs-font-display mt-2 text-5xl sm:text-7xl font-bold tracking-tight text-[#f4f1ea] leading-[0.95] [text-wrap:balance]">
          Bangladesh Bus Simulator
        </h1>
        <p className="mt-4 text-sm sm:text-base text-[#d2d6d3] max-w-md leading-relaxed">
          Modular 3D simulation environment with real-time lighting presets, reference coach scale rig, and direct GLB/glTF asset loading.
        </p>

        <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onEnterTestGround}
            className="min-h-[44px] px-7 py-2.5 bg-[#d97706] hover:bg-[#e38616] active:bg-[#c26804] text-[#0e1314] text-sm font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Enter Test Ground
          </button>

          <button
            type="button"
            onClick={onTriggerAssetUpload}
            className="min-h-[44px] px-5 py-2.5 bg-[#0e1314]/70 hover:bg-[#1a2224]/85 text-[#f4f1ea] border border-white/18 text-sm font-medium rounded-sm backdrop-blur-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-4 h-4 shrink-0" />
            <span>Load GLB</span>
          </button>
        </div>

        {/* Inline secondary menu actions */}
        <div className="pointer-events-auto mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[#c7ccc9]">
          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[40px] inline-flex items-center gap-2 hover:text-[#f4f1ea] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>Graphics Settings</span>
          </button>
          <button
            type="button"
            onClick={onOpenControls}
            className="min-h-[40px] inline-flex items-center gap-2 hover:text-[#f4f1ea] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Keyboard className="w-4 h-4 shrink-0" />
            <span>Controls</span>
          </button>
        </div>

        {assetState.status === 'loaded' && (
          <div className="pointer-events-auto mt-5 flex flex-wrap items-center gap-2 text-xs text-[#d6d3cb]">
            <span>Loaded: {assetState.fileName}</span>
            <span aria-hidden="true">·</span>
            <span className="bbs-font-mono">{assetState.meshCount} meshes</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onClearAsset}
              className="text-[#f59e0b] hover:text-[#fbbf24] underline underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Restore test rig
            </button>
          </div>
        )}

        {assetState.status === 'error' && (
          <p className="mt-5 text-xs text-[#f87171]">
            Failed to load {assetState.fileName}: {assetState.errorMessage}
          </p>
        )}
      </main>

      {/* Quiet bottom helper line */}
      <footer className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-6 py-5 sm:px-10 text-xs text-[#9ea6a3]">
        <span>Drag to orbit · Scroll to zoom</span>
        <span>11.8m scale proxy active until a GLB/glTF vehicle is imported</span>
      </footer>
    </div>
  );
}
