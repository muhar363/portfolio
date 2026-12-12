import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

interface Mimo3DViewerProps {
  isDragging?: boolean;
  mood?: string;
  className?: string;
}

export const Mimo3DViewer: React.FC<Mimo3DViewerProps> = ({
  isDragging = false,
  mood = 'idle',
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const robotRef = useRef<THREE.Group | null>(null);
  const leftArmRef = useRef<THREE.Object3D | null>(null);
  const rightArmRef = useRef<THREE.Object3D | null>(null);
  const leftLegRef = useRef<THREE.Object3D | null>(null);
  const rightLegRef = useRef<THREE.Object3D | null>(null);
  const eyeLRef = useRef<THREE.Object3D | null>(null);
  const eyeRRef = useRef<THREE.Object3D | null>(null);
  const mouseTargetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 76;
    const height = container.clientHeight || 76;

    // 1. Scene
    const scene = new THREE.Scene();

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.1, 4.4);

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // 4. Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 2.0);
    scene.add(ambientLight);

    const dirKeyLight = new THREE.DirectionalLight(0xfff6dd, 2.8);
    dirKeyLight.position.set(4, 5, 5);
    scene.add(dirKeyLight);

    // Rim light kuning — satu aksen palet neubrutalist, bukan cyan.
    const dirRim = new THREE.DirectionalLight(0xffdc58, 2.0);
    dirRim.position.set(-4, -2, 3);
    scene.add(dirRim);

    // 5. Load .glb Model
    const loader = new GLTFLoader();
    loader.load(
      '/models/mimo.glb',
      (gltf) => {
        const model = gltf.scene;
        model.scale.set(1.0, 1.0, 1.0);
        model.position.y = -0.05;
        scene.add(model);
        robotRef.current = model;

        leftArmRef.current = model.getObjectByName('LeftArm') || null;
        rightArmRef.current = model.getObjectByName('RightArm') || null;
        leftLegRef.current = model.getObjectByName('LeftLeg') || null;
        rightLegRef.current = model.getObjectByName('RightLeg') || null;
        eyeLRef.current = model.getObjectByName('LeftEye') || null;
        eyeRRef.current = model.getObjectByName('RightEye') || null;
      }
    );

    // Mouse Tracking Listener
    const handleMouseMove = (e: MouseEvent) => {
      const normX = (e.clientX / window.innerWidth) * 2 - 1;
      const normY = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseTargetRef.current = { x: normX * 0.48, y: normY * 0.38 };
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });

    // Animation Loop
    let clock = new THREE.Clock();
    let animId: number;
    let nextBlinkTime = 2.0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      if (robotRef.current) {
        // Gaze tracking
        robotRef.current.rotation.y += (mouseTargetRef.current.x - robotRef.current.rotation.y) * 0.1;
        robotRef.current.rotation.x += (-mouseTargetRef.current.y - robotRef.current.rotation.x) * 0.1;

        // Floating hover
        robotRef.current.position.y = Math.sin(elapsedTime * 2.2) * 0.08;

        // Organic Blinking
        if (elapsedTime > nextBlinkTime) {
          const blinkScale = Math.max(0.1, Math.sin((elapsedTime - nextBlinkTime) * 25));
          if (eyeLRef.current) eyeLRef.current.scale.y = blinkScale;
          if (eyeRRef.current) eyeRRef.current.scale.y = blinkScale;

          if (elapsedTime - nextBlinkTime > 0.25) {
            if (eyeLRef.current) eyeLRef.current.scale.y = 1;
            if (eyeRRef.current) eyeRRef.current.scale.y = 1;
            nextBlinkTime = elapsedTime + 3.0 + Math.random() * 3.0;
          }
        }

        // Limb swinging
        if (leftArmRef.current) {
          leftArmRef.current.rotation.z = Math.sin(elapsedTime * 2.5) * 0.18 + (isDragging ? 0.45 : 0);
          leftArmRef.current.rotation.x = isDragging ? 0.3 : 0;
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.z = -Math.sin(elapsedTime * 2.5) * 0.18 - (isDragging ? 0.45 : 0);
          rightArmRef.current.rotation.x = isDragging ? -0.3 : 0;
        }
        if (leftLegRef.current) {
          leftLegRef.current.rotation.x = Math.sin(elapsedTime * 2.5) * 0.22;
        }
        if (rightLegRef.current) {
          rightLegRef.current.rotation.x = -Math.sin(elapsedTime * 2.5) * 0.22;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [isDragging, mood]);

  return (
    <div
      ref={mountRef}
      className={`w-16 h-16 sm:w-18 sm:h-18 relative flex items-center justify-center select-none pointer-events-none ${className}`}
    />
  );
};
