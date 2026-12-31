import { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { Color3, Color4 } from '@babylonjs/core/Maths/math.color';
import { DirectionalLight } from '@babylonjs/core/Lights/directionalLight';
import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { ImageProcessingConfiguration } from '@babylonjs/core/Materials/imageProcessingConfiguration';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { Scene } from '@babylonjs/core/scene';
import { ShadowGenerator } from '@babylonjs/core/Lights/Shadows/shadowGenerator';
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { LIGHTING_PRESETS, SHADOW_MAP_SIZES } from '../config';
import type { LightingPresetConfig, ShadowQuality, TimeOfDay } from '../types';

/**
 * Manages atmospheric sky gradient dome, key sunlight, hemispheric sky fill,
 * exponential distance fog, ACES tone mapping, and configurable shadow maps.
 */
export class SkyAndLighting {
  private readonly scene: Scene;
  private readonly hemiLight: HemisphericLight;
  private readonly sunLight: DirectionalLight;
  private readonly skyDome: Mesh;
  private readonly skyMaterial: StandardMaterial;
  private skyTexture: DynamicTexture;
  private shadowGenerator: ShadowGenerator | null = null;
  private shadowCasters = new Set<AbstractMesh>();
  private currentPreset: TimeOfDay = 'morning';
  private currentShadowQuality: ShadowQuality = 'medium';
  private fogEnabled = true;

  constructor(
    scene: Scene,
    initialTimeOfDay: TimeOfDay,
    initialShadowQuality: ShadowQuality,
    fogEnabled: boolean
  ) {
    this.scene = scene;
    this.currentPreset = initialTimeOfDay;
    this.currentShadowQuality = initialShadowQuality;
    this.fogEnabled = fogEnabled;

    // Sky hemisphere fill light
    this.hemiLight = new HemisphericLight('bbs_hemi_light', new Vector3(0, 1, 0), scene);

    // Primary directional sunlight with well-framed shadow frustum around the proving ground bay
    this.sunLight = new DirectionalLight(
      'bbs_sun_light',
      new Vector3(-0.58, -0.44, -0.68).normalize(),
      scene
    );
    this.sunLight.position = new Vector3(28, 34, 24);
    this.sunLight.shadowMinZ = 2;
    this.sunLight.shadowMaxZ = 140;
    this.sunLight.autoUpdateExtends = false;
    this.sunLight.orthoLeft = -34;
    this.sunLight.orthoRight = 34;
    this.sunLight.orthoTop = 34;
    this.sunLight.orthoBottom = -34;

    // Procedural gradient sky dome so horizon/fog blend feels natural with zero external HDRI fetch
    this.skyDome = MeshBuilder.CreateSphere(
      'bbs_sky_dome',
      { diameter: 380, segments: 24, sideOrientation: Mesh.BACKSIDE },
      scene
    );
    this.skyDome.isPickable = false;
    this.skyDome.infiniteDistance = true;
    this.skyDome.applyFog = false;

    this.skyTexture = new DynamicTexture('bbs_sky_tex', { width: 64, height: 256 }, scene, false);
    this.skyTexture.wrapU = DynamicTexture.CLAMP_ADDRESSMODE;
    this.skyTexture.wrapV = DynamicTexture.CLAMP_ADDRESSMODE;

    this.skyMaterial = new StandardMaterial('bbs_sky_mat', scene);
    this.skyMaterial.disableLighting = true;
    this.skyMaterial.backFaceCulling = false;
    this.skyMaterial.emissiveTexture = this.skyTexture;
    this.skyMaterial.diffuseColor = Color3.Black();
    this.skyMaterial.specularColor = Color3.Black();
    this.skyDome.material = this.skyMaterial;

    // Scene tone mapping
    const imgProc = this.scene.imageProcessingConfiguration;
    imgProc.toneMappingEnabled = true;
    imgProc.toneMappingType = ImageProcessingConfiguration.TONEMAPPING_ACES;
    imgProc.vignetteEnabled = true;
    imgProc.vignetteWeight = 1.1;
    imgProc.vignetteStretch = 0.25;
    imgProc.vignetteColor = new Color4(0.04, 0.06, 0.06, 0);

    this.scene.fogMode = Scene.FOGMODE_EXP2;

    this.applyPreset(initialTimeOfDay);
    this.setShadowQuality(initialShadowQuality);
    this.setFogEnabled(fogEnabled);
  }

  public applyPreset(timeOfDay: TimeOfDay): LightingPresetConfig {
    this.currentPreset = timeOfDay;
    const preset = LIGHTING_PRESETS[timeOfDay];

    this.scene.clearColor = Color4.FromHexString(`${preset.fogHex}FF`);
    this.scene.fogColor = Color3.FromHexString(preset.fogHex);
    this.scene.fogDensity = this.fogEnabled ? preset.fogDensity : 0;

    const sunDir = new Vector3(
      preset.sunDirection.x,
      preset.sunDirection.y,
      preset.sunDirection.z
    ).normalize();
    this.sunLight.direction = sunDir;
    this.sunLight.position = sunDir.scale(-48);
    this.sunLight.diffuse = Color3.FromHexString(preset.sunDiffuseHex);
    this.sunLight.specular = Color3.FromHexString(preset.sunSpecularHex);
    this.sunLight.intensity = preset.sunIntensity;

    this.hemiLight.diffuse = Color3.FromHexString(preset.hemiSkyHex);
    this.hemiLight.groundColor = Color3.FromHexString(preset.hemiGroundHex);
    this.hemiLight.intensity = preset.hemiIntensity;

    this.scene.imageProcessingConfiguration.exposure = preset.exposure;
    this.scene.imageProcessingConfiguration.contrast = preset.contrast;

    this.paintSkyGradient(preset.skyTopHex, preset.skyHorizonHex, preset.skyGroundHex);

    return preset;
  }

  public getCurrentPreset(): TimeOfDay {
    return this.currentPreset;
  }

  public setFogEnabled(enabled: boolean): void {
    this.fogEnabled = enabled;
    const preset = LIGHTING_PRESETS[this.currentPreset];
    this.scene.fogMode = enabled ? Scene.FOGMODE_EXP2 : Scene.FOGMODE_NONE;
    this.scene.fogDensity = enabled ? preset.fogDensity : 0;
  }

  public setShadowQuality(quality: ShadowQuality): void {
    if (this.shadowGenerator && this.currentShadowQuality === quality) {
      return;
    }
    this.currentShadowQuality = quality;

    if (this.shadowGenerator) {
      this.shadowGenerator.dispose();
      this.shadowGenerator = null;
    }

    const size = SHADOW_MAP_SIZES[quality];
    if (size === 0) {
      return;
    }

    const generator = new ShadowGenerator(size, this.sunLight);
    generator.usePercentageCloserFiltering = true;
    generator.filteringQuality =
      quality === 'high' ? ShadowGenerator.QUALITY_HIGH : ShadowGenerator.QUALITY_MEDIUM;
    generator.bias = 0.0008;
    generator.normalBias = 0.025;
    generator.darkness = 0.34;
    this.shadowGenerator = generator;

    for (const mesh of this.shadowCasters) {
      if (!mesh.isDisposed()) {
        generator.addShadowCaster(mesh, false);
      }
    }
  }

  public registerShadowCaster(mesh: AbstractMesh): void {
    this.shadowCasters.add(mesh);
    if (this.shadowGenerator && !mesh.isDisposed()) {
      this.shadowGenerator.addShadowCaster(mesh, false);
    }
  }

  public unregisterShadowCaster(mesh: AbstractMesh): void {
    this.shadowCasters.delete(mesh);
    if (this.shadowGenerator) {
      this.shadowGenerator.removeShadowCaster(mesh, false);
    }
  }

  private paintSkyGradient(topHex: string, horizonHex: string, groundHex: string): void {
    const ctx = this.skyTexture.getContext() as CanvasRenderingContext2D;
    const { width, height } = this.skyTexture.getSize();
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0.0, topHex);
    gradient.addColorStop(0.38, horizonHex);
    gradient.addColorStop(0.51, horizonHex);
    gradient.addColorStop(0.57, groundHex);
    gradient.addColorStop(1.0, groundHex);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    this.skyTexture.update();
  }

  public dispose(): void {
    this.shadowCasters.clear();
    if (this.shadowGenerator) {
      this.shadowGenerator.dispose();
      this.shadowGenerator = null;
    }
    this.skyTexture.dispose();
    this.skyMaterial.dispose();
    this.skyDome.dispose();
    this.sunLight.dispose();
    this.hemiLight.dispose();
  }
}
