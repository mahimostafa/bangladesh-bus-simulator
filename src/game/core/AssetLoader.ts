import { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';
import { SceneLoader } from '@babylonjs/core/Loading/sceneLoader';
import { Scene } from '@babylonjs/core/scene';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import '@babylonjs/loaders/glTF';
import type { AssetLoadState } from '../types';

export interface LoadedAssetCallbacks {
  onStateChange: (state: AssetLoadState) => void;
  onRegisterShadowCaster: (mesh: AbstractMesh) => void;
  onUnregisterShadowCaster: (mesh: AbstractMesh) => void;
}

/**
 * Manages GLB/glTF vehicle and prop asset loading using Babylon's official glTF loader.
 * Centers imported models on the proving ground bay, aligns bottom bounds to ground (y = 0),
 * registers shadows, and guarantees clean GPU disposal when replaced or destroyed.
 */
export class AssetLoader {
  private readonly scene: Scene;
  private readonly callbacks: LoadedAssetCallbacks;
  private activeRoot: TransformNode | null = null;
  private activeMeshes: AbstractMesh[] = [];
  private activeMaterials = new Set<NonNullable<AbstractMesh['material']>>();
  private isDisposed = false;

  constructor(scene: Scene, callbacks: LoadedAssetCallbacks) {
    this.scene = scene;
    this.callbacks = callbacks;
  }

  public async loadFromFile(file: File): Promise<boolean> {
    if (this.isDisposed) {
      return false;
    }

    const lowerName = file.name.toLowerCase();
    const extension = lowerName.endsWith('.glb')
      ? '.glb'
      : lowerName.endsWith('.gltf')
        ? '.gltf'
        : null;

    if (!extension) {
      this.callbacks.onStateChange({
        status: 'error',
        fileName: file.name,
        errorMessage: 'Select a valid .glb or .gltf 3D asset file.',
      });
      return false;
    }

    this.callbacks.onStateChange({
      status: 'loading',
      fileName: file.name,
      progress: 0,
    });

    const objectUrl = URL.createObjectURL(file);

    try {
      const result = await SceneLoader.ImportMeshAsync(
        '',
        '',
        objectUrl,
        this.scene,
        (event) => {
          if (this.isDisposed) {
            return;
          }
          const progress =
            event.lengthComputable && event.total > 0 ? Math.min(1, event.loaded / event.total) : 0.5;
          this.callbacks.onStateChange({
            status: 'loading',
            fileName: file.name,
            progress,
          });
        },
        extension
      );

      if (this.isDisposed) {
        result.meshes.forEach((m) => m.dispose(false, true));
        return false;
      }

      this.clearCurrentAsset();

      const wrapper = new TransformNode(`bbs_loaded_${Date.now()}`, this.scene);
      const importedMeshes = result.meshes;

      for (const mesh of importedMeshes) {
        if (!mesh.parent) {
          mesh.parent = wrapper;
        }
        if (mesh.material) {
          this.activeMaterials.add(mesh.material);
        }
        mesh.receiveShadows = true;
      }

      // Compute world bounding box and place asset centered at (0, 0, 0) on the asphalt bay.
      wrapper.computeWorldMatrix(true);
      const bounds = this.computeHierarchyBounds(importedMeshes);

      let dimensionsMeters = { length: 0, width: 0, height: 0 };
      if (bounds) {
        const size = bounds.max.subtract(bounds.min);
        const center = bounds.min.add(bounds.max).scale(0.5);
        wrapper.position.x -= center.x;
        wrapper.position.z -= center.z;
        wrapper.position.y -= bounds.min.y;
        wrapper.computeWorldMatrix(true);

        dimensionsMeters = {
          length: Number(Math.max(size.x, size.z).toFixed(2)),
          width: Number(Math.min(size.x, size.z).toFixed(2)),
          height: Number(size.y.toFixed(2)),
        };
      }

      let vertexCount = 0;
      let renderableCount = 0;
      for (const mesh of importedMeshes) {
        const verts = mesh.getTotalVertices();
        if (verts > 0) {
          vertexCount += verts;
          renderableCount += 1;
          this.callbacks.onRegisterShadowCaster(mesh);
        }
      }

      this.activeRoot = wrapper;
      this.activeMeshes = importedMeshes;

      this.callbacks.onStateChange({
        status: 'loaded',
        fileName: file.name,
        meshCount: renderableCount,
        vertexCount,
        dimensionsMeters,
        progress: 1,
      });

      return true;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to parse the selected GLB/glTF asset.';
      this.callbacks.onStateChange({
        status: 'error',
        fileName: file.name,
        errorMessage: message,
      });
      return false;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  public clearCurrentAsset(): void {
    for (const mesh of this.activeMeshes) {
      this.callbacks.onUnregisterShadowCaster(mesh);
      if (!mesh.isDisposed()) {
        mesh.dispose(false, false);
      }
    }
    this.activeMeshes = [];

    for (const mat of this.activeMaterials) {
      mat.dispose(true, true);
    }
    this.activeMaterials.clear();

    if (this.activeRoot && !this.activeRoot.isDisposed()) {
      this.activeRoot.dispose(false, false);
    }
    this.activeRoot = null;

    if (!this.isDisposed) {
      this.callbacks.onStateChange({ status: 'idle' });
    }
  }

  public hasLoadedAsset(): boolean {
    return this.activeRoot !== null;
  }

  public dispose(): void {
    this.isDisposed = true;
    this.clearCurrentAsset();
  }

  private computeHierarchyBounds(
    meshes: AbstractMesh[]
  ): { min: Vector3; max: Vector3 } | null {
    let min = new Vector3(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY);
    let max = new Vector3(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY);
    let hasGeometry = false;

    for (const mesh of meshes) {
      if (mesh.getTotalVertices() === 0) {
        continue;
      }
      mesh.computeWorldMatrix(true);
      const info = mesh.getBoundingInfo();
      min = Vector3.Minimize(min, info.boundingBox.minimumWorld);
      max = Vector3.Maximize(max, info.boundingBox.maximumWorld);
      hasGeometry = true;
    }

    return hasGeometry ? { min, max } : null;
  }
}
