// Escena del bar: una caña que se llena y una hamburguesa que se desmonta por capas.
import {
  BufferAttribute, Color, CylinderGeometry, DoubleSide, Fog, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshPhysicalMaterial,
  MeshStandardMaterial, Object3D, Plane, PlaneGeometry, PointLight, Quaternion, RepeatWrapping, RingGeometry, SphereGeometry,
  SplineCurve, SpotLight, TorusGeometry, Vector2, Vector3, AdditiveBlending, CircleGeometry, MeshBasicMaterial,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { azar, palabra, pista, textura, tramo } from "./escenario.js";

const perfil = (puntos) => puntos.map(([x, y]) => new Vector2(x, y));
const ruido = (x, y, z) => Math.sin(x * 7.1 + z * 3.3) * Math.sin(z * 8.7 - y * 5) * 0.5 + Math.sin(x * 17 + y * 13 + z * 19) * 0.3;

function deformar(geo, f) {
  const p = geo.attributes.position, v = new Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); f(v); p.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  return geo;
}

/* ---------- Caña ---------- */
const BASE = 0.16, TOPE = 2.75;
const radio = (y) => 0.56 + 0.2 * ((y - BASE) / (TOPE - BASE)); // interior del vaso a cada altura

function crearCana(movil) {
  const g = new Group(), r = azar(8);
  const cristal = new MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.03, transparent: true, opacity: 0.09, envMapIntensity: 3, clearcoat: 1, depthWrite: false });
  // El cristal se ve sobre todo en los bordes
  cristal.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", `
      float canto = 1.0 - abs(dot(normal, normalize(vViewPosition)));
      diffuseColor.a = 0.05 + 0.6 * pow(canto, 2.6);
      #include <opaque_fragment>`);
  };
  const vaso = new Mesh(new LatheGeometry(perfil([[0, 0], [0.55, 0], [0.6, 0.04], [0.82, 2.8], [0.81, 2.84], [0.78, 2.82], [radio(BASE) + 0.01, BASE], [0, BASE]]), 72), cristal);
  vaso.renderOrder = 5;
  g.add(vaso);

  const corte = new Plane(new Vector3(0, -1, 0), 0);
  const cerveza = new Mesh(
    new LatheGeometry(perfil([[0, BASE], [radio(BASE), BASE], [radio(TOPE), TOPE]]), 64),
    new MeshPhysicalMaterial({ color: "#6b3200", roughness: 0.16, transparent: true, opacity: 0.95, emissive: "#ffffff", envMapIntensity: 0.5, clippingPlanes: [corte], side: DoubleSide }));
  // Luz atravesando la cerveza: dorada en el centro, tostada en los lados
  const translucir = (s) => {
    s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", `
      float centro = abs(dot(normal, normalize(vViewPosition)));
      totalEmissiveRadiance = mix(vec3(0.22, 0.045, 0.0), vec3(0.95, 0.4, 0.015), centro * centro);`);
  };
  cerveza.material.onBeforeCompile = translucir;
  cerveza.renderOrder = 1;
  g.add(cerveza);

  const nB = movil ? 70 : 140;
  const burbujas = new InstancedMesh(new SphereGeometry(1, 8, 6), new MeshStandardMaterial({ color: "#fff0c4", emissive: "#ffd98a", emissiveIntensity: 0.6, roughness: 0.2 }), nB);
  const datosB = Array.from({ length: nB }, () => [r() * 6.28, 0.75 + r() * 0.2, r(), 0.15 + r() * 0.3, 0.008 + r() * 0.016]);
  burbujas.frustumCulled = false;
  burbujas.renderOrder = 3;
  g.add(burbujas);

  const nE = movil ? 420 : 900;
  const espuma = new InstancedMesh(new SphereGeometry(1, 14, 10), new MeshStandardMaterial({ color: "#fff0d0", roughness: 0.95, emissive: "#ffe2ae", emissiveIntensity: 0.4 }), nE);
  const datosE = Array.from({ length: nE }, () => [r() * 6.28, Math.sqrt(r()), r(), 0.014 + r() * r() * 0.034]);
  espuma.frustumCulled = false;
  g.add(espuma);
  // Cuerpo liso de la espuma: las bolitas solo dan textura a la superficie
  const crema = new Mesh(new LatheGeometry(perfil([[0, 0], [0.985, 0], [1, 0.5], [0.97, 0.82], [0.8, 0.98], [0.45, 1.06], [0, 1.1]]), 56), espuma.material);
  g.add(crema);

  // Gotas de frío en el cristal
  const nG = movil ? 110 : 240;
  const gotas = new InstancedMesh(new SphereGeometry(1, 10, 8), new MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.02, transparent: true, opacity: 0.5, envMapIntensity: 2.5, clearcoat: 1 }), nG);
  const o = new Object3D();
  for (let i = 0; i < nG; i++) {
    const a = r() * 6.28, y = 0.2 + r() * 2.3, R = 0.6 + (y / 2.8) * 0.22 + 0.004, s = 0.008 + r() * r() * 0.026;
    o.position.set(Math.cos(a) * R, y, Math.sin(a) * R);
    o.rotation.set(0, -a, 0);
    o.scale.set(s * 0.5, s * (1 + r()), s);
    o.updateMatrix();
    gotas.setMatrixAt(i, o.matrix);
  }
  gotas.renderOrder = 6;
  g.add(gotas);

  const chorro = new Mesh(new CylinderGeometry(0.055, 0.04, 1, 16, 1), cerveza.material.clone());
  chorro.material.clippingPlanes = null;
  chorro.material.onBeforeCompile = translucir;
  g.add(chorro);

  const m = new Matrix4(), q = new Quaternion(), pos = new Vector3(), esc = new Vector3();
  return {
    grupo: g, gotas,
    poner(nivel, t, cayendo, frio) {
      const y = BASE + (TOPE - BASE) * nivel;
      corte.constant = g.position.y + y * g.scale.y;
      datosB.forEach(([a, rr, f, v, s], i) => {
        const k = (f + t * v * 0.35) % 1, by = BASE + 0.05 + k * (y - BASE - 0.05);
        pos.set(Math.cos(a) * rr * radio(by), by, Math.sin(a) * rr * radio(by));
        burbujas.setMatrixAt(i, m.compose(pos, q, esc.setScalar(s * (0.6 + k * 0.6))));
      });
      burbujas.instanceMatrix.needsUpdate = true;
      const alto = 0.1 + nivel * 0.36, R = radio(Math.min(TOPE, y)) - 0.04;
      datosE.forEach(([a, rr, h, s], i) => {
        // Repartidas por el borde y por la cúpula
        const borde = i % 3 === 0, d = borde ? 1 : rr;
        pos.set(Math.cos(a) * d * (R - s * 0.5), borde ? y + h * alto * 0.85 : y + alto * (1.06 - 0.22 * d ** 4), Math.sin(a) * d * (R - s * 0.5));
        espuma.setMatrixAt(i, m.compose(pos, q, esc.setScalar(s * (0.6 + nivel * 0.5))));
      });
      espuma.instanceMatrix.needsUpdate = true;
      crema.position.y = y - 0.02;
      crema.scale.set(R, alto, R);
      chorro.visible = cayendo > 0.02;
      const largo = 7 - y;
      chorro.scale.set(cayendo, largo, cayendo);
      chorro.position.set(Math.sin(t * 9) * 0.006, y + largo / 2, 0);
      gotas.material.opacity = frio * 0.5;
    },
  };
}

/* ---------- Hamburguesa ---------- */
function crearBurger(movil) {
  const g = new Group(), r = azar(5);
  const seg = movil ? 48 : 80;
  const pan = new MeshPhysicalMaterial({ color: "#c9792e", roughness: 0.48, clearcoat: 0.35, clearcoatRoughness: 0.45 });
  const miga = new MeshStandardMaterial({ color: "#f1d6a2", roughness: 0.95 });
  const capa = (...hijos) => { const c = new Group(); if (hijos.length) c.add(...hijos); g.add(c); return c; };

  const abajo = capa(
    new Mesh(deformar(new LatheGeometry(perfil([[0, 0], [0.95, 0], [1.1, 0.08], [1.15, 0.2], [1.1, 0.31], [1.06, 0.32]]), seg), (v) => v.addScaledVector(v.clone().normalize(), ruido(v.x, v.y, v.z) * 0.008)), pan),
    new Mesh(new CylinderGeometry(1.07, 1.07, 0.02, seg).translate(0, 0.315, 0), miga));

  const hoja = deformar(new RingGeometry(0.02, 1.36, seg * 2, 14).rotateX(-Math.PI / 2), (v) => {
    const a = Math.atan2(v.z, v.x), rr = Math.hypot(v.x, v.z), k = Math.max(0, rr - 0.7) / 0.66;
    v.y += (Math.sin(a * 13) * 0.1 + Math.sin(a * 29 + 1) * 0.05) * k * k - k * 0.05;
    v.x *= 1 + Math.sin(a * 7) * 0.04 * k;
    v.z *= 1 + Math.cos(a * 5) * 0.04 * k;
  });
  const verde = new MeshPhysicalMaterial({ color: "#6fae2c", roughness: 0.45, side: DoubleSide, clearcoat: 0.3, emissive: "#234a05", emissiveIntensity: 0.35 });
  const hoja2 = new Mesh(hoja, verde);
  hoja2.rotation.y = 1;
  hoja2.position.y = -0.04;
  const lechuga = capa(new Mesh(hoja, verde), hoja2);

  const carne = capa(new Mesh(deformar(new LatheGeometry(perfil([[0, 0], [0.5, 0], [1, 0.01], [1.13, 0.07], [1.17, 0.17], [1.13, 0.28], [1, 0.34], [0.8, 0.35], [0.6, 0.35], [0.4, 0.35], [0.2, 0.35], [0, 0.35]]), seg * 2), (v) => {
    const n = ruido(v.x * 1.6, v.y * 2, v.z * 1.6);
    v.y += n * 0.028;
    v.x *= 1 + n * 0.025;
    v.z *= 1 + n * 0.025;
  }), new MeshPhysicalMaterial({ color: "#4a2211", roughness: 0.62, clearcoat: 0.35, clearcoatRoughness: 0.5 })));

  const lamina = deformar(new PlaneGeometry(2.15, 2.15, 40, 40).rotateX(-Math.PI / 2), (v) => {
    const rr = Math.hypot(v.x, v.z);
    if (rr > 1.02) { const d = rr - 1.02; v.y -= d * 0.95; const k = (1.02 + d * 0.5) / rr; v.x *= k; v.z *= k; }
  });
  const queso = capa(new Mesh(lamina, new MeshPhysicalMaterial({ color: "#f0a000", roughness: 0.5, clearcoat: 0.25, side: DoubleSide, emissive: "#b86a00", emissiveIntensity: 0.12 })));
  const q2 = new Mesh(lamina, queso.children[0].material);
  q2.rotation.y = 0.75;
  q2.position.y = 0.025;
  queso.add(q2);

  const rodaja = textura(256, 256, (c) => {
    c.fillStyle = "#c9301c"; c.fillRect(0, 0, 256, 256);
    c.fillStyle = "#e2583c"; c.beginPath(); c.arc(128, 128, 108, 0, 7); c.fill();
    for (let i = 0; i < 6; i++) {
      c.save(); c.translate(128, 128); c.rotate((i * Math.PI) / 3);
      c.fillStyle = "#b7290f"; c.beginPath(); c.ellipse(62, 0, 34, 22, 0, 0, 7); c.fill();
      c.fillStyle = "#f3c766"; for (let j = 0; j < 7; j++) { c.beginPath(); c.ellipse(44 + (j % 4) * 11, j < 4 ? -9 : 9, 5, 3, 0, 0, 7); c.fill(); }
      c.restore();
    }
  });
  const piel = new MeshPhysicalMaterial({ color: "#c22a16", roughness: 0.2, clearcoat: 0.8 });
  const carneT = new MeshPhysicalMaterial({ map: rodaja, roughness: 0.22, clearcoat: 0.7 });
  const tomate = capa();
  [[-0.42, 0.2], [0.45, 0.12], [0.02, -0.46]].forEach(([x, z], i) => {
    const t = new Mesh(new CylinderGeometry(0.58, 0.58, 0.1, 48), [piel, carneT, carneT]);
    t.position.set(x, 0.05 + i * 0.03, z);
    t.rotation.set(0.03 * i, i * 2, 0.04);
    tomate.add(t);
  });

  const cebolla = capa();
  const morado = new MeshPhysicalMaterial({ color: "#c77bb0", roughness: 0.25, clearcoat: 0.8 }), blanco = new MeshPhysicalMaterial({ color: "#f2dcea", roughness: 0.25, clearcoat: 0.8 });
  for (let i = 0; i < 9; i++) {
    const aro = new Mesh(new TorusGeometry(0.28 + r() * 0.34, 0.036, 10, 48), i % 2 ? morado : blanco);
    aro.position.set((r() - 0.5) * 0.85, 0.03 + i * 0.012, (r() - 0.5) * 0.85);
    aro.rotation.set(Math.PI / 2 + (r() - 0.5) * 0.14, (r() - 0.5) * 0.14, 0);
    cebolla.add(aro);
  }

  const curvaPan = new SplineCurve(perfil([[1.05, 0], [1.14, 0.06], [1.17, 0.18], [1.12, 0.36], [0.98, 0.56], [0.76, 0.72], [0.5, 0.82], [0.25, 0.868], [0, 0.88]]));
  const cupula = deformar(new LatheGeometry(curvaPan.getPoints(48), seg * 2), (v) => v.addScaledVector(v.clone().normalize(), ruido(v.x, v.y, v.z) * 0.01));
  // Tostado: claro en el borde, oscuro arriba
  const tueste = new Float32Array(cupula.attributes.position.count * 3), claro = new Color("#dd9440"), tostado = new Color("#8f3f0e"), tinte = new Color();
  for (let i = 0; i < tueste.length / 3; i++) {
    const y = cupula.attributes.position.getY(i);
    tinte.lerpColors(claro, tostado, Math.min(1, Math.max(0, (y - 0.02) / 0.6))).toArray(tueste, i * 3);
  }
  cupula.setAttribute("color", new BufferAttribute(tueste, 3));
  const panTostado = pan.clone();
  panTostado.color.set("#ffffff");
  panTostado.vertexColors = true;
  const arriba = capa(new Mesh(cupula, panTostado), new Mesh(new CylinderGeometry(1.07, 1.07, 0.02, seg), miga));
  const semillas = new InstancedMesh(new SphereGeometry(0.036, 10, 8), new MeshStandardMaterial({ color: "#fbe9bd", roughness: 0.6 }), 130);
  const o = new Object3D(), norte = new Vector3(0, 1, 0);
  for (let i = 0; i < 130; i++) {
    const a = i * 2.39996, u = 1 - Math.sqrt((i + 0.5) / 130) * 0.66;
    const { x, y } = curvaPan.getPointAt(u), tg = curvaPan.getTangentAt(u);
    const n = new Vector3(Math.cos(a) * tg.y, -tg.x, Math.sin(a) * tg.y).normalize();
    o.position.set(Math.cos(a) * x, y, Math.sin(a) * x);
    o.quaternion.setFromUnitVectors(norte, n);
    o.rotateY(r() * 6);
    o.scale.set(0.7, 0.45, 1.25);
    o.updateMatrix();
    semillas.setMatrixAt(i, o.matrix);
  }
  arriba.add(semillas);

  g.traverse((x) => { x.castShadow = x.receiveShadow = true; });
  // [capa, altura montada, altura separada]
  const alturas = [[abajo, 0, -0.75], [lechuga, 0.4, 0.1], [carne, 0.44, 0.72], [queso, 0.83, 1.42], [tomate, 0.86, 1.86], [cebolla, 0.99, 2.36], [arriba, 1.1, 2.85]];
  return {
    grupo: g, capas: { abajo, lechuga, carne, queso, tomate, cebolla, arriba },
    abrir(e, t) {
      alturas.forEach(([c, a, b], i) => {
        c.position.y = a + (b - a) * e;
        c.rotation.y = e * (i % 2 ? 0.7 : -0.5) * (1 + i * 0.1);
        c.rotation.z = e * Math.sin(i * 2.1 + t * 0.8) * 0.05;
      });
    },
  };
}

export default async function construir({ escena, camara, renderer, encuadre, etiqueta, movil }) {
  renderer.localClippingEnabled = true;
  const fondo = new Color("#120c08");
  escena.background = fondo;
  escena.fog = new Fog(fondo, 10, 22);
  escena.environmentIntensity = 0.42;

  const titulo = await palabra("La Tasca", { fuente: "400 $ Shrikhand", color: "#f4a62a", alto: 4.6 });
  titulo.position.set(0, 2.5, -3.4);
  titulo.scale.setScalar(movil ? 0.45 : 0.6);
  escena.add(titulo);

  // Mesa de madera
  const vetas = textura(1024, 1024, (c) => {
    const r = azar(3);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = `hsl(${22 + r() * 5} ${46 + r() * 10}% ${15 + r() * 6}%)`;
      c.fillRect(0, i * 128, 1024, 128);
      for (let j = 0; j < 46; j++) {
        c.strokeStyle = `rgba(${r() > 0.5 ? "10,4,0" : "140,80,40"},${0.08 + r() * 0.18})`;
        c.lineWidth = 0.6 + r() * 2;
        const y = i * 128 + r() * 128, d = r() * 9;
        c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(340, y + d, 680, y - d, 1024, y); c.stroke();
      }
      c.fillStyle = "rgba(0,0,0,.7)"; c.fillRect(0, i * 128, 1024, 4);
    }
  });
  vetas.wrapS = vetas.wrapT = RepeatWrapping;
  vetas.repeat.set(2, 2);
  const mesa = new Mesh(new PlaneGeometry(22, 14), new MeshPhysicalMaterial({ map: vetas, roughness: 0.58 }));
  mesa.rotation.x = -Math.PI / 2;
  mesa.receiveShadow = true;
  escena.add(mesa);

  // Luces del local desenfocadas al fondo
  const rb = azar(17), N = 46;
  const bokeh = new InstancedMesh(new CircleGeometry(1, 40), new MeshBasicMaterial({ transparent: true, opacity: 0.17, blending: AdditiveBlending, depthWrite: false, fog: false }), N);
  const tonosL = ["#ff9a2a", "#ffc766", "#ff5a1f", "#7f9b3a", "#ffdf9f"].map((x) => new Color(x));
  for (let i = 0; i < N; i++) {
    const s = 0.12 + rb() * rb() * 0.62;
    bokeh.setMatrixAt(i, new Matrix4().makeScale(s, s, 1).setPosition((rb() - 0.5) * 20, 1.2 + rb() * 5.4, -7 - rb() * 3));
    bokeh.setColorAt(i, tonosL[Math.floor(rb() * 5)]);
  }
  escena.add(bokeh);

  const foco = new SpotLight("#fff0d8", 105, 20, 0.5, 0.8, 1.4);
  foco.position.set(3.2, 7.5, 4.5);
  foco.target.position.set(0, 1, 0);
  foco.castShadow = true;
  foco.shadow.mapSize.set(2048, 2048);
  foco.shadow.bias = -0.0006;
  foco.shadow.normalBias = 0.02;
  foco.shadow.radius = 4;
  const contra = new PointLight("#ff9a2a", 60, 14, 1.4);
  contra.position.set(-3.4, 3.4, -2.4);
  const relleno = new PointLight("#fff0da", 9, 14, 1.4);
  relleno.position.set(-2, 5, 6);
  escena.add(foco, foco.target, contra, relleno);

  const cana = crearCana(movil), burger = crearBurger(movil);
  const tabla = new Mesh(new RoundedBoxGeometry(3.3, 0.16, 2.9, 4, 0.07), new MeshStandardMaterial({ color: "#5d3519", roughness: 0.6 }));
  tabla.castShadow = tabla.receiveShadow = true;
  const plato = new Group();
  tabla.position.y = 0.08;
  burger.grupo.position.y = 0.17;
  plato.add(tabla, burger.grupo);
  escena.add(cana.grupo, plato);

  const notas = [["Pan brioche", "arriba", 1], ["Cebolla", "cebolla", -1], ["Tomate", "tomate", 1], ["Queso curado", "queso", -1], ["Ternera", "carne", 1], ["Lechuga", "lechuga", -1]]
    .map(([texto, capa, lado]) => ({ poner: etiqueta(texto, lado), capa: burger.capas[capa], lado }));

  const ambar = new Color("#ff9a2a"), rojo = new Color("#ff7433"), c = new Color();

  const actualizar = (p, t, giro) => {
    // La caña se llena
    const nivel = pista(p, [[0, 0.3], [0.1, 0.32], [0.3, 0.9], [1, 0.9]]);
    const cayendo = tramo(p, 0.09, 0.12) * (1 - tramo(p, 0.27, 0.3));
    const [gx, gz] = pista(p, [[0, [0, 0]], [0.38, [0, 0]], [0.47, [-12, -1]], [0.82, [-12, -1]], [0.93, [-1.75, -0.6]]]);
    cana.grupo.position.set(gx, 0, gz);
    cana.grupo.rotation.y = p * 7 + t * 0.12 + giro;
    cana.poner(nivel, t + p * 9, cayendo, tramo(p, 0.05, 0.26));

    // La hamburguesa entra, se separa y se vuelve a montar
    const [bx, bz] = pista(p, [[0.38, [8, 0]], [0.48, [0, 0]], [0.82, [0, 0]], [0.93, [1.25, 0.2]]]);
    plato.position.set(bx, 0, bz);
    plato.rotation.y = pista(p, [[0.38, -2.5], [0.5, 0], [0.82, 1.9], [1, 2.6]]) + giro;
    const abierta = pista(p, [[0.49, 0], [0.57, 1], [0.69, 1], [0.76, 0]]);
    burger.grupo.position.y = 0.17 + abierta * 0.78;
    burger.abrir(abierta, t);
    const ver = tramo(p, 0.55, 0.58) * (1 - tramo(p, 0.67, 0.69));
    notas.forEach((n) => n.poner(n.capa, n.lado * (movil ? (n.lado < 0 ? 1.02 : 0.8) : 1.15), ver));

    // Luz: de ámbar a rojo de brasa
    c.lerpColors(ambar, rojo, tramo(p, 0.46, 0.56) * (1 - tramo(p, 0.84, 0.94)));
    contra.color.copy(c);
    contra.intensity = pista(p, [[0, 50], [0.28, 95], [0.5, 80], [0.72, 80], [1, 70]]);
    titulo.material.color.set("#ffffff").multiplyScalar(pista(p, [[0, 0.5], [0.12, 0.4], [0.32, 0.1]]));
    titulo.position.x = pista(p, [[0, 0.3], [0.34, -0.5], [0.46, -17]]);
    titulo.visible = !movil && p < 0.46;

    // Cámara
    const f = movil ? 1.18 : 1;
    const [cx, cy, cz] = pista(p, [[0, [0, 2, 9]], [0.12, [0.6, 2.4, 6.6]], [0.26, [-0.8, 3, 5]], [0.36, [0, 2.2, 7.6]], [0.5, [0, 2.5, 7.6]], [0.62, [0, 2.2, 9.4]], [0.74, [0, 2.6, 6.2]], [0.82, [0.5, 1.7, 5.6]], [1, [0, 2.6, 9.4]]]);
    camara.position.set(cx * f, cy, cz * f);
    camara.lookAt(0, pista(p, [[0, 1.65], [0.14, 1.6], [0.26, 2.1], [0.38, 1.5], [0.5, 1], [0.6, 2.05], [0.69, 2], [0.76, 0.95], [1, 1.35]]), 0);
    if (movil) encuadre(0, pista(p, [[0, 0.22], [0.4, 0.16], [0.6, 0.15], [1, 0.2]]));
    else encuadre(pista(p, [[0, 0.22], [0.38, 0.2], [0.5, 0.2], [0.8, 0.23], [1, 0.2]]), 0);
  };

  // Pulsar el vaso tira la caña; pulsar la hamburguesa la abre o la monta
  return {
    actualizar,
    girable: () => true,
    zonas(p) {
      const g = cana.grupo.position, b = plato.position, abierta = Math.abs(p - 0.62) < 0.03;
      return [
        { x: b.x, y: abierta ? 2.3 : 1, z: b.z, sx: 1.5, sy: abierta ? 2.3 : 1, sz: 1.3, accion: abierta || p > 0.9 ? "burger:0.8" : "burger:0.62" },
        { x: g.x, y: 1.6, z: g.z, sx: 0.95, sy: 1.6, sz: 0.95, accion: "cana" },
      ];
    },
  };
}
