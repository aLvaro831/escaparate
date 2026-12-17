// Escena de la peluquería: tijeras de acero que cortan una melena que luego cambia de color y se ondula.
import {
  CatmullRomCurve3, Color, CylinderGeometry, DirectionalLight, ExtrudeGeometry, Group, InstancedBufferAttribute,
  InstancedBufferGeometry, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, ShadowMaterial, Shape,
  TorusGeometry, TubeGeometry, Vector3,
} from "three";
import { azar, limitar, palabra, pista, tramo } from "./escenario.js";

const CORTE = 7.6; // distancia de la raíz al corte

function mediaTijera(acero, anillo) {
  const g = new Group();
  const s = new Shape();
  s.moveTo(-0.2, -0.13);
  s.quadraticCurveTo(0.2, -0.17, 0.5, -0.1);
  s.lineTo(2.55, 0.02);
  s.quadraticCurveTo(2.62, 0.04, 2.54, 0.05);
  s.quadraticCurveTo(1.2, 0.15, 0.3, 0.17);
  s.quadraticCurveTo(-0.1, 0.18, -0.2, -0.13);
  const hoja = new Mesh(new ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelSize: 0.022, bevelThickness: 0.022, bevelSegments: 4, curveSegments: 24 }), acero);
  // El brazo cruza el eje: la hoja de arriba termina en el anillo de abajo
  const brazo = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0.1, 0, 0.02), new Vector3(-0.4, -0.1, 0.02), new Vector3(-1, -0.24, 0.02), new Vector3(-1.5, -0.3, 0.02)]), 40, 0.085, 16), acero);
  brazo.scale.z = 0.75;
  const aro = new Mesh(new TorusGeometry(0.36, 0.075, 20, 64), anillo);
  aro.scale.set(1.18, 1, 1);
  aro.position.set(-1.9, -0.42, 0.02);
  aro.rotation.z = 0.15;
  g.add(hoja, brazo, aro);
  g.traverse((o) => { o.castShadow = true; });
  return g;
}

function melena(cantidad, uniforms, inferior) {
  const r = azar(21);
  const base = new CylinderGeometry(1, 1, 1, 6, 40, true).translate(0, -0.5, 0);
  const geo = new InstancedBufferGeometry();
  geo.index = base.index;
  geo.attributes.position = base.attributes.position;
  geo.attributes.normal = base.attributes.normal;
  geo.attributes.uv = base.attributes.uv;
  geo.instanceCount = cantidad;
  const a = new Float32Array(cantidad * 3), b = new Float32Array(cantidad * 4);
  for (let i = 0; i < cantidad; i++) {
    const u = r() * 2 - 1;
    a.set([u * 1.65, (r() - 0.5) * 0.7 * Math.sqrt(1 - u * u * 0.8), 0.009 + r() * 0.015], i * 3);
    b.set([8.8 + r() * 0.5 - u * u * 0.25, u * 2.2 + r() * 0.9, r(), r()], i * 4);
  }
  geo.setAttribute("aBase", new InstancedBufferAttribute(a, 3));
  geo.setAttribute("aDatos", new InstancedBufferAttribute(b, 4));
  const material = new MeshPhysicalMaterial({ roughness: 0.36, sheen: 0.4, sheenRoughness: 0.4, envMapIntensity: 0.9 });
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = `
      attribute vec3 aBase; attribute vec4 aDatos;
      uniform float uT, uCorte, uOnda;
      varying float vS; varying float vTono;
      ${sh.vertexShader}`.replace("#include <begin_vertex>", `
      float v = -position.y; // más tramos hacia las puntas
      
      float largo = aDatos.x;
      float corte = ${CORTE.toFixed(2)} + (aDatos.w - 0.5) * 0.07;
      float cortado = step(uCorte, aBase.x);
      float lejos = max(0.0, aBase.x - uCorte);
      ${inferior
        ? `float s = corte + v * (largo - corte);
           float caida = lejos * 1.1 + lejos * lejos * (3.0 + aDatos.w * 3.0);
           float giro = lejos * (aDatos.w - 0.5) * 2.2;
           float grosor = aBase.z * cortado * (1.0 - 0.6 * smoothstep(0.8, 1.0, v));`
        : `float s = (1.0 - (1.0 - v) * (1.0 - v)) * mix(largo, corte, cortado);
           float caida = 0.0, giro = 0.0;
           float grosor = aBase.z * (1.0 - 0.6 * (1.0 - cortado) * smoothstep(0.8, 1.0, v));`}
      float k = smoothstep(corte - 2.6, corte - 0.3, s);
      float ox = sin(s * 1.7 + aDatos.y * 0.5 + uT * 0.9) * 0.05 * k + sin(s * 6.5 + aDatos.y * 1.1) * uOnda * k;
      float oz = cos(s * 1.4 + aDatos.y + uT * 0.7) * 0.05 * k + cos(s * 6.5 + aDatos.y * 1.1) * uOnda * k;
      float dy = s - corte - 0.7;
      vec3 transformed = vec3(aBase.x + position.x * grosor + ox + sin(giro) * dy * ${inferior ? "1.0" : "0.0"}, -s - caida, aBase.y + position.z * grosor + oz + giro * 0.4);
      vS = s; vTono = aDatos.z;`);
    sh.fragmentShader = `
      uniform vec3 uRaiz, uPunta; varying float vS; varying float vTono;
      ${sh.fragmentShader}`.replace("#include <color_fragment>", `
      diffuseColor.rgb = mix(uRaiz, uPunta, smoothstep(${(CORTE - 2).toFixed(2)}, ${(CORTE - 0.3).toFixed(2)}, vS + (vTono - 0.5) * 0.5)) * (0.45 + vTono * 1.05);
      // Anillo de luz del pelo sano
      float aro = (vS - ${(CORTE - 1.45).toFixed(2)} + (vTono - 0.5) * 0.34) * 2.6;
      diffuseColor.rgb += (uPunta * 0.22 + vec3(0.06, 0.045, 0.025)) * exp(-aro * aro) * (0.35 + vTono);`);
  };
  material.customProgramCacheKey = () => "melena" + inferior;
  const m = new Mesh(geo, material);
  m.frustumCulled = false;
  return m;
}

const color = (a, b) => [new Color(a), new Color(b)];
const COLORES = [color("#7d350f", "#cf7a34"), color("#40281a", "#e3bd80"), color("#b58a48", "#f3dca8"), color("#1b1716", "#4b3a36")];

export default async function construir({ escena, camara, encuadre, movil }) {
  const fondo = new Color("#efe6d6");
  escena.background = fondo;
  escena.environmentIntensity = 0.75;

  const titulo = await palabra("Atelier", { fuente: "400 $ 'Bodoni Moda Variable'", color: "#d3c5aa", alto: 5.4 });
  titulo.position.set(0, 0.3, -3);
  titulo.scale.setScalar(movil ? 0.62 : 0.78);
  escena.add(titulo);

  const sol = new DirectionalLight("#fff2dc", 3.2);
  sol.position.set(3, 5, 6);
  sol.castShadow = true;
  sol.shadow.mapSize.set(1024, 1024);
  Object.assign(sol.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5 });
  const contra = new DirectionalLight("#b9d3a8", 2.4);
  contra.position.set(-5, 2, -3);
  escena.add(sol, contra);
  const pared = new Mesh(new PlaneGeometry(40, 30), new ShadowMaterial({ opacity: 0.13 }));
  pared.position.z = -3.1;
  pared.receiveShadow = true;
  escena.add(pared);

  /* Tijeras */
  const acero = new MeshPhysicalMaterial({ color: "#e4e7ea", metalness: 1, roughness: 0.16, clearcoat: 0.6 });
  const dorado = new MeshPhysicalMaterial({ color: "#c98f5e", metalness: 1, roughness: 0.2, clearcoat: 0.6 });
  const tijeras = new Group(), eje = new Group();
  const a = mediaTijera(acero, dorado), b = mediaTijera(acero, dorado);
  a.position.z = 0.03;
  b.position.z = -0.065;
  b.scale.y = -1;
  const tornillo = new Mesh(new CylinderGeometry(0.1, 0.1, 0.2, 32).rotateX(Math.PI / 2), dorado);
  const ranura = new Mesh(new CylinderGeometry(0.012, 0.012, 0.15, 8), new MeshStandardMaterial({ color: "#5c3b22" }));
  ranura.position.z = 0.101;
  eje.add(a, b, tornillo, ranura);
  eje.rotation.z = Math.PI; // las puntas miran a la izquierda
  tijeras.add(eje);
  escena.add(tijeras);

  /* Pelo */
  const uniforms = { uT: { value: 0 }, uCorte: { value: 9 }, uOnda: { value: 0 }, uRaiz: { value: new Color() }, uPunta: { value: new Color() } };
  const cantidad = movil ? 1300 : 2600;
  const pelo = new Group();
  pelo.add(melena(cantidad, uniforms, false), melena(cantidad, uniforms, true));
  escena.add(pelo);

  const actualizar = (p, t, giro) => {
    uniforms.uT.value = t + p * 8;

    // Corte: las tijeras avanzan de derecha a izquierda dando tijeretazos
    const k = limitar((p - 0.36) / 0.2);
    const frente = 2.3 - k * 4.3;
    uniforms.uCorte.value = p < 0.36 ? 9 : frente - tramo(p, 0.56, 0.62) * 8;
    pelo.position.y = pista(p, [[0, 22], [0.24, 15.5], [0.35, 8.1], [0.58, 8.1], [0.68, 7.35]]);
    pelo.visible = p > 0.2;
    pelo.rotation.y = pista(p, [[0.56, 0], [0.88, 0.55], [1, 0.2]]) + Math.sin(giro) * 0.8;

    const abre = p < 0.36 ? pista(p, [[0, 0.3], [0.1, 0.06], [0.2, 0.34], [0.34, 0.3]]) + Math.sin(t * 1.4) * 0.03 : 0.05 + 0.27 * Math.abs(Math.cos(k * Math.PI * 5));
    a.rotation.z = abre;
    b.rotation.z = -abre;

    const cortando = tramo(p, 0.25, 0.35);
    const pose = pista(p, [[0, [0, 0.05, 0]], [0.12, [0, 0.1, 0]], [0.22, [-0.4, 0, 0.6]], [0.35, [3.6, 0.5, 0]]]);
    tijeras.position.set(p > 0.35 ? frente + 1.3 : pose[0], p > 0.35 ? 0.5 : pose[1], p > 0.35 ? 0 : pose[2]);
    if (p > 0.56) {
      const s = tramo(p, 0.56, 0.64);
      tijeras.position.x -= s * 7;
      tijeras.position.y += s * 1.5;
    }
    // Giro completo al principio, como una pieza de joyería; de frente cuando corta
    tijeras.rotation.y = pista(p, [[0, -0.5], [0.12, 0.5], [0.24, 5.6], [0.35, Math.PI * 2]]) + Math.sin(t * 0.5) * 0.12 * (1 - cortando);
    tijeras.rotation.z = pista(p, [[0, -0.55], [0.12, -0.35], [0.24, 0.5], [0.35, 0]]);
    tijeras.rotation.x = pista(p, [[0, 0.25], [0.2, -0.3], [0.35, 0]]);
    tijeras.scale.setScalar(1);
    if (p > 0.86) {
      const s = tramo(p, 0.88, 0.98);
      tijeras.position.set((movil ? 0.4 : 0.7) + (1 - s) * 7, -0.95, 1);
      tijeras.rotation.set(0.15, -0.5 + (1 - s) * 2, -0.3);
      tijeras.scale.setScalar(0.72);
      a.rotation.z = 0.3 - s * 0.26;
      b.rotation.z = -a.rotation.z;
    }

    tijeras.visible = p < 0.62 || p > 0.87;
    tijeras.rotation.y += giro;

    // Color: cobre, balayage, rubio, moreno; y al final, ondas
    const paso = pista(p, [[0.645, 0], [0.675, 1], [0.69, 1], [0.725, 2], [0.785, 2], [0.82, 3], [0.865, 3], [0.91, 0]]);
    const i = Math.min(2, Math.floor(paso)), f = paso - i;
    uniforms.uRaiz.value.lerpColors(COLORES[i][0], COLORES[i + 1][0], f);
    uniforms.uPunta.value.lerpColors(COLORES[i][1], COLORES[i + 1][1], f);
    uniforms.uOnda.value = pista(p, [[0.62, 0], [0.82, 0.075], [1, 0.085]]);

    titulo.position.x = pista(p, [[0, 0], [0.3, -3], [0.36, -16]]);
    titulo.visible = p < 0.36;
    camara.position.set(0, pista(p, [[0, 0.1], [0.34, 0.4], [0.62, 0.7]]), pista(p, [[0, 8.6], [0.14, 7.2], [0.35, 9.4], [0.58, 8.6], [0.75, 5.8], [1, 7.6]]) * (movil ? 1.12 : 1));
    camara.lookAt(0, pista(p, [[0, 0], [0.34, 0.5], [0.62, 0.7]]), 0);
    if (movil) encuadre(0, pista(p, [[0, 0.2], [0.24, 0.2], [0.35, -0.14], [0.64, -0.14], [0.685, -0.22], [0.845, -0.22], [1, -0.14]]));
    else encuadre(pista(p, [[0, 0.17], [0.25, 0.17], [0.36, 0.2], [1, 0.2]]), 0);
  };

  // Pulsar las tijeras corta; pulsar el pelo pasa al color siguiente
  const colores = [0.64, 0.685, 0.755, 0.845];
  return {
    actualizar,
    girable: () => true,
    zonas(p) {
      if (p < 0.1) return [{ x: 0, y: 0, z: 0, sx: 2.2, sy: 1.6, sz: 0.4, accion: "corte" }];
      const i = colores.findIndex((c) => Math.abs(c - p) < 0.01);
      return [{ x: 0, y: 1.6, z: 0, sx: 1.7, sy: 1.9, sz: 0.4, accion: `color:${colores[(i + 1) % 4]}` }];
    },
  };
}
