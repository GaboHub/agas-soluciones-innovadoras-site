import pytest
import requests

from arnes_barrido import Respuesta, fila_listing

pytestmark = [pytest.mark.spec("barrido", "Reintentos con backoff")]

URL = "https://api.mercadolibre.com/items/MLA1"


def reseñas_ok():
    return Respuesta(
        200,
        {
            "paging": {"total": 1, "total_pageable": 1, "reviews_with_comment": 0},
            "rating_average": 5,
            "reviews": [{"rate": 5, "title": "ok"}],
        },
    )


def pedir(esc, *secuencia):
    esc.responder("/items/MLA1", *secuencia)
    return esc.modulo.get_with_retry(requests.Session(), URL)


@pytest.mark.parametrize("estado", [429, 503])
def test_retry_after_respetado(esc, estado):
    respuesta = pedir(esc, Respuesta(estado, {}, {"Retry-After": "90"}), Respuesta(200, {}))

    assert respuesta.status_code == 200
    assert esc.esperas == [90]


def test_excepciones_seguidas(esc):
    with pytest.raises(RuntimeError, match="failed after 3 attempts"):
        pedir(esc, requests.ConnectionError("sin red"))

    assert len(esc.llamadas) == 3


def test_espera_exponencial_con_jitter(esc, monkeypatch):
    monkeypatch.setattr(esc.modulo.random, "uniform", lambda bajo, alto: alto)

    pedir(esc, Respuesta(503, {}), Respuesta(503, {}), Respuesta(200, {}))

    assert esc.esperas == pytest.approx([0.3 * 1 + 0.3, 0.3 * 2 + 0.3])


def test_intentos_agotados_devuelven_la_ultima_respuesta(esc):
    respuesta = pedir(esc, Respuesta(500, {}), Respuesta(502, {}), Respuesta(504, {}))

    assert respuesta.status_code == 504
    assert len(esc.llamadas) == 3
    assert len(esc.esperas) == 2


@pytest.mark.parametrize("estado", [429, 500, 502, 503, 504])
def test_estados_reintentables(esc, estado):
    respuesta = pedir(esc, Respuesta(estado, {}), Respuesta(200, {}))

    assert respuesta.status_code == 200
    assert len(esc.llamadas) == 2


def test_estado_no_reintentable_no_reintenta(esc):
    respuesta = pedir(esc, Respuesta(404, {}), Respuesta(200, {}))

    assert respuesta.status_code == 404
    assert len(esc.llamadas) == 1
    assert esc.esperas == []


def test_una_excepcion_seguida_de_exito_se_recupera(esc):
    respuesta = pedir(esc, requests.ConnectionError("sin red"), Respuesta(200, {}))

    assert respuesta.status_code == 200
    assert len(esc.llamadas) == 2


def llamadas_a(esc, ruta):
    return [llamada for llamada in esc.llamadas if llamada[0] == ruta]


def test_limite_de_tasa_que_cede(esc, capsys):
    esc.listings = [fila_listing(1, "MLA1")]
    esc.responder("/reviews/item/MLA1", *[Respuesta(429, {})] * 5, reseñas_ok())

    esc.correr()

    assert len(llamadas_a(esc, "/reviews/item/MLA1")) == 6
    assert len(esc.esperas) == 5
    for espera, minimo in zip(esc.esperas, [2, 4, 8, 16, 32]):
        assert minimo <= espera <= minimo + 1
    assert "Sin datos de reviews." not in esc.publicacion("MLA1-titulo-mla1")
    assert "Errores: 0" in capsys.readouterr().out


def test_limite_de_tasa_persistente(esc, capsys):
    esc.listings = [fila_listing(1, "MLA1")]
    esc.responder("/reviews/item/MLA1", Respuesta(429, {}))

    esc.correr()

    assert len(llamadas_a(esc, "/reviews/item/MLA1")) == 6
    assert len(esc.esperas) == 5
    resumen = capsys.readouterr().out
    assert "Errores: 1" in resumen
    assert "    - MLA1: GET reviews for MLA1 returned HTTP 429" in resumen


def test_espera_de_limite_de_tasa_con_jitter(esc, monkeypatch):
    monkeypatch.setattr(esc.modulo.random, "uniform", lambda bajo, alto: alto)

    pedir(esc, Respuesta(429, {}), Respuesta(429, {}), Respuesta(200, {}))

    assert esc.esperas == pytest.approx([2 * 1 + 1, 2 * 2 + 1])


def test_el_tope_lo_fija_el_ultimo_intento(esc):
    respuesta = pedir(esc, Respuesta(429, {}), Respuesta(429, {}), Respuesta(503, {}))

    assert respuesta.status_code == 503
    assert len(esc.llamadas) == 3

    esc.llamadas.clear()
    respuesta = pedir(
        esc, Respuesta(503, {}), Respuesta(503, {}), *[Respuesta(429, {})] * 3, Respuesta(200, {})
    )

    assert respuesta.status_code == 200
    assert len(esc.llamadas) == 6


def test_la_base_la_fija_el_ultimo_intento(esc, monkeypatch):
    monkeypatch.setattr(esc.modulo.random, "uniform", lambda bajo, alto: 0)

    pedir(esc, Respuesta(503, {}), Respuesta(429, {}), Respuesta(429, {}), Respuesta(200, {}))

    assert esc.esperas == pytest.approx([0.3, 4, 8])

    esc.esperas.clear()
    pedir(esc, Respuesta(429, {}), Respuesta(503, {}), Respuesta(200, {}))

    assert esc.esperas == pytest.approx([2, 0.6])


def test_una_excepcion_final_devuelve_la_ultima_respuesta_recibida(esc):
    ultimo_429 = Respuesta(429, {}, {"X": "ultimo"})

    respuesta = pedir(
        esc, Respuesta(429, {}), Respuesta(429, {}), ultimo_429, requests.ConnectionError("sin red")
    )

    assert respuesta is ultimo_429
    assert len(esc.llamadas) == 4


def test_excepciones_tras_un_503_devuelven_ese_503(esc):
    ultimo_503 = Respuesta(503, {})

    respuesta = pedir(esc, ultimo_503, requests.ConnectionError("sin red"))

    assert respuesta is ultimo_503
    assert len(esc.llamadas) == 3


def test_una_excepcion_inicial_y_cinco_429_agotan_en_seis(esc):
    respuesta = pedir(
        esc, requests.ConnectionError("sin red"), *[Respuesta(429, {})] * 5, Respuesta(200, {})
    )

    assert respuesta.status_code == 429
    assert len(esc.llamadas) == 6
