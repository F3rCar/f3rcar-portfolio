import * as T from "three";

const frontZ = 1.166, rearZ = -1.289, hubY = 0.305, radius = 0.388;
const { smoothstep } = T.MathUtils;

// Os GLBs juntam peças pelo material. Separe triângulos sem duplicar os
// atributos dos vértices, usando coordenadas do carro antes de girá-lo.
function separate(mesh: T.Mesh, test: (point: T.Vector3) => boolean) {
  const geometry = mesh.geometry;
  const index = geometry.index!;
  const point = new T.Vector3();
  const selected: number[] = [], rest: number[] = [];
  mesh.updateMatrix();
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i);
    point.fromBufferAttribute(geometry.attributes.position, a).applyMatrix4(mesh.matrix);
    (test(point) ? selected : rest).push(a, index.getX(i + 1), index.getX(i + 2));
  }
  const part = new T.BufferGeometry();
  for (const [key, attr] of Object.entries(geometry.attributes)) part.setAttribute(key, attr);
  part.setIndex(selected);
  geometry.setIndex(rest);
  const other = mesh.clone(false);
  other.geometry = part;
  return other;
}

export function highlightBadge(car: T.Group) {
  const chrome = car.children.find(child =>
    child instanceof T.Mesh && child.material.name === "TwiXeR_992_headlight_1.001");
  if (!(chrome instanceof T.Mesh)) return;
  const letters = separate(chrome, p =>
    Math.abs(p.x) < 0.28 && p.y > 0.72 && p.y < 0.76 && p.z < -2.22);
  letters.material = new T.MeshStandardMaterial({
    color: 0xf3f1ff, metalness: 0.65, roughness: 0.32,
    emissive: 0xdcdbea, emissiveIntensity: 0.85,
  });
  car.add(letters);
}

// Uma textura compartilhada de ruído em camadas, com bordas transparentes.
function smokeTexture() {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4).fill(255);
  const noise = new Float32Array(size * size);
  let seed = 47;
  for (let n = 4; n <= 64; n *= 2) {
    const grid = Float32Array.from({ length: (n+1)**2 }, () => {
      seed = seed * 16807 % 2147483647;
      return seed / 2147483647 - 0.5;
    });
    for (let i = 0; i < noise.length; i++) {
      const x = (i % size) * n / size, y = Math.floor(i / size) * n / size;
      const j = Math.floor(y) * (n+1) + Math.floor(x);
      const u = smoothstep(x % 1, 0, 1), v = smoothstep(y % 1, 0, 1);
      const row = (k: number) => T.MathUtils.lerp(grid[k], grid[k+1], u);
      noise[i] += T.MathUtils.lerp(row(j), row(j+n+1), v) * 3 / Math.sqrt(n);
    }
  }
  for (let i = 0; i < noise.length; i++) {
    const r = Math.hypot(i % size - 64, Math.floor(i / size) - 64) / 64;
    pixels[4*i+3] = 255 * (1 - smoothstep(r, 0.15, 1)) * smoothstep(noise[i], -0.5, 0.68);
  }
  const map = new T.DataTexture(pixels, size, size);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

export function prepareLaunch(body: T.Group, shadow: T.Mesh, patches: T.Group, small: boolean) {
  const chassis = new T.Group();
  const rear = new T.Group();
  rear.position.set(0, hubY, rearZ);
  chassis.add(body, rear, shadow, patches);
  // O cubo esterça com a pinça. Somente pneu, aro e disco giram com o eixo.
  const front = [-1, 1].map(side => {
    const hub = new T.Group(), wheel = new T.Group();
    hub.position.set(side * 0.80, hubY, frontZ);
    hub.add(wheel);
    chassis.add(hub);
    return { hub, wheel };
  });
  const parts: T.Mesh[] = [];
  body.traverse(part => {
    if (part instanceof T.Mesh &&
        /wheels_chrome_1|GT3RS_black|Scene_-_Root|amdb11_(brake|caliper|misc_chrome)|Brake_disc|Caliper_bolt/.test(part.material.name)) {
      parts.push(part);
    }
  });
  for (const part of parts) {
    const name = (part.material as T.Material).name;
    chassis.attach(part);
    const fixed = /caliper|Caliper_bolt|misc_chrome/.test(name);
    if (name === "Brake_disc" || name === "Caliper_bolt") {
      part.geometry.computeBoundingBox();
      const center = part.localToWorld(part.geometry.boundingBox!.getCenter(new T.Vector3()));
      if (center.z > 0) {
        const corner = front[center.x < 0 ? 0 : 1];
        (fixed ? corner.hub : corner.wheel).attach(part);
      } else if (!fixed) rear.attach(part);
    } else {
      const forward = separate(part, p => p.z > 0);
      const left = separate(forward, p => p.x < 0);
      (fixed ? front[0].hub : front[0].wheel).attach(left);
      (fixed ? front[1].hub : front[1].wheel).attach(forward);
      if (!fixed) rear.attach(part);
    }
  }

  const smoke = new T.Group();
  const map = smokeTexture();
  const count = small ? 12 : 22;
  const clouds = Array.from({length: count}, (_, i) => {
    const sprite = new T.Sprite(new T.SpriteMaterial({
      map, color: 0xe1daef, transparent: true, depthWrite: false, toneMapped: false,
    }));
    sprite.renderOrder = 2;
    smoke.add(sprite);
    return {sprite, birth: 0.12 + 0.47*i/count, side: i % 2 ? 1 : -1, noise: Math.sin(37*i)};
  });

  function update(progress: number, span: number, density: number, heading: number, roll = 0, drift = 0) {
    const pitch = smoothstep(progress, 0.06, 0.25) * (1 - smoothstep(progress, 0.32, 0.74));
    const travel = (t: number) => span * (Math.max(0, t - 0.15) / 0.77) ** 2;
    const distance = travel(progress);
    const slide = smoothstep(drift, 0.06, 0.39) * (1 - smoothstep(drift, 0.41, 0.76));
    const settle = smoothstep(drift, 0.63, 0.77) * (1 - smoothstep(drift, 0.77, 0.95));
    const yaw = heading - 0.84 * slide + 0.065 * settle;
    chassis.rotation.y = yaw;
    chassis.position.set(distance * Math.sin(yaw), 0, distance * Math.cos(yaw));
    // Desloca a traseira em arco ao redor de um ponto próximo ao eixo dianteiro.
    chassis.position.x += 0.86 * (Math.sin(heading) - Math.sin(yaw));
    chassis.position.z += 0.86 * (Math.cos(heading) - Math.cos(yaw));
    body.rotation.x = -0.017 * pitch + 0.012 * slide;
    body.rotation.z = -0.025 * slide + 0.009 * settle;
    body.position.y = pitch * (-0.008 + 0.002 * Math.sin(progress * 78)) - 0.009 * slide;
    const spin = (distance + roll) / radius;
    for (const {hub, wheel} of front) {
      hub.rotation.y = 0.32 * slide - 0.05 * settle;
      wheel.rotation.x = spin;
    }
    const slip = drift > 0 && drift < 0.65 ? 2 * Math.PI * (smoothstep(drift, 0.1, 0.65) - 1) : 0;
    rear.rotation.x = spin + 4.4 * smoothstep(progress, 0.09, 0.47) + slip;

    const drifting = drift > 0.12 && drift < 1;
    smoke.visible = drifting || (density > 0 && progress > 0.12 && progress < 1);
    if (!smoke.visible) return;
    const phase = drifting ? drift : progress;
    for (const {sprite, birth, side, noise} of clouds) {
      const age = (phase - birth) / 0.54;
      sprite.visible = age > 0 && age < 1;
      if (!sprite.visible) continue;
      const size = (0.36 + age * 1.08) * (1 + noise * 0.18);
      sprite.scale.set(size * 1.45, size, 1);
      sprite.position.set(side * (0.96 + age * 0.24), 0.005 + age * (0.46 + noise * 0.17), rearZ);
      if (drifting) {
        sprite.position.applyQuaternion(chassis.quaternion).add(chassis.position);
        sprite.position.x += age * (1.18 + noise * 0.45);
        sprite.position.z += age * 0.32;
      } else {
        const wake = (distance - travel(birth)) * 0.68 * (1 - smoothstep(age, 0, 0.65));
        sprite.position.z += travel(birth) + wake - 0.08 - age * (0.96 + noise * 0.45);
        sprite.position.applyQuaternion(chassis.quaternion);
      }
      sprite.material.rotation = birth * 51 + age * noise;
      sprite.material.opacity = (drifting ? 0.87 : density) * (small ? 0.58 : 0.39)
        * smoothstep(age, 0, 0.075) * (1 - smoothstep(age, 0.18, 1)) * (1 - smoothstep(phase, 0.73, 1));
    }
  }
  return {chassis, smoke, update};
}
