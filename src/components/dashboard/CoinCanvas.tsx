"use client";

import { useEffect, useRef } from "react";
import {
  AgXToneMapping, Box3, DirectionalLight, Group, MathUtils, Mesh, OrthographicCamera,
  PMREMGenerator, Scene, Vector2, Vector3, WebGLRenderer, type Material, type Object3D,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

type Rotation = { x: number; y: number };

function disposeCoin(root: Object3D) {
  const materials = new Set<Material>();
  root.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    const meshMaterials = Array.isArray(object.material) ? object.material : [object.material];
    meshMaterials.forEach((material) => materials.add(material));
  });
  materials.forEach((material) => material.dispose());
}

export default function CoinCanvas({ source, rotation, onReady }: {
  source: string;
  rotation: Rotation;
  onReady: (ready: boolean) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angles = useRef(rotation);
  const requestRender = useRef<(() => void) | null>(null);

  useEffect(() => {
    angles.current = rotation;
    requestRender.current?.();
  }, [rotation]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("webgl2", { alpha: true, antialias: true });
    if (!context) return;

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, context });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.toneMapping = AgXToneMapping;
    renderer.setClearColor(0x000000, 0);
    const scene = new Scene();
    scene.environmentIntensity = 0.88;

    const generator = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = generator.fromScene(room, 0.05);
    scene.environment = environment.texture;
    room.dispose();
    generator.dispose();

    const key = new DirectionalLight("#fff3e8", 2.4);
    key.position.set(2, 3, 4);
    const rim = new DirectionalLight("#87c9ff", 1.6);
    rim.position.set(-4, -1, 0.4);
    const back = new DirectionalLight("#dceaff", 1.8);
    back.position.set(-1, 3, -4);
    const pivot = new Group();
    scene.add(key, rim, back, pivot);

    const camera = new OrthographicCamera(-1.19, 1.19, 1.19, -1.19, 0.1, 15);
    camera.position.z = 4;
    const renderSize = new Vector2();

    const controller = new AbortController();
    let model: Object3D | undefined;
    let frame = 0;
    let showingModel = false;

    function queueFrame() {
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function draw() {
      frame = 0;
      if (!model || !canvas || context?.isContextLost() || !canvas.clientWidth || !canvas.clientHeight) return;
      const size = renderer.getSize(renderSize);
      if (size.x !== canvas.clientWidth || size.y !== canvas.clientHeight) {
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        camera.right = 1.19 * canvas.clientWidth / canvas.clientHeight;
        camera.left = -camera.right;
        camera.updateProjectionMatrix();
      }
      pivot.rotation.set(MathUtils.degToRad(angles.current.x), MathUtils.degToRad(angles.current.y), 0);
      renderer.render(scene, camera);
      if (!showingModel) {
        showingModel = true;
        onReady(true);
      }
    }

    function handleContextLoss(event: Event) {
      event.preventDefault();
      showingModel = false;
      onReady(false);
    }

    async function loadModel() {
      const url = new URL(source, location.href);
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error("Coin model is unavailable");
      const data = await response.arrayBuffer();
      const gltf = await new GLTFLoader().parseAsync(data, new URL(".", url).href);
      if (controller.signal.aborted) {
        disposeCoin(gltf.scene);
        return;
      }

      model = gltf.scene;
      // The Blender export uses glTF's Y-up axes. Turn the face toward the camera.
      model.rotation.x = Math.PI / 2;
      const center = new Box3().setFromObject(model).getCenter(new Vector3());
      model.position.sub(center);
      pivot.add(model);
      queueFrame();
    }

    requestRender.current = queueFrame;
    canvas.addEventListener("webglcontextlost", handleContextLoss);
    canvas.addEventListener("webglcontextrestored", queueFrame);
    const resize = new ResizeObserver(queueFrame);
    resize.observe(canvas);
    void loadModel().catch(() => {
      // The poster remains visible when the model is unavailable.
    });

    return () => {
      controller.abort();
      requestRender.current = null;
      cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLoss);
      canvas.removeEventListener("webglcontextrestored", queueFrame);
      if (model) disposeCoin(model);
      environment.dispose();
      renderer.dispose();
    };
  }, [source, onReady]);

  return <canvas ref={canvasRef} aria-hidden="true" />;
}
