import * as T from "three";
import type { CameraPose } from "./journey";
import { highlightBadge, prepareLaunch } from "./launch";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

function environment(renderer: T.WebGLRenderer) {
  const room = new T.Scene();
  room.background = new T.Color(0.055, 0.05, 0.085);
  function panel(
    x: number,
    y: number,
    z: number,
    width: number,
    height: number,
    power: number,
  ) {
    const light = new T.Mesh(
      new T.PlaneGeometry(width, height),
      new T.MeshBasicMaterial({
        color: new T.Color(power, power, power * 1.05),
      }),
    );
    light.position.set(x, y, z);
    light.lookAt(0, 0, 0);
    room.add(light);
  }
  panel(-4, 3, 2, 12, 0.75, 4.2);
  panel(3, 4, -3, 12, 1.1, 3.4);
  panel(0, 6, 0, 8, 3, 1.5);
  panel(4, 1, 4, 0.5, 3, 2);
  panel(5, 2.1, 0, 7, 0.35, 2.6);
  panel(-2, 1.8, -4, 6, 0.16, 5);
  panel(0, 1.4, -5, 10, 0.35, 6);
  panel(-5, 0.5, 1, 6, 0.8, 0.8);
  const generator = new T.PMREMGenerator(renderer);
  const map = generator.fromScene(room, 0.015).texture;
  generator.dispose();
  return map;
}

// Small repeating weave adds a subtle surface response to the existing carbon parts.
function carbonWeave() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#777777";
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 8) {
    for (let x = 0; x < 128; x += 8) {
      const alternate = (x / 8 + y / 8) % 2 === 0;
      ctx.fillStyle = alternate ? "#999999" : "#555555";
      ctx.fillRect(x, y, 4, 4);
      ctx.fillRect(x + 4, y + 4, 4, 4);
    }
  }
  const texture = new T.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(12, 12);
  return texture;
}

function licensePlate() {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#101015";
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = "#575461";
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = "white";
  ctx.font = "italic bold 94px Arial";
  ctx.textAlign = "center";
  ctx.fillText("F3RCAR", 256, 98);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  const plate = new T.Mesh(
    new T.PlaneGeometry(0.5, 0.125),
    new T.MeshBasicMaterial({ map: texture }),
  );
  plate.position.set(0, 0.478, -2.362);
  plate.rotation.y = Math.PI;
  return plate;
}

// O mapa guarda a oclusão calculada a partir da altura da malha sobre o piso.
function contactShadow(map: T.Texture, renderer: T.WebGLRenderer) {
  map.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const shadow = new T.Mesh(
    new T.PlaneGeometry(3.6, 7.2),
    new T.MeshBasicMaterial({
      color: 0x05030a, alphaMap: map, transparent: true,
      depthWrite: false, toneMapped: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.081;
  shadow.renderOrder = -1;
  return shadow;
}

// Soft contact patches anchor the tires while the baked shadow preserves the body silhouette.
function tireContactShadows() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  gradient.addColorStop(0, "rgba(0, 0, 0, 0.55)");
  gradient.addColorStop(0.48, "rgba(0, 0, 0, 0.27)");
  gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new T.CanvasTexture(canvas);
  const material = new T.MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false, toneMapped: false,
    polygonOffset: true, polygonOffsetFactor: -1,
  });
  const group = new T.Group();
  for (const x of [-0.88, 0.88]) {
    for (const z of [-1.289, 1.166]) {
      const patch = new T.Mesh(new T.PlaneGeometry(0.42, 0.58), material);
      patch.rotation.x = -Math.PI / 2;
      patch.position.set(x, -0.08, z);
      group.add(patch);
    }
  }
  return group;
}

export async function studio(
  host: HTMLElement,
  showIntro: (active: boolean) => void,
  fallback: () => void,
) {
  const small = matchMedia("(max-width: 800px)").matches;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.toneMapping = T.AgXToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.35));
  renderer.domElement.addEventListener("webglcontextlost", fallback);
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(21, 1, 0.1, 60);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [{ scene: car }, shadowMap, details] = await Promise.all([
    loader.loadAsync(small ? "/mobile.glb" : "/gt3.glb"),
    new T.TextureLoader().loadAsync("/ground.webp"),
    loader.loadAsync("/car-details.glb"),
  ]);
  const lamps = new Set<T.MeshStandardMaterial>();
  const tailLamps = new Set<T.MeshStandardMaterial>();
  const weave = carbonWeave();
  const paint = new T.MeshPhysicalMaterial({
    color: 0x6525aa,
    vertexColors: true,
    metalness: 0.72,
    roughness: 0.32,
    clearcoat: 1,
    clearcoatRoughness: 0.16,
    envMapIntensity: 0.82,
  });
  car.traverse((mesh) => {
    if (!(mesh instanceof T.Mesh)) return;
    const material = mesh.material as T.MeshStandardMaterial;
    const name = material.name;
    if (name.includes("carPaint.003")) mesh.material = paint;
    if (name === "CabinTint" || name.includes("glass_int")) {
      material.color.set("#0b1322");
      material.transparent = true;
      material.opacity = name === "CabinTint" ? 0.7 : 0.38;
      material.roughness = 0.09;
      material.metalness = 0.05;
      material.envMapIntensity = 0.55;
      material.depthWrite = false;
    }
    if (name.includes("glass.002")) {
      material.color.set("#28323e");
      material.opacity = 0.65;
      material.envMapIntensity = 0.33;
    }
    if (name.includes("chrome_1") || name.includes("misc_chrome")) {
      material.color.set("#18181b");
      material.roughness = 0.34;
      material.envMapIntensity = 0.34;
    }
    if (name.includes("Scene_-_Root")) {
      material.color.set("#191920");
      material.roughness = 0.71;
      material.metalness = 0;
    }
    if (name.includes("carbon_roof")) {
      material.roughness = 0.3;
      material.metalness = 0.42;
      if (mesh.geometry.attributes.uv) {
        material.bumpMap = weave;
        material.bumpScale = 0.0012;
      }
    }
    if (/tire|tyre/i.test(name)) {
      material.color.set("#202025");
      material.metalness = 0;
      material.roughness = 0.88;
      material.envMapIntensity = 0.24;
    }
    if (name.includes("metal_radiator")) {
      material.metalness = 0.56;
      material.roughness = 0.48;
      material.envMapIntensity = 0.48;
    }
    if (/plastic_mgl|rubbertrim/.test(name)) {
      material.metalness = 0.14;
      material.roughness = 0.43;
    }
    if (name.includes("caliper")) {
      material.color.set("#ed1824");
      material.metalness = 0.44;
      material.roughness = 0.29;
    }
    if (name.includes("amdb11_brake")) {
      material.roughness = 0.42;
      material.envMapIntensity = 0.52;
    }
    if (/headlight_high|led_lights/.test(name)) {
      material.emissive.set("#dceaff");
      lamps.add(material);
    }
    if (/taillight_running/.test(name)) {
      material.emissive.set("#dc1020");
      tailLamps.add(material);
    }
  });
  details.scene.traverse((object) => {
    if (!(object instanceof T.Mesh)) return;
    const material = object.material as T.MeshStandardMaterial;
    if (material.name === "Porsche_LED") {
      material.emissive.set("#dceaff");
      lamps.add(material);
    }
    if (material.name === "Brake_disc") material.side = T.DoubleSide;
  });
  highlightBadge(car);
  car.add(details.scene, licensePlate());
  const launch = prepareLaunch(car, contactShadow(shadowMap, renderer), tireContactShadows(), small);
  scene.add(launch.chassis, launch.smoke);
  scene.environment = environment(renderer);
  const key = new T.DirectionalLight(0xfffaff, 2);
  key.position.set(-3, 6, 4);
  const rim = new T.DirectionalLight(0xc7adff);
  rim.position.set(2, 2, -4);
  scene.add(key, rim);
  host.append(renderer.domElement);
  const start = performance.now();
  let rotation = 0;
  let alignment: { from: number; elapsed: number; duration: number } | null = null;
  let playing = !reduced && scrollY < 20;
  let view: CameraPose = {angle:1.34,zoom:1.02,height:1.17};
  let target = view;
  let freeRotation = 1;
  let departure = 0;
  let smokeTime = -Infinity;
  let span = 0;
  let frame = 0;
  function draw() {
    frame = 0;
    const t = playing ? Math.min(1, (performance.now() - start) / 3000) : 1;
    const ease = t * t * (3 - 2 * t);
    const light = T.MathUtils.smoothstep(t, 0.19, 0.85);
    const moving = view !== target;
    if (moving) {
      const gap = Math.abs(view.angle-target.angle)+Math.abs(view.zoom-target.zoom)+Math.abs(view.height-target.height)+Math.abs((view.focus??0)-(target.focus??0));
      view=gap<.002 ? target : {
        angle:T.MathUtils.lerp(view.angle,target.angle,.18),
        focus:T.MathUtils.lerp(view.focus??0,target.focus??0,.18),
        height:T.MathUtils.lerp(view.height,target.height,.18),
        zoom:T.MathUtils.lerp(view.zoom,target.zoom,.18),
      }
    }
    const distance = Math.max(6.3, 14.48 / camera.aspect) / view.zoom;
    camera.position.set(
      view.focus??0,
      view.height + 0.52 * (1 - ease),
      distance * (1 + 0.1 * (1 - ease)),
    );
    camera.lookAt(view.focus??0, 0.61-(view.focus??0)*.19, 0);
    const yaw = view.angle + rotation*freeRotation - 0.22 * (1 - ease);
    const density = 1 - T.MathUtils.smoothstep(performance.now() - smokeTime, 80, 620);
    launch.update(departure, span, density, yaw, view.roll, view.drift);
    scene.environmentRotation.y = (ease - 1) * 1.3 + (view.angle-1.34)*.32;
    scene.environmentIntensity = 0.04 + light * 0.93;
    key.intensity = light * 1.22;
    rim.intensity = light * 0.96;
    lamps.forEach(
      (lamp) =>
        (lamp.emissiveIntensity = (lamp.name === "Porsche_LED" ? 3 : lamp.name.includes("high") ? 2 : 0.2) * T.MathUtils.smoothstep(t, 0.1, 0.25)),
    );
    tailLamps.forEach((lamp) => {
      lamp.emissiveIntensity = 0.65 * T.MathUtils.smoothstep(t, 0.12, 0.5);
    });
    renderer.render(scene, camera);
    if (t < 1 || moving || (departure > 0 && launch.smoke.visible)) requestDraw();
    else if (playing) {
      playing = false;
      showIntro(false);
    }
  }
  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function skip() {
    playing = false;
    showIntro(false);
    requestDraw();
  }
  // A rolagem posiciona a página. O relógio limita o giro e a saída do carro
  // para que um único evento da roda do mouse não pule a transição.
  function alignForLaunch(progress: number, dt: number) {
    if (progress < 0.05) {
      alignment = null;
      return 1;
    }
    if (!alignment) {
      if (!rotation) return 1;
      const from = Math.atan2(Math.sin(rotation), Math.cos(rotation));
      if (Math.abs(from) < 0.01) {
        rotation = 0;
        return 1;
      }
      alignment = { from, elapsed: 0, duration: 160 + 140 * Math.abs(from) };
    } else {
      alignment.elapsed += dt;
    }
    const { from, elapsed, duration } = alignment;
    rotation = from * (1 - T.MathUtils.smoothstep(elapsed, 0, duration));
    requestDraw();
    // A suspensão começa a comprimir no fim do giro, antes de ganhar velocidade.
    const limit = 0.05 + 0.95 * T.MathUtils.smoothstep(elapsed, duration * 0.68, duration + 310);
    if (limit === 1) alignment = null;
    return limit;
  }
  function turn(direction: number) {
    alignment = null;
    rotation = (rotation + direction * Math.PI/6) % (2*Math.PI);
    skip();
  }
  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    // Amplia o campo lateral até a borda da janela sem mudar a escala da Porsche.
    const full = departure ? document.documentElement.clientWidth : width;
    const offset = (width - full) / 2;
    span = 2.6 + 2.7 * full / width;
    camera.setViewOffset(width, height, offset, 0, full, height);
    renderer.domElement.style.marginLeft = offset + "px";
    renderer.setSize(full, height);
    requestDraw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  observer.observe(document.documentElement);
  let previous = 0;
  host.onpointerdown = (e) => {
    host.setPointerCapture(e.pointerId);
    previous = e.clientX;
    skip();
  };
  host.onpointermove = (e) => {
    if (!host.hasPointerCapture(e.pointerId)) return;
    alignment = null;
    rotation = (rotation + ((e.clientX - previous) * Math.PI * 2) / host.clientWidth) % (2*Math.PI);
    previous = e.clientX;
    requestDraw();
  };
  host.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      turn(e.key === "ArrowLeft" ? -1 : 1);
    }
  };
  showIntro(playing);
  function setView(pose: CameraPose, weight:number, instant:boolean, progress=0){
    if(playing && (scrollY>20 || instant))skip()
    const samePose = pose.angle === target.angle && pose.height === target.height &&
      pose.zoom === target.zoom && pose.focus === target.focus &&
      pose.roll === target.roll && pose.drift === target.drift
    if(samePose && freeRotation===weight && departure===progress && (!instant || view===target))return
    const switching = !!departure !== !!progress
    const returningToStart = target.roll !== undefined && weight === 1
    if(weight===0){
      rotation=0
      alignment=null
    }
    if(progress > departure) smokeTime=performance.now()
    if(progress < departure) smokeTime=-Infinity
    departure=progress
    if(switching){
      host.classList.toggle("launching", !!departure)
      resize()
    }
    host.classList.toggle("detail", (pose.focus??0) > .25)
    target=pose
    freeRotation=weight
    if(instant || departure || switching || returningToStart)view=target
    requestDraw()
  }
  return { turn, skip, setView, alignForLaunch };
}


