import pytest

from app import app


@pytest.fixture(scope="module")
def resultats(executar_cas):
    return executar_cas("pantalles.test.js")


def test_constants_de_pantalles(resultats):
    assert resultats["pantalles"] == {
        "inici": "INICI",
        "joc": "JOC",
        "pausa": "PAUSA",
        "fi": "FI",
    }


def test_flux_complet_de_pantalles_gs14(resultats):
    assert resultats["flux"] == ["JOC", "PAUSA", "JOC", "FI", "INICI", "JOC"]


def test_els_estats_invalids_no_canvien_la_pantalla(resultats):
    assert resultats["accioInvalida"] == "JOC"


def test_el_boto_seguent_inicia_una_nova_partida(resultats):
    assert resultats["seguentNivell"] == "JOC"


def test_nomes_la_pantalla_de_joc_es_jugable(resultats):
    assert resultats["jugableAInici"] is False
    assert resultats["jugableAJoc"] is True
    assert resultats["jugableAPausa"] is False
    assert resultats["jugableAFi"] is False


def test_la_plantilla_inclou_les_tres_pantalles_i_controls():
    with app.test_client() as client:
        html = client.get("/").get_data(as_text=True)

    identificadors = [
        "pantalla-inici",
        "pantalla-pausa",
        "pantalla-fi",
        "boto-iniciar",
        "boto-reprendre",
        "boto-reiniciar-pausa",
        "boto-inici-pausa",
        "boto-reiniciar-fi",
        "boto-seguent",
        "boto-inici-fi",
        "fi-obres",
        "fi-temps",
        "fi-deteccions",
        "fi-punts",
    ]
    for identificador in identificadors:
        assert f'id="{identificador}"' in html
