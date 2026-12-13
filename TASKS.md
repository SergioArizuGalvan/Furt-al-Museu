\# TASKS.md - Furt al Museu (Increment 1 - MVP)



\## Increment 1: Producte Mínim Viable

Objectiu: Disposar d'un nivell jugable amb moviment i col·lisions, obres i sortida, 2 vigilants en PATRULLA i PERSECUCIÓ, condicions de victòria i derrota, HUD amb obres, temps i punts, i endpoints Flask de nivell i càlcul de puntuació.



\### Tasques d'Execució:

\- \[x] Tasca 1.1: Crear estructura de directoris (`templates/`, `static/js/`, `static/css/`, `data/levels/`, `tests/`), `app.py` i fitxer JSON del nivell 1 inicial. (Requisits RF-07)
\- \[x] Tasca 1.2: Implementar endpoints de Flask per obtenir el JSON del nivell i calcular la puntuació. (Requisits RF-07, escenari GS-05)
\- \[x] Tasca 1.3: Implementar lògica pura del mapa, moviment del jugador (fletxes/WASD) i col·lisions contra parets en mòduls JS. (Requisits RF-01 i RF-02, escenari GS-01)
\- \[x] Tasca 1.4: Implementar recollida d'obres d'art, casella de sortida i condicions de victòria i derrota per contacte amb vigilant. (Requisits RF-03, RF-04 i RF-05, escenaris GS-02 i GS-03)
\- \[x] Tasca 1.5: Implementar lògica pura dels 2 vigilants (PATRULLA i PERSECUCIÓ) i bucle principal amb `requestAnimationFrame` i dibuix en HTML5 Canvas. (Requisits RF-05 i RF-06, escenaris GS-03 i GS-04)
\- \[x] Tasca 1.6: Implementar HUD (obres, temps i punts) amb CSS pur i tests amb `pytest` per als endpoints de nivell i càlcul de puntuació. (Requisits RF-07 i RF-08, escenari GS-05)

\- \[x] Tasca 1.7: Crear fitxers de proves a `tests/` amb `pytest` per verificar la lògica pura del joc (moviment i col·lisions, recollida d'obres, victòria/derrota i estats PATRULLA/PERSECUCIÓ dels vigilants) i deixar la suite preparada per executar amb `python3 -m pytest`. (Requisits RF-01, RF-02, RF-03, RF-04, RF-05 i RF-06, escenaris GS-01, GS-02, GS-03 i GS-04)

\- \[x] Tasca 1.8: Garantir la seguretat a l'inici de la partida per evitar la derrota immediata per despiste inicial i afegir proves amb `pytest`. (RF-09, GS-06)

\## Increment 2:

Objectiu: Ampliar el joc amb els estats SOSPITA, CERCA i RETORN del vigilant i el seu con de visió visible, el llançament de monedes (Espai) amb soroll que atrau vigilants, 3 nivells de dificultat creixent, puntuació amb bonus per temps i penalització per detecció, rànquing Top 10 guardat al backend i pantalles d'inici, pausa i fi de partida.


\- \[x] Tasca 2.1: Implementar els estats `SOSPITA`, `CERCA` i `RETORN` del vigilant i les seves transicions amb proves a `pytest`. (RF-10, GS-07, GS-08)
\- \[x] Tasca 2.2: Dibuixar el con de visió visible de cada vigilant al tauler durant la partida i afegir proves. (RF-11, GS-09)
\- \[x] Tasca 2.3: Implementar el llançament de monedes amb la tecla `Espai`, l'ona de soroll i l'atracció dels vigilants dins del radi amb proves a `pytest`. (RF-12, GS-10)
\- \[ ] Tasca 2.4: Configurar i carregar tres nivells de dificultat creixent i verificar-ne la progressió amb proves. (RF-13, GS-11)
\- \[ ] Tasca 2.5: Actualitzar el càlcul de puntuació amb bonus per temps i penalització per cada detecció amb proves a `pytest`. (RF-14, RF-15, GS-12)
\- \[ ] Tasca 2.6: Implementar la persistència i la consulta del rànquing Top 10 al backend Flask amb proves a `pytest`. (RF-16, GS-13)
\- \[ ] Tasca 2.7: Implementar les pantalles d'inici, pausa i fi de partida segons l'estat de la sessió i verificar el flux complet. (RF-17, GS-14)
