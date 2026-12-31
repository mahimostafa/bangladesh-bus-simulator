import {
  ChevronLeft,
  Keyboard,
  RotateCcw,
  SlidersHorizontal,
  Upload,
  X,
} from 'lucide-react';
import { CAMERA_PRESET_LIST, LIGHTING_PRESET_LIST } from '../game/config';
import type {
  AssetLoadState,
  CameraPresetId,
  EngineSnapshot,
  TimeOfDay,
} from '../game/types';

interface ActiveHUDProps {
  snapshot: EngineSnapshot | null;
  assetState: AssetLoadState;
  activePreset: CameraPresetId;
  timeOfDay: TimeOfDay;
  onReturnToMenu: () => void;
  onSelectPreset: (preset: CameraPresetId) => void;
  onSelectTimeOfDay: (timeOfDay: TimeOfDay) => void;
  onResetView: () => void;
  onOpenSettings: () => void;
  onOpenControls: () => void;
  onTriggerAssetUpload: () => void;
  onClearAsset: () => void;
}

export function ActiveHUD({
  snapshot,
  assetState,
  activePreset,
  timeOfDay,
  onReturnToMenu,
  onSelectPreset,
  onSelectTimeOfDay,
  onResetView,
  onOpenSettings,
  onOpenControls,
  onTriggerAssetUpload,
  onClearAsset,
}: ActiveHUDProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* Top minimal bar */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="pointer-events-auto flex items-center gap-2 bg-[#0e1314]/72 backdrop-blur-md border border-white/12 rounded-sm px-2 py-1.5">
          <button
            type="button"
            onClick={onReturnToMenu}
            className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 text-xs font-medium text-[#e6e4de] hover:text-[#ffffff] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 shrink-0" />
            <span>Menu</span>
          </button>
          <span className="h-4 w-px bg-white/12" aria-hidden="true" />
          <span className="bbs-font-display px-2 text-base font-bold tracking-tight text-[#f4f1ea] whitespace-nowrap shrink-0">
            BBS Test Ground
          </span>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[#0e1314]/72 backdrop-blur-md border border-white/12 rounded-sm p-1">
          <button
            type="button"
            onClick={onTriggerAssetUpload}
            className="min-h-[36px] px-3 text-xs font-medium text-[#f4f1ea] hover:bg-white/10 rounded-sm transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            title="Import local .glb or .gltf model"
          >
            <Upload className="w-3.5 h-3.5 shrink-0" />
            <span>Load GLB</span>
          </button>
          <button
            type="button"
            onClick={onResetView}
            className="min-h-[36px] px-2.5 text-xs font-medium text-[#d2d6d3] hover:text-[#ffffff] hover:bg-white/10 rounded-sm transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            title="Reset camera view (R)"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={onOpenControls}
            className="min-h-[36px] px-2.5 text-xs font-medium text-[#d2d6d3] hover:text-[#ffffff] hover:bg-white/10 rounded-sm transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Controls"
          >
            <Keyboard className="w-3.5 h-3.5 shrink-0" />
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="min-h-[36px] px-2.5 text-xs font-medium text-[#d2d6d3] hover:text-[#ffffff] hover:bg-white/10 rounded-sm transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Graphics Settings"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
          </button>
        </div>
      </div>

      {/* Transient loaded / error notice */}
      {assetState.status !== 'idle' && (
        <div className="pointer-events-auto self-start mt-2 max-w-sm bg-[#0e1314]/78 backdrop-blur-md border border-white/12 rounded-sm px-3.5 py-2.5 text-xs text-[#e6e4de]">
          {assetState.status === 'loading' && (
            <div className="flex items-center gap-3">
              <span className="truncate">Loading {assetState.fileName}</span>
              <span className="bbs-font-mono text-[#f59e0b] shrink-0">
                {Math.round((assetState.progress ?? 0) * 100)}%
              </span>
            </div>
          )}
          {assetState.status === 'loaded' && (
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-[#f4f1ea] truncate">{assetState.fileName}</p>
                <p className="mt-1 bbs-font-mono text-[11px] text-[#b4bbb8]">
                  {assetState.dimensionsMeters
                    ? `${assetState.dimensionsMeters.length}m × ${assetState.dimensionsMeters.width}m × ${assetState.dimensionsMeters.height}m`
                    : `${assetState.meshCount} meshes`}
                  {' · '}
                  {assetState.vertexCount?.toLocaleString() ?? 0} verts
                </p>
              </div>
              <button
                type="button"
                onClick={onClearAsset}
                className="text-[#a9b0ad] hover:text-[#ffffff] p-0.5 cursor-pointer"
                aria-label="Remove loaded model and restore reference rig"
                title="Remove model"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          {assetState.status === 'error' && (
            <p className="text-[#f87171]">{assetState.errorMessage}</p>
          )}
        </div>
      )}

      {/* Bottom unobtrusive camera & lighting bar */}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-3">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          {/* Camera presets */}
          <div
            className="flex items-center gap-0.5 bg-[#0e1314]/72 backdrop-blur-md border border-white/12 rounded-sm p-1"
            role="group"
            aria-label="Camera Presets"
          >
            {CAMERA_PRESET_LIST.map((preset, idx) => {
              const active = preset.id === activePreset;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className={`min-h-[34px] px-2.5 sm:px-3 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#d97706] text-[#0e1314]'
                      : 'text-[#d2d6d3] hover:text-[#ffffff] hover:bg-white/10'
                  }`}
                  title={`Shortcut ${idx + 1}`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Lighting time-of-day selector */}
          <div
            className="flex items-center gap-0.5 bg-[#0e1314]/72 backdrop-blur-md border border-white/12 rounded-sm p-1"
            role="group"
            aria-label="Lighting Presets"
          >
            {LIGHTING_PRESET_LIST.map((preset) => {
              const active = preset.id === timeOfDay;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectTimeOfDay(preset.id)}
                  className={`min-h-[34px] px-2.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-white/18 text-[#f4f1ea]'
                      : 'text-[#a9b0ad] hover:text-[#f4f1ea] hover:bg-white/8'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Real Babylon.js renderer metrics (compact, tabular) */}
        {snapshot && (
          <div className="hidden md:flex items-center gap-3 bg-[#0e1314]/65 backdrop-blur-sm border border-white/10 rounded-sm px-3 py-2 text-[11px] text-[#c7ccc9] bbs-font-mono">
            <span>{snapshot.fps} FPS</span>
            <span className="text-white/25" aria-hidden="true">|</span>
            <span>{snapshot.drawCalls} draws</span>
            <span className="text-white/25" aria-hidden="true">|</span>
            <span>{snapshot.cameraDistance}m</span>
          </div>
        )}
      </div>
    </div>
  );
}
