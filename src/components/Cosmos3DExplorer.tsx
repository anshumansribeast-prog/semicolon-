/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Globe, Cpu, Zap, Activity, Info, ArrowRight, RefreshCw, Compass } from 'lucide-react';

interface Cosmos3DExplorerProps {
  planets: any[];
  setActiveTab: (tab: string) => void;
}

export const Cosmos3DExplorer: React.FC<Cosmos3DExplorerProps> = ({ planets, setActiveTab }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedPlanet, setSelectedPlanet] = useState<any>(planets[0] || null);
  const [cameraMode, setCameraMode] = useState<'orbit' | 'flyby'>('orbit');

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Software WebGL detection
    const isSoftwareGl = (() => {
      try {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);
    scene.fog = new THREE.FogExp2(0x030712, 0.015);

    const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 15, 35);

    const renderer = new THREE.WebGLRenderer({ antialias: !isSoftwareGl, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = !isSoftwareGl;
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
    sunLight.position.set(40, 30, 20);
    scene.add(sunLight);

    const hemiLight = new THREE.HemisphereLight(0x6366f1, 0x0f172a, 0.6);
    scene.add(hemiLight);

    // Starfield background
    const starCount = 1200;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPos[i] = (Math.random() - 0.5) * 400;
      starPos[i + 1] = (Math.random() - 0.5) * 400;
      starPos[i + 2] = (Math.random() - 0.5) * 400;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.8, sizeAttenuation: true });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Create planets representing Cosmos data mesh nodes
    const planetMeshes: { mesh: THREE.Mesh; data: any; angle: number; radius: number }[] = [];
    const planetColors = [0x6366f1, 0x06b6d4, 0x10b981, 0xf59e0b, 0xec4899];

    planets.forEach((pData, idx) => {
      const radius = 3 + idx * 2.8;
      const geometry = new THREE.SphereGeometry(1.6, 32, 32);
      const material = new THREE.MeshStandardMaterial({
        color: planetColors[idx % planetColors.length],
        roughness: 0.4,
        metalness: 0.3,
        emissive: planetColors[idx % planetColors.length],
        emissiveIntensity: 0.15
      });
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      // Add ring for some planets
      if (idx % 2 === 0) {
        const ringGeo = new THREE.RingGeometry(2.2, 3.2, 32);
        const ringMat = new THREE.MeshBasicMaterial({ color: planetColors[idx], side: THREE.DoubleSide, transparent: true, opacity: 0.4 });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = Math.PI / 2;
        mesh.add(ring);
      }

      planetMeshes.push({ mesh, data: pData, angle: idx * ((Math.PI * 2) / planets.length), radius });
    });

    // Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      stars.rotation.y = time * 0.02;

      planetMeshes.forEach((item) => {
        item.angle += delta * 0.25;
        item.mesh.position.x = Math.cos(item.angle) * item.radius;
        item.mesh.position.z = Math.sin(item.angle) * item.radius;
        item.mesh.rotation.y += delta * 0.5;
      });

      if (cameraMode === 'flyby') {
        camera.position.x = Math.cos(time * 0.3) * 25;
        camera.position.z = Math.sin(time * 0.3) * 25;
        camera.lookAt(0, 0, 0);
      }

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Handle resize
    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [planets, cameraMode]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-indigo-600 dark:text-indigo-400 font-mono mb-1">
            <Globe className="w-3.5 h-3.5" />
            <span>cosmos.punah.pro · 3D SPACE EXPLORATION GAME & MESH NODES</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Cosmos Planetary Data Mesh
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Explore 3D stellar nodes powering distributed telemetry, high-frequency event streams, and edge routing.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setCameraMode(cameraMode === 'orbit' ? 'flyby' : 'orbit')}
            className="px-4 py-2 text-xs font-medium bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            Mode: {cameraMode === 'orbit' ? 'Interactive Orbit' : 'Cinematic Flyby'}
          </button>
        </div>
      </div>

      {/* 3D Viewport & Planet Inspector Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: 3D Canvas */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-xl lg:col-span-2 relative h-[520px]">
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-lg px-4 py-2 text-xs font-mono text-slate-300">
            <span>🎮 Use mouse to orbit · Select planets below for telemetry</span>
          </div>
        </div>

        {/* Right: Selected Planet Inspector */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-500" />
                Planet Node Inspector
              </h2>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
                {selectedPlanet?.status || 'Online'}
              </span>
            </div>

            {selectedPlanet && (
              <div className="space-y-4">
                <div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white">{selectedPlanet.name}</div>
                  <div className="text-xs text-indigo-600 dark:text-indigo-400 font-mono mt-0.5">{selectedPlanet.type}</div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedPlanet.desc}
                </p>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800 font-mono text-xs">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500 block">Throughput</span>
                    <span className="text-slate-900 dark:text-white font-bold">{selectedPlanet.qps} QPS</span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500 block">Core Load</span>
                    <span className="text-slate-900 dark:text-white font-bold">{selectedPlanet.load}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500 block">Core Temp</span>
                    <span className="text-slate-900 dark:text-white font-bold">{selectedPlanet.temp}</span>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800">
                    <span className="text-slate-500 block">Coordinates</span>
                    <span className="text-slate-900 dark:text-white text-[10px]">{selectedPlanet.coordinates}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              onClick={() => setActiveTab('semicolon')}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <span>Bridge to Semicolon AI</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Planet Selector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {planets.map((planet) => (
          <div
            key={planet.id}
            onClick={() => setSelectedPlanet(planet)}
            className={`p-4 rounded-xl border transition-all cursor-pointer bg-white dark:bg-slate-900 ${
              selectedPlanet?.id === planet.id
                ? 'border-indigo-600 dark:border-indigo-500 ring-2 ring-indigo-500/20 shadow-md'
                : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="text-xs text-indigo-600 dark:text-indigo-400 font-mono mb-1">{planet.type}</div>
            <div className="text-base font-bold text-slate-900 dark:text-white">{planet.name}</div>
            <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-mono">QPS: {planet.qps}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
