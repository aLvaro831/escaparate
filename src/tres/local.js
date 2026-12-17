// Escena de la portada: calle de noche, persiana que sube, entrada al local y móvil que gira.
import {
  BoxGeometry, CatmullRomCurve3, Color, CylinderGeometry, Fog, Group, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, PlaneGeometry, PointLight, RepeatWrapping, Shape, ShapeGeometry,
  SphereGeometry, SpotLight, TubeGeometry, Vector2, Vector3,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { azar, palabra, pista, textura, tramo } from "./escenario.js";

const ANCHO = 4.6, ALTO = 2.9;

function caja(w, h, d, x, y, z, material) {
  const m = new Mesh(new BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

function pantallaPeluqueria(c, w, h) {
  c.fillStyle = "#f8f3e9";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#2c241d";
  c.font = "92px 'Bodoni Moda Variable', serif";
  c.fillText("Atelier", 44, 150);
  c.font = "30px 'Figtree Variable', sans-serif";
  c.fillText("Peluquería y estudio capilar", 46, 205);
  // Mechones
  const r = azar(4);
  c.save();
  c.beginPath();
  c.roundRect(44, 250, w - 88, 400, [210, 210, 20, 20]);
  c.fillStyle = "#b9c4ac";
  c.fill();
  c.clip();
  for (let i = 0; i < 220; i++) {
    const u = r() * 2 - 1;
    c.strokeStyle = ["#6b2c12", "#8f4019", "#b85a28", "#dd8a4e"][Math.floor(r() * 4)];
    c.lineWidth = 2 + r() * 4;
    c.beginPath();
    for (let y = 310; y < 640 - u * u * 30; y += 8) {
      const s = y < 420 ? Math.sqrt(1 - ((420 - y) / 112) ** 2) : 1;
      c.lineTo(w / 2 + u * 105 * s + Math.sin(y / 34 + r() * 0.4) * 8 * (y > 420), y);
    }
    c.stroke();
  }
  c.restore();
  c.font = "600 32px 'Figtree Variable', sans-serif";
  c.fillStyle = "#2c241d";
  c.fillText("¿A qué hora te viene bien?", 46, 730);
  ["10:00", "11:30", "17:00"].forEach((t, i) => {
    c.beginPath();
    c.roundRect(44 + i * 146, 765, 132, 66, 33);
    c.fillStyle = i === 1 ? "#465440" : "#ebe2d1";
    c.fill();
    c.fillStyle = i === 1 ? "#f8f3e9" : "#2c241d";
    c.fillText(t, 70 + i * 146, 809);
  });
  c.beginPath();
  c.roundRect(44, 880, w - 88, 92, 46);
  c.fillStyle = "#465440";
  c.fill();
  c.fillStyle = "#f8f3e9";
  c.textAlign = "center";
  c.fillText("Pedir cita", w / 2, 937);
}

function pantallaBar(c, w, h) {
  c.fillStyle = "#16110d";
  c.fillRect(0, 0, w, h);
  c.fillStyle = "#f4a62a";
  c.font = "94px Shrikhand, serif";
  c.fillText("La Tasca", 40, 155);
  c.fillStyle = "#f7e6c6";
  c.font = "500 40px 'Barlow Condensed', sans-serif";
  c.fillText("Abierto ahora", 44, 215);
  ["Tapas", "Burgers", "Copas"].forEach((t, i) => {
    c.beginPath();
    c.roundRect(44 + i * 146, 260, 134, 66, 8);
    c.fillStyle = i ? "#2b1d13" : "#f4a62a";
    c.fill();
    c.fillStyle = i ? "#f4a62a" : "#16110d";
    c.font = "700 38px 'Barlow Condensed', sans-serif";
    c.fillText(t, 62 + i * 146, 306);
  });
  [["Bravas de la casa", "5,50 €"], ["Croquetas de jamón", "8 €"], ["Tortilla jugosa", "3,50 €"], ["Calamares", "12 €"], ["Burger La Tasca", "10,50 €"]].forEach(([a, b], i) => {
    const y = 410 + i * 88;
    c.fillStyle = "#f7e6c6";
    c.font = "700 46px 'Barlow Condensed', sans-serif";
    c.textAlign = "left";
    c.fillText(a, 44, y);
    c.textAlign = "right";
    c.fillText(b, w - 44, y);
    c.fillStyle = "#4a3524";
    c.fillRect(44, y + 26, w - 88, 2);
  });
  c.beginPath();
  c.roundRect(44, 880, w - 88, 92, 12);
  c.fillStyle = "#f4a62a";
  c.fill();
  c.fillStyle = "#16110d";
  c.textAlign = "center";
  c.font = "700 48px 'Barlow Condensed', sans-serif";
  c.fillText("Reservar mesa", w / 2, 942);
}

// Plano con esquinas redondas y coordenadas de textura de 0 a 1
function planoRedondo(w, h, r) {
  const s = new Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const g = new ShapeGeometry(s, 8);
  const pos = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  return g;
}

export default async function construir({ escena, camara, encuadre, movil, quieto }) {
  const r = azar(12);
  const noche = new Color("#070b24");
  escena.background = noche;
  escena.fog = new Fog(noche, 12, 34);
  escena.environmentIntensity = 0.1;

  await Promise.all(["92px 'Bodoni Moda Variable'", "94px Shrikhand", "700 40px 'Barlow Condensed'", "500 40px 'Barlow Condensed'", "600 32px 'Figtree Variable'"].map((f) => document.fonts.load(f, "aá€")));

  /* ---------- Fachada ---------- */
  const azul = new MeshStandardMaterial({ color: "#1c39c9", roughness: 0.62 });
  const oscuro = new MeshStandardMaterial({ color: "#0d1749", roughness: 0.5, metalness: 0.2 });
  const lado = 2.1;
  escena.add(
    caja(lado, 6.4, 0.5, -ANCHO / 2 - lado / 2, 3.2, 0, azul),
    caja(lado, 6.4, 0.5, ANCHO / 2 + lado / 2, 3.2, 0, azul),
    caja(ANCHO, 6.4 - ALTO, 0.5, 0, ALTO + (6.4 - ALTO) / 2, 0, azul),
    caja(0.16, ALTO, 0.62, -ANCHO / 2, ALTO / 2, 0.02, oscuro),
    caja(0.16, ALTO, 0.62, ANCHO / 2, ALTO / 2, 0.02, oscuro),
    caja(ANCHO + 4.4, 0.16, 0.7, 0, 5.6, 0.05, oscuro),
    caja(ANCHO + 4.4, 0.5, 0.56, 0, 0.1, -0.02, oscuro),
  );
  // El zócalo no debe tapar la entrada
  escena.children.at(-1).visible = false;

  const rotulo = await palabra("ESCAPARATE", { fuente: "900 $ 'Archivo Variable'", color: "#ffe58a", alto: 1.55, brillo: 46 });
  rotulo.position.set(0, 4.75, 0.34);
  rotulo.scale.setScalar(Math.min(1, 5.6 / rotulo.geometry.parameters.width));
  escena.add(rotulo);
  const luzRotulo = new PointLight("#ffc94a", 26, 9, 1.5);
  luzRotulo.position.set(0, 4.5, 1.5);
  escena.add(luzRotulo);

  // Toldo a rayas
  const rayas = textura(512, 64, (c, w, h) => {
    for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? "#f3f5fb" : "#e2483d"; c.fillRect((i * w) / 16, 0, w / 16, h); }
  });
  const tela = new MeshStandardMaterial({ map: rayas, roughness: 0.9, side: 2 });
  const toldo = new Group();
  const techo = new Mesh(new PlaneGeometry(ANCHO + 0.7, 1.25), tela);
  techo.rotation.x = -0.95;
  techo.position.set(0, ALTO + 0.62, 0.74);
  techo.castShadow = true;
  const faldon = new Mesh(new PlaneGeometry(ANCHO + 0.7, 0.26), tela);
  faldon.position.set(0, ALTO + 0.13, 1.25);
  toldo.add(techo, faldon);
  escena.add(toldo);

  /* ---------- Persiana ---------- */
  const LAMAS = 34, paso = ALTO / LAMAS;
  const persiana = new InstancedMesh(
    new CylinderGeometry(paso * 0.62, paso * 0.62, ANCHO, 10, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, 0.6),
    new MeshStandardMaterial({ color: "#c4ccd9", metalness: 0.75, roughness: 0.36, side: 2 }), LAMAS + 1);
  const m4 = new Matrix4();
  for (let i = 0; i <= LAMAS; i++) persiana.setMatrixAt(i, m4.makeTranslation(0, i * paso, 0));
  persiana.position.z = -0.06;
  persiana.castShadow = persiana.receiveShadow = true;
  escena.add(persiana);

  /* ---------- Interior ---------- */
  const suelo = textura(512, 512, (c) => {
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? "#e9e4d6" : "#27305e"; c.fillRect(i * 64, j * 64, 64, 64); }
  });
  suelo.wrapS = suelo.wrapT = RepeatWrapping;
  suelo.repeat.set(1.6, 2);
  const pared = new MeshStandardMaterial({ color: "#5a3f28", roughness: 0.85 });
  const piso = new Mesh(new PlaneGeometry(6.4, 8), new MeshStandardMaterial({ map: suelo, roughness: 0.28 }));
  piso.rotation.x = -Math.PI / 2;
  piso.position.set(0, 0.012, -4.2);
  piso.receiveShadow = true;
  escena.add(piso, caja(6.8, 4, 0.2, 0, 2, -8.2, pared), caja(0.2, 4, 8, -3.3, 2, -4.2, pared), caja(0.2, 4, 8, 3.3, 2, -4.2, pared), caja(6.8, 0.2, 8, 0, 3.9, -4.2, pared));

  const luzDentro = new PointLight("#ffd98a", 60, 16, 1.5);
  luzDentro.position.set(0, 2.9, -2.6);
  const foco = new SpotLight("#ffe0a0", 160, 18, 0.75, 0.7, 1.4);
  foco.position.set(0, 3.4, -4.4);
  foco.target.position.set(0, 0, 3.4);
  foco.castShadow = true;
  foco.shadow.mapSize.set(1024, 1024);
  foco.shadow.bias = -0.002;
  const luzMovil = new PointLight("#ffffff", 0, 9, 1.4);
  luzMovil.position.set(1.6, 2.6, -2.2);
  const luzFondo = new PointLight("#ffffff", 0, 9, 1.3);
  luzFondo.position.set(0, 2.3, -6.3);
  escena.add(luzDentro, foco, foco.target, luzMovil, luzFondo);

  // Estantería del fondo: botellas de barra y botes de peluquería
  const balda = new MeshStandardMaterial({ color: "#5b3317", roughness: 0.55 });
  const perfilBotella = [[0, 0], [0.075, 0], [0.08, 0.02], [0.08, 0.27], [0.065, 0.33], [0.028, 0.38], [0.026, 0.5], [0.034, 0.51], [0.034, 0.54], [0, 0.54]].map(([x, y]) => new Vector2(x, y));
  const botellas = new InstancedMesh(new LatheGeometry(perfilBotella, 18), new MeshPhysicalMaterial({ roughness: 0.12, clearcoat: 1, envMapIntensity: 4 }), 81);
  const tonosB = ["#0f6b3c", "#c9701a", "#8a1f12", "#e9dfc6", "#1c39c9", "#e8a21c", "#5b7f4d"].map((c) => new Color(c));
  for (let f = 0; f < 3; f++) {
    const y = 1.05 + f * 0.82;
    escena.add(caja(5.4, 0.06, 0.36, 0, y, -7.9, balda));
    const tira = new Mesh(new BoxGeometry(5.3, 0.025, 0.02), new MeshBasicMaterial({ color: "#ffd98a", toneMapped: false }));
    tira.position.set(0, y - 0.04, -7.71);
    escena.add(tira);
    for (let i = 0; i < 27; i++) {
      const k = 0.8 + r() * 0.45;
      botellas.setMatrixAt(f * 27 + i, new Matrix4().makeScale(0.85 + r() * 0.5, k, 0.85 + r() * 0.5).setPosition(-2.52 + i * 0.194, y + 0.03, -7.9 + (r() - 0.5) * 0.1));
      botellas.setColorAt(f * 27 + i, tonosB[Math.floor(r() * tonosB.length)]);
    }
  }
  escena.add(botellas);
  // Lámparas colgantes
  for (const x of [-1.9, 0, 1.9]) {
    const pantalla = new Mesh(new CylinderGeometry(0.05, 0.3, 0.26, 32, 1, true), new MeshStandardMaterial({ color: "#101c5c", roughness: 0.3, metalness: 0.6, side: 2 }));
    pantalla.position.set(x, 3.15, -5.6);
    const bombilla = new Mesh(new SphereGeometry(0.09, 16, 12), new MeshBasicMaterial({ color: "#ffedc0", toneMapped: false }));
    bombilla.position.set(x, 3.06, -5.6);
    const hilo = new Mesh(new CylinderGeometry(0.008, 0.008, 0.6, 6), new MeshBasicMaterial({ color: "#0a0a12" }));
    hilo.position.set(x, 3.55, -5.6);
    escena.add(pantalla, bombilla, hilo);
  }

  // Poste de barbero a la derecha, para no estorbar al texto
  const espiral = textura(256, 256, (c, w, h) => {
    c.fillStyle = "#f3f5fb"; c.fillRect(0, 0, w, h);
    ["#e2483d", "#1c39c9"].forEach((col, i) => {
      c.fillStyle = col;
      for (let k = -2; k < 3; k++) {
        c.beginPath();
        const y = k * 256 + i * 128;
        c.moveTo(0, y); c.lineTo(w, y + 256); c.lineTo(w, y + 312); c.lineTo(0, y + 56); c.fill();
      }
    });
  });
  espiral.wrapS = espiral.wrapT = RepeatWrapping;
  espiral.repeat.set(1, 2);
  const cromo = new MeshStandardMaterial({ color: "#dfe4ec", metalness: 1, roughness: 0.15 });
  const poste = new Group();
  const tubo = new Mesh(new CylinderGeometry(0.17, 0.17, 1.3, 32), new MeshStandardMaterial({ map: espiral, roughness: 0.25, emissive: "#ffffff", emissiveMap: espiral, emissiveIntensity: 0.35 }));
  const bola = (y) => { const b = new Mesh(new SphereGeometry(0.2, 32, 16), cromo); b.position.y = y; return b; };
  poste.add(tubo, bola(0.75), bola(-0.75));
  poste.position.set(ANCHO / 2 + 0.75, 2.05, 0.6);
  escena.add(poste);
  const barril = new Group();
  const madera = new MeshStandardMaterial({ color: "#8a4f25", roughness: 0.6 });
  const cuerpo = new Mesh(new CylinderGeometry(0.42, 0.42, 1, 28, 6), madera);
  const pb = cuerpo.geometry.attributes.position;
  for (let i = 0; i < pb.count; i++) { const k = 1 + 0.16 * (1 - (pb.getY(i) * 2) ** 2); pb.setX(i, pb.getX(i) * k); pb.setZ(i, pb.getZ(i) * k); }
  cuerpo.geometry.computeVertexNormals();
  cuerpo.castShadow = true;
  barril.add(cuerpo);
  for (const y of [-0.34, 0.34]) { const aro = new Mesh(new CylinderGeometry(0.475, 0.475, 0.07, 28, 1, true), cromo); aro.position.y = y; barril.add(aro); }
  const jarra = new Mesh(new CylinderGeometry(0.13, 0.11, 0.3, 24), new MeshStandardMaterial({ color: "#f4a62a", roughness: 0.1, emissive: "#f08a00", emissiveIntensity: 0.5 }));
  jarra.position.y = 0.66;
  const espuma = new Mesh(new SphereGeometry(0.14, 24, 12), new MeshStandardMaterial({ color: "#fff3d9", roughness: 0.9 }));
  espuma.position.y = 0.83;
  espuma.scale.y = 0.45;
  barril.add(jarra, espuma);
  barril.position.set(ANCHO / 2 + 0.95, 0.5, 1.15);
  escena.add(barril);

  /* ---------- Calle ---------- */
  const acera = new Mesh(new PlaneGeometry(60, 30), new MeshStandardMaterial({ color: "#1a2148", roughness: 0.34, metalness: 0.25 }));
  acera.rotation.x = -Math.PI / 2;
  acera.position.z = 8;
  acera.receiveShadow = true;
  escena.add(acera);
  const vecino = new MeshStandardMaterial({ color: "#131b4a", roughness: 0.9 });
  const encendida = new MeshBasicMaterial({ color: "#ffcf70" });
  const apagada = new MeshStandardMaterial({ color: "#0a1030", roughness: 0.2, metalness: 0.4 });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const alto = 6 + r() * 4, x = s * (7.2 + i * 4.6);
      escena.add(caja(4.5, alto, 1, x, alto / 2, -0.4 - i * 0.3, vecino));
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) escena.add(caja(0.8, 1.2, 0.05, x - 1 + a * 2, 2.6 + b * 2.2, 0.13 - i * 0.3, s > 0 && r() > 0.4 ? encendida : apagada));
    }
  }
  // Guirnaldas de verbena
  const bombillas = [];
  const cable = new MeshBasicMaterial({ color: "#02040f" });
  for (const [a, b] of [[[-11, 6.6, 2], [0, 6.1, 1.6]], [[0, 6.1, 1.6], [11, 6.8, 2.4]], [[-10, 6.2, 6], [10, 6.4, 5]]]) {
    const A = new Vector3(...a), B = new Vector3(...b), medio = A.clone().lerp(B, 0.5);
    medio.y -= 1.1;
    const curva = new CatmullRomCurve3([A, medio, B]);
    escena.add(new Mesh(new TubeGeometry(curva, 40, 0.012, 4), cable));
    for (let i = 1; i < 18; i++) bombillas.push(curva.getPoint(i / 18).add(new Vector3(0, -0.1, 0)));
  }
  const luces = new InstancedMesh(new SphereGeometry(0.065, 12, 8), new MeshBasicMaterial({ color: "#ffe9b0", toneMapped: false }), bombillas.length);
  bombillas.forEach((b, i) => luces.setMatrixAt(i, m4.makeTranslation(b.x, b.y, b.z)));
  escena.add(luces);
  const luna = new SpotLight("#8ea4ff", 105, 40, 0.8, 1, 1.3);
  luna.position.set(-9, 11, 13);
  luna.target.position.set(0, 2, 0);
  escena.add(luna, luna.target);

  /* ---------- Móvil con una web por cada cara ---------- */
  const telefono = new Group();
  const W = 1.12, H = 2.3;
  telefono.add(new Mesh(new RoundedBoxGeometry(W, H, 0.13, 8, 0.065), new MeshPhysicalMaterial({ color: "#10142e", metalness: 0.9, roughness: 0.22, clearcoat: 1 })));
  [pantallaPeluqueria, pantallaBar].forEach((pintar, i) => {
    const p = new Mesh(planoRedondo(W - 0.09, H - 0.09, 0.1), new MeshBasicMaterial({ map: textura(512, 1070, pintar), toneMapped: false }));
    p.position.z = i ? -0.068 : 0.068;
    p.rotation.y = i ? Math.PI : 0;
    telefono.add(p);
  });
  telefono.position.set(0, 1.55, -4);
  escena.add(telefono);

  const calida = new Color("#ffd98a"), salvia = new Color("#ffe9cf"), ambar = new Color("#ffae4a"), azulLuz = new Color("#4a66ff");

  const actualizar = (p, t, giro) => {
    // Persiana: deja una rendija al principio y sube entera
    persiana.position.y = 0.16 + tramo(p, 0.06, 0.27) * (ALTO + 0.15);
    espiral.offset.y = -p * 6 - t * 0.25;
    rotulo.material.opacity = quieto ? 1 : 0.94 + Math.sin(t * 9) * Math.sin(t * 2.3) * 0.06;

    // Cámara: de la acera al interior
    // En pantallas menos anchas la cámara se aleja para dejar sitio al texto
    const lejos = movil ? 13.5 : 11 * Math.max(1, 1.7 / camara.aspect);
    const [x, y, z] = pista(p, [[0, [1.6, 1.7, lejos]], [0.14, [0.8, 1.6, lejos - 1.5]], [0.3, [0, 1.55, 5]], [0.42, [0, 1.55, 0.4]], [0.5, [0, 1.55, 0.4]], [0.7, [0, 1.55, 1]]]);
    camara.position.set(x, y, z);
    const [mx, my] = pista(p, [[0, [0, 2.75]], [0.14, [0, 2.4]], [0.3, [0, 1.6]], [1, [0, 1.55]]]);
    camara.lookAt(mx, my, -3);
    const lat = pista(p, [[0, 0.25], [0.14, 0.25], [0.28, 0], [0.34, 0], [0.42, 0.2], [0.5, 0.2], [0.62, 0]]);
    if (movil) encuadre(0, pista(p, [[0, 0.25], [0.2, 0.12], [0.42, 0.14], [0.7, 0.2]]));
    else encuadre(lat, 0);

    // Móvil: llega girando y luego lo gira la persona. Cara 0, peluquería; cara 1, bar
    telefono.rotation.y = pista(p, [[0.2, -6.9], [0.46, -0.22], [0.5, -0.22], [0.7, 3]]) + giro + Math.sin(t * 0.9) * 0.05;
    telefono.rotation.z = pista(p, [[0.3, 0.3], [0.42, 0.04]]);
    telefono.position.y = 1.55 + Math.sin(t * 1.3) * 0.03 + pista(p, [[0.5, 0], [0.62, 3.4]]);
    telefono.position.z = pista(p, [[0.3, -5], [0.44, movil ? -5 : -4.7], [0.5, movil ? -5 : -4.7], [0.66, -6.4]]);

    // La luz de dentro pasa de cálida a clara (salón), ámbar (bar) y azul
    const dentro = tramo(p, 0.3, 0.42);
    luzDentro.intensity = (25 + 70 * tramo(p, 0.08, 0.26)) * (1 - dentro * 0.93);
    foco.intensity = 200 * tramo(p, 0.03, 0.26) * (1 - dentro) + 8;
    const color = calida.clone().lerp(salvia, tramo(p, 0.32, 0.44)).lerp(ambar, (1 - Math.cos(giro)) / 2).lerp(azulLuz, tramo(p, 0.52, 0.66));
    luzMovil.color.copy(color);
    luzFondo.color.copy(color);
    luzMovil.intensity = dentro * 7;
    luzFondo.intensity = dentro * 12;
  };

  return {
    actualizar,
    encaja: true,
    girable: (p) => p > 0.45 && p < 0.55,
    punto: new Vector3(0, ALTO / 2, 0.2),
    zonas(p, giro) {
      if (p < 0.02) return [{ x: 0, y: ALTO / 2, z: 0, sx: ANCHO / 2, sy: ALTO / 2, sz: 0.2, accion: "peluqueria" }];
      if (p > 0.45 && p < 0.55) {
        const { x, y, z } = telefono.position;
        return [{ x, y, z, sx: 0.6, sy: 1.18, sz: 0.2, accion: Math.cos(giro) > 0 ? "bar" : "peluqueria" }];
      }
      return [];
    },
  };
}
