import { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { PBRMaterial } from '@babylonjs/core/Materials/PBR/pbrMaterial';
import { Scene } from '@babylonjs/core/scene';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { COACH_DIMENSIONS } from '../config';

/**
 * Clean 11.8m x 2.55m x 3.65m intercity coach envelope proxy placed on the proving ground.
 * Intentionally minimal and matte — provides real-world scale, shadow, and lighting
 * verification without masquerading as a finished bus model.
 */
export class ReferenceChassis {
  private readonly root: TransformNode;
  private readonly meshes: AbstractMesh[] = [];
  private readonly materials: Array<PBRMaterial | StandardMaterial> = [];
  private readonly textures: DynamicTexture[] = [];
  private readonly headLampMat: StandardMaterial;
  private readonly tailLampMat: StandardMaterial;

  constructor(scene: Scene, registerShadowCaster: (mesh: AbstractMesh) => void) {
    this.root = new TransformNode('bbs_ref_chassis_root', scene);

    const { length, width, height, wheelbase, wheelRadius, groundClearance } = COACH_DIMENSIONS;
    const bodyHeight = height - groundClearance - 0.32; // room for roof HVAC pod
    const bodyCenterY = groundClearance + bodyHeight * 0.5;

    // Materials
    const shellMat = new PBRMaterial('bbs_proxy_shell', scene);
    shellMat.albedoColor = new Color3(0.11, 0.24, 0.21); // restrained delta green test primer
    shellMat.roughness = 0.42;
    shellMat.metallic = 0.18;

    const stripeMat = new PBRMaterial('bbs_proxy_stripe', scene);
    stripeMat.albedoColor = new Color3(0.84, 0.46, 0.08); // highway amber reference band
    stripeMat.roughness = 0.36;
    stripeMat.metallic = 0.12;

    const trimMat = new PBRMaterial('bbs_proxy_trim', scene);
    trimMat.albedoColor = new Color3(0.14, 0.15, 0.16);
    trimMat.roughness = 0.72;
    trimMat.metallic = 0.1;

    const glassMat = new PBRMaterial('bbs_proxy_glass', scene);
    glassMat.albedoColor = new Color3(0.06, 0.09, 0.1);
    glassMat.roughness = 0.1;
    glassMat.metallic = 0.35;

    const tireMat = new PBRMaterial('bbs_proxy_tire', scene);
    tireMat.albedoColor = new Color3(0.09, 0.09, 0.095);
    tireMat.roughness = 0.9;
    tireMat.metallic = 0.02;

    const rimMat = new PBRMaterial('bbs_proxy_rim', scene);
    rimMat.albedoColor = new Color3(0.62, 0.64, 0.65);
    rimMat.roughness = 0.3;
    rimMat.metallic = 0.85;

    this.headLampMat = new StandardMaterial('bbs_proxy_headlamp', scene);
    this.headLampMat.disableLighting = true;
    this.headLampMat.emissiveColor = new Color3(0.75, 0.74, 0.68);

    this.tailLampMat = new StandardMaterial('bbs_proxy_taillamp', scene);
    this.tailLampMat.disableLighting = true;
    this.tailLampMat.emissiveColor = new Color3(0.68, 0.14, 0.1);

    this.materials.push(
      shellMat,
      stripeMat,
      trimMat,
      glassMat,
      tireMat,
      rimMat,
      this.headLampMat,
      this.tailLampMat
    );

    const trackMesh = (mesh: AbstractMesh, castShadow = true) => {
      mesh.parent = this.root;
      mesh.receiveShadows = true;
      if (castShadow) {
        registerShadowCaster(mesh);
      }
      this.meshes.push(mesh);
    };

    // Main body shell
    const body = MeshBuilder.CreateBox(
      'bbs_proxy_body',
      { width: length, height: bodyHeight, depth: width },
      scene
    );
    body.position.set(0, bodyCenterY, 0);
    body.material = shellMat;
    trackMesh(body);

    // Lower skirt band
    const skirt = MeshBuilder.CreateBox(
      'bbs_proxy_skirt',
      { width: length + 0.04, height: 0.42, depth: width + 0.03 },
      scene
    );
    skirt.position.set(0, groundClearance + 0.21, 0);
    skirt.material = trimMat;
    trackMesh(skirt);

    // Accent beltline stripe wrapping sides
    const stripe = MeshBuilder.CreateBox(
      'bbs_proxy_belt_stripe',
      { width: length + 0.05, height: 0.24, depth: width + 0.04 },
      scene
    );
    stripe.position.set(0, groundClearance + 1.08, 0);
    stripe.material = stripeMat;
    trackMesh(stripe);

    // Continuous side glazing band
    const sideGlass = MeshBuilder.CreateBox(
      'bbs_proxy_side_glass',
      { width: length - 0.55, height: 1.08, depth: width + 0.03 },
      scene
    );
    sideGlass.position.set(0.08, groundClearance + 2.02, 0);
    sideGlass.material = glassMat;
    trackMesh(sideGlass, false);

    // Structural window mullions so proportions read instantly as a 12m coach
    for (let i = -2; i <= 2; i++) {
      const pillar = MeshBuilder.CreateBox(
        `bbs_proxy_pillar_${i}`,
        { width: 0.12, height: 1.12, depth: width + 0.05 },
        scene
      );
      pillar.position.set(i * 1.9, groundClearance + 2.02, 0);
      pillar.material = trimMat;
      trackMesh(pillar, false);
    }

    // Front windshield (nose faces -X)
    const windshield = MeshBuilder.CreateBox(
      'bbs_proxy_windshield',
      { width: 0.06, height: 1.52, depth: width - 0.2 },
      scene
    );
    windshield.position.set(-length * 0.5 - 0.01, groundClearance + 1.88, 0);
    windshield.material = glassMat;
    trackMesh(windshield, false);

    // Crisp destination header canvas above windshield
    const destTex = new DynamicTexture('bbs_dest_tex', { width: 512, height: 96 }, scene, false);
    const ctx = destTex.getContext() as CanvasRenderingContext2D;
    ctx.fillStyle = '#0e1314';
    ctx.fillRect(0, 0, 512, 96);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 88);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BBS TEST RIG  ·  11.8M', 256, 50);
    destTex.update();
    this.textures.push(destTex);

    const destMat = new StandardMaterial('bbs_dest_mat', scene);
    destMat.disableLighting = true;
    destMat.emissiveTexture = destTex;
    this.materials.push(destMat);

    const destBoard = MeshBuilder.CreatePlane(
      'bbs_proxy_dest_board',
      { width: 1.8, height: 0.34 },
      scene
    );
    destBoard.position.set(-length * 0.5 - 0.045, groundClearance + 2.75, 0);
    destBoard.rotation.y = Math.PI * 0.5;
    destBoard.material = destMat;
    trackMesh(destBoard, false);

    // Roof HVAC unit envelope
    const hvac = MeshBuilder.CreateBox(
      'bbs_proxy_hvac',
      { width: 3.4, height: 0.3, depth: 1.65 },
      scene
    );
    hvac.position.set(0.3, height - 0.16, 0);
    hvac.material = trimMat;
    trackMesh(hvac);

    // Front headlamps & rear taillamps
    for (const side of [-1, 1]) {
      const head = MeshBuilder.CreateBox(
        `bbs_proxy_head_${side}`,
        { width: 0.05, height: 0.2, depth: 0.42 },
        scene
      );
      head.position.set(-length * 0.5 - 0.02, groundClearance + 0.55, side * (width * 0.5 - 0.42));
      head.material = this.headLampMat;
      trackMesh(head, false);

      const tail = MeshBuilder.CreateBox(
        `bbs_proxy_tail_${side}`,
        { width: 0.05, height: 0.36, depth: 0.24 },
        scene
      );
      tail.position.set(length * 0.5 + 0.02, groundClearance + 0.72, side * (width * 0.5 - 0.32));
      tail.material = this.tailLampMat;
      trackMesh(tail, false);

      // Side mirror arms
      const mirrorArm = MeshBuilder.CreateBox(
        `bbs_proxy_mirror_arm_${side}`,
        { width: 0.38, height: 0.05, depth: 0.32 },
        scene
      );
      mirrorArm.position.set(-length * 0.5 - 0.18, groundClearance + 2.25, side * (width * 0.5 + 0.16));
      mirrorArm.material = trimMat;
      trackMesh(mirrorArm, false);

      const mirrorHead = MeshBuilder.CreateBox(
        `bbs_proxy_mirror_head_${side}`,
        { width: 0.1, height: 0.38, depth: 0.16 },
        scene
      );
      mirrorHead.position.set(-length * 0.5 - 0.34, groundClearance + 2.08, side * (width * 0.5 + 0.31));
      mirrorHead.material = trimMat;
      trackMesh(mirrorHead, false);
    }

    // Two axles, four wheels grounded cleanly at y = 0
    const axleOffsetsX = [-wheelbase * 0.5 - 0.35, wheelbase * 0.5 - 0.35];
    const tireWidth = 0.34;

    axleOffsetsX.forEach((ax, axleIdx) => {
      for (const side of [-1, 1]) {
        const wheel = MeshBuilder.CreateCylinder(
          `bbs_proxy_wheel_${axleIdx}_${side}`,
          { height: tireWidth, diameter: wheelRadius * 2, tessellation: 24 },
          scene
        );
        wheel.rotation.x = Math.PI * 0.5;
        wheel.position.set(ax, wheelRadius, side * (width * 0.5 - 0.08));
        wheel.material = tireMat;
        trackMesh(wheel);

        const rim = MeshBuilder.CreateCylinder(
          `bbs_proxy_rim_${axleIdx}_${side}`,
          { height: tireWidth + 0.03, diameter: wheelRadius * 1.12, tessellation: 18 },
          scene
        );
        rim.rotation.x = Math.PI * 0.5;
        rim.position.set(ax, wheelRadius, side * (width * 0.5 - 0.08));
        rim.material = rimMat;
        trackMesh(rim, false);
      }
    });
  }

  public setVisible(visible: boolean): void {
    this.root.setEnabled(visible);
  }

  public setLampIntensity(intensity: number): void {
    const duskBoost = intensity > 0.2 ? 1.35 : 0.72;
    this.headLampMat.emissiveColor = new Color3(1.0 * duskBoost, 0.94 * duskBoost, 0.78 * duskBoost);
    this.tailLampMat.emissiveColor = new Color3(0.95 * duskBoost, 0.14 * duskBoost, 0.08 * duskBoost);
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

    for (const tex of this.textures) {
      tex.dispose();
    }
    this.textures.length = 0;

    if (!this.root.isDisposed()) {
      this.root.dispose();
    }
  }
}
