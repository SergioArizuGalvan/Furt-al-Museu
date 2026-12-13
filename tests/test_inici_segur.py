import pytest


@pytest.fixture(scope="module")
def resultats(executar_cas):
    return executar_cas("inici_segur.test.js")


def test_durada_del_periode_de_gracia(resultats):
    assert resultats["durada"] == 2000


def test_gracia_activa_durant_els_primers_instants(resultats):
    assert resultats["graciaActivaInici"] is True
    assert resultats["graciaActivaJustAbans"] is True


def test_gracia_finalitza_en_arribar_a_la_durada(resultats):
    assert resultats["graciaAcabada"] is False
    assert resultats["senseIniciValid"] is False


def test_no_hi_ha_derrota_durant_la_gracia_gs06(resultats):
    assert resultats["derrotaAmbGracia"] == "JUGANT"


def test_derrota_torna_quan_acaba_la_gracia(resultats):
    assert resultats["derrotaSenseGracia"] == "DERROTA"
    assert resultats["derrotaPerDefecte"] == "DERROTA"


def test_la_gracia_no_bloqueja_la_victoria(resultats):
    assert resultats["victoriaDurantGracia"] == "VICTORIA"
