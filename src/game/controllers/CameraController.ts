import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { Scene } from '@babylonjs/core/scene';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { CAMERA_PRESETS } from '../config';
import type { CameraPresetId, GameMode } from '../types';

/**
 * Owns the Babylon ArcRotateCamera, smooth damped preset transitions,
 * gentle menu orbit, and keyboard pan controls for inspecting the proving ground
 * or imported GLB/glTF vehicle assets.
 */
export class CameraController {
  public readonly camera: ArcRotateCamera;
  private readonly canvas: HTMLCanvasElement;
  private mode: GameMode = 'menu';
  private activePreset: CameraPresetId = 'orbit';
  private autoOrbitInMenu = true;
  private damping = 0.08;
  private isTransitioning = false;
  private isUserDragging = false;
  private reducedMotion = false;

  private targetGoal: Vector3;
  private alphaGoal: number;
  private betaGoal: number;
  private radiusGoal: number;

  private keysPressed = new Set<string>();
  private readonly onKeyDownBound: (e: KeyboardEvent) => void;
  private readonly onKeyUpBound: (e: KeyboardEvent) => void;
  private readonly onPointerDownBound: () => void;
  private readonly onPointerUpBound: () => void;
  private readonly onWheelBound: () => void;
  private readonly onPresetShortcut?: (preset: CameraPresetId) => void;

  constructor(
    scene: Scene,
    canvas: HTMLCanvasElement,
    initialPreset: CameraPresetId,
    fovDegrees: number,
    damping: number,
    autoOrbitInMenu: boolean,
    onPresetShortcut?: (preset: CameraPresetId) => void
  ) {
    this.canvas = canvas;
    this.damping = damping;
    this.autoOrbitInMenu = autoOrbitInMenu;
    this.onPresetShortcut = onPresetShortcut;

    if (typeof window !== 'undefined' && window.matchMedia) {
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    const start = CAMERA_PRESETS[initialPreset];
    this.activePreset = initialPreset;
    this.targetGoal = new Vector3(start.target.x, start.target.y, start.target.z);
    this.alphaGoal = start.alpha;
    this.betaGoal = start.beta;
    this.radiusGoal = start.radius;

    this.camera = new ArcRotateCamera(
      'bbs_main_camera',
      start.alpha,
      start.beta,
      start.radius,
      this.targetGoal.clone(),
      scene
    );
    this.camera.fov = (fovDegrees * Math.PI) / 180;
    this.camera.minZ = 0.15;
    this.camera.maxZ = 520;
    this.camera.lowerRadiusLimit = 3.2;
    this.camera.upperRadiusLimit = 68;
    this.camera.lowerBetaLimit = 0.08;
    this.camera.upperBetaLimit = Math.PI * 0.492; // stay cleanly above asphalt plane
    this.camera.wheelDeltaPercentage = 0.015;
    this.camera.panningSensibility = 120;
    this.camera.inertia = 0.86;
    this.camera.attachControl(canvas, true);

    scene.activeCamera = this.camera;

    this.onKeyDownBound = this.handleKeyDown.bind(this);
    this.onKeyUpBound = this.handleKeyUp.bind(this);
    this.onPointerDownBound = () => {
      this.isUserDragging = true;
      this.isTransitioning = false;
    };
    this.onPointerUpBound = () => {
      this.isUserDragging = false;
    };
    this.onWheelBound = () => {
      this.isTransitioning = false;
    };

    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    canvas.addEventListener('pointerdown', this.onPointerDownBound);
    window.addEventListener('pointerup', this.onPointerUpBound);
    canvas.addEventListener('wheel', this.onWheelBound, { passive: true });
  }

  public setMode(mode: GameMode): void {
    this.mode = mode;
    if (mode === 'menu') {
      this.setPreset('orbit');
    }
  }

  public setPreset(presetId: CameraPresetId, instant = false): void {
    const preset = CAMERA_PRESETS[presetId];
    this.activePreset = presetId;
    this.alphaGoal = preset.alpha;
    this.betaGoal = preset.beta;
    this.radiusGoal = preset.radius;
    this.targetGoal.set(preset.target.x, preset.target.y, preset.target.z);

    if (instant || this.reducedMotion) {
      this.camera.alpha = this.alphaGoal;
      this.camera.beta = this.betaGoal;
      this.camera.radius = this.radiusGoal;
      this.camera.target.copyFrom(this.targetGoal);
      this.isTransitioning = false;
    } else {
      this.isTransitioning = true;
    }
  }

  public getActivePreset(): CameraPresetId {
    return this.activePreset;
  }

  public setFovDegrees(fovDegrees: number): void {
    this.camera.fov = (Math.min(75, Math.max(28, fovDegrees)) * Math.PI) / 180;
  }

  public setDamping(damping: number): void {
    this.damping = Math.min(0.25, Math.max(0.02, damping));
  }

  public setAutoOrbitInMenu(enabled: boolean): void {
    this.autoOrbitInMenu = enabled;
  }

  public update(dtSeconds: number): void {
    const clampedDt = Math.min(dtSeconds, 0.05);

    // Gentle orbital drift while viewing the main menu
    if (
      this.mode === 'menu' &&
      this.autoOrbitInMenu &&
      !this.reducedMotion &&
      !this.isUserDragging &&
      !this.isTransitioning
    ) {
      this.camera.alpha += clampedDt * 0.075;
    }

    // Smooth camera preset interpolation
    if (this.isTransitioning && !this.isUserDragging) {
      const factor = 1 - Math.pow(1 - this.damping, clampedDt * 60);
      this.camera.alpha += (this.alphaGoal - this.camera.alpha) * factor;
      this.camera.beta += (this.betaGoal - this.camera.beta) * factor;
      this.camera.radius += (this.radiusGoal - this.camera.radius) * factor;
      Vector3.LerpToRef(this.camera.target, this.targetGoal, factor, this.camera.target);

      const close =
        Math.abs(this.alphaGoal - this.camera.alpha) < 0.002 &&
        Math.abs(this.betaGoal - this.camera.beta) < 0.002 &&
        Math.abs(this.radiusGoal - this.camera.radius) < 0.02 &&
        Vector3.DistanceSquared(this.camera.target, this.targetGoal) < 0.001;

      if (close) {
        this.isTransitioning = false;
      }
    }

    // Free ground-plane inspection movement during exploring mode
    if (this.mode === 'exploring' && this.keysPressed.size > 0) {
      const speed = (this.keysPressed.has('ShiftLeft') || this.keysPressed.has('ShiftRight') ? 22 : 9.5) * clampedDt;
      const forward = this.camera.target.subtract(this.camera.position);
      forward.y = 0;
      if (forward.lengthSquared() > 0.0001) {
        forward.normalize();
      }
      const right = Vector3.Cross(Vector3.Up(), forward).normalize();

      let moved = false;
      if (this.keysPressed.has('KeyW') || this.keysPressed.has('ArrowUp')) {
        this.camera.target.addInPlace(forward.scale(speed));
        moved = true;
      }
      if (this.keysPressed.has('KeyS') || this.keysPressed.has('ArrowDown')) {
        this.camera.target.addInPlace(forward.scale(-speed));
        moved = true;
      }
      if (this.keysPressed.has('KeyD') || this.keysPressed.has('ArrowRight')) {
        this.camera.target.addInPlace(right.scale(speed));
        moved = true;
      }
      if (this.keysPressed.has('KeyA') || this.keysPressed.has('ArrowLeft')) {
        this.camera.target.addInPlace(right.scale(-speed));
        moved = true;
      }
      if (this.keysPressed.has('KeyE')) {
        this.camera.target.y = Math.min(12, this.camera.target.y + speed * 0.65);
        moved = true;
      }
      if (this.keysPressed.has('KeyQ')) {
        this.camera.target.y = Math.max(0.4, this.camera.target.y - speed * 0.65);
        moved = true;
      }

      if (moved) {
        this.isTransitioning = false;
        this.camera.target.x = Math.max(-100, Math.min(100, this.camera.target.x));
        this.camera.target.z = Math.max(-60, Math.min(60, this.camera.target.z));
      }
    }
  }

  private handleKeyDown(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
      return;
    }

    this.keysPressed.add(event.code);

    if (this.mode !== 'exploring') {
      return;
    }

    if (event.code === 'KeyR') {
      this.setPreset('orbit');
      this.onPresetShortcut?.('orbit');
    } else if (event.code === 'Digit1') {
      this.setPreset('orbit');
      this.onPresetShortcut?.('orbit');
    } else if (event.code === 'Digit2') {
      this.setPreset('quarter');
      this.onPresetShortcut?.('quarter');
    } else if (event.code === 'Digit3') {
      this.setPreset('front');
      this.onPresetShortcut?.('front');
    } else if (event.code === 'Digit4') {
      this.setPreset('top');
      this.onPresetShortcut?.('top');
    }
  }

  private handleKeyUp(event: KeyboardEvent): void {
    this.keysPressed.delete(event.code);
  }

  public dispose(): void {
    this.keysPressed.clear();
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    this.canvas.removeEventListener('pointerdown', this.onPointerDownBound);
    window.removeEventListener('pointerup', this.onPointerUpBound);
    this.canvas.removeEventListener('wheel', this.onWheelBound);
    this.camera.detachControl();
    this.camera.dispose();
  }
}
