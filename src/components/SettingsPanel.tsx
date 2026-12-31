import { X } from 'lucide-react';
import { DEFAULT_GRAPHICS_SETTINGS } from '../game/config';
import type { GraphicsSettings, ShadowQuality } from '../game/types';

interface SettingsPanelProps {
  open: boolean;
  settings: GraphicsSettings;
  hasCustomAsset: boolean;
  onChange: (patch: Partial<GraphicsSettings>) => void;
  onClose: () => void;
}

const SHADOW_OPTIONS: Array<{ id: ShadowQuality; label: string }> = [
  { id: 'off', label: 'Off' },
  { id: 'medium', label: 'Medium' },
  { id: 'high', label: 'High' },
];

export function SettingsPanel({
  open,
  settings,
  hasCustomAsset,
  onChange,
  onClose,
}: SettingsPanelProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-end bg-black/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Graphics Settings"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-sm flex-col bg-[#121819] border-l border-white/12 p-6 text-[#f4f1ea] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-5 border-b border-white/10">
          <h2 className="bbs-font-display text-2xl font-bold tracking-tight">
            Graphics Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-sm text-[#a9b0ad] hover:text-[#f4f1ea] hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6 space-y-6">
          {/* Shadow quality */}
          <div>
            <label className="block text-xs font-medium text-[#d2d6d3] mb-2.5">
              Shadow Quality
            </label>
            <div className="grid grid-cols-3 gap-1 bg-white/6 p-1 rounded-sm">
              {SHADOW_OPTIONS.map((opt) => {
                const active = settings.shadowQuality === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ shadowQuality: opt.id })}
                    className={`min-h-[36px] text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#d97706] text-[#0e1314]'
                        : 'text-[#c7ccc9] hover:text-[#ffffff]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Resolution scale */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2.5">
              <label htmlFor="bbs-res-scale" className="font-medium text-[#d2d6d3]">
                Resolution Scale
              </label>
              <span className="bbs-font-mono text-[#f59e0b]">
                {Math.round(settings.resolutionScale * 100)}%
              </span>
            </div>
            <input
              id="bbs-res-scale"
              type="range"
              min={0.65}
              max={1}
              step={0.05}
              value={settings.resolutionScale}
              onChange={(e) => onChange({ resolutionScale: Number(e.target.value) })}
              className="bbs-range w-full"
            />
          </div>

          {/* Camera FOV */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2.5">
              <label htmlFor="bbs-fov" className="font-medium text-[#d2d6d3]">
                Camera Field of View
              </label>
              <span className="bbs-font-mono text-[#f59e0b]">{settings.fovDegrees}°</span>
            </div>
            <input
              id="bbs-fov"
              type="range"
              min={32}
              max={68}
              step={1}
              value={settings.fovDegrees}
              onChange={(e) => onChange({ fovDegrees: Number(e.target.value) })}
              className="bbs-range w-full"
            />
          </div>

          {/* Camera damping */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2.5">
              <label htmlFor="bbs-damping" className="font-medium text-[#d2d6d3]">
                Camera Transition Damping
              </label>
              <span className="bbs-font-mono text-[#f59e0b]">
                {settings.cameraDamping.toFixed(2)}
              </span>
            </div>
            <input
              id="bbs-damping"
              type="range"
              min={0.03}
              max={0.2}
              step={0.01}
              value={settings.cameraDamping}
              onChange={(e) => onChange({ cameraDamping: Number(e.target.value) })}
              className="bbs-range w-full"
            />
          </div>

          {/* Toggles */}
          <div className="pt-4 border-t border-white/10 space-y-3.5">
            <ToggleRow
              label="Atmospheric Fog"
              checked={settings.fogEnabled}
              onChange={(fogEnabled) => onChange({ fogEnabled })}
            />
            <ToggleRow
              label="Ground Scale Grid (2m)"
              checked={settings.showReferenceGrid}
              onChange={(showReferenceGrid) => onChange({ showReferenceGrid })}
            />
            <ToggleRow
              label="Reference Coach Rig"
              checked={hasCustomAsset ? false : settings.showReferenceChassis}
              disabled={hasCustomAsset}
              onChange={(showReferenceChassis) => onChange({ showReferenceChassis })}
            />
            <ToggleRow
              label="Menu Auto-Orbit"
              checked={settings.autoOrbitInMenu}
              onChange={(autoOrbitInMenu) => onChange({ autoOrbitInMenu })}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onChange(DEFAULT_GRAPHICS_SETTINGS)}
            className="min-h-[40px] px-4 text-xs font-medium text-[#c7ccc9] hover:text-[#f4f1ea] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reset Defaults
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-6 bg-[#d97706] hover:bg-[#e38616] text-[#0e1314] text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  );
}

interface ToggleRowProps {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}

function ToggleRow({ label, checked, disabled = false, onChange }: ToggleRowProps) {
  return (
    <label
      className={`flex items-center justify-between gap-4 text-sm ${
        disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer'
      }`}
    >
      <span className="text-[#e6e4de]">{label}</span>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 accent-[#d97706] cursor-pointer disabled:cursor-not-allowed"
      />
    </label>
  );
}
