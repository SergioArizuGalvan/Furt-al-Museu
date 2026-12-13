# AGENTS.md — Directives per a OpenCode

## Entorn i Stack Tècnic
- Backend: Python 3.11+ amb **Flask** (sense base de dades SQLite).
- Frontend: **HTML5 Canvas**, **JavaScript vanilla (ES6, mòduls)** i **CSS pur**, amb bucle de joc basat en `requestAnimationFrame`.
- Persistència: Fitxers JSON per als nivells (`data/levels/`) i fitxer JSON per al rànquing Top 10 gestionat pel backend Flask.
- Proves i IA: `pytest` / `pytest-flask` i **OpenCode** (model `BigPickle`).
- Ubicació de fitxers (sense deixar fitxers solts a l'arrel):
  - Arrel: `app.py`, `requirements.txt`, `AGENTS.md`, `SPECIFICATIONS.md`, `TASKS.md` (i `repositori.txt` / `instruccions.txt` quan pertoqui).
  - Dades: `data/levels/level_1.json`.
  - Frontend: `templates/index.html`, `static/css/styles.css` i mòduls ES6 a `static/js/` (`main.js`, `map.js`, `player.js`, `npc.js`, `hud.js`).
  - Proves: `tests/test_api.py`.

## Arquitectura i Separació de Responsabilitats
- La lògica dels vigilants (NPC) i les transicions de la màquina d'estats (`PATRULLA`, `SOSPITA`, `PERSECUCIÓ`, `CERCA`, `RETORN`) s'han d'implementar en **funcions pures en JavaScript**, totalment separades del codi de dibuix (`Canvas`) i de la gestió del bucle principal.
- El backend Flask serveix l'aplicació web, proveeix els endpoints per obtenir/validar nivells, calcular puntuacions i gestionar el rànquing Top 10.

## Comandes de Desenvolupament
- Instal·lar dependències: `pip install -r requirements.txt`
- Executar aplicació Flask: `python3 app.py`
- Executar tots els tests: `python3 -m pytest`
- Executar un fitxer de test concret: `python3 -m pytest tests/test_api.py`

## Convencions de Codi
- Python: seguint **PEP8**.
- JavaScript: mòduls ES6 (`import` / `export`), funcions pures fàcilment testejables sempre que sigui possible.
- Idioma del codi, comentaris, identificadors de domini i textos d'interfície: **Català**.

## Regles de Gestió de Tasques (`TASKS.md`)
1. Llegeix `TASKS.md` i identifica la següent tasca amb estat `[ ]`.
2. Canvia l'estat de la tasca actual a `[/]` abans d'iniciar la codificació.
3. Executa ÚNICAMENT una sola tasca per torn.
4. Verifica que el codi compleixi els requisits i escenaris Gherkin de `SPECIFICATIONS.md`.
5. Quan estigui completada i verificada, canvia l'estat a `[x]`.
6. Atura't i demana confirmació a l'usuari abans de passar a la següent tasca.

## Restriccions de Desenvolupament
- **Prohibit** utilitzar motors o llibreries externes de joc/UI en JS (res de Phaser, p5.js, jQuery, etc.) ni frameworks CSS (res de Bootstrap, Tailwind, etc.).
- **Prohibit** afegir dependències noves a `requirements.txt` sense justificar-ho i validar-ho prèviament.
- No modifiquis fitxers fora de l'abast de la tasca activa sense motiu justificat.

