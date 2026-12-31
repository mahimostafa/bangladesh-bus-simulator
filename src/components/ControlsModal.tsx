import { X } from 'lucide-react';

interface ControlsModalProps {
  open: boolean;
  onClose: () => void;
}

const CONTROL_ITEMS = [
  { key: 'Left Drag', action: 'Orbit camera around target' },
  { key: 'Right Drag', action: 'Pan camera target laterally' },
  { key: 'Scroll Wheel', action: 'Zoom in and out' },
  { key: 'W A S D / Arrows', action: 'Move camera focus along highway' },
  { key: 'Q / E', action: 'Lower or raise camera focus height' },
  { key: 'Shift', action: 'Increase camera pan speed' },
  { key: '1 – 4', action: 'Switch between camera presets' },
  { key: 'R', action: 'Reset to default overview camera' },
];

export function ControlsModal({ open, onClose }: ControlsModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Viewport Controls"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#121819] border border-white/12 rounded-sm p-6 text-[#f4f1ea] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <h2 className="bbs-font-display text-2xl font-bold tracking-tight">Controls</h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-sm text-[#a9b0ad] hover:text-[#f4f1ea] hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Close controls"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ul className="mt-4 divide-y divide-white/8 text-sm">
          {CONTROL_ITEMS.map((item) => (
            <li key={item.key} className="flex items-center justify-between gap-4 py-2.5">
              <span className="text-[#c7ccc9]">{item.action}</span>
              <span className="bbs-font-mono text-xs text-[#f59e0b] whitespace-nowrap shrink-0">
                {item.key}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-6 bg-[#d97706] hover:bg-[#e38616] text-[#0e1314] text-xs font-semibold rounded-sm transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
