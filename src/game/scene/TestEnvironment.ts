import { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { LinesMesh } from '@babylonjs/core/Meshes/linesMesh';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial';
import { Scene } from '@babylonjs/core/scene';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Texture } from '@babylonjs/core/Materials/Textures/texture';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { COACH_DIMENSIONS, ENVIRONMENT_CONSTANTS } from '../config';

/**
 * Builds a compact, realistic Bangladeshi highway proving ground / depot test bay.
 * Uses procedural PBR textures via DynamicTexture to stay self-contained with zero
 * broken external texture links and fast startup time.
 */
export class TestEnvironment {
  private readonly root: TransformNode;
  private readonly meshes: AbstractMesh[] = [];
  private readonly materials: Array<PBRMaterial | StandardMaterial> = [];
  private readonly textures: Texture[] = [];
  private readonly lampMaterials: StandardMaterial[] = [];
  private gridMesh: LinesMesh | null = null;
  private readonly shadowCasterCb: (mesh: AbstractMesh) => void;

  constructor(scene: Scene, registerShadowCaster: (mesh: AbstractMesh) => void) {
    this.root = new TransformNode('bbs_env_root', scene);
    this.shadowCasterCb = registerShadowCaster;

    this.buildTerrain(scene);
    this.buildHighwayStrip(scene);
    this.buildInspectionBay(scene);
    this.buildKerbsAndBollards(scene);
    this.buildLightMasts(scene);
    this.buildScaleGrid(scene);
  }

  public setGridVisible(visible: boolean): void {
    if (this.gridMesh) {
      this.gridMesh.setEnabled(visible);
    }
  }

  public setLampIntensity(intensity: number): void {
    const active = intensity > 0.2;
    for (const mat of this.lampMaterials) {
      mat.emissiveColor = active
        ? new Color3(1.0 * Math.min(intensity / 2, 1.1), 0.78 * Math.min(intensity / 2, 1.1), 0.45 * Math.min(intensity / 2, 1.1))
        : new Color3(0.28, 0.28, 0.26);
    }
  }

  private buildTerrain(scene: Scene): void {
    const size = ENVIRONMENT_CONSTANTS.groundSize;
    const terrain = MeshBuilder.CreateGround('bbs_terrain', { width: size, height: size }, scene);
    terrain.position.y = -0.04;
    terrain.receiveShadows = true;
    terrain.parent = this.root;

    const tex = this.createTerrainTexture(scene);
    tex.uScale = 24;
    tex.vScale = 24;
    this.textures.push(tex);

    const mat = new PBRMaterial('bbs_terrain_mat', scene);
    mat.albedoTexture = tex;
    mat.roughness = 0.96;
    mat.metallic = 0.0;
    mat.environmentIntensity = 0.45;
    terrain.material = mat;

    this.materials.push(mat);
    this.meshes.push(terrain);
  }

  private buildHighwayStrip(scene: Scene): void {
    const { roadLength, roadWidth, shoulderWidth } = ENVIRONMENT_CONSTANTS;

    // Gravel / compacted earthen shoulders on both sides of the asphalt
    const shoulderTotalWidth = roadWidth + shoulderWidth * 2;
    const shoulder = MeshBuilder.CreateGround(
      'bbs_shoulder',
      { width: roadLength, height: shoulderTotalWidth },
      scene
    );
    shoulder.position.y = -0.015;
    shoulder.receiveShadows = true;
    shoulder.parent = this.root;

    const shoulderTex = this.createShoulderTexture(scene);
    shoulderTex.uScale = 22;
    shoulderTex.vScale = 3;
    this.textures.push(shoulderTex);

    const shoulderMat = new PBRMaterial('bbs_shoulder_mat', scene);
    shoulderMat.albedoTexture = shoulderTex;
    shoulderMat.roughness = 0.94;
    shoulderMat.metallic = 0.0;
    shoulder.material = shoulderMat;
    this.materials.push(shoulderMat);
    this.meshes.push(shoulder);

    // Main two-lane asphalt strip aligned along X axis (bus nose faces -X)
    const road = MeshBuilder.CreateGround(
      'bbs_asphalt_road',
      { width: roadLength, height: roadWidth },
      scene
    );
    road.position.y = 0.0;
    road.receiveShadows = true;
    road.parent = this.root;

    const asphaltTex = this.createAsphaltTexture(scene);
    asphaltTex.uScale = 16;
    asphaltTex.vScale = 1;
    this.textures.push(asphaltTex);

    const asphaltMat = new PBRMaterial('bbs_asphalt_mat', scene);
    asphaltMat.albedoTexture = asphaltTex;
    asphaltMat.roughness = 0.86;
    asphaltMat.metallic = 0.03;
    asphaltMat.specularIntensity = 0.25;
    road.material = asphaltMat;
    this.materials.push(asphaltMat);
    this.meshes.push(road);

    // Subtle painted highway edge lines (slightly lifted to avoid z-fighting)
    const lineMat = new PBRMaterial('bbs_road_line_mat', scene);
    lineMat.albedoColor = new Color3(0.84, 0.83, 0.78);
    lineMat.roughness = 0.8;
    lineMat.metallic = 0.0;
    this.materials.push(lineMat);

    const edgeOffsetZ = roadWidth * 0.5 - 0.35;
    for (const side of [-1, 1]) {
      const edgeLine = MeshBuilder.CreateGround(
        `bbs_edge_line_${side > 0 ? 'n' : 's'}`,
        { width: roadLength - 4, height: 0.14 },
        scene
      );
      edgeLine.position.set(0, 0.004, side * edgeOffsetZ);
      edgeLine.receiveShadows = true;
      edgeLine.parent = this.root;
      edgeLine.material = lineMat;
      this.meshes.push(edgeLine);
    }

    // Dashed centerline along the highway
    const dashLength = 4.0;
    const dashGap = 5.0;
    const stride = dashLength + dashGap;
    for (let x = -roadLength * 0.48; x < roadLength * 0.48; x += stride) {
      // Leave clear space inside the central depot inspection bay box
      if (Math.abs(x) < 10.5) {
        continue;
      }
      const dash = MeshBuilder.CreateGround(
        `bbs_dash_${Math.round(x)}`,
        { width: dashLength, height: 0.14 },
        scene
      );
      dash.position.set(x, 0.004, 0);
      dash.receiveShadows = true;
      dash.parent = this.root;
      dash.material = lineMat;
      this.meshes.push(dash);
    }
  }

  private buildInspectionBay(scene: Scene): void {
    // Subtle concrete apron pad under the coach position for clear scale framing
    const bayLength = COACH_DIMENSIONS.length + 2.6;
    const bayWidth = COACH_DIMENSIONS.width + 1.8;

    const pad = MeshBuilder.CreateGround(
      'bbs_inspection_pad',
      { width: bayLength + 2.2, height: bayWidth + 1.6 },
      scene
    );
    pad.position.set(0, 0.002, 0);
    pad.receiveShadows = true;
    pad.parent = this.root;

    const padMat = new PBRMaterial('bbs_pad_mat', scene);
    padMat.albedoColor = new Color3(0.24, 0.25, 0.255);
    padMat.roughness = 0.88;
    padMat.metallic = 0.02;
    pad.material = padMat;
    this.materials.push(padMat);
    this.meshes.push(pad);

    // Amber corner framing marks defining the coach parking envelope
    const markMat = new PBRMaterial('bbs_bay_mark_mat', scene);
    markMat.albedoColor = new Color3(0.84, 0.52, 0.1);
    markMat.roughness = 0.72;
    markMat.metallic = 0.0;
    this.materials.push(markMat);

    const halfL = bayLength * 0.5;
    const halfW = bayWidth * 0.5;
    const armLen = 1.6;
    const armThick = 0.11;

    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const longArm = MeshBuilder.CreateGround(
          `bbs_bay_corner_x_${sx}_${sz}`,
          { width: armLen, height: armThick },
          scene
        );
        longArm.position.set(sx * (halfL - armLen * 0.5), 0.006, sz * halfW);
        longArm.parent = this.root;
        longArm.material = markMat;
        longArm.receiveShadows = true;
        this.meshes.push(longArm);

        const shortArm = MeshBuilder.CreateGround(
          `bbs_bay_corner_z_${sx}_${sz}`,
          { width: armThick, height: armLen },
          scene
        );
        shortArm.position.set(sx * halfL, 0.006, sz * (halfW - armLen * 0.5));
        shortArm.parent = this.root;
        shortArm.material = markMat;
        shortArm.receiveShadows = true;
        this.meshes.push(shortArm);
      }
    }
  }

  private buildKerbsAndBollards(scene: Scene): void {
    const { roadWidth, bollardSpacing } = ENVIRONMENT_CONSTANTS;
    const kerbZ = roadWidth * 0.5 + 0.18;

    const concreteLight = new PBRMaterial('bbs_concrete_light', scene);
    concreteLight.albedoColor = new Color3(0.76, 0.74, 0.69);
    concreteLight.roughness = 0.9;
    concreteLight.metallic = 0.0;

    const kerbDark = new PBRMaterial('bbs_kerb_dark', scene);
    kerbDark.albedoColor = new Color3(0.18, 0.19, 0.19);
    kerbDark.roughness = 0.9;
    kerbDark.metallic = 0.0;

    const amberBand = new PBRMaterial('bbs_amber_band', scene);
    amberBand.albedoColor = new Color3(0.85, 0.48, 0.08);
    amberBand.roughness = 0.55;
    amberBand.metallic = 0.0;

    this.materials.push(concreteLight, kerbDark, amberBand);

    // Alternating kerbs flanking the 48m central bay zone
    const blockLen = 2.0;
    for (const side of [-1, 1]) {
      for (let i = -12; i < 12; i++) {
        const kerb = MeshBuilder.CreateBox(
          `bbs_kerb_${side}_${i}`,
          { width: blockLen - 0.02, height: 0.18, depth: 0.28 },
          scene
        );
        kerb.position.set(i * blockLen + blockLen * 0.5, 0.08, side * kerbZ);
        kerb.material = Math.abs(i) % 2 === 0 ? concreteLight : kerbDark;
        kerb.receiveShadows = true;
        kerb.parent = this.root;
        this.shadowCasterCb(kerb);
        this.meshes.push(kerb);
      }
    }

    // Highway kilometer guide bollards along outer shoulders
    const bollardZ = roadWidth * 0.5 + 1.8;
    for (const side of [-1, 1]) {
      for (let x = -80; x <= 80; x += bollardSpacing) {
        if (Math.abs(x) < 12) {
          continue;
        }
        const post = MeshBuilder.CreateBox(
          `bbs_bollard_${side}_${x}`,
          { width: 0.22, height: 0.92, depth: 0.22 },
          scene
        );
        post.position.set(x, 0.44, side * bollardZ);
        post.material = concreteLight;
        post.receiveShadows = true;
        post.parent = this.root;
        this.shadowCasterCb(post);
        this.meshes.push(post);

        const cap = MeshBuilder.CreateBox(
          `bbs_bollard_cap_${side}_${x}`,
          { width: 0.23, height: 0.16, depth: 0.23 },
          scene
        );
        cap.position.set(x, 0.78, side * bollardZ);
        cap.material = amberBand;
        cap.parent = this.root;
        this.meshes.push(cap);
      }
    }
  }

  private buildLightMasts(scene: Scene): void {
    const { roadWidth, lampSpacing } = ENVIRONMENT_CONSTANTS;
    const poleZ = -(roadWidth * 0.5 + 2.4);

    const poleMat = new PBRMaterial('bbs_pole_mat', scene);
    poleMat.albedoColor = new Color3(0.32, 0.34, 0.35);
    poleMat.roughness = 0.52;
    poleMat.metallic = 0.72;
    this.materials.push(poleMat);

    for (let x = -64; x <= 64; x += lampSpacing) {
      const pole = MeshBuilder.CreateCylinder(
        `bbs_lamp_pole_${x}`,
        { height: 8.6, diameterTop: 0.11, diameterBottom: 0.19, tessellation: 10 },
        scene
      );
      pole.position.set(x, 4.3, poleZ);
      pole.material = poleMat;
      pole.parent = this.root;
      this.shadowCasterCb(pole);
      this.meshes.push(pole);

      const arm = MeshBuilder.CreateBox(
        `bbs_lamp_arm_${x}`,
        { width: 0.08, height: 0.08, depth: 2.2 },
        scene
      );
      arm.position.set(x, 8.45, poleZ + 1.0);
      arm.material = poleMat;
      arm.parent = this.root;
      this.meshes.push(arm);

      const housing = MeshBuilder.CreateBox(
        `bbs_lamp_housing_${x}`,
        { width: 0.36, height: 0.1, depth: 0.72 },
        scene
      );
      housing.position.set(x, 8.4, poleZ + 2.0);
      housing.material = poleMat;
      housing.parent = this.root;
      this.meshes.push(housing);

      const bulbMat = new StandardMaterial(`bbs_lamp_bulb_mat_${x}`, scene);
      bulbMat.disableLighting = true;
      bulbMat.emissiveColor = new Color3(0.28, 0.28, 0.26);
      this.lampMaterials.push(bulbMat);
      this.materials.push(bulbMat);

      const bulb = MeshBuilder.CreateBox(
        `bbs_lamp_bulb_${x}`,
        { width: 0.28, height: 0.04, depth: 0.6 },
        scene
      );
      bulb.position.set(x, 8.34, poleZ + 2.0);
      bulb.material = bulbMat;
      bulb.parent = this.root;
      this.meshes.push(bulb);
    }
  }

  private buildScaleGrid(scene: Scene): void {
    const lines: Vector3[][] = [];
    const halfSpan = 20;
    const step = 2;
    const y = 0.008;

    for (let i = -halfSpan; i <= halfSpan; i += step) {
      lines.push([new Vector3(i, y, -halfSpan), new Vector3(i, y, halfSpan)]);
      lines.push([new Vector3(-halfSpan, y, i), new Vector3(halfSpan, y, i)]);
    }

    const grid = MeshBuilder.CreateLineSystem('bbs_scale_grid', { lines }, scene);
    grid.color = new Color3(0.56, 0.62, 0.59);
    grid.alpha = 0.24;
    grid.isPickable = false;
    grid.parent = this.root;
    this.gridMesh = grid;
    this.meshes.push(grid);
  }

  private createAsphaltTexture(scene: Scene): DynamicTexture {
    const tex = new DynamicTexture('bbs_asphalt_tex', { width: 512, height: 512 }, scene, true);
    const ctx = tex.getContext() as CanvasRenderingContext2D;

    ctx.fillStyle = '#333638';
    ctx.fillRect(0, 0, 512, 512);

    // Deterministic pseudo-random aggregate speckle for realistic asphalt roughness feel
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 24000; i++) {
      const x = Math.floor(rand() * 512);
      const y = Math.floor(rand() * 512);
      const v = 38 + Math.floor(rand() * 34);
      ctx.fillStyle = `rgb(${v},${v + 1},${v + 2})`;
      ctx.fillRect(x, y, rand() > 0.7 ? 2 : 1, 1);
    }

    // Subtle longitudinal wheel-track sheen bands
    ctx.fillStyle = 'rgba(20, 22, 24, 0.18)';
    ctx.fillRect(0, 110, 512, 46);
    ctx.fillRect(0, 195, 512, 46);
    ctx.fillRect(0, 276, 512, 46);
    ctx.fillRect(0, 360, 512, 46);

    tex.update();
    return tex;
  }

  private createShoulderTexture(scene: Scene): DynamicTexture {
    const tex = new DynamicTexture('bbs_shoulder_tex', { width: 256, height: 256 }, scene, true);
    const ctx = tex.getContext() as CanvasRenderingContext2D;

    ctx.fillStyle = '#5c5548';
    ctx.fillRect(0, 0, 256, 256);

    let seed = 4207;
    const rand = () => {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 11000; i++) {
      const x = Math.floor(rand() * 256);
      const y = Math.floor(rand() * 256);
      const shade = Math.floor((rand() - 0.5) * 32);
      ctx.fillStyle = `rgb(${94 + shade},${87 + shade},${73 + shade})`;
      ctx.fillRect(x, y, 2, 2);
    }

    tex.update();
    return tex;
  }

  private createTerrainTexture(scene: Scene): DynamicTexture {
    const tex = new DynamicTexture('bbs_terrain_tex', { width: 256, height: 256 }, scene, true);
    const ctx = tex.getContext() as CanvasRenderingContext2D;

    // Warm alluvial green-olive tone echoing rural Bangladeshi plains
    ctx.fillStyle = '#47523e';
    ctx.fillRect(0, 0, 256, 256);

    let seed = 9001;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 8000; i++) {
      const x = Math.floor(rand() * 256);
      const y = Math.floor(rand() * 256);
      const r = 64 + Math.floor(rand() * 24);
      const g = 75 + Math.floor(rand() * 26);
      const b = 52 + Math.floor(rand() * 18);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fillRect(x, y, 3, 2);
    }

    tex.update();
    return tex;
  }

  public dispose(): void {
    for (const mesh of this.meshes) {
      if (!mesh.isDisposed()) {
        mesh.dispose(false, false);
      }
    }
    this.meshes.length = 0;

    for (const mat of this.materials) {
      mat.dispose(true, true);
    }
    this.materials.length = 0;
    this.lampMaterials.length = 0;

    for (const tex of this.textures) {
      tex.dispose();
    }
    this.textures.length = 0;

    this.gridMesh = null;
    if (!this.root.isDisposed()) {
      this.root.dispose();
    }
  }
}
