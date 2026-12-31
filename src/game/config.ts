import type {
  CameraPresetConfig,
  CameraPresetId,
  GraphicsSettings,
  LightingPresetConfig,
  TimeOfDay,
} from './types';

export const DEFAULT_GRAPHICS_SETTINGS: GraphicsSettings = {
  shadowQuality: 'medium',
  resolutionScale: 1.0,
  fogEnabled: true,
  showReferenceGrid: true,
  showReferenceChassis: true,
  fovDegrees: 46,
  cameraDamping: 0.08,
  autoOrbitInMenu: true,
};

/**
 * Real-world Bangladeshi intercity coach envelope (meters) used for the
 * non-final proving ground reference rig until a GLB/glTF vehicle is loaded.
 */
export const COACH_DIMENSIONS = {
  length: 11.8, // standard intercity chassis envelope
  width: 2.55, // standard road width envelope
  height: 3.65, // overall height including AC pod clearance
  wheelbase: 6.1,
  wheelRadius: 0.52,
  groundClearance: 0.34,
} as const;

export const ENVIRONMENT_CONSTANTS = {
  groundSize: 420,
  roadLength: 260,
  roadWidth: 11.2, // two-lane Bangladeshi national highway bay + inner margins
  shoulderWidth: 2.8,
  laneCount: 2,
  bollardSpacing: 20,
  lampSpacing: 32,
} as const;

export const CAMERA_PRESETS: Record<CameraPresetId, CameraPresetConfig> = {
  orbit: {
    id: 'orbit',
    label: 'Overview',
    alpha: -Math.PI * 0.68,
    beta: Math.PI * 0.39,
    radius: 17.5,
    target: { x: 0, y: 1.65, z: 0 },
  },
  quarter: {
    id: 'quarter',
    label: 'Rear 3/4',
    alpha: -Math.PI * 0.24,
    beta: Math.PI * 0.42,
    radius: 13.5,
    target: { x: 0, y: 1.55, z: 0.4 },
  },
  front: {
    id: 'front',
    label: 'Low Front',
    alpha: -Math.PI * 0.86,
    beta: Math.PI * 0.47,
    radius: 11.2,
    target: { x: 0, y: 1.45, z: -0.5 },
  },
  top: {
    id: 'top',
    label: 'Top Plan',
    alpha: -Math.PI * 0.5,
    beta: 0.14,
    radius: 28,
    target: { x: 0, y: 0.4, z: 0 },
  },
};

export const CAMERA_PRESET_LIST: CameraPresetConfig[] = [
  CAMERA_PRESETS.orbit,
  CAMERA_PRESETS.quarter,
  CAMERA_PRESETS.front,
  CAMERA_PRESETS.top,
];

export const LIGHTING_PRESETS: Record<TimeOfDay, LightingPresetConfig> = {
  morning: {
    id: 'morning',
    label: 'Morning Haze',
    skyTopHex: '#3A5E7A',
    skyHorizonHex: '#C7D3D4',
    skyGroundHex: '#464C45',
    fogHex: '#C4CECD',
    fogDensity: 0.0052,
    sunDirection: { x: -0.58, y: -0.44, z: -0.68 },
    sunDiffuseHex: '#FFF1D6',
    sunSpecularHex: '#FFF7E8',
    sunIntensity: 2.35,
    hemiSkyHex: '#C8DCE8',
    hemiGroundHex: '#595A4F',
    hemiIntensity: 0.88,
    exposure: 1.05,
    contrast: 1.08,
    lampIntensity: 0.15,
  },
  midday: {
    id: 'midday',
    label: 'Midday Sun',
    skyTopHex: '#2C6BA8',
    skyHorizonHex: '#C3D7E6',
    skyGroundHex: '#50554B',
    fogHex: '#C3D4DE',
    fogDensity: 0.0036,
    sunDirection: { x: -0.28, y: -0.86, z: -0.42 },
    sunDiffuseHex: '#FFFDF5',
    sunSpecularHex: '#FFFFFF',
    sunIntensity: 2.85,
    hemiSkyHex: '#D8EAFA',
    hemiGroundHex: '#636156',
    hemiIntensity: 0.92,
    exposure: 1.0,
    contrast: 1.1,
    lampIntensity: 0,
  },
  dusk: {
    id: 'dusk',
    label: 'Golden Dusk',
    skyTopHex: '#1F2C47',
    skyHorizonHex: '#C98253',
    skyGroundHex: '#2B2926',
    fogHex: '#9E6E52',
    fogDensity: 0.0068,
    sunDirection: { x: 0.72, y: -0.2, z: -0.66 },
    sunDiffuseHex: '#FFA45B',
    sunSpecularHex: '#FFD2A1',
    sunIntensity: 2.55,
    hemiSkyHex: '#7A80A4',
    hemiGroundHex: '#4A392C',
    hemiIntensity: 0.62,
    exposure: 1.08,
    contrast: 1.16,
    lampIntensity: 2.4,
  },
};

export const LIGHTING_PRESET_LIST: LightingPresetConfig[] = [
  LIGHTING_PRESETS.morning,
  LIGHTING_PRESETS.midday,
  LIGHTING_PRESETS.dusk,
];

export const SHADOW_MAP_SIZES = {
  off: 0,
  medium: 1024,
  high: 2048,
} as const;
