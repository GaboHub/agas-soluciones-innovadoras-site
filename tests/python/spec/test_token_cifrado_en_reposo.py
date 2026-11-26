import base64
import os

import pytest
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

pytestmark = [pytest.mark.spec("barrido", "Token cifrado en reposo")]

VARIABLE = "AGAS_ML_TOKEN_CIPHER_KEY"
TOKEN = "APP_USR-1234567890-abcdef-0123"
CLAVE = base64.b64encode(bytes(range(32))).decode()
OTRA_CLAVE = base64.b64encode(bytes(range(1, 33))).decode()
CLAVE_CRUDA = str(bytes(range(32)))
CLAVE_16 = base64.b64encode(bytes(range(16))).decode()
CLAVE_24 = base64.b64encode(bytes(range(24))).decode()
CLAVE_33 = base64.b64encode(bytes(range(33))).decode()
MOTIVO_AUSENTE = "is required"
MOTIVO_MAL_FORMADA = "must be valid base64"
MOTIVO_DESCIFRADO = "could not be decrypted"


def cifrar(token, clave_base64):
    nonce = os.urandom(12)
    cifrado = AESGCM(base64.b64decode(clave_base64)).encrypt(nonce, token.encode(), None)
    cuerpo = nonce + cifrado
    assert len(cuerpo) % 3 != 0
    return "enc:v1:" + base64.urlsafe_b64encode(cuerpo).decode().rstrip("=")


def correr_con_token(esc, monkeypatch, guardado, clave):
    esc.cuenta["access_token"] = guardado
    if clave is None:
        monkeypatch.delenv(VARIABLE, raising=False)
    else:
        monkeypatch.setenv(VARIABLE, clave)
    esc.correr()


def sin_secretos(capsys, mensaje, *secretos):
    capturado = capsys.readouterr()
    volcado = mensaje + capturado.out + capturado.err
    for secreto in secretos:
        assert not secreto or secreto not in volcado


def terminar_con_token(esc, monkeypatch, capsys, guardado, clave, motivo, *secretos):
    with pytest.raises(SystemExit) as salida:
        correr_con_token(esc, monkeypatch, guardado, clave)
    assert not esc.salida.exists()
    mensaje = str(salida.value)
    assert VARIABLE in mensaje
    assert motivo in mensaje
    sin_secretos(capsys, mensaje, CLAVE, CLAVE_CRUDA, clave, guardado, guardado.removeprefix("enc:v1:"), TOKEN, *secretos)


def test_token_cifrado_con_la_clave_correcta(esc, monkeypatch, capsys):
    guardado = cifrar(TOKEN, CLAVE)

    correr_con_token(esc, monkeypatch, guardado, CLAVE)

    assert set(esc.autorizaciones) == {f"Bearer {TOKEN}"}
    sin_secretos(capsys, "", CLAVE, CLAVE_CRUDA, guardado, guardado.removeprefix("enc:v1:"), TOKEN)


@pytest.mark.parametrize("clave", [None, OTRA_CLAVE])
def test_token_sin_prefijo(esc, monkeypatch, clave):
    correr_con_token(esc, monkeypatch, "tok-sin-cifrar", clave)

    assert set(esc.autorizaciones) == {"Bearer tok-sin-cifrar"}


@pytest.mark.parametrize("clave", [None, ""])
def test_clave_ausente(esc, monkeypatch, capsys, clave):
    terminar_con_token(esc, monkeypatch, capsys, cifrar(TOKEN, CLAVE), clave, MOTIVO_AUSENTE)


@pytest.mark.parametrize(
    "clave",
    [
        "no es base64!",
        CLAVE[:20] + "!" + CLAVE[20:],
        CLAVE_16,
        CLAVE_24,
        CLAVE_33,
    ],
)
def test_clave_mal_formada(esc, monkeypatch, capsys, clave):
    guardado = cifrar(TOKEN, clave) if clave in (CLAVE_16, CLAVE_24) else cifrar(TOKEN, CLAVE)

    terminar_con_token(esc, monkeypatch, capsys, guardado, clave, MOTIVO_MAL_FORMADA)


def corrupto():
    guardado = cifrar(TOKEN, CLAVE)
    return guardado[:-4] + ("AAAA" if guardado[-4:] != "AAAA" else "BBBB")


def con_caracter_ajeno(caracter):
    guardado = cifrar(TOKEN, CLAVE)
    return guardado[:20] + caracter * 4 + guardado[20:]


def con_bits_sobrantes():
    guardado = cifrar(TOKEN, CLAVE)
    alfabeto = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"
    return guardado[:-1] + alfabeto[alfabeto.index(guardado[-1]) ^ 1]


def con_alfabeto_estandar(urlsafe, estandar):
    while True:
        guardado = cifrar(TOKEN, CLAVE)
        cuerpo = guardado.removeprefix("enc:v1:")
        if urlsafe in cuerpo and estandar not in cuerpo:
            return "enc:v1:" + cuerpo.replace(urlsafe, estandar)


def con_relleno_explicito():
    guardado = cifrar(TOKEN, CLAVE)
    return guardado + "=" * (-len(guardado.removeprefix("enc:v1:")) % 4)


@pytest.mark.parametrize(
    "guardado",
    [
        cifrar(TOKEN, OTRA_CLAVE),
        corrupto(),
        "enc:v1:",
        "enc:v1:AAAA",
        "enc:v1:" + "!" * 40,
        con_caracter_ajeno("!"),
        con_caracter_ajeno("\n"),
        con_caracter_ajeno(" "),
        con_caracter_ajeno("."),
        con_caracter_ajeno("\t"),
        con_bits_sobrantes(),
        con_alfabeto_estandar("-", "+"),
        con_alfabeto_estandar("_", "/"),
        con_relleno_explicito(),
    ],
)
def test_descifrado_fallido(esc, monkeypatch, capsys, guardado):
    terminar_con_token(esc, monkeypatch, capsys, guardado, CLAVE, MOTIVO_DESCIFRADO)
