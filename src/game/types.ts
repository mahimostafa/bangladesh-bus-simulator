/**
 * Shared contracts between the Babylon.js simulation layer and the React UI shell.
 * Zero React or DOM-framework dependencies belong in this file.
 */

export type GameMode = 'menu' | 'exploring';

export type TimeOfDay = 'morning' | 'midday' | 'dusk';

export type CameraPresetId = 'orbit' | 'quarter' | 'front' | 'top';

export type ShadowQuality = 'off' | 'medium' | 'high';

export interface GraphicsSettings {
  shadowQuality: ShadowQuality;
  resolutionScale: number; // 0.65 - 1.0 (maps to engine.setHardwareScalingLevel(1 / scale))
  fogEnabled: boolean;
  showReferenceGrid: boolean;
  showReferenceChassis: boolean;
  fovDegrees: number;
  cameraDamping: number; // 0.02 - 0.16 lerp factor
  autoOrbitInMenu: boolean;
}

export interface LoadProgress {
  stage: string;
  progress: number; // 0..1
  complete: boolean;
}

export interface AssetLoadState {
  status: 'idle' | 'loading' | 'loaded' | 'error';
  fileName?: string;
  meshCount?: number;
  vertexCount?: number;
  dimensionsMeters?: {
    length: number;
    width: number;
    height: number;
  };
  progress?: number;
  errorMessage?: string;
}

export interface EngineSnapshot {
  fps: number;
  drawCalls: number;
  activeMeshes: number;
  cameraPreset: CameraPresetId;
  timeOfDay: TimeOfDay;
  cameraDistance: number;
  cameraTarget: { x: number; y: number; z: number };
  asset: AssetLoadState;
}

export interface GameEngineEvents {
  loadProgress: LoadProgress;
  snapshot: EngineSnapshot;
  assetState: AssetLoadState;
  contextLost: undefined;
  contextRestored: undefined;
  error: { message: string };
}

export interface CameraPresetConfig {
  id: CameraPresetId;
  label: string;
  alpha: number; // radians
  beta: number; // radians
  radius: number; // meters
  target: { x: number; y: number; z: number };
}

export interface LightingPresetConfig {
  id: TimeOfDay;
  label: string;
  skyTopHex: string;
  skyHorizonHex: string;
  skyGroundHex: string;
  fogHex: string;
  fogDensity: number;
  sunDirection: { x: number; y: number; z: number };
  sunDiffuseHex: string;
  sunSpecularHex: string;
  sunIntensity: number;
  hemiSkyHex: string;
  hemiGroundHex: string;
  hemiIntensity: number;
  exposure: number;
  contrast: number;
  lampIntensity: number;
}
