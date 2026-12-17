// Motor común de las tres escenas 3D: cámara, luz ambiente, pulsaciones, giro, etiquetas y limpieza.
import {
  Box3, CanvasTexture, Mesh, MeshBasicMaterial, NeutralToneMapping, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Raycaster, Scene, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export const limitar = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const suave = (x) => { x = limitar(x); return x * x * (3 - 2 * x); };
export const tramo = (p, a, b) => suave((p - a) / (b - a));

// Interpola entre puntos clave: pista(p, [[0, 1], [0.5, 3], [1, 0]]). Vale con números o listas.
export function pista(p, claves) {
  if (p <= claves[0][0]) return claves[0][1];
  for (let i = 1; i < claves.length; i++) {
    const [b, vb] = claves[i];
    if (p <= b) {
      const [a, va] = claves[i - 1];
      const k = suave((p - a) / (b - a));
      return Array.isArray(va) ? va.map((v, j) => v + (vb[j] - v) * k) : va + (vb - va) * k;
    }
  }
  return claves.at(-1)[1];
}

// Azar repetible: la escena sale igual en cada visita
export function azar(s = 1) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function textura(w, h, pintar) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  pintar(c.getContext("2d"), w, h);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Palabra gigante dentro de la escena, para que los objetos pasen por delante
export async function palabra(texto, { fuente, color, alto, brillo = 0 }) {
  await document.fonts.load(fuente.replace("$", "100px"), texto);
  const f = fuente.replace("$", "260px");
  const medir = document.createElement("canvas").getContext("2d");
  medir.font = f;
  const w = Math.ceil(medir.measureText(texto).width) + 120;
  const mapa = textura(w, 400, (c) => {
    c.font = f;
    c.fillStyle = color;
    c.textBaseline = "middle";
    if (brillo) { c.shadowColor = color; c.shadowBlur = brillo; }
    c.fillText(texto, 60, 205);
    if (brillo) c.fillText(texto, 60, 205);
  });
  return new Mesh(new PlaneGeometry((alto * w) / 400, alto), new MeshBasicMaterial({ map: mapa, transparent: true, toneMapped: false, depthWrite: false }));
}

// construir(ctx) devuelve:
//   actualizar(p, t, giro)  coloca todo en el punto p de la animación, con el giro que le ha dado la persona
//   zonas(p, giro)          cajas que se pueden pulsar: [{ x, y, z, sx, sy, sz, accion }]
//   girable(p)              si en ese punto se puede girar arrastrando
//   encaja                  true si al soltar debe quedar de frente por una de sus dos caras
//   punto                   Vector3 donde va pegado el botón de la escena
export async function crearEscenario({ lienzo, capa, punto, construir, alPulsar, alEncajar }) {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const movil = innerWidth < 768;
  const renderer = new WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping; // respeta los colores vivos
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setPixelRatio(Math.min(devicePixelRatio, movil ? 1.5 : 1.75));

  const escena = new Scene();
  const camara = new PerspectiveCamera(35, 1, 0.1, 80);
  const pmrem = new PMREMGenerator(renderer);
  const sala = new RoomEnvironment();
  const entorno = pmrem.fromScene(sala, 0.03);
  escena.environment = entorno.texture;
  pmrem.dispose();

  let w = 1, h = 1, desvio = [0, 0];
  const v = new Vector3();
  const ctx = {
    escena, camara, renderer, movil, quieto,
    // Mueve la escena dentro del cuadro para dejar sitio al texto (fracción de pantalla)
    encuadre(x, y = 0) { desvio = [x, y]; },
    // Etiqueta HTML pegada a un punto 3D
    etiqueta(texto, lado = 1) {
      const el = document.createElement("div");
      el.className = `etiqueta ${lado < 0 ? "etiqueta-izq" : ""}`;
      el.innerHTML = "<span></span><i></i>";
      el.firstChild.textContent = texto;
      capa.append(el);
      return (objeto, dx, opacidad) => {
        el.style.opacity = opacidad;
        if (opacidad < 0.01) return;
        objeto.getWorldPosition(v);
        v.x += dx;
        v.project(camara);
        el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
      };
    },
  };

  const modulo = await construir(ctx);

  const medir = () => {
    w = lienzo.clientWidth || 1;
    h = lienzo.clientHeight || 1;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    camara.fov = w < h ? 50 : 35;
  };

  let p = 0, viaje = null, giro = 0, metaGiro = 0, inercia = 0, agarre = null;
  let antes = 0, t = 0, cuadro = 0, visible = true, vivo = true;

  function bucle(ms) {
    cuadro = 0;
    if (!vivo) return;
    const dt = Math.min(0.05, (ms - antes) / 1000 || 0.016);
    antes = ms;
    if (!quieto) t += dt;
    if (viaje) {
      viaje.k = Math.min(1, viaje.k + dt / viaje.dura);
      p = viaje.de + (viaje.a - viaje.de) * suave(viaje.k);
      if (viaje.k === 1) viaje = null;
    }
    if (!agarre) {
      if (metaGiro !== null) {
        giro += (metaGiro - giro) * (1 - Math.exp(-dt * 6));
        if (Math.abs(metaGiro - giro) < 0.001) giro = metaGiro;
      } else {
        giro += inercia * dt;
        inercia *= Math.exp(-dt * 3);
        if (Math.abs(inercia) < 0.02) inercia = 0;
      }
    }
    modulo.actualizar(p, t, giro);
    camara.setViewOffset(w, h, -desvio[0] * w, -desvio[1] * h, w, h);
    camara.updateMatrixWorld();
    renderer.render(escena, camara);
    if (punto && modulo.punto && p < 0.02) {
      v.copy(modulo.punto).project(camara);
      punto.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
    }
    const girando = metaGiro !== null ? giro !== metaGiro : inercia !== 0;
    if (visible && (!quieto || viaje || girando)) pedir();
  }
  const pedir = () => { if (!cuadro && vivo) cuadro = requestAnimationFrame(bucle); };

  /* ---------- Pulsar y girar ---------- */
  const rayo = new Raycaster(), raton = new Vector2(), cajaZona = new Box3();
  function zonaEn(e) {
    const c = lienzo.getBoundingClientRect();
    raton.set(((e.clientX - c.left) / c.width) * 2 - 1, 1 - ((e.clientY - c.top) / c.height) * 2);
    rayo.setFromCamera(raton, camara);
    return modulo.zonas(p, giro).find((z) => {
      cajaZona.min.set(z.x - z.sx, z.y - z.sy, z.z - z.sz);
      cajaZona.max.set(z.x + z.sx, z.y + z.sy, z.z + z.sz);
      return rayo.ray.intersectsBox(cajaZona);
    });
  }
  const bajar = (e) => {
    if (viaje || e.button) return;
    agarre = { x: e.clientX, x0: e.clientX, y0: e.clientY, ms: e.timeStamp, inicio: e.timeStamp, vel: 0, gira: modulo.girable(p), movido: false };
    lienzo.setPointerCapture(e.pointerId);
    if (agarre.gira) lienzo.style.cursor = "grabbing";
  };
  const mover = (e) => {
    if (!agarre) {
      if (e.pointerType === "mouse") lienzo.style.cursor = viaje ? "" : zonaEn(e) ? "pointer" : modulo.girable(p) ? "grab" : "";
      return;
    }
    if (Math.hypot(e.clientX - agarre.x0, e.clientY - agarre.y0) > 8) agarre.movido = true;
    if (!agarre.gira || !agarre.movido) return;
    const d = (e.clientX - agarre.x) * (movil ? 0.013 : 0.009);
    const dt = Math.max(1, e.timeStamp - agarre.ms) / 1000;
    agarre.vel = agarre.vel * 0.6 + (d / dt) * 0.4;
    agarre.x = e.clientX;
    agarre.ms = e.timeStamp;
    giro += d;
    metaGiro = null;
    pedir();
  };
  const soltar = (e) => {
    if (!agarre) return;
    const { movido, gira, vel, ms, inicio } = agarre;
    agarre = null;
    lienzo.style.cursor = "";
    if (!movido) {
      if (e.type === "pointerup" && e.timeStamp - inicio < 600) {
        const z = zonaEn(e);
        if (z) alPulsar(z.accion);
      }
      return;
    }
    if (!gira) return;
    const impulso = e.timeStamp - ms > 80 ? 0 : limitar(vel, -8, 8);
    if (modulo.encaja) {
      const media = Math.round((giro + impulso * 0.18) / Math.PI);
      metaGiro = media * Math.PI;
      alEncajar(Math.abs(media) % 2);
    } else inercia = impulso;
    pedir();
  };
  const eventos = { pointerdown: bajar, pointermove: mover, pointerup: soltar, pointercancel: soltar };
  for (const [n, f] of Object.entries(eventos)) lienzo.addEventListener(n, f);

  // Lleva la animación hasta un punto. Devuelve los segundos que tarda.
  function ir(destino, cara) {
    agarre = null;
    inercia = 0;
    // La vuelta más corta hasta la cara pedida
    const base = (cara ?? 0) * Math.PI;
    metaGiro = base + Math.round((giro - base) / (2 * Math.PI)) * 2 * Math.PI;
    const largo = Math.abs(destino - p);
    viaje = largo > 0.001 ? { de: p, a: destino, k: 0, dura: limitar(largo * 6, 0.9, 3.6) } : null;
    antes = performance.now();
    pedir();
    return viaje ? viaje.dura : 0;
  }

  // Para sacar las imágenes fijas de public/ desde la consola del navegador
  lienzo.capturar = (calidad = 0.82) => { renderer.render(escena, camara); return lienzo.toDataURL("image/webp", calidad); };

  medir();
  bucle(performance.now());
  const tamano = new ResizeObserver(() => { medir(); pedir(); });
  tamano.observe(lienzo);
  const vista = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) pedir(); });
  vista.observe(lienzo);

  return { ir, limpiar() {
    vivo = false;
    cancelAnimationFrame(cuadro);
    tamano.disconnect();
    vista.disconnect();
    for (const [n, f] of Object.entries(eventos)) lienzo.removeEventListener(n, f);
    capa.replaceChildren();
    escena.traverse((o) => {
      o.geometry?.dispose();
      for (const m of [o.material].flat()) if (m) { m.map?.dispose(); m.dispose(); }
    });
    entorno.dispose();
    sala.dispose();
    renderer.dispose();
  } };
}
