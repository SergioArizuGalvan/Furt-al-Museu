import pytest


@pytest.fixture(scope="module")
def resultats(executar_cas):
    return executar_cas("monedes.test.js")


def test_configuracio_de_monedes_i_soroll(resultats):
    assert resultats["monedesInicials"] == 3
    assert resultats["radiSoroll"] == 4


def test_punt_dimpacte_amb_direccio_i_murs(resultats):
    assert resultats["impacteDreta"] == {"x": 5, "y": 2}
    assert resultats["impacteAmbMur"] == {"x": 2, "y": 1}
    assert resultats["impacteBloquejat"] == {"x": 1, "y": 1}


def test_llancament_consum_moneda_i_genera_soroll(resultats):
    assert resultats["llancament"]["monedesDisponibles"] == 2
    assert resultats["llancament"]["soroll"] == {
        "x": 5,
        "y": 2,
        "radi": 4,
        "inici": 1000,
        "duracio": 3000,
    }
    assert resultats["senseMonedes"] is None


def test_durada_del_soroll(resultats):
    assert resultats["sorollActiuDins"] is True
    assert resultats["sorollActiuLimit"] is True
    assert resultats["sorollExpirat"] is False


def test_atraccio_dels_vigilants_dins_del_radi_gs10(resultats):
    assert resultats["atrets"] == ["vigilant_1"]
    assert resultats["aplicat"]["proper"] == {
        "estat": "SOSPITA",
        "objectiu": {"x": 5, "y": 2},
    }
    assert resultats["aplicat"]["llunya"] == {"estat": "PATRULLA"}


def test_el_vigilant_atret_sacosta_al_soroll(resultats):
    assert resultats["posicioAproximacio"] == {"x": 3, "y": 2}


def test_ona_de_soroll_dibuixada(resultats):
    assert resultats["ona"]["radi"] == 25
    assert resultats["ona"]["arc"] == {
        "tipus": "arc",
        "x": 55,
        "y": 25,
        "radi": 25,
    }
    assert resultats["ona"]["primeraCrida"] == "save"
    assert resultats["ona"]["ultimaCrida"] == "restore"
    assert resultats["radiSenseSoroll"] == 0
