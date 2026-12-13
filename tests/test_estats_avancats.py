import pytest


@pytest.fixture(scope="module")
def resultats(executar_cas):
    return executar_cas("estats_avancats.test.js")


def test_indici_activa_sospita_gs07(resultats):
    assert resultats["estatAmbIndici"] == "SOSPITA"
    assert resultats["posicioSospita"] == {"x": 1, "y": 2}


def test_arribada_a_la_zona_inicia_cerqueda_gs07(resultats):
    assert resultats["estatCerqueda"] == "CERCA"


def test_cerqueda_esgotada_passa_a_retorn_gs08(resultats):
    assert resultats["estatRetorn"] == "RETORN"
    assert resultats["objectiuRetorn"] == {"x": 1, "y": 1}


def test_retorn_arriba_a_la_ruta_i_repren_patrulla(resultats):
    assert resultats["estatDespresRetorn"] == "PATRULLA"
    assert resultats["posicioDespresRetorn"] == {"x": 1, "y": 1}


def test_perdua_del_jugador_durant_persecucio(resultats):
    assert resultats["estatPerdua"] == "SOSPITA"
    assert resultats["objectiuPerdua"] == {"x": 5, "y": 1}


def test_cerca_i_retorn_poden_detectar_el_jugador(resultats):
    assert resultats["estatCercaDetecta"] == "PERSECUCIÓ"
    assert resultats["estatRetornDetecta"] == "PERSECUCIÓ"


def test_constants_dels_estats_avancats(resultats):
    assert resultats["constants"] == {
        "patrulla": "PATRULLA",
        "sospita": "SOSPITA",
        "persecucio": "PERSECUCIÓ",
        "cerca": "CERCA",
        "retorn": "RETORN",
    }
