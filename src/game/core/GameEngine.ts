import { Engine } from '@babylonjs/core/Engines/engine';
import { Scene } from '@babylonjs/core/scene';
import { SceneInstrumentation } from '@babylonjs/core/Instrumentation/sceneInstrumentation';
import { DEFAULT_GRAPHICS_SETTINGS } from '../config';
import { CameraController } from '../controllers/CameraController';
import { ReferenceChassis } from '../scene/ReferenceChassis';
import { SkyAndLighting } from '../scene/SkyAndLighting';
import { TestEnvironment } from '../scene/TestEnvironment';
import type {
  AssetLoadState,
  CameraPresetId,
  EngineSnapshot,
  GameEngineEvents,
  GameMode,
  GraphicsSettings,
  TimeOfDay,
} from '../types';
import { AssetLoader } from './AssetLoader';
import { EventBus } from './EventBus';

function yieldFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

/**
 * Top-level Babylon.js engine & scene orchestrator for Bangladesh Bus Simulator.
 * Completely independent of React — communicates outward strictly via typed EventBus events.
 */
export class GameEngine {
  public readonly events = new EventBus<GameEngineEvents>();

  private readonly canvas: HTMLCanvasElement;
  private engine: Engine | null = null;
  private scene: Scene | null = null;
  private instrumentation: SceneInstrumentation | null = null;
  private skyAndLighting: SkyAndLighting | null = null;
  private environment: TestEnvironment | null = null;
  private referenceChassis: ReferenceChassis | null = null;
  private cameraController: CameraController | null = null;
  private assetLoader: AssetLoader | null = null;

  private settings: GraphicsSettings = { ...DEFAULT_GRAPHICS_SETTINGS };
  private mode: GameMode = 'menu';
  private timeOfDay: TimeOfDay = 'morning';
  private assetState: AssetLoadState = { status: 'idle' };

  private resizeObserver: ResizeObserver | null = null;
  private lastSnapshotTime = 0;
  private isDisposed = false;
  private isInitialized = false;

  private readonly onResizeBound: () => void;
  private readonly onContextLostBound: (e: Event) => void;
  private readonly onContextRestoredBound: () => void;

  constructor(canvas: HTMLCanvasElement, initialSettings?: Partial<GraphicsSettings>) {
    this.canvas = canvas;
    if (initialSettings) {
      this.settings = { ...this.settings, ...initialSettings };
    }

    this.onResizeBound = () => {
      this.engine?.resize();
    };
    this.onContextLostBound = (event: Event) => {
      event.preventDefault();
      this.events.emit('contextLost', undefined);
    };
    this.onContextRestoredBound = () => {
      this.engine?.resize();
      this.events.emit('contextRestored', undefined);
    };
  }

  public async initialize(): Promise<void> {
    if (this.isDisposed || this.isInitialized) {
      return;
    }

    try {
      this.emitProgress('Initializing WebGL engine', 0.14);
      await yieldFrame();
      if (this.isDisposed) return;

      this.canvas.addEventListener('webglcontextlost', this.onContextLostBound, false);
      this.canvas.addEventListener('webglcontextrestored', this.onContextRestoredBound, false);

      const engine = new Engine(this.canvas, true, {
        preserveDrawingBuffer: false,
        stencil: true,
        powerPreference: 'high-performance',
        adaptToDeviceRatio: true,
      });
      this.engine = engine;
      this.applyResolutionScale(this.settings.resolutionScale);

      this.emitProgress('Creating simulation scene', 0.3);
      await yieldFrame();
      if (this.isDisposed) return;

      const scene = new Scene(engine);
      scene.useRightHandedSystem = false;
      this.scene = scene;

      this.instrumentation = new SceneInstrumentation(scene);
      this.instrumentation.captureFrameTime = false;

      this.emitProgress('Configuring sky and lighting rig', 0.48);
      await yieldFrame();
      if (this.isDisposed) return;

      const skyAndLighting = new SkyAndLighting(
        scene,
        this.timeOfDay,
        this.settings.shadowQuality,
        this.settings.fogEnabled
      );
      this.skyAndLighting = skyAndLighting;

      this.emitProgress('Building proving ground environment', 0.68);
      await yieldFrame();
      if (this.isDisposed) return;

      const environment = new TestEnvironment(scene, (mesh) => {
        skyAndLighting.registerShadowCaster(mesh);
      });
      environment.setGridVisible(this.settings.showReferenceGrid);
      this.environment = environment;

      const referenceChassis = new ReferenceChassis(scene, (mesh) => {
        skyAndLighting.registerShadowCaster(mesh);
      });
      referenceChassis.setVisible(this.settings.showReferenceChassis);
      this.referenceChassis = referenceChassis;

      this.applyTimeOfDay(this.timeOfDay);

      this.emitProgress('Attaching camera and GLB asset pipeline', 0.84);
      await yieldFrame();
      if (this.isDisposed) return;

      const cameraController = new CameraController(
        scene,
        this.canvas,
        'orbit',
        this.settings.fovDegrees,
        this.settings.cameraDamping,
        this.settings.autoOrbitInMenu,
        () => {
          this.emitSnapshot();
        }
      );
      cameraController.setMode(this.mode);
      this.cameraController = cameraController;

      this.assetLoader = new AssetLoader(scene, {
        onStateChange: (state) => {
          this.assetState = state;
          this.events.emit('assetState', state);
          if (state.status === 'loaded') {
            this.referenceChassis?.setVisible(false);
          } else if (state.status === 'idle') {
            this.referenceChassis?.setVisible(this.settings.showReferenceChassis);
          }
          this.emitSnapshot();
        },
        onRegisterShadowCaster: (mesh) => {
          this.skyAndLighting?.registerShadowCaster(mesh);
        },
        onUnregisterShadowCaster: (mesh) => {
          this.skyAndLighting?.unregisterShadowCaster(mesh);
        },
      });

      this.emitProgress('Compiling shaders and starting viewport', 0.94);
      await scene.whenReadyAsync();
      if (this.isDisposed) return;

      // Keep viewport crisp inside responsive containers and split previews
      window.addEventListener('resize', this.onResizeBound);
      if (this.canvas.parentElement && typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => {
          this.engine?.resize();
        });
        this.resizeObserver.observe(this.canvas.parentElement);
      }

      engine.runRenderLoop(() => {
        if (this.isDisposed || !this.scene || !this.engine) {
          return;
        }
        const dtSeconds = this.engine.getDeltaTime() / 1000;
        this.cameraController?.update(dtSeconds);
        this.scene.render();

        const now = performance.now();
        if (now - this.lastSnapshotTime >= 250) {
          this.lastSnapshotTime = now;
          this.emitSnapshot();
        }
      });

      this.isInitialized = true;
      this.emitSnapshot();
      this.emitProgress('Ready', 1.0, true);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'WebGL could not be initialized on this browser or device.';
      this.events.emit('error', { message });
    }
  }

  public setMode(mode: GameMode): void {
    this.mode = mode;
    this.cameraController?.setMode(mode);
    this.emitSnapshot();
  }

  public setCameraPreset(presetId: CameraPresetId): void {
    this.cameraController?.setPreset(presetId);
    this.emitSnapshot();
  }

  public applyTimeOfDay(timeOfDay: TimeOfDay): void {
    this.timeOfDay = timeOfDay;
    if (!this.skyAndLighting) {
      return;
    }
    const preset = this.skyAndLighting.applyPreset(timeOfDay);
    this.environment?.setLampIntensity(preset.lampIntensity);
    this.referenceChassis?.setLampIntensity(preset.lampIntensity);
    this.emitSnapshot();
  }

  public updateSettings(patch: Partial<GraphicsSettings>): void {
    this.settings = { ...this.settings, ...patch };

    if (patch.shadowQuality !== undefined) {
      this.skyAndLighting?.setShadowQuality(patch.shadowQuality);
    }
    if (patch.resolutionScale !== undefined) {
      this.applyResolutionScale(patch.resolutionScale);
    }
    if (patch.fogEnabled !== undefined) {
      this.skyAndLighting?.setFogEnabled(patch.fogEnabled);
    }
    if (patch.showReferenceGrid !== undefined) {
      this.environment?.setGridVisible(patch.showReferenceGrid);
    }
    if (patch.showReferenceChassis !== undefined && !this.assetLoader?.hasLoadedAsset()) {
      this.referenceChassis?.setVisible(patch.showReferenceChassis);
    }
    if (patch.fovDegrees !== undefined) {
      this.cameraController?.setFovDegrees(patch.fovDegrees);
    }
    if (patch.cameraDamping !== undefined) {
      this.cameraController?.setDamping(patch.cameraDamping);
    }
    if (patch.autoOrbitInMenu !== undefined) {
      this.cameraController?.setAutoOrbitInMenu(patch.autoOrbitInMenu);
    }

    this.emitSnapshot();
  }

  public async loadAssetFile(file: File): Promise<boolean> {
    if (!this.assetLoader) {
      return false;
    }
    return this.assetLoader.loadFromFile(file);
  }

  public clearLoadedAsset(): void {
    this.assetLoader?.clearCurrentAsset();
  }

  public resetView(): void {
    this.cameraController?.setPreset('orbit');
    this.emitSnapshot();
  }

  private applyResolutionScale(scale: number): void {
    if (!this.engine) {
      return;
    }
    const clamped = Math.min(1.0, Math.max(0.65, scale));
    this.engine.setHardwareScalingLevel(1 / clamped);
  }

  private emitProgress(stage: string, progress: number, complete = false): void {
    this.events.emit('loadProgress', { stage, progress, complete });
  }

  private emitSnapshot(): void {
    if (!this.engine || !this.scene || !this.cameraController) {
      return;
    }
    const target = this.cameraController.camera.target;
    const snapshot: EngineSnapshot = {
      fps: Math.round(this.engine.getFps()),
      drawCalls: this.instrumentation?.drawCallsCounter.current ?? 0,
      activeMeshes: this.scene.getActiveMeshes().length,
      cameraPreset: this.cameraController.getActivePreset(),
      timeOfDay: this.timeOfDay,
      cameraDistance: Number(this.cameraController.camera.radius.toFixed(1)),
      cameraTarget: {
        x: Number(target.x.toFixed(1)),
        y: Number(target.y.toFixed(1)),
        z: Number(target.z.toFixed(1)),
      },
      asset: this.assetState,
    };
    this.events.emit('snapshot', snapshot);
  }

  public dispose(): void {
    if (this.isDisposed) {
      return;
    }
    this.isDisposed = true;
    this.isInitialized = false;

    window.removeEventListener('resize', this.onResizeBound);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;

    this.canvas.removeEventListener('webglcontextlost', this.onContextLostBound);
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestoredBound);

    this.engine?.stopRenderLoop();

    this.assetLoader?.dispose();
    this.assetLoader = null;

    this.cameraController?.dispose();
    this.cameraController = null;

    this.referenceChassis?.dispose();
    this.referenceChassis = null;

    this.environment?.dispose();
    this.environment = null;

    this.skyAndLighting?.dispose();
    this.skyAndLighting = null;

    this.instrumentation?.dispose();
    this.instrumentation = null;

    this.scene?.dispose();
    this.scene = null;

    this.engine?.dispose();
    this.engine = null;

    this.events.clear();
  }
}
