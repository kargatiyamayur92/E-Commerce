import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Subtle, smooth Three.js Liquid Glass ambient background.
 * Designed to stay calm and unobtrusive behind content without unnecessary clutter.
 */
export default function LiquidGlassCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.z = 9;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    const getPixelRatio = () => Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1 : 1.5);
    renderer.setPixelRatio(getPixelRatio());
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Soft studio lighting for translucent glass refraction
    const ambientLight = new THREE.AmbientLight(0xcbe8ff, 0.75);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x38bdf8, 1.5);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x818cf8, 2.2, 24);
    rimLight.position.set(-6, -4, 5);
    scene.add(rimLight);

    // Subtle floating liquid glass spheres
    const orbConfigs = [
      { radius: 1.55, pos: [-4.6, 2.1, -2.5], color: 0x38bdf8, speed: 0.35 },
      { radius: 1.15, pos: [4.8, -1.7, -3.2], color: 0x818cf8, speed: 0.42 },
      { radius: 0.85, pos: [1.6, 2.8, -4.0], color: 0x2dd4bf, speed: 0.28 },
    ];

    const orbs: Array<{
      mesh: THREE.Mesh;
      basePos: THREE.Vector3;
      speed: number;
      phase: number;
    }> = [];

    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    orbConfigs.forEach((cfg, idx) => {
      const geometry = new THREE.IcosahedronGeometry(cfg.radius, 5);
      const material = new THREE.MeshPhysicalMaterial({
        color: cfg.color,
        roughness: 0.14,
        metalness: 0.05,
        transmission: 0.72,
        thickness: 1.2,
        transparent: true,
        opacity: 0.38,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      });

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      scene.add(mesh);

      geometries.push(geometry);
      materials.push(material);
      orbs.push({
        mesh,
        basePos: new THREE.Vector3(cfg.pos[0], cfg.pos[1], cfg.pos[2]),
        speed: cfg.speed,
        phase: idx * 2.1,
      });
    });

    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };

    const handlePointerMove = (event: MouseEvent) => {
      targetPointer.x = (event.clientX / window.innerWidth - 0.5) * 0.6;
      targetPointer.y = -(event.clientY / window.innerHeight - 0.5) * 0.45;
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(getPixelRatio());
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) renderer.render(scene, camera);
    };

    window.addEventListener('mousemove', handlePointerMove, { passive: true });
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frameId = 0;
    let isRunning = false;

    const animate = () => {
      if (!isRunning || document.hidden || prefersReducedMotion.matches) return;
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      currentPointer.x += (targetPointer.x - currentPointer.x) * 0.035;
      currentPointer.y += (targetPointer.y - currentPointer.y) * 0.035;

      orbs.forEach((orb) => {
        orb.mesh.position.y =
          orb.basePos.y + Math.sin(elapsed * orb.speed + orb.phase) * 0.35;
        orb.mesh.position.x =
          orb.basePos.x + Math.cos(elapsed * orb.speed * 0.7 + orb.phase) * 0.22;
        orb.mesh.rotation.x = elapsed * 0.08 + orb.phase;
        orb.mesh.rotation.y = elapsed * 0.11;
      });

      camera.position.x = currentPointer.x;
      camera.position.y = currentPointer.y;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    const startAnimation = () => {
      if (isRunning || document.hidden || prefersReducedMotion.matches) return;
      isRunning = true;
      clock.start();
      animate();
    };
    const stopAnimation = () => {
      isRunning = false;
      cancelAnimationFrame(frameId);
    };
    const handleVisibilityChange = () => {
      if (document.hidden) stopAnimation();
      else if (prefersReducedMotion.matches) renderer.render(scene, camera);
      else startAnimation();
    };
    const handleMotionPreferenceChange = () => {
      if (prefersReducedMotion.matches) {
        stopAnimation();
        renderer.render(scene, camera);
      } else {
        startAnimation();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    prefersReducedMotion.addEventListener('change', handleMotionPreferenceChange);
    if (prefersReducedMotion.matches) renderer.render(scene, camera);
    else startAnimation();

    return () => {
      stopAnimation();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      prefersReducedMotion.removeEventListener('change', handleMotionPreferenceChange);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden opacity-75"
    />
  );
}
