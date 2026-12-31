import { useCallback, useEffect, useRef, useState } from 'react';
import { ActiveHUD } from './components/ActiveHUD';
import { ControlsModal } from './components/ControlsModal';
import { ErrorFallback } from './components/ErrorFallback';
import { GameViewport } from './components/GameViewport';
import { LoadingScreen } from './components/LoadingScreen';
import { MainMenu } from './components/MainMenu';
import { SettingsPanel } from './components/SettingsPanel';
import { DEFAULT_GRAPHICS_SETTINGS } from './game/config';
import type { GameEngine } from './game/core/GameEngine';
import type {
  AssetLoadState,
  CameraPresetId,
  EngineSnapshot,
  GameMode,
  GraphicsSettings,
  LoadProgress,
  TimeOfDay,
} from './game/types';

export default function App() {
  const engineRef = useRef<GameEngine | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<GameMode>('menu');
  const [settings, setSettings] = useState<GraphicsSettings>(DEFAULT_GRAPHICS_SETTINGS);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('orbit');
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');
  const [isDragOver, setIsDragOver] = useState(false);

  const [loadProgress, setLoadProgress] = useState<LoadProgress>({
    stage: 'Initializing application',
    progress: 0.04,
    complete: false,
  });
  const [showLoader, setShowLoader] = useState(true);
  const [snapshot, setSnapshot] = useState<EngineSnapshot | null>(null);
  const [assetState, setAssetState] = useState<AssetLoadState>({ status: 'idle' });
  const [contextLost, setContextLost] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [viewportKey, setViewportKey] = useState(0);

  const handleEngineReady = useCallback((engine: GameEngine | null) => {
    engineRef.current = engine;
  }, []);

  const handleLoadProgress = useCallback((progress: LoadProgress) => {
    setLoadProgress(progress);
    if (progress.complete) {
      window.setTimeout(() => {
        setShowLoader(false);
      }, 220);
    }
  }, []);

  const handleSnapshot = useCallback((next: EngineSnapshot) => {
    setSnapshot(next);
    setActivePreset(next.cameraPreset);
    setTimeOfDay(next.timeOfDay);
  }, []);

  const handleAssetState = useCallback((state: AssetLoadState) => {
    setAssetState(state);
  }, []);

  const handleContextLost = useCallback(() => {
    setContextLost(true);
  }, []);

  const handleContextRestored = useCallback(() => {
    setContextLost(false);
  }, []);

  const handleError = useCallback((message: string) => {
    setErrorMessage(message);
    setShowLoader(false);
  }, []);

  const handleEnterTestGround = useCallback(() => {
    setMode('exploring');
    engineRef.current?.setMode('exploring');
  }, []);

  const handleReturnToMenu = useCallback(() => {
    setMode('menu');
    setSettingsOpen(false);
    setControlsOpen(false);
    engineRef.current?.setMode('menu');
  }, []);

  const handleSelectPreset = useCallback((preset: CameraPresetId) => {
    setActivePreset(preset);
    engineRef.current?.setCameraPreset(preset);
  }, []);

  const handleSelectTimeOfDay = useCallback((next: TimeOfDay) => {
    setTimeOfDay(next);
    engineRef.current?.applyTimeOfDay(next);
  }, []);

  const handleResetView = useCallback(() => {
    setActivePreset('orbit');
    engineRef.current?.resetView();
  }, []);

  const handleUpdateSettings = useCallback((patch: Partial<GraphicsSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    engineRef.current?.updateSettings(patch);
  }, []);

  const handleTriggerAssetUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (file) {
        void engineRef.current?.loadAssetFile(file);
      }
    },
    []
  );

  const handleClearAsset = useCallback(() => {
    engineRef.current?.clearLoadedAsset();
  }, []);

  const handleRetryViewport = useCallback(() => {
    setErrorMessage(null);
    setContextLost(false);
    setShowLoader(true);
    setLoadProgress({
      stage: 'Restarting renderer',
      progress: 0.06,
      complete: false,
    });
    setViewportKey((prev) => prev + 1);
  }, []);

  // Close overlays cleanly with Escape
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (settingsOpen) {
          setSettingsOpen(false);
        } else if (controlsOpen) {
          setControlsOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settingsOpen, controlsOpen]);

  // Drag-and-drop GLB/glTF asset loading anywhere over the viewport
  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDragOver) {
      setIsDragOver(true);
    }
  }, [isDragOver]);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) {
      return;
    }
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOver(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      void engineRef.current?.loadAssetFile(file);
    }
  }, []);

  return (
    <div
      className="relative h-screen w-screen overflow-hidden bg-[#0e1314] select-none"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {/* Hidden local GLB/glTF file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".glb,.gltf"
        className="hidden"
        onChange={handleFileChange}
        aria-hidden="true"
      />

      {/* Full-screen Babylon.js 3D viewport */}
      <div className="h-full w-full">
        <GameViewport
          key={viewportKey}
          initialSettings={settings}
          onEngineReady={handleEngineReady}
          onLoadProgress={handleLoadProgress}
          onSnapshot={handleSnapshot}
          onAssetState={handleAssetState}
          onContextLost={handleContextLost}
          onContextRestored={handleContextRestored}
          onError={handleError}
        />
      </div>

      {/* Drag-and-drop indicator */}
      {isDragOver && (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-[#0e1314]/70 border-2 border-dashed border-[#d97706] m-4 rounded-sm">
          <div className="text-center">
            <p className="bbs-font-display text-3xl font-bold text-[#f4f1ea]">
              Drop GLB or glTF Model
            </p>
            <p className="mt-1 text-sm text-[#c7ccc9]">
              The asset will be centered and grounded on the proving ground bay.
            </p>
          </div>
        </div>
      )}

      {/* Menu vs Active viewport HUD */}
      {!showLoader && !errorMessage && !contextLost && mode === 'menu' && (
        <MainMenu
          assetState={assetState}
          onEnterTestGround={handleEnterTestGround}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenControls={() => setControlsOpen(true)}
          onTriggerAssetUpload={handleTriggerAssetUpload}
          onClearAsset={handleClearAsset}
        />
      )}

      {!showLoader && !errorMessage && !contextLost && mode === 'exploring' && (
        <ActiveHUD
          snapshot={snapshot}
          assetState={assetState}
          activePreset={activePreset}
          timeOfDay={timeOfDay}
          onReturnToMenu={handleReturnToMenu}
          onSelectPreset={handleSelectPreset}
          onSelectTimeOfDay={handleSelectTimeOfDay}
          onResetView={handleResetView}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenControls={() => setControlsOpen(true)}
          onTriggerAssetUpload={handleTriggerAssetUpload}
          onClearAsset={handleClearAsset}
        />
      )}

      <SettingsPanel
        open={settingsOpen}
        settings={settings}
        hasCustomAsset={assetState.status === 'loaded'}
        onChange={handleUpdateSettings}
        onClose={() => setSettingsOpen(false)}
      />

      <ControlsModal
        open={controlsOpen}
        onClose={() => setControlsOpen(false)}
      />

      <LoadingScreen progress={loadProgress} visible={showLoader && !errorMessage} />

      {contextLost && !errorMessage && (
        <ErrorFallback
          title="WebGL Context Lost"
          message="The graphics context was interrupted by the browser or GPU. Wait a moment for automatic recovery or reload the viewport."
          onRetry={handleRetryViewport}
        />
      )}

      {errorMessage && (
        <ErrorFallback
          title="Viewport Unavailable"
          message={errorMessage}
          onRetry={handleRetryViewport}
        />
      )}
    </div>
  );
}
