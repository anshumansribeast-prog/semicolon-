import * as THREE from "./vendor/three.module.js";
import {
  COSMOS_PLANETS_3D,
  findPlanetById,
  findNearestPlanet,
  buildSemicolonDeepLink
} from "./planet-parallels.js";

const canvasWrap = document.getElementById("exploreCanvasWrap");
const discoveredCountEl = document.getElementById("discoveredCount");
const progressFillEl = document.getElementById("progressFill");
const nearestBadgeEl = document.getElementById("nearestBadge");
const scannerPanel = document.getElementById("scannerPanel");
const scannerClose = document.getElementById("scannerClose");
const scannerBadge = document.getElementById("scannerBadge");
const scannerName = document.getElementById("scannerName");
const scannerFact = document.getElementById("scannerFact");
const scannerStats = document.getElementById("scannerStats");
const semicolonConcept = document.getElementById("semicolonConcept");
const semicolonSummary = document.getElementById("semicolonSummary");
const semicolonCode = document.getElementById("semicolonCode");
const semicolonLink = document.getElementById("semicolonLink");
const warpStrip = document.getElementById("warpStrip");
const dockToggleBtn = document.getElementById("dockToggleBtn");
const exploreDock = document.getElementById("exploreDock");

if (canvasWrap) {
  // 1. Software WebGL Detection (SwiftShader / llvmpipe / headless)
  const isSoftwareGl = (() => {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      if (!gl) return true;
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  })();

  // 2. Scene, Camera & Renderer
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x050308);
  scene.fog = new THREE.FogExp2(0x050308, 0.0022);

  const camera = new THREE.PerspectiveCamera(
    60,
    Math.max(1, canvasWrap.clientWidth) / Math.max(1, canvasWrap.clientHeight),
    0.1,
    600
  );

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: "high-performance"
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(Math.max(1, canvasWrap.clientWidth), Math.max(1, canvasWrap.clientHeight));
  canvasWrap.appendChild(renderer.domElement);

  // 3. Lighting Rig
  const sunLight = new THREE.PointLight(0xffdfb0, 2.8, 320, 0.35);
  sunLight.position.set(0, 0, 0);
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0xc4a1ff, 0x10081c, 0.75);
  scene.add(hemiLight);

  const rimLight = new THREE.DirectionalLight(0x7eb8ff, 0.65);
  rimLight.position.set(-40, 35, 30);
  scene.add(rimLight);

  // 4. Procedural Starfield (Instanced / Points)
  const starGeo = new THREE.BufferGeometry();
  const starCount = 1600;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount * 3; i += 3) {
    starPos[i] = (Math.random() - 0.5) * 420;
    starPos[i + 1] = (Math.random() - 0.5) * 260;
    starPos[i + 2] = (Math.random() - 0.5) * 420;
  }
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({ color: 0xe6dcff, size: 0.7, sizeAttenuation: true });
  scene.add(new THREE.Points(starGeo, starMat));

  // 5. Procedural Canvas Texture Generator for Planets
  function createPlanetTexture(planet) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = planet.color;
    ctx.fillRect(0, 0, 256, 128);

    if (planet.type === "gas" || planet.type === "ice") {
      for (let y = 0; y < 128; y += 6) {
        ctx.fillStyle = y % 12 === 0 ? planet.accent : planet.color;
        ctx.globalAlpha = 0.35 + (Math.sin(y * 0.25) + 1) * 0.18;
        ctx.fillRect(0, y, 256, 4);
      }
      if (planet.id === "jupiter") {
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = "#c95b3c";
        ctx.beginPath();
        ctx.ellipse(140, 82, 22, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (planet.id === "earth") {
      ctx.fillStyle = planet.accent;
      ctx.globalAlpha = 0.88;
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.ellipse((i * 41) % 240, 25 + ((i * 23) % 80), 18 + (i % 12), 10 + (i % 7), i * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#ffffff";
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 8; i++) {
        ctx.fillRect((i * 37) % 220, (i * 17) % 110, 44, 5);
      }
    } else if (planet.id === "sun") {
      const grad = ctx.createRadialGradient(128, 64, 12, 128, 64, 128);
      grad.addColorStop(0, "#fff2c2");
      grad.addColorStop(0.6, "#ffb347");
      grad.addColorStop(1, "#ff6a00");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 128);
    } else {
      ctx.fillStyle = planet.accent;
      ctx.globalAlpha = 0.42;
      for (let i = 0; i < 28; i++) {
        ctx.beginPath();
        ctx.arc((i * 53) % 250, (i * 31) % 120, 4 + (i % 7), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // 6. Build Solar System Bodies & Orbits
  const solarBodies = [];

  COSMOS_PLANETS_3D.forEach((planet, index) => {
    const group = new THREE.Group();
    const tex = createPlanetTexture(planet);

    const sphereGeo = new THREE.SphereGeometry(planet.size, 32, 24);
    const sphereMat =
      planet.id === "sun"
        ? new THREE.MeshBasicMaterial({ map: tex })
        : new THREE.MeshStandardMaterial({
            map: tex,
            roughness: planet.type === "rocky" ? 0.8 : 0.45,
            metalness: 0.08
          });

    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    sphere.rotation.z = planet.tilt || 0;
    group.add(sphere);

    if (planet.hasRings) {
      const ringGeo = new THREE.RingGeometry(planet.size * 1.4, planet.size * 2.35, 48);
      const ringMat = new THREE.MeshStandardMaterial({
        color: planet.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: planet.ringOpacity || 0.72,
        roughness: 0.65
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2 - (planet.tilt || 0.4);
      group.add(ring);
    }

    if (planet.hasMoon) {
      const moonMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.4, 16, 12),
        new THREE.MeshStandardMaterial({ color: 0xd6d2c9, roughness: 0.9 })
      );
      moonMesh.position.set(3.1, 0.35, 0);
      group.add(moonMesh);
    }

    // Subtle orbit ring on ecliptic plane
    if (planet.orbitRadius > 0) {
      const orbitGeo = new THREE.RingGeometry(planet.orbitRadius - 0.06, planet.orbitRadius + 0.06, 96);
      const orbitMat = new THREE.MeshBasicMaterial({
        color: 0xe8c47a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.14
      });
      const orbitRing = new THREE.Mesh(orbitGeo, orbitMat);
      orbitRing.rotation.x = Math.PI / 2;
      scene.add(orbitRing);
    }

    const startAngle = index * 0.85;
    group.position.set(
      Math.cos(startAngle) * planet.orbitRadius,
      0,
      Math.sin(startAngle) * planet.orbitRadius
    );
    scene.add(group);

    solarBodies.push({
      planet,
      group,
      sphere,
      angle: startAngle,
      size: planet.size,
      x: group.position.x,
      y: 0,
      z: group.position.z
    });
  });

  // 7. Build Composite 3D Explorer Character / Spacecraft (9-part THREE.Group)
  const playerGroup = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, metalness: 0.55, roughness: 0.25 });
  const darkTrimMat = new THREE.MeshStandardMaterial({ color: 0x1e1829, metalness: 0.7, roughness: 0.3 });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0xe8c47a,
    metalness: 0.85,
    roughness: 0.12,
    emissive: 0x6b4d12,
    emissiveIntensity: 0.35
  });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0x7eb8ff });

  // Part 1: Main Fuselage / Torso
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 1.8, 16), hullMat);
  fuselage.rotation.x = Math.PI / 2;
  playerGroup.add(fuselage);

  // Part 2: Nose Cone / Explorer Helmet
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.45, 20, 16), hullMat);
  nose.position.set(0, 0.12, -0.95);
  playerGroup.add(nose);

  // Part 3: Gold Canopy Visor
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), visorMat);
  visor.position.set(0, 0.2, -1.08);
  visor.scale.set(1.05, 0.75, 0.9);
  playerGroup.add(visor);

  // Part 4 & 5: Swept Wings
  const wingGeo = new THREE.BoxGeometry(2.4, 0.08, 0.75);
  const wings = new THREE.Mesh(wingGeo, darkTrimMat);
  wings.position.set(0, -0.05, 0.15);
  playerGroup.add(wings);

  // Part 6 & 7: Twin Ion Thruster Pods + Glowing Nozzles
  [-0.8, 0.8].forEach((sideX) => {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.95, 12), darkTrimMat);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(sideX, -0.05, 0.35);
    playerGroup.add(pod);

    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), glowMat);
    flame.position.set(sideX, -0.05, 0.86);
    playerGroup.add(flame);
  });

  // Part 8: Dorsal Antenna Mast
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.55, 8), darkTrimMat);
  mast.position.set(0, 0.55, 0.35);
  playerGroup.add(mast);

  // Part 9: Beacon Tip
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), glowMat);
  beacon.position.set(0, 0.84, 0.35);
  playerGroup.add(beacon);

  playerGroup.position.set(0, 2.5, 29);
  scene.add(playerGroup);

  // 8. State: Input, Orbit Angles, Discovered Planets & Warp Target
  const keys = Object.create(null);
  const discovered = new Set();
  let activePlanetId = null;
  let manualClosedId = null;
  let warpTarget = null;
  let yaw = 0;
  let camYaw = 0;
  let camPitch = 0.28;
  let camDist = 9.5;
  let isDragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;

  // Populate Quick-Warp Strip
  function renderWarpButtons() {
    if (!warpStrip) return;
    warpStrip.innerHTML = "";
    COSMOS_PLANETS_3D.forEach((p) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "warp-btn";
      if (discovered.has(p.id)) btn.classList.add("is-discovered");
      if (activePlanetId === p.id) btn.classList.add("is-active");
      btn.textContent = (discovered.has(p.id) ? "✓ " : "") + p.name;
      btn.setAttribute("data-warp", p.id);
      btn.addEventListener("click", () => {
        warpToPlanet(p.id);
      });
      warpStrip.appendChild(btn);
    });
  }

  function updateMissionHud(nearest) {
    const planetCount = discovered.size;
    if (discoveredCountEl) discoveredCountEl.textContent = `${planetCount} / 9 Bodies Scanned`;
    if (progressFillEl) progressFillEl.style.width = `${Math.round((planetCount / 9) * 100)}%`;
    if (nearestBadgeEl) {
      nearestBadgeEl.textContent = nearest
        ? `Near ${nearest.planet.name} (${nearest.distance.toFixed(1)}u)`
        : "Open Space";
    }
  }

  function showScanner(planet) {
    if (!scannerPanel || !planet) return;
    activePlanetId = planet.id;
    const isNew = !discovered.has(planet.id);
    if (isNew) {
      discovered.add(planet.id);
      renderWarpButtons();
    }
    scannerBadge.textContent = planet.type === "star" ? "Central Star" : `${planet.type.toUpperCase()} PLANET`;
    scannerName.textContent = planet.name;
    scannerFact.textContent = planet.fact;
    scannerStats.innerHTML = `
      <div class="scanner-stat"><span>Diameter</span><strong>${planet.stats.diameter}</strong></div>
      <div class="scanner-stat"><span>Gravity</span><strong>${planet.stats.gravity}</strong></div>
      <div class="scanner-stat"><span>Temperature</span><strong>${planet.stats.temp}</strong></div>
      <div class="scanner-stat"><span>Moons</span><strong>${planet.stats.moons}</strong></div>
    `;
    semicolonConcept.textContent = planet.semicolon.concept;
    semicolonSummary.textContent = planet.semicolon.summary;
    semicolonCode.textContent = planet.semicolon.codeSnippet;
    semicolonLink.href = buildSemicolonDeepLink(planet);
    scannerPanel.classList.remove("is-hidden");
    renderWarpButtons();
  }

  function warpToPlanet(planetId) {
    const body = solarBodies.find((b) => b.planet.id === planetId);
    if (!body) return;
    manualClosedId = null;
    warpTarget = body;
    showScanner(body.planet);
  }

  // Keyboard Listeners
  window.addEventListener("keydown", (e) => {
    keys[e.code] = true;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      warpTarget = null;
    }
  });
  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  // Mouse Drag Orbit
  canvasWrap.addEventListener("pointerdown", (e) => {
    isDragging = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
  });
  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    camYaw -= dx * 0.006;
    camPitch = THREE.MathUtils.clamp(camPitch + dy * 0.005, -0.35, 1.15);
  });
  window.addEventListener("pointerup", () => {
    isDragging = false;
  });

  // On-Screen Touch / Mouse Flight Pad
  document.querySelectorAll("[data-pad]").forEach((btn) => {
    const code = btn.getAttribute("data-pad");
    btn.addEventListener("pointerdown", () => {
      warpTarget = null;
      keys[code] = true;
    });
    btn.addEventListener("pointerup", () => { keys[code] = false; });
    btn.addEventListener("pointerleave", () => { keys[code] = false; });
  });

  if (scannerClose) {
    scannerClose.addEventListener("click", () => {
      manualClosedId = activePlanetId;
      scannerPanel.classList.add("is-hidden");
    });
  }

  if (dockToggleBtn && exploreDock) {
    dockToggleBtn.addEventListener("click", () => {
      const collapsed = exploreDock.classList.toggle("is-collapsed");
      dockToggleBtn.textContent = collapsed ? "▴ Show Controls & Warp" : "▾ Hide Controls";
    });
  }

  // Initial scan on Earth so the user immediately sees the character & Earth + Semicolon link
  renderWarpButtons();
  const initialEarth = findPlanetById("earth");
  if (initialEarth) showScanner(initialEarth);

  // 9. Paced Animation Loop (Software-WebGL Safe)
  const clock = new THREE.Clock();
  const _forward = new THREE.Vector3();
  const _desiredCam = new THREE.Vector3();
  const _lookAt = new THREE.Vector3();
  let frameId = 0;

  function afterDraw(cb) {
    const gl = renderer.getContext();
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function tick() {
    const dt = Math.min(clock.getDelta(), 0.1);

    // Advance planets along orbits
    solarBodies.forEach((b) => {
      if (b.planet.orbitRadius > 0) {
        b.angle += b.planet.speed * dt * 0.28;
        b.x = Math.cos(b.angle) * b.planet.orbitRadius;
        b.z = Math.sin(b.angle) * b.planet.orbitRadius;
        b.group.position.set(b.x, 0, b.z);
      }
      b.sphere.rotation.y += dt * 0.4;
    });

    // Character movement (WASD / Arrows / Space / Shift)
    const turnSpeed = 2.1;
    const moveSpeed = 22;

    if (keys["KeyA"] || keys["ArrowLeft"]) yaw += turnSpeed * dt;
    if (keys["KeyD"] || keys["ArrowRight"]) yaw -= turnSpeed * dt;

    let forwardInput = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) forwardInput += 1;
    if (keys["KeyS"] || keys["ArrowDown"]) forwardInput -= 1;

    if (forwardInput !== 0) {
      _forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
      playerGroup.position.addScaledVector(_forward, forwardInput * moveSpeed * dt);
    }

    if (keys["Space"] || keys["KeyE"]) playerGroup.position.y += 12 * dt;
    if (keys["ShiftLeft"] || keys["KeyQ"]) playerGroup.position.y -= 12 * dt;
    playerGroup.position.y = THREE.MathUtils.clamp(playerGroup.position.y, -18, 28);

    // Autopilot Warp if user clicked a planet button
    if (warpTarget) {
      const offsetDist = warpTarget.size + 5.2;
      const targetX = warpTarget.x + Math.sin(warpTarget.angle + 0.5) * offsetDist;
      const targetZ = warpTarget.z + Math.cos(warpTarget.angle + 0.5) * offsetDist;
      playerGroup.position.x = THREE.MathUtils.damp(playerGroup.position.x, targetX, 4.5, dt);
      playerGroup.position.y = THREE.MathUtils.damp(playerGroup.position.y, 1.4, 4.5, dt);
      playerGroup.position.z = THREE.MathUtils.damp(playerGroup.position.z, targetZ, 4.5, dt);

      const dx = warpTarget.x - playerGroup.position.x;
      const dz = warpTarget.z - playerGroup.position.z;
      yaw = Math.atan2(-dx, -dz);
    }

    playerGroup.rotation.y = yaw;

    // Proximity Scanner Check
    const nearest = findNearestPlanet(
      {
        x: playerGroup.position.x,
        y: playerGroup.position.y,
        z: playerGroup.position.z,
        bodies: solarBodies
      },
      9.5
    );

    updateMissionHud(nearest);
    if (nearest && nearest.planet.id !== manualClosedId && nearest.planet.id !== activePlanetId) {
      showScanner(nearest.planet);
    }

    // Smooth Chase Camera
    const totalYaw = yaw + camYaw;
    _desiredCam.set(
      playerGroup.position.x + Math.sin(totalYaw) * Math.cos(camPitch) * camDist,
      playerGroup.position.y + Math.sin(camPitch) * camDist + 1.5,
      playerGroup.position.z + Math.cos(totalYaw) * Math.cos(camPitch) * camDist
    );

    camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCam.x, 7, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCam.y, 7, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCam.z, 7, dt);

    _lookAt.set(playerGroup.position.x, playerGroup.position.y + 0.4, playerGroup.position.z);
    camera.lookAt(_lookAt);

    renderer.render(scene, camera);

    if (isSoftwareGl) afterDraw(tick);
    else frameId = requestAnimationFrame(tick);
  }

  tick();

  window.addEventListener("resize", () => {
    const w = Math.max(1, canvasWrap.clientWidth);
    const h = Math.max(1, canvasWrap.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  window.addEventListener("beforeunload", () => {
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    renderer.dispose();
  });
}
