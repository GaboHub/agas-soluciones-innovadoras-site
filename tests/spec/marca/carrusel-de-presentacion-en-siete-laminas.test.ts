import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { configurarFuentes, escaparXml } from '../../../scripts/marca-comun.mjs';
import { detectarFamiliaBold, main as mainRedes, partirEnLineas, svgCarrusel } from '../../../scripts/generar-marca-redes.mjs';
import site from '../../../src/data/site.json' with { type: 'json' };
import { directorioTemporal } from './_generadores';
import { raiz } from './_marca';

const ANCHO_LAMINA = 1080;
const NUMERO_LAMINAS = 7;
const TEXTO = /<text x="([\d.]+)" y="([\d.]+)" font-family="[^"]+"(?: font-weight="\d+")? font-size="(\d+)"[^>]*>(.*?)<\/text>/g;
const BARRA = /<rect x="([\d.]+)" y="[\d.]+" width="60" height="12" fill="[^"]+" fill-opacity="(1|0\.25)"\/>/g;

type Texto = { lamina: number; x: number; y: number; tamano: number; contenido: string };

const textos = (svg: string): Texto[] =>
  [...svg.matchAll(TEXTO)].map(([, x, y, tamano, contenido]) => ({
    lamina: Math.floor(Number(x) / ANCHO_LAMINA),
    x: Number(x) % ANCHO_LAMINA,
    y: Number(y),
    tamano: Number(tamano),
    contenido: contenido.replace(/<[^>]+>/g, ''),
  }));

const INTERLINEA_MAXIMA = 1.5;

const bloques = (svg: string): Texto[][] => {
  const resultado: Texto[][] = [];
  for (const texto of textos(svg)) {
    const bloque = resultado.at(-1);
    const anterior = bloque?.at(-1);
    const continua =
      bloque &&
      anterior &&
      anterior.lamina === texto.lamina &&
      anterior.tamano === texto.tamano &&
      anterior.x === texto.x &&
      texto.y > anterior.y &&
      texto.y - anterior.y <= INTERLINEA_MAXIMA * texto.tamano;
    if (continua) bloque.push(texto);
    else resultado.push([texto]);
  }
  return resultado;
};

const terminaEnPalabraCorta = (linea: string) => (linea.split(' ').at(-1) ?? '').replace(/[.,:;]/g, '').length <= 2;

const lineasDe = (svg: string, lamina: number, tamano: number) =>
  textos(svg)
    .filter((texto) => texto.lamina === lamina && texto.tamano === tamano)
    .map((texto) => texto.contenido);

const barras = (svg: string) =>
  [...svg.matchAll(BARRA)].map(([, x, opacidad]) => ({
    lamina: Math.floor(Number(x) / ANCHO_LAMINA),
    x: Number(x),
    actual: opacidad === '1',
  }));

describe('[marca] Carrusel de presentación en siete láminas', () => {
  let fuenteBold: Awaited<ReturnType<typeof detectarFamiliaBold>>;
  let svg: string;

  beforeAll(async () => {
    configurarFuentes();
    fuenteBold = await detectarFamiliaBold();
    svg = await svgCarrusel(site, fuenteBold);
  });

  it('Orden de las láminas', () => {
    expect(site.categorias).toHaveLength(4);
    expect(svg).toContain(`viewBox="0 0 ${ANCHO_LAMINA * NUMERO_LAMINAS} 1350"`);
    expect([...svg.matchAll(/id="clip-lamina-(\d+)"/g)].map(([, indice]) => Number(indice))).toEqual([0, 1, 2, 3, 4, 5, 6]);

    site.categorias.forEach((categoria, indice) => {
      const lamina = 2 + indice;
      expect(lineasDe(svg, lamina, 90).join(' '), categoria.nombre).toBe(escaparXml(categoria.nombre));
      expect(lineasDe(svg, lamina, 42).join(' '), categoria.nombre).toBe(escaparXml(categoria.resumen));
      expect(lineasDe(svg, lamina, 120), categoria.nombre).toEqual([String(categoria.productos.length)]);
    });

    const posiciones = ['derecha', 'izquierda', 'derecha', 'izquierda'];
    site.categorias.forEach((categoria, indice) => {
      const conteo = textos(svg).find((texto) => texto.lamina === 2 + indice && texto.tamano === 120);
      expect(conteo?.x, categoria.nombre).toBe(posiciones[indice] === 'izquierda' ? 96 + 165 : ANCHO_LAMINA - 96 - 330 + 165);
    });

    expect(lineasDe(svg, 6, 48)).toEqual(site.sellosConfianza.map(escaparXml));
    expect(lineasDe(svg, 6, 42)).toEqual(['Catálogo completo en Mercado Libre']);
    expect(textos(svg).some((texto) => texto.lamina === 7)).toBe(false);
  });

  it('la barra de progreso marca la posición de cada lámina entre siete', () => {
    const todas = barras(svg);
    expect(todas).toHaveLength(NUMERO_LAMINAS * NUMERO_LAMINAS);
    for (let lamina = 0; lamina < NUMERO_LAMINAS; lamina++) {
      const deLamina = todas.filter((barra) => barra.lamina === lamina);
      expect(deLamina, `lámina ${lamina + 1}`).toHaveLength(NUMERO_LAMINAS);
      const actuales = deLamina.map((barra, posicion) => (barra.actual ? posicion : -1)).filter((posicion) => posicion >= 0);
      expect(actuales, `lámina ${lamina + 1}`).toEqual([lamina]);
    }
  });

  it('Corte de línea', async () => {
    const nombre = { fuente: fuenteBold, fontSize: 90, maxWidth: 888 };
    expect(await partirEnLineas('Cables y adaptadores', nombre)).toEqual(['Cables', 'y adaptadores']);
    const cables = site.categorias.find((categoria) => categoria.slug === 'cables-y-adaptadores');
    expect(cables?.nombre).toBe('Cables y adaptadores');
    expect(lineasDe(svg, 5, 90)).toEqual(['Cables', 'y adaptadores']);
  });

  it('una palabra de hasta dos letras se une a la siguiente y las de tres no', async () => {
    const cuerpo = { fuente: 'Inter', fontSize: 42, maxWidth: 450 };
    expect(await partirEnLineas('alfa beta gamma de delta', cuerpo)).toEqual(['alfa beta gamma', 'de delta']);
    expect(await partirEnLineas('alfa beta gamma de, delta', cuerpo)).toEqual(['alfa beta gamma', 'de, delta']);
    for (const signo of ['.', ':', ';']) {
      expect(await partirEnLineas(`alfa beta gamma de${signo} delta`, cuerpo)).toEqual(['alfa beta gamma', `de${signo} delta`]);
    }
    expect(await partirEnLineas('alfa beta gamma de la mesa', cuerpo)).toEqual(['alfa beta gamma', 'de la mesa']);
    expect(await partirEnLineas('alfa beta gamma mas delta', cuerpo)).toEqual(['alfa beta gamma mas', 'delta']);
    expect(await partirEnLineas('alfa beta gamma de', cuerpo)).toEqual(['alfa beta gamma de']);
    expect(await partirEnLineas('alfa beta gamma 2. delta', cuerpo)).toEqual(['alfa beta gamma', '2. delta']);
  });

  it('ninguna línea de un bloque de texto, salvo la última, termina en una palabra de una o dos letras', () => {
    const todos = bloques(svg);
    expect(todos.length).toBeGreaterThan(20);
    expect(new Set(todos.map((bloque) => bloque[0].lamina))).toEqual(new Set([0, 1, 2, 3, 4, 5, 6]));
    expect(new Set(todos.flat().map((texto) => texto.tamano))).toEqual(new Set([33, 39, 42, 48, 66, 90, 99, 120]));
    expect(todos.some((bloque) => bloque.length > 1 && bloque[0].tamano === 99)).toBe(true);
    const terminaCorta = todos.flatMap((bloque) =>
      bloque.slice(0, -1).filter((texto) => terminaEnPalabraCorta(texto.contenido)).map((texto) => texto.contenido),
    );
    expect(terminaCorta).toEqual([]);
  });

  it('el corte de línea evita las palabras cortas al final en todos los cuerpos de texto', async () => {
    const texto = 'Cables de carga y de datos para el uso a diario en casa, en la oficina y de viaje con tu notebook o tu celular de siempre';
    for (const fontSize of [33, 39, 42, 48, 66, 90, 99]) {
      for (const fuente of ['Inter', fuenteBold]) {
        const lineas = await partirEnLineas(texto, { fuente, fontSize, maxWidth: 888 });
        expect(lineas.length, `${fontSize}`).toBeGreaterThanOrEqual(fontSize >= 66 ? 3 : 1);
        expect(lineas.join(' ')).toBe(texto);
        expect(lineas.slice(0, -1).filter(terminaEnPalabraCorta), `${fontSize}px`).toEqual([]);
      }
    }
  });

  it('un texto que no cabe en la lámina de compra segura nombra la lámina 7', async () => {
    const sellosDemas = Array.from({ length: 12 }, (_, numero) => `Sello ${numero}`);
    await expect(svgCarrusel({ ...site, sellosConfianza: sellosDemas }, fuenteBold)).rejects.toThrow(/la lámina 7 /);
  });

  it('los siete rasters comprometidos son los que produce el script con los datos del repo', async () => {
    const salida = directorioTemporal('carrusel');
    await mainRedes({ salida });
    for (let numero = 1; numero <= NUMERO_LAMINAS; numero++) {
      const ruta = `marca/redes/carrusel-presentacion-${numero}.png`;
      expect(existsSync(path.join(raiz, ruta)), ruta).toBe(true);
      expect(readFileSync(path.join(raiz, ruta)).equals(readFileSync(path.join(salida, ruta))), ruta).toBe(true);
    }
  }, 180000);
});
