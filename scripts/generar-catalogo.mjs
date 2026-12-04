import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import matter from 'gray-matter';
import sharp from 'sharp';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(dirname, '..');

const LIMITE_IMAGENES_SIMPLE = 7;
const LIMITE_IMAGENES_VARIANTE = 7;
const LIMITE_IMAGENES_MIEMBRO = 7;
const ESTADOS_PUBLICABLES = ['active', 'paused'];
const LADO_MAYOR_MAXIMO = 800;
const CALIDAD_WEBP = 80;

export const REGLAS_CATEGORIA = [
  { patron: /audifonos|audífonos|manos libres/i, categoria: 'audio' },
  { patron: /ps5|ps4|xbox|joystick|control/i, categoria: 'playstation-5' },
  { patron: /switch|nintendo/i, categoria: 'nintendo-switch' },
  { patron: /cable|hub|adaptador/i, categoria: 'cables-y-adaptadores' },
];

export const SLUG_MAP = [
  { prefijo: 'MLC3560689528', slug: 'lamina-vidrio-nintendo-switch', titulo: 'Lámina Protectora Vidrio Templado Nintendo Switch 1' },
  { prefijo: 'MLC3556230302', slug: 'pack-2-laminas-vidrio-nintendo-switch', titulo: 'Pack 2 Lámina Vidrio Templado Nintendo Switch 1' },
  { prefijo: 'MLC1794079105', slug: 'kit-estuche-vidrio-nintendo-switch', titulo: 'Kit Estuche Goma Rígido + Vidrio Switch 1 Rojo' },
  { prefijo: 'MLC3571625690', slug: 'lamina-vidrio-switch-oled', titulo: 'Lámina Vidrio Templado Switch OLED' },
  { prefijo: 'MLC3572542490', slug: 'pack-2-laminas-vidrio-switch-oled', titulo: 'Pack 2 Lámina Vidrio Templado Switch OLED' },
  { prefijo: 'MLC1794002211', slug: 'kit-estuche-vidrio-switch-oled', titulo: 'Kit Estuche Goma Rígido + Vidrio Switch OLED' },
  { prefijo: 'MLC3535869068', slug: 'lamina-vidrio-nintendo-switch-2', titulo: 'Lámina Vidrio Templado Switch 2' },
  { prefijo: 'MLC3543433272', slug: 'pack-2-laminas-vidrio-switch-2', titulo: 'Pack x2 Lámina Mica Vidrio Switch 2' },
  { prefijo: 'MLC1880083137', slug: 'pack-3-laminas-vidrio-switch-2', titulo: 'Pack x3 Lámina Mica Vidrio Switch 2' },
  { prefijo: 'MLC3412797212', slug: 'set-9en1-nintendo-switch-2', titulo: 'Set Switch 2 Estuche Mica Fundas Grips Carcasa (9 en 1)' },
  { prefijo: 'MLC3384790604', slug: 'estuche-rigido-vidrio-switch-2', titulo: 'Estuche Rígido Switch 2 + Lámina Vidrio Negro' },
  { prefijo: 'MLC4715396638', slug: 'estuche-rigido-poliester-vidrio-switch-2', titulo: 'Estuche Rígido Poliéster Trenzado Switch 2 + Lámina Vidrio' },
  { prefijo: 'MLC1813007563', slug: 'kit-5en1-nintendo-switch-2', titulo: 'Kit 5en1 Switch 2 Estuche Grip Case Vidrio' },
  {
    prefijo: 'familia-kit-5en1-para-switch-2-estuche-rigido-gr',
    slug: 'kit-5en1-estuche-rigido-grip-ergonomico-switch-2',
    titulo: 'Kit 5en1 Switch 2 Estuche Rígido Grip Ergonómico Vidrio',
    coloresMiembros: { MLC2450976939: 'Negro', MLC2450976937: 'Negro con detalles azul y rojo' },
  },
  {
    prefijo: 'familia-kit-funda-grip-case-ergonomico-lamina-vi',
    slug: 'kit-grip-case-ergonomico-lamina-vidrio-switch-2',
    titulo: 'Kit Grip Case Ergonómico + Lámina Vidrio Switch 2',
    coloresMiembros: { MLC2456622471: 'Negro', MLC2456622469: 'Negro con detalles azul y rojo' },
  },
  { prefijo: 'MLC1801369167', slug: 'estuche-goma-rigido-switch-2', titulo: 'Estuche Goma Negro Rígido Switch 2' },
  { prefijo: 'MLC1961379387', slug: 'kit-estuche-eva-switch-2', titulo: 'Kit Estuche EVA Lámina Vidrio Grips Switch 2' },
  { prefijo: 'familia-carcasa-funda-acrilica-transparente-para', slug: 'carcasa-acrilica-nintendo-switch-2', titulo: 'Carcasa Funda Acrílica Nintendo Switch 2' },
  { prefijo: 'familia-kit-carcasa-acrilica-lamina-vidrio-para', slug: 'kit-carcasa-acrilica-lamina-vidrio-switch-2', titulo: 'Kit Carcasa Acrílica + Lámina Vidrio Switch 2' },
  {
    prefijo: 'familia-kit-estuche-eva-carcasa-acrilica-lamina',
    slug: 'kit-estuche-eva-carcasa-acrilica-grips-switch-2',
    titulo: 'Kit Estuche EVA Carcasa Acrílica Lámina Grips Switch 2',
    agruparPorDiseno: true,
    etiquetas: { grupo: 'Carcasa', opcion: 'Grips' },
  },
  {
    prefijo: 'familia-kit-4en1-para-switch-2-estuche-lamina-vi',
    slug: 'kit-4en1-estuche-poliester-acrilica-grips-switch-2',
    titulo: 'Kit 4en1 Estuche Poliéster Carcasa Acrílica Lámina Grips Switch 2',
    agruparPorDiseno: true,
    etiquetas: { grupo: 'Carcasa', opcion: 'Grips' },
  },
  { prefijo: 'familia-kit-2-fundas-silicona-disenos-4-grips-pa', slug: 'fundas-silicona-grips-control-ps5', titulo: 'Kit 2 Fundas Silicona Diseños + 4 Grips Control PS5', agruparPorDiseno: true },
  {
    prefijo: 'familia-kit-funda-silicona-diseno-pixel-4-grips',
    slug: 'kit-funda-silicona-pixel-grips-control-ps5',
    titulo: 'Kit Funda Silicona Diseño Pixel + 4 Grips Control PS5',
    agruparPorDiseno: true,
    etiquetas: { grupo: 'Funda', opcion: 'Grips' },
  },
  { prefijo: 'familia-cargador-dual-estacion-base-de-carga-par', slug: 'cargador-dual-controles-ps5', titulo: 'Cargador Dual Estación de Carga Controles PS5' },
  { prefijo: 'MLC3516221982', slug: 'kit-funda-silicona-grips-control-ps5', titulo: 'Kit Funda Control PS5 Silicona + 4 Grips Análogos' },
  { prefijo: 'MLC3464125204', slug: 'pack-4-grips-joystick', titulo: 'Pack 4 Grips Goma Joystick PS5 / PS4 / Xbox' },
  { prefijo: 'MLC3559025366', slug: 'estuche-rigido-control-ps5', titulo: 'Estuche Rígido Control PS5 Goma Anti Golpes' },
  {
    prefijo: 'familia-kit-estuche-rigido-funda-acrilico-grips',
    slug: 'kit-estuche-funda-acrilica-control-ps5',
    titulo: 'Kit Estuche Rígido Funda Acrílico Grips PS5',
    coloresMiembros: { MLC1859283513: 'Transparente', MLC4397983132: 'Negro semitransparente' },
  },
  {
    prefijo: 'familia-kit-funda-carcasa-acrilica-control-ps5-4',
    slug: 'kit-funda-acrilica-grips-control-ps5',
    titulo: 'Kit Funda Carcasa Acrílica PS5 + 4 Grips Transparente',
    coloresMiembros: { MLC1858910757: 'Transparente', MLC4397553232: 'Negro' },
  },
  { prefijo: 'MLC2035097907', slug: 'audifonos-usb-c-manos-libres', titulo: 'Audífonos Manos Libres Tipo C para Celular' },
  { prefijo: 'familia-audifonos-bluetooth-tws-ultrapods-pro-in', slug: 'audifonos-bluetooth-tws', titulo: 'Audífonos Bluetooth TWS Ultrapods Pro' },
  { prefijo: 'familia-audifonos-bluetooth-inalambricos-open-ea', slug: 'audifonos-bluetooth-open-ear', titulo: 'Audífonos Bluetooth Open Ear Clip-On TWS' },
  { prefijo: 'MLC4701013854', slug: 'cable-usb-c-usb-c-100w-1m', titulo: 'Cable USB-C a USB-C 100W Carga Rápida y Datos 1 m' },
  { prefijo: 'MLC2418596229', slug: 'cable-usb-a-usb-c-6a-1m', titulo: 'Cable USB-A a USB-C 6A Carga Rápida y Datos 1 m' },
  { prefijo: 'MLC2435028841', slug: 'hub-usb-c-6en1-hdmi-4k', titulo: 'Hub Adaptador USB-C 6 en 1 HDMI 4K, USB, PD y Lector SD/TF' },
];

export const COLORES_FUNDAS_PS5 = ['Amarillo', 'Azul', 'Blanco', 'Gris', 'Morado', 'Negro', 'Rojo', 'Rosado', 'Verde'];

export function limpiarEspacios(texto) {
  return texto
    .replace(/_{2,}/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/ /g, ' ')
    .trim();
}

export function parseMonto(texto) {
  return Number(texto.replace(/\./g, '').replace(/,/g, ''));
}

export function slugificar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function asignarCategoria(titulo) {
  for (const regla of REGLAS_CATEGORIA) {
    if (regla.patron.test(titulo)) return regla.categoria;
  }
  return 'otros';
}

export function parseEmpresa(rutas) {
  const texto = readFileSync(rutas.empresa, 'utf8');
  const nickname = texto.match(/^# (.+)$/m)?.[1]?.trim() ?? '';
  const sellerId = texto.match(/\*\*Seller ID:\*\*\s*(\S+)/)?.[1] ?? '';
  const tiendaUrl = texto.match(/\*\*Tienda:\*\*\s*(\S+)/)?.[1] ?? '';
  const paginaOficialUrl = texto.match(/\*\*Página oficial:\*\*\s*(\S+)/)?.[1] ?? '';
  const nivel = texto.match(/\*\*Nivel:\*\*\s*(\S+)/)?.[1] ?? '';
  const transacciones = Number(texto.match(/\*\*Transacciones totales:\*\*\s*(\d+)/)?.[1] ?? 0);
  const completadas = Number(texto.match(/\*\*Transacciones completadas:\*\*\s*(\d+)/)?.[1] ?? 0);
  const fechaGenerado = texto.match(/_Generado el (\d{4}-\d{2}-\d{2})/)?.[1] ?? '';
  return {
    nickname,
    sellerId,
    tiendaUrl,
    paginaOficialUrl,
    reputacion: { nivel, transacciones, completadas },
    fechaGenerado,
  };
}

export function extraerSeccion(texto, encabezado, siguientesEncabezados) {
  const inicioRegex = new RegExp(`(^|\\n)###\\s*${encabezado}\\s*\\n`);
  const inicioMatch = texto.match(inicioRegex);
  if (!inicioMatch) return '';
  const inicio = inicioMatch.index + inicioMatch[0].length;
  let fin = texto.length;
  for (const siguiente of siguientesEncabezados) {
    const regex = new RegExp(`\\n###\\s*${siguiente}\\s*\\n`);
    const match = texto.slice(inicio).match(regex);
    if (match) {
      fin = Math.min(fin, inicio + match.index);
    }
  }
  const finGenerico = texto.slice(inicio).match(/\n##\s/);
  if (finGenerico) fin = Math.min(fin, inicio + finGenerico.index);
  return texto.slice(inicio, fin).trim();
}

export function limpiarBullet(linea) {
  return linea.replace(/^[\t ]*[•*][\t ]*/, '').replace(/^[\t ]*-[\t ]+/, '').trim();
}

export function esLineaBullet(linea) {
  return /^[\t ]*[•*-][\t ]+\S/.test(linea);
}

function agruparPreguntasSeguidas(texto, coincidencias) {
  const grupos = [];
  for (const coincidencia of coincidencias) {
    const previo = grupos[grupos.length - 1];
    const finPrevio = previo ? previo.index + previo.texto.length : 0;
    if (previo && texto.slice(finPrevio, coincidencia.index).trim() === '') {
      previo.texto = texto.slice(previo.index, coincidencia.index + coincidencia[0].length);
    } else {
      grupos.push({ index: coincidencia.index, texto: coincidencia[0] });
    }
  }
  return grupos;
}

export function extraerFaqs(bloqueFaqRaw) {
  if (!bloqueFaqRaw) return [];
  const normalizado = bloqueFaqRaw
    .split('\n')
    .map((linea) => (esLineaBullet(linea) ? limpiarBullet(linea) : linea))
    .join('\n');

  if (/(^|\n)\s*P:\s/.test(normalizado)) {
    const faqs = [];
    const regex = /P:\s*([\s\S]*?)\s*R:\s*([\s\S]*?)(?=(?:\n\s*P:\s)|$)/g;
    for (const match of normalizado.matchAll(regex)) {
      const pregunta = limpiarEspacios(match[1].replace(/\n/g, ' '));
      const respuesta = limpiarEspacios(match[2].replace(/\n/g, ' '));
      if (pregunta && respuesta) faqs.push({ pregunta, respuesta });
    }
    return faqs;
  }

  const posiciones = agruparPreguntasSeguidas(normalizado, [...normalizado.matchAll(/¿[^?]*\?/g)]);
  if (posiciones.length > 0) {
    const faqs = [];
    for (let i = 0; i < posiciones.length; i += 1) {
      const actual = posiciones[i];
      const siguiente = posiciones[i + 1];
      const pregunta = limpiarEspacios(actual.texto.replace(/\n/g, ' '));
      const finRespuesta = siguiente ? siguiente.index : normalizado.length;
      const respuestaCruda = normalizado.slice(actual.index + actual.texto.length, finRespuesta);
      const respuesta = limpiarEspacios(respuestaCruda.replace(/\n/g, ' '));
      if (pregunta && respuesta) faqs.push({ pregunta, respuesta });
    }
    return faqs;
  }

  return extraerFaqsPorLineas(normalizado);
}

export function extraerFaqsPorLineas(normalizado) {
  const lineas = normalizado.split('\n');
  const faqs = [];
  let actual = null;
  for (const lineaOriginal of lineas) {
    const linea = lineaOriginal.trim();
    if (linea === '') continue;
    if (/\?\s*$/.test(linea) && linea.length < 200) {
      if (actual) faqs.push(actual);
      actual = { pregunta: linea, respuestaPartes: [] };
    } else if (actual) {
      actual.respuestaPartes.push(linea);
    }
  }
  if (actual) faqs.push(actual);

  return faqs
    .map((faq) => ({
      pregunta: limpiarEspacios(faq.pregunta),
      respuesta: limpiarEspacios(faq.respuestaPartes.join(' ')),
    }))
    .filter((faq) => faq.pregunta && faq.respuesta);
}

const PARRAFOS_BOILERPLATE = [
  /^¡?bienvenid/i,
  /^somos una tienda online/i,
  /^aquí tienes la redacción/i,
  /^-{3,}$/,
];

export function esParrafoBoilerplate(parrafo) {
  return PARRAFOS_BOILERPLATE.some((patron) => patron.test(parrafo));
}

const LINEAS_ETIQUETA = [
  /^descripci[oó]n del producto$/i,
  /^caracter[ií]sticas principales y especificaciones$/i,
];

export function quitarLineasEtiqueta(texto) {
  return texto
    .split('\n')
    .filter((linea) => !LINEAS_ETIQUETA.some((patron) => patron.test(linea.trim())))
    .join('\n');
}

export function normalizarIndentadosABullets(texto) {
  return texto.replace(/^(?: {4,}|\t+)(?=\S)/gm, '- ');
}

export function extraerCuerpoYFaqs(descripcionRaw) {
  const parrafos = normalizarIndentadosABullets(quitarLineasEtiqueta(descripcionRaw))
    .split(/\n{2,}/)
    .map((parrafo) => parrafo.trim())
    .filter(Boolean)
    .filter((parrafo) => !esParrafoBoilerplate(parrafo));
  let cuerpoCompleto = parrafos.join('\n\n');

  const matchCondiciones = cuerpoCompleto.match(/(^|\n)[-•*\t ]*condiciones de venta:?/i);
  if (matchCondiciones) {
    cuerpoCompleto = cuerpoCompleto.slice(0, matchCondiciones.index).trim();
  }

  const matchFaq = cuerpoCompleto.match(/(^|\n)[-•*\t ]*preguntas\s+frecuentes:?\s*/i);
  if (!matchFaq) {
    return { cuerpo: cuerpoCompleto, faqs: [] };
  }
  const cuerpo = cuerpoCompleto.slice(0, matchFaq.index).trim();
  const faqRaw = cuerpoCompleto.slice(matchFaq.index + matchFaq[0].length).trim();
  return { cuerpo, faqs: extraerFaqs(faqRaw) };
}

const ENCABEZADO_INCLUYE = /^¿?\s*(?:qu[eé] incluye[^?:\n]{0,40}|contenido del paquete)[?:]+\s*(.*)$/i;
const INICIO_INCLUYE = /^(?:(?:el|este|cada)\s+(?:set|kit|pack|combo|compra)\s+incluye|incluye|recibir[aá]s|consiste en|vienen)\b:?\s*(?:adem[aá]s[,:]?\s+)?/i;
const FRASE_INCLUYE = /(?:el|este|cada)\s+(?:set|kit|pack|combo|compra)\s+incluye\s+(?:adem[aá]s\s+)?([^.!?\n]+)/gi;
const CLAUSULA_FINAL = /,\s*(?:lo que\b|ideal(?:es)?\b|dise[ñn]ad[oa]s?\b|pensad[oa]s?\b|[a-záéíóúñ]*(?:ando|endo|ándo|éndo)[a-záéíóúñ]*)\b.*$/i;

export function dividirEnumeracion(texto) {
  const items = [];
  let actual = '';
  let profundidad = 0;
  let indice = 0;
  while (indice < texto.length) {
    const caracter = texto[indice];
    if (caracter === '(') profundidad += 1;
    if (caracter === ')') profundidad = Math.max(0, profundidad - 1);
    if (profundidad === 0) {
      const separador = texto.slice(indice).match(/^(?:,\s+|\s+y\s+)(?=\d)/);
      if (separador && actual.trim()) {
        items.push(actual.trim());
        actual = '';
        indice += separador[0].length;
        continue;
      }
    }
    actual += caracter;
    indice += 1;
  }
  if (actual.trim()) items.push(actual.trim());
  return items;
}

export function extraerItemsDeContenido(contenido) {
  let texto = limpiarEspacios(contenido).replace(/[.;:\s]+$/, '');
  const enumeracionTrasColon = texto.match(/:\s*(\d.*)$/);
  if (enumeracionTrasColon) texto = enumeracionTrasColon[1];
  texto = texto.replace(CLAUSULA_FINAL, '');
  return dividirEnumeracion(texto)
    .map(limpiarEspacios)
    .filter((item) => item.length > 2);
}

export function extraerContenidoIncluye(linea) {
  const directo = linea.match(INICIO_INCLUYE);
  if (directo) return linea.slice(directo[0].length);
  const conEtiqueta = linea.match(/^[^:]{3,60}:\s*(.*)$/);
  if (!conEtiqueta) return null;
  const resto = conEtiqueta[1];
  const trasEtiqueta = resto.match(INICIO_INCLUYE);
  return trasEtiqueta ? resto.slice(trasEtiqueta[0].length) : null;
}

export function deduplicarItems(items) {
  const vistos = new Set();
  const resultado = [];
  for (const item of items) {
    const clave = item.toLowerCase();
    if (vistos.has(clave)) continue;
    vistos.add(clave);
    resultado.push(item);
  }
  return resultado;
}

export function extraerIncluyeFallback(lineas, cuerpo) {
  const items = [];
  const indicesUsados = new Set();
  lineas.forEach((linea, indice) => {
    const texto = limpiarBullet(linea);
    if (!texto) return;
    const contenido = extraerContenidoIncluye(texto);
    if (contenido === null) return;
    const extraidos = extraerItemsDeContenido(contenido);
    if (extraidos.length === 0) return;
    items.push(...extraidos);
    indicesUsados.add(indice);
  });
  for (const match of cuerpo.matchAll(FRASE_INCLUYE)) {
    items.push(...extraerItemsDeContenido(match[1]));
  }
  return { items: deduplicarItems(items), indicesUsados };
}

export function extraerCaracteristicasEIncluye(cuerpo) {
  const lineas = cuerpo.split('\n');
  const indiceIncluye = lineas.findIndex((linea) => ENCABEZADO_INCLUYE.test(limpiarBullet(linea)));

  let lineasCaracteristicas = lineas;
  let lineasIncluye = [];
  let inlineIncluye = '';
  if (indiceIncluye !== -1) {
    inlineIncluye = limpiarBullet(lineas[indiceIncluye]).match(ENCABEZADO_INCLUYE)[1].trim();
    if (esLineaBullet(lineas[indiceIncluye]) && inlineIncluye) {
      lineasCaracteristicas = lineas.filter((_, indice) => indice !== indiceIncluye);
    } else {
      lineasCaracteristicas = lineas.slice(0, indiceIncluye);
      lineasIncluye = lineas.slice(indiceIncluye + 1);
    }
  }

  const incluye = lineasIncluye
    .filter(esLineaBullet)
    .map(limpiarBullet)
    .map(limpiarEspacios)
    .filter(Boolean);

  if (inlineIncluye) {
    incluye.unshift(
      ...inlineIncluye
        .replace(/\.\s*$/, '')
        .split(/\s\+\s/)
        .map(limpiarEspacios)
        .filter(Boolean),
    );
  }

  if (incluye.length === 0) {
    const fallback = extraerIncluyeFallback(lineasCaracteristicas, cuerpo);
    incluye.push(...fallback.items);
    lineasCaracteristicas = lineasCaracteristicas.filter((_, indice) => !fallback.indicesUsados.has(indice));
  }

  const caracteristicas = lineasCaracteristicas
    .filter(esLineaBullet)
    .map(limpiarBullet)
    .map(limpiarEspacios)
    .filter(Boolean);

  return { caracteristicas, incluye };
}

export function extraerResumen(cuerpo) {
  const primerParrafo = cuerpo.split(/\n{2,}/).map((p) => p.trim()).find((p) => p && !esLineaBullet(p) && !/:$/.test(p));
  if (!primerParrafo) return '';
  const textoPlano = limpiarEspacios(primerParrafo.replace(/\n/g, ' '));
  const oraciones = textoPlano.match(/[^.!?]+[.!?]+/g) ?? [textoPlano];
  return oraciones.slice(0, 2).join(' ').trim();
}

export function markdownizarCuerpo(cuerpo) {
  const lineas = cuerpo.split('\n');
  const resultado = [];
  for (const lineaOriginal of lineas) {
    const linea = lineaOriginal.trim();
    if (/^_{5,}$/.test(linea)) continue;
    if (esLineaBullet(linea)) {
      resultado.push(`- ${limpiarEspacios(limpiarBullet(linea))}`);
    } else if (linea === '') {
      resultado.push('');
    } else if (/^[^a-záéíóúñ]{0,3}[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ \d]{6,}:?$/.test(linea) || (/:$/.test(linea) && linea.length < 70 && !/[.!?]/.test(linea))) {
      resultado.push(`**${limpiarEspacios(linea.replace(/:$/, ''))}:**`);
    } else {
      resultado.push(limpiarEspacios(linea));
    }
  }
  return resultado
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/(- .+)\n\n(?=- )/g, '$1\n')
    .trim();
}

const SUFIJO_VOTOS = /\s*\[(?:\d+\s*likes?(?:,\s*\d+\s*dislikes?)?|\d+\s*dislikes?)\]\s*$/i;

export function parseReviews(bloqueReviewsRaw) {
  const bloque = bloqueReviewsRaw.trim();
  if (!bloque || /^Sin reviews aún/i.test(bloque)) return null;

  const avgMatch = bloque.match(/([\d.]+)★\s*—\s*(\d+)\s*reviews/);
  if (!avgMatch) return null;
  const promedio = Number(avgMatch[1]);
  const cantidad = Number(avgMatch[2]);

  const distribucion = {};
  for (const match of bloque.matchAll(/^-\s*(\d)★:\s*(\d+)\s*$/gm)) {
    distribucion[match[1]] = Number(match[2]);
  }

  const lineas = bloque.split('\n');
  const bloques = [];
  let actual = null;
  for (const linea of lineas) {
    if (/^-\s*★/.test(linea.trim())) {
      if (actual !== null) bloques.push(actual);
      actual = linea.trim();
    } else if (actual !== null && linea.trim() !== '') {
      actual += `\n${linea.trim()}`;
    }
  }
  if (actual !== null) bloques.push(actual);

  const comentarios = bloques
    .map((texto) => {
      const encabezado = texto.match(/^-\s*(★+)\s*«([^»]*)»\s*—\s*([\s\S]*)$/);
      if (!encabezado) return null;
      const [, estrellasStr, titulo, resto] = encabezado;
      const fechaMatch = resto.match(/\((\d{4}-\d{2}-\d{2})\)/);
      const textoLimpio = resto
        .replace(SUFIJO_VOTOS, '')
        .replace(/\s*\(\d{4}-\d{2}-\d{2}\)\s*$/, '')
        .replace(/\n+/g, ' ')
        .trim();
      return {
        estrellas: estrellasStr.length,
        titulo: limpiarEspacios(titulo),
        texto: limpiarEspacios(textoLimpio),
        fecha: fechaMatch ? fechaMatch[1] : '',
      };
    })
    .filter(Boolean);

  return { promedio, cantidad, distribucion, comentarios };
}

export function parseImagenes(bloqueImagenesRaw) {
  if (!bloqueImagenesRaw) return [];
  return bloqueImagenesRaw
    .split('\n')
    .map((linea) => linea.trim())
    .filter((linea) => linea.startsWith('- '))
    .map((linea) => linea.slice(2).trim());
}

export function parseVariantesTabla(bloqueVariantesRaw) {
  if (!bloqueVariantesRaw) return [];
  const filas = [];
  for (const linea of bloqueVariantesRaw.split('\n')) {
    const match = linea.match(/^\|\s*(.+?)\s*\|\s*\$?([\d.,]+)\s*\|\s*(\d+)\s*\|\s*([^|]*)\|\s*([^|]+?)\s*\|$/);
    if (!match) continue;
    const [, atributosRaw, precio, , , carpetaImagenes] = match;
    if (/^Atributos$/i.test(atributosRaw) || /^---/.test(atributosRaw)) continue;
    const variationId = carpetaImagenes.trim().match(/-(\d+)\/imagenes\/?$/)?.[1] ?? '';
    filas.push({ atributosRaw: atributosRaw.trim(), precio: parseMonto(precio), variationId });
  }
  return filas;
}

export function parseImagenesPorVariante(bloqueRaw) {
  const mapa = new Map();
  if (!bloqueRaw) return mapa;
  const regex = /\*\*(.+?)\*\*\n\n((?:- .+\n?)+)/g;
  for (const match of bloqueRaw.matchAll(regex)) {
    const etiqueta = match[1].trim();
    const imagenes = match[2]
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith('- '))
      .map((l) => l.slice(2).trim());
    mapa.set(etiqueta, imagenes);
  }
  return mapa;
}

export function parseCamposComunes(bloque) {
  const itemId = bloque.match(/\*\*ML Item ID:\*\*\s*(\S+)/)?.[1] ?? '';
  const link = bloque.match(/\*\*Link:\*\*\s*(\S+)/)?.[1] ?? '';
  const condicion = bloque.match(/\*\*Condición:\*\*\s*(\S+)/)?.[1] ?? '';
  const precioMatch = bloque.match(/\*\*Precio:\*\*\s*\$([\d.,]+)(?:\s*\(precio original \$([\d.,]+)\))?/);
  const precio = precioMatch ? parseMonto(precioMatch[2] ?? precioMatch[1]) : 0;
  return { itemId, link, condicion, precio };
}

export function parsePublicacionIndividual(bloqueTexto) {
  const { itemId, link, condicion, precio } = parseCamposComunes(bloqueTexto);
  const descripcionRaw = extraerSeccion(bloqueTexto, 'Descripción', ['Promociones y cupones', 'Reviews', 'Variantes', 'Imágenes']);
  const { cuerpo, faqs } = extraerCuerpoYFaqs(descripcionRaw);
  const { caracteristicas, incluye } = extraerCaracteristicasEIncluye(cuerpo);
  const resumen = extraerResumen(cuerpo);
  const cuerpoMarkdown = markdownizarCuerpo(cuerpo);

  const reviewsRaw = extraerSeccion(bloqueTexto, 'Reviews', ['Variantes', 'Imágenes por variante', 'Imágenes sin variante asignada', 'Imágenes']);
  const reviews = parseReviews(reviewsRaw);

  const variantesTablaRaw = extraerSeccion(bloqueTexto, 'Variantes', ['Imágenes por variante', 'Imágenes sin variante asignada', 'Imágenes']);
  const imagenesPorVarianteRaw = extraerSeccion(bloqueTexto, 'Imágenes por variante', ['Imágenes sin variante asignada', 'Imágenes']);
  const imagenesSimpleRaw = extraerSeccion(bloqueTexto, 'Imágenes', []);

  return {
    itemId,
    link,
    condicion,
    precio,
    cuerpoMarkdown,
    resumen,
    caracteristicas,
    incluye,
    faqs,
    reviews,
    variantesFilas: parseVariantesTabla(variantesTablaRaw),
    imagenesPorVariante: parseImagenesPorVariante(imagenesPorVarianteRaw),
    imagenesSimple: parseImagenes(imagenesSimpleRaw),
  };
}

export function leerCarpetaPublicacion(rutas, nombreCarpeta) {
  const rutaCarpeta = path.join(rutas.publicaciones, nombreCarpeta);
  const rutaMd = path.join(rutaCarpeta, 'publicacion.md');
  const texto = readFileSync(rutaMd, 'utf8');
  return { rutaCarpeta, texto };
}

export function parseMetaCatalogo(texto) {
  return {
    esFamilia: /^# Familia:/.test(texto),
    esCatalogo: /\*\*Catálogo:\*\*\s*S[ií]/.test(texto),
    userProductId: texto.match(/\(user_product_id\s+(\S+?)\)/)?.[1] ?? '',
  };
}

export function estadoPublicacion(bloque) {
  return bloque.match(/\*\*Estado:\*\*\s*(\S+)/)?.[1] ?? '';
}

export function detectarCarpetasDuplicadas(rutas, carpetas) {
  const porUserProductId = new Map();
  for (const carpeta of carpetas) {
    const { texto } = leerCarpetaPublicacion(rutas, carpeta);
    const meta = parseMetaCatalogo(texto);
    if (meta.esFamilia || !meta.userProductId || estadoPublicacion(texto) !== 'active') continue;
    if (!porUserProductId.has(meta.userProductId)) porUserProductId.set(meta.userProductId, []);
    porUserProductId.get(meta.userProductId).push({ carpeta, esCatalogo: meta.esCatalogo });
  }
  const excluidas = new Set();
  for (const [userProductId, grupo] of porUserProductId) {
    if (grupo.length < 2 || !grupo.some((publicacion) => publicacion.esCatalogo)) continue;
    for (const publicacion of grupo) {
      if (publicacion.esCatalogo) continue;
      excluidas.add(publicacion.carpeta);
      console.warn(`⚠ ${publicacion.carpeta}: duplicada de una publicación de catálogo (${userProductId}), se descarta`);
    }
  }
  return excluidas;
}

export function descartarGemelasPausadas(rutas, carpetas) {
  const publicaciones = carpetas.flatMap((carpeta) => {
    const { texto } = leerCarpetaPublicacion(rutas, carpeta);
    const { esFamilia, userProductId } = parseMetaCatalogo(texto);
    return esFamilia || !userProductId ? [] : [{ carpeta, userProductId, estado: estadoPublicacion(texto) }];
  });
  const conActiva = new Set(publicaciones.filter(({ estado }) => estado === 'active').map(({ userProductId }) => userProductId));
  const descartadas = new Set();
  for (const { carpeta, userProductId, estado } of publicaciones) {
    if (estado !== 'paused' || !conActiva.has(userProductId)) continue;
    descartadas.add(carpeta);
    console.warn(`⚠ ${carpeta}: estado paused con gemela activa, se descarta`);
  }
  return carpetas.filter((carpeta) => !descartadas.has(carpeta));
}

function candidatosDeFamilia(texto) {
  const indices = [...texto.matchAll(/\n## (.+)\n/g)];
  const candidatos = indices.map((indice, i) => {
    const inicio = indice.index + indice[0].length;
    const fin = i + 1 < indices.length ? indices[i + 1].index : texto.length;
    const bloque = texto.slice(inicio, fin);
    return { titulo: indice[1].trim(), bloque, estado: estadoPublicacion(bloque) };
  });
  const estadoPublicado = candidatos.some(({ estado }) => estado === 'active') ? 'active' : 'paused';
  return { candidatos, estadoPublicado };
}

export function familiaSinMiembrosPublicables(texto) {
  const { candidatos, estadoPublicado } = candidatosDeFamilia(texto);
  return !candidatos.some(({ estado }) => estado === estadoPublicado);
}

export function dividirMiembrosFamilia(texto) {
  const { candidatos, estadoPublicado } = candidatosDeFamilia(texto);
  return candidatos.filter(({ titulo, estado }) => {
    if (estado === estadoPublicado) return true;
    console.warn(`⚠ ${titulo}: estado ${estado}, se descarta`);
    return false;
  });
}

export function detectarColorYDiseno(tituloMiembro, prefijoBase) {
  let sufijo = tituloMiembro;
  if (sufijo.startsWith(prefijoBase)) {
    sufijo = sufijo.slice(prefijoBase.length).trim();
  }
  const palabras = sufijo.split(/\s+/).filter(Boolean);
  const ultima = palabras[palabras.length - 1];
  if (palabras.length === 1 && COLORES_FUNDAS_PS5.includes(ultima)) {
    return { color: ultima, diseno: ultima };
  }
  const diseno = palabras.slice(0, -1).join(' ').replace(/\s+(?:y\s+)?grips?$/i, '');
  return { color: ultima ?? '', diseno };
}

export async function procesarImagen(rutaOrigen, rutaDestino) {
  mkdirSync(path.dirname(rutaDestino), { recursive: true });
  await sharp(rutaOrigen)
    .resize({ width: LADO_MAYOR_MAXIMO, height: LADO_MAYOR_MAXIMO, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: CALIDAD_WEBP })
    .toFile(rutaDestino);
}

export async function copiarImagenes(rutas, rutasRelativas, carpetaOrigenBase, slugProducto, subcarpeta, limite) {
  const seleccionadas = rutasRelativas.slice(0, limite);
  const rutasFinales = [];
  let contador = 1;
  for (const relativa of seleccionadas) {
    const origen = path.join(carpetaOrigenBase, relativa);
    if (!existsSync(origen)) {
      console.warn(`  ⚠ Imagen no encontrada, se omite: ${origen}`);
      continue;
    }
    const nombreArchivo = `${String(contador).padStart(2, '0')}.webp`;
    const destinoRelativo = subcarpeta
      ? path.join('productos', slugProducto, subcarpeta, nombreArchivo)
      : path.join('productos', slugProducto, nombreArchivo);
    const destinoAbsoluto = path.join(rutas.imagenes, destinoRelativo);
    await procesarImagen(origen, destinoAbsoluto);
    rutasFinales.push(destinoRelativo.split(path.sep).join('/'));
    contador += 1;
  }
  return rutasFinales;
}

export async function construirProductoSimpleOVariantes(rutas, config, texto, carpetaOrigen) {
  const datos = parsePublicacionIndividual(texto);
  const categoria = asignarCategoria(config.titulo);
  const tipo = datos.variantesFilas.length > 0 ? 'variantes' : 'simple';
  const { esCatalogo } = parseMetaCatalogo(texto);

  const base = {
    titulo: config.titulo,
    slug: config.slug,
    categoria,
    tipo,
    permalink: datos.link,
    condicion: datos.condicion,
    precioReferencial: datos.precio,
    resumen: datos.resumen,
    caracteristicas: datos.caracteristicas,
    incluye: datos.incluye,
    faqs: datos.faqs,
    reviews: datos.reviews,
    reviewsEsCatalogo: esCatalogo,
    cuerpoMarkdown: datos.cuerpoMarkdown,
  };

  if (tipo === 'simple') {
    const imagenes = await copiarImagenes(rutas, datos.imagenesSimple, carpetaOrigen, config.slug, null, LIMITE_IMAGENES_SIMPLE);
    return { ...base, imagenes, variantes: undefined, atributosBusqueda: [] };
  }

  const variantes = [];
  const atributosBusqueda = new Set();
  for (const fila of datos.variantesFilas) {
    const pares = fila.atributosRaw
      .split('·')
      .map((parte) => {
        const [clave, ...resto] = parte.split(':');
        return { clave: clave.trim(), valor: resto.join(':').trim() };
      })
      .filter((par) => par.clave && par.valor);
    const nombre = pares.map((par) => par.valor).join(' / ') || fila.atributosRaw;
    const atributo = pares.map((par) => par.clave).join(' / ');
    const imagenesRelativas = datos.imagenesPorVariante.get(fila.atributosRaw) ?? [];
    const slugVariante = slugificar(nombre);
    const imagenes = await copiarImagenes(rutas, imagenesRelativas, carpetaOrigen, config.slug, slugVariante, LIMITE_IMAGENES_VARIANTE);
    const link = fila.variationId ? `${datos.link}?variation=${fila.variationId}` : datos.link;
    variantes.push({ nombre, atributo, link, imagenes });
    for (const par of pares) {
      atributosBusqueda.add(par.valor);
    }
  }

  const imagenesProducto = variantes.flatMap((v) => v.imagenes);
  return { ...base, imagenes: imagenesProducto, variantes, atributosBusqueda: [...atributosBusqueda] };
}

export async function construirProductoAgrupadoPorDiseno(rutas, config, texto, carpetaOrigen) {
  const miembros = dividirMiembrosFamilia(texto);
  const prefijoBase = config.titulo.replace(/\s+\+\s+/, ' + ');
  const tituloCrudoBase = texto.match(/^# Familia:\s*(.+)$/m)?.[1]?.trim() ?? config.titulo;

  const gruposMapa = new Map();
  let primerLink = '';
  const atributosBusqueda = new Set();

  for (const miembro of miembros) {
    const datos = parseCamposComunes(miembro.bloque);
    if (!primerLink) primerLink = datos.link;
    const { color, diseno } = detectarColorYDiseno(miembro.titulo, tituloCrudoBase);
    atributosBusqueda.add(color);
    atributosBusqueda.add(diseno);

    const imagenesRaw = parseImagenes(extraerSeccion(miembro.bloque, 'Imágenes', []));
    const slugMiembro = datos.itemId;
    const imagenes = await copiarImagenes(rutas, imagenesRaw, carpetaOrigen, config.slug, slugMiembro, LIMITE_IMAGENES_MIEMBRO);

    if (!gruposMapa.has(diseno)) gruposMapa.set(diseno, []);
    gruposMapa.get(diseno).push({ color, link: datos.link, imagenes });
  }

  const grupos = [...gruposMapa.entries()].map(([diseno, colores]) => ({ diseno, colores }));
  const categoria = asignarCategoria(config.titulo);
  const primerMiembro = miembros[0];
  const primerBloqueDatos = parsePublicacionIndividual(primerMiembro.bloque);

  return {
    titulo: config.titulo,
    slug: config.slug,
    categoria,
    tipo: 'familia',
    etiquetas: config.etiquetas,
    permalink: primerLink,
    condicion: parseCamposComunes(primerMiembro.bloque).condicion,
    precioReferencial: parseCamposComunes(primerMiembro.bloque).precio,
    resumen: primerBloqueDatos.resumen,
    caracteristicas: primerBloqueDatos.caracteristicas,
    incluye: primerBloqueDatos.incluye,
    faqs: primerBloqueDatos.faqs,
    reviews: null,
    cuerpoMarkdown: primerBloqueDatos.cuerpoMarkdown,
    imagenes: [...(grupos[0]?.colores[0]?.imagenes ?? [])],
    grupos,
    atributosBusqueda: [...atributosBusqueda].filter(Boolean),
  };
}

export function firmaReviews(miembro) {
  return JSON.stringify({
    promedio: miembro.promedio,
    cantidad: miembro.cantidad,
    distribucion: miembro.distribucion,
    comentarios: miembro.comentarios,
  });
}

export function agregarReviewsDeMiembro(agregado, miembro) {
  const firma = firmaReviews(miembro);
  if (agregado.firmasVistas.has(firma)) return;
  agregado.firmasVistas.add(firma);

  agregado.cantidad += miembro.cantidad;
  agregado.sumaPonderada += miembro.promedio * miembro.cantidad;
  for (const [estrella, cuenta] of Object.entries(miembro.distribucion)) {
    agregado.distribucion[estrella] = (agregado.distribucion[estrella] ?? 0) + cuenta;
  }
  agregado.comentarios.push(...miembro.comentarios);
}

export async function construirProductoFamiliaGenerica(rutas, config, texto, carpetaOrigen) {
  const miembros = dividirMiembrosFamilia(texto);
  const tituloCrudoBase = texto.match(/^# Familia:\s*(.+)$/m)?.[1]?.trim() ?? config.titulo;
  const categoria = asignarCategoria(config.titulo);

  const miembrosProcesados = [];
  const atributosBusqueda = new Set();
  let primerLink = '';
  const reviewsAgregados = { cantidad: 0, sumaPonderada: 0, distribucion: {}, comentarios: [], firmasVistas: new Set() };

  for (const miembro of miembros) {
    const datos = parseCamposComunes(miembro.bloque);
    if (!primerLink) primerLink = datos.link;

    const colorMapeado = config.coloresMiembros?.[datos.itemId];
    let atributos;
    if (colorMapeado) {
      atributos = { color: colorMapeado };
      atributosBusqueda.add(colorMapeado);
    } else {
      const { color, diseno } = detectarColorYDiseno(miembro.titulo, tituloCrudoBase);
      atributos = {};
      if (color) atributos.color = color;
      if (diseno) atributos.diseno = diseno;
      atributosBusqueda.add(color);
    }

    const { esCatalogo } = parseMetaCatalogo(miembro.bloque);
    if (!esCatalogo) {
      const reviewsMiembro = parseReviews(extraerSeccion(miembro.bloque, 'Reviews', ['Imágenes']));
      if (reviewsMiembro) agregarReviewsDeMiembro(reviewsAgregados, reviewsMiembro);
    }

    const imagenesRaw = parseImagenes(extraerSeccion(miembro.bloque, 'Imágenes', []));
    const imagenes = await copiarImagenes(rutas, imagenesRaw, carpetaOrigen, config.slug, datos.itemId, LIMITE_IMAGENES_MIEMBRO);

    miembrosProcesados.push({
      titulo: miembro.titulo,
      link: datos.link,
      precio: datos.precio,
      imagenes,
      atributos,
    });
  }

  const reviews = reviewsAgregados.cantidad > 0
    ? {
        promedio: Number((reviewsAgregados.sumaPonderada / reviewsAgregados.cantidad).toFixed(1)),
        cantidad: reviewsAgregados.cantidad,
        distribucion: reviewsAgregados.distribucion,
        comentarios: reviewsAgregados.comentarios,
      }
    : null;

  const primerMiembro = miembros[0];
  const primerBloqueDatos = parsePublicacionIndividual(primerMiembro.bloque);

  return {
    titulo: config.titulo,
    slug: config.slug,
    categoria,
    tipo: 'familia',
    permalink: primerLink,
    condicion: parseCamposComunes(miembros[0].bloque).condicion,
    precioReferencial: miembrosProcesados[0]?.precio ?? 0,
    resumen: primerBloqueDatos.resumen,
    caracteristicas: primerBloqueDatos.caracteristicas,
    incluye: primerBloqueDatos.incluye,
    faqs: primerBloqueDatos.faqs,
    reviews,
    reviewsEsCatalogo: false,
    cuerpoMarkdown: primerBloqueDatos.cuerpoMarkdown,
    imagenes: [...(miembrosProcesados[0]?.imagenes ?? [])],
    miembros: miembrosProcesados,
    atributosBusqueda: [...atributosBusqueda].filter(Boolean),
  };
}

export function escribirMarkdownProducto(rutas, producto, fechaPrecio) {
  const frontmatter = {
    titulo: producto.titulo,
    slug: producto.slug,
    categoria: producto.categoria,
    tipo: producto.tipo,
    permalink: producto.permalink,
    condicion: producto.condicion,
    ...(producto.agotado && { agotado: true }),
    precioReferencial: producto.precioReferencial,
    fechaPrecio,
    resumen: producto.resumen,
    imagenes: producto.imagenes,
  };

  if (producto.etiquetas) {
    frontmatter.etiquetaGrupo = producto.etiquetas.grupo;
    frontmatter.etiquetaOpcion = producto.etiquetas.opcion;
  }
  if (producto.caracteristicas?.length) frontmatter.caracteristicas = producto.caracteristicas;
  if (producto.incluye?.length) frontmatter.incluye = producto.incluye;
  if (producto.faqs?.length) frontmatter.faqs = producto.faqs;
  if (producto.reviews) frontmatter.reviews = producto.reviews;
  if (producto.variantes?.length) frontmatter.variantes = producto.variantes;
  if (producto.miembros?.length) frontmatter.miembros = producto.miembros;
  if (producto.grupos?.length) frontmatter.grupos = producto.grupos;

  const archivo = matter.stringify(`\n${producto.cuerpoMarkdown}\n`, frontmatter);
  writeFileSync(path.join(rutas.fichas, `${producto.slug}.md`), archivo, 'utf8');
}

export function limpiarSalidas(rutas) {
  rmSync(rutas.fichas, { recursive: true, force: true });
  rmSync(rutas.imagenesProductos, { recursive: true, force: true });
  mkdirSync(rutas.fichas, { recursive: true });
  mkdirSync(rutas.imagenesProductos, { recursive: true });
}

export function construirResenasJson(productos, empresa) {
  const todasConComentarios = [];
  for (const producto of productos) {
    if (producto.reviewsEsCatalogo) continue;
    if (!producto.reviews?.comentarios?.length) continue;
    for (const comentario of producto.reviews.comentarios) {
      if (comentario.estrellas >= 4) {
        todasConComentarios.push({
          productoSlug: producto.slug,
          productoTitulo: producto.titulo,
          estrellas: comentario.estrellas,
          titulo: comentario.titulo,
          texto: comentario.texto,
          fecha: comentario.fecha,
        });
      }
    }
  }

  todasConComentarios.sort((a, b) => b.texto.length - a.texto.length);

  const destacadas = [];
  const productosUsados = new Set();
  for (const comentario of todasConComentarios) {
    if (productosUsados.has(comentario.productoSlug)) continue;
    destacadas.push(comentario);
    productosUsados.add(comentario.productoSlug);
    if (destacadas.length >= 8) break;
  }

  const conReviews = productos.filter((producto) => producto.reviews && !producto.reviewsEsCatalogo);
  const totalReviews = conReviews.reduce((suma, producto) => suma + producto.reviews.cantidad, 0);
  const sumaPonderada = conReviews.reduce((suma, producto) => suma + producto.reviews.promedio * producto.reviews.cantidad, 0);
  const promedioGeneral = totalReviews > 0 ? Number((sumaPonderada / totalReviews).toFixed(2)) : 0;

  return {
    mercadolibre: {
      nivel: empresa.reputacion.nivel,
      transacciones: empresa.reputacion.transacciones,
      url: empresa.paginaOficialUrl,
    },
    promedioGeneral,
    totalReviews,
    destacadas,
  };
}

export function resolverRutas({ contexto, raiz } = {}) {
  const rutaRaiz = path.resolve(raiz ?? ROOT_DIR);
  const rutaContexto = path.resolve(rutaRaiz, contexto ?? process.env.AGAS_CONTEXT_DIR ?? '../agas-context');
  return {
    raiz: rutaRaiz,
    contexto: rutaContexto,
    publicaciones: path.join(rutaContexto, 'publicaciones'),
    empresa: path.join(rutaContexto, 'empresa.md'),
    fichas: path.join(rutaRaiz, 'content/productos'),
    imagenes: path.join(rutaRaiz, 'src/assets/images'),
    imagenesProductos: path.join(rutaRaiz, 'src/assets/images/productos'),
    datos: path.join(rutaRaiz, 'src/data'),
  };
}

export function validarPrefijosSolapados(slugMap) {
  for (const [i, a] of slugMap.entries()) {
    for (const [j, b] of slugMap.entries()) {
      if (i !== j && b.prefijo.startsWith(a.prefijo)) {
        throw new Error(`Prefijos solapados en SLUG_MAP: "${a.prefijo}" es prefijo de "${b.prefijo}"`);
      }
    }
  }
}

export async function main(opciones = {}) {
  const { contexto, raiz, slugMap = SLUG_MAP } = opciones;
  validarPrefijosSolapados(slugMap);
  const rutas = resolverRutas({ contexto, raiz });
  console.log(`Leyendo contexto desde: ${rutas.contexto}`);
  if (!existsSync(rutas.publicaciones)) {
    throw new Error(`No se encontró el directorio de publicaciones: ${rutas.publicaciones}`);
  }

  const empresa = parseEmpresa(rutas);
  const fechaPrecio = empresa.fechaGenerado;

  limpiarSalidas(rutas);

  const todasLasCarpetas = readdirSync(rutas.publicaciones).sort().filter((nombre) =>
    statSync(path.join(rutas.publicaciones, nombre)).isDirectory(),
  );
  const publicables = todasLasCarpetas.filter((carpeta) => {
    const { texto } = leerCarpetaPublicacion(rutas, carpeta);
    if (/^# Familia:/.test(texto)) return true;
    const estado = estadoPublicacion(texto);
    if (!ESTADOS_PUBLICABLES.includes(estado)) {
      console.warn(`⚠ ${carpeta}: estado ${estado}, se descarta`);
      return false;
    }
    return true;
  });
  const carpetas = descartarGemelasPausadas(rutas, publicables);
  const excluidas = detectarCarpetasDuplicadas(rutas, carpetas);

  const usadas = new Set();
  const productos = [];

  async function procesarCarpeta(config, carpeta) {
    usadas.add(carpeta);
    const { rutaCarpeta, texto } = leerCarpetaPublicacion(rutas, carpeta);

    const esFamilia = /^# Familia:/.test(texto);
    const miembros = esFamilia ? dividirMiembrosFamilia(texto) : [];

    console.log(`Procesando ${config.slug} (${carpeta})...`);

    let producto;
    if (config.agruparPorDiseno) {
      producto = await construirProductoAgrupadoPorDiseno(rutas, config, texto, rutaCarpeta);
    } else if (/^# Familia:/.test(texto)) {
      producto = await construirProductoFamiliaGenerica(rutas, config, texto, rutaCarpeta);
    } else {
      producto = await construirProductoSimpleOVariantes(rutas, config, texto, rutaCarpeta);
    }

    const agotado = (esFamilia ? miembros[0].estado : estadoPublicacion(texto)) === 'paused';
    if (agotado) {
      producto.agotado = true;
      console.warn(`⚠ ${config.slug}: sin publicación activa, ficha agotada`);
    }

    if (producto.categoria === 'otros') {
      console.warn(`⚠ ${config.slug}: no matcheó ninguna regla de categoría, quedó en "otros"`);
    }

    escribirMarkdownProducto(rutas, producto, fechaPrecio);
    productos.push(producto);
  }

  const familiasVacias = new Set(
    carpetas.filter((carpeta) => {
      const { texto } = leerCarpetaPublicacion(rutas, carpeta);
      return /^# Familia:/.test(texto) && familiaSinMiembrosPublicables(texto);
    }),
  );

  for (const config of slugMap) {
    const coinciden = carpetas.filter((nombre) => nombre.startsWith(config.prefijo));
    const carpeta = coinciden.find((nombre) => !familiasVacias.has(nombre));
    if (!carpeta) {
      if (coinciden.length > 0) {
        coinciden.forEach((nombre) => {
          usadas.add(nombre);
          dividirMiembrosFamilia(leerCarpetaPublicacion(rutas, nombre).texto);
        });
        console.warn(`⚠ ${config.slug}: familia sin miembros activos, se omite`);
      } else {
        console.warn(`⚠ No se encontró carpeta para el prefijo ${config.prefijo}, se omite ${config.slug}`);
      }
      continue;
    }
    if (excluidas.has(carpeta)) {
      usadas.add(carpeta);
      continue;
    }
    await procesarCarpeta(config, carpeta);
  }

  const slugsUsados = new Set(productos.map((producto) => producto.slug));
  for (const carpeta of carpetas) {
    if (usadas.has(carpeta) || excluidas.has(carpeta)) continue;
    if (familiasVacias.has(carpeta)) {
      dividirMiembrosFamilia(leerCarpetaPublicacion(rutas, carpeta).texto);
      console.warn(`⚠ ${carpeta}: familia sin miembros activos, se omite`);
      continue;
    }
    const { texto } = leerCarpetaPublicacion(rutas, carpeta);
    const tituloCrudo = texto.match(/^# (?:Familia:\s*)?(.+)$/m)?.[1]?.trim() ?? carpeta;
    let slugAuto = slugificar(tituloCrudo);
    while (slugsUsados.has(slugAuto)) {
      slugAuto = `${slugAuto}-2`;
    }
    slugsUsados.add(slugAuto);
    console.warn(`⚠ Carpeta sin mapeo explícito: ${carpeta} → slug auto-generado "${slugAuto}"`);
    await procesarCarpeta({ prefijo: carpeta, slug: slugAuto, titulo: tituloCrudo }, carpeta);
  }

  mkdirSync(rutas.datos, { recursive: true });
  writeFileSync(path.join(rutas.datos, 'resenas.json'), `${JSON.stringify(construirResenasJson(productos, empresa), null, 2)}\n`, 'utf8');

  console.log(`\nListo: ${productos.length} productos generados.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
