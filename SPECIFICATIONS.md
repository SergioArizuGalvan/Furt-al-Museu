# SPECIFICATIONS.md — Sistema Tasks_app (v1.0)

## 1. Visió General
**Furt al Museu** és un joc web 2D d'infiltració amb vista zenital sobre un mapa de caselles en HTML5 Canvas i backend en Flask[cite: 3, 4]. El jugador controla un lladre que ha de recollir les obres d'art d'un museu i arribar a la sortida sense ser atrapat pels vigilants (NPC).

## 2. User Stories (Històries d'Usuari)

### Increment 1: Producte Mínim Viable
- US-01: Com a jugador, vull moure el lladre pel mapa amb les tecles de fletxa o WASD i xocar amb les parets per desplaçar-me per les sales sense travessar murs.
- US-02: Com a jugador, vull recollir totes les obres d'art i arribar a la sortida per guanyar la partida, o perdre si un vigilant em toca.
- US-03: Com a jugador, vull enfrontar-me a vigilants que patrullen una ruta fixa i em persegueixen si em detecten.
- US-04: Com a jugador, vull veure al HUD les obres recollides, el temps transcorregut i la puntuació per fer el seguiment de la partida.

### Increment 2: 
- US-05: Com a jugador, vull que els vigilants sospitin, investiguin la zona i tornin a la seva ruta quan em perden de vista, per poder amagar-me i que el joc sigui més creïble.

- US-06: Com a jugador, vull veure la zona que vigila cada vigilant per planificar el meu recorregut.

- US-07: Com a jugador, vull llançar monedes amb la tecla Espai per distreure els vigilants i obrir-me pas.

- US-08: Com a jugador, vull jugar tres nivells cada cop més difícils per tenir un repte progressiu.

- US-09: Com a jugador, vull que la puntuació premiï la rapidesa i castigui les deteccions per motivar-me a jugar amb sigil.

- US-10: Com a jugador, vull desar la meva puntuació i consultar les deu millors per competir amb altres jugadors.

- US-11: Com a jugador, vull pantalles d'inici, pausa i fi de partida per controlar el ritme del joc.


### Iteració 3
- US-12: Com a jugador, vull veure el rànquing Top 10 a la interfície i escriure el meu nom en guanyar per desar la meva puntuació, sense que em demanin nom en perdre.

## 3. Model de Dades (Mermaid)
```mermaid
stateDiagram-v2
    state "PERSECUCIÓ" as PERSECUCIO

    [*] --> PATRULLA : inici_partida()

    PATRULLA --> PATRULLA : tic [sense_deteccio] / avançar_una_casella_ruta()
    PATRULLA --> PERSECUCIÓ : tic [jugador_detectat] / fixar_objectiu(pos_jugador), comptar_deteccio()
    PATRULLA --> SOSPITA : soroll_moneda [dins_radi_soroll] / fixar_objectiu(punt_impacte)

    PERSECUCIÓ --> PERSECUCIÓ : tic [jugador_detectat] / fixar_objectiu(pos_jugador), perseguir()
    PERSECUCIÓ --> SOSPITA : tic [perd_contacte_visual] / fixar_objectiu(ultima_pos_coneguda)

    SOSPITA --> PERSECUCIÓ : tic [jugador_detectat] / fixar_objectiu(pos_jugador), comptar_deteccio()
    SOSPITA --> SOSPITA : tic [no_arribat_objectiu] / avançar_cap_objectiu()
    SOSPITA --> SOSPITA : soroll_moneda [dins_radi_soroll] / fixar_objectiu(nou_punt_impacte)
    SOSPITA --> CERCA : tic [arribat_objectiu] / iniciar_cerca()

    CERCA --> PERSECUCIÓ : tic [jugador_detectat] / fixar_objectiu(pos_jugador), comptar_deteccio()
    CERCA --> CERCA : tic [queden_passos_cerca] / explorar_zona()
    CERCA --> SOSPITA : soroll_moneda [dins_radi_soroll] / fixar_objectiu(punt_impacte)
    CERCA --> RETORN : tic [cerca_esgotada] / fixar_objectiu(punt_ruta_actual)

    RETORN --> PERSECUCIÓ : tic [jugador_detectat] / fixar_objectiu(pos_jugador), comptar_deteccio()
    RETORN --> RETORN : tic [no_arribat_ruta] / avançar_cap_ruta()
    RETORN --> SOSPITA : soroll_moneda [dins_radi_soroll] / fixar_objectiu(punt_impacte)
    RETORN --> PATRULLA : tic [arribat_ruta] / reprendre_patrulla()

    note right of PERSECUCIO
        En PERSECUCIÓ s'ignora
        el soroll de les monedes.
    end note
```
```mermaid
flowchart TD
    A[Actualització de la partida] --> B{Fora del període de gràcia i un vigilant toca el jugador?}
    B -- Sí --> C[Estat: DERROTA i puntuació 0]
    B -- No --> D{Totes les obres recollides i jugador a la sortida?}
    D -- Sí --> E[Estat: VICTÒRIA i càlcul final al backend]
    E --> G[Pantalla FI amb desglossament, formulari nom i refresc Top 10]
    D -- No --> F[Continua la partida i actualitza HUD provisional]
    C --> H[Pantalla FI sense formulari de rànquing]

```

## 4. Requisits

### Increment 1: Producte Mínim Viable

- RF-01: El sistema ha de permetre al jugador moure el personatge pel mapa de caselles mitjançant les tecles de fletxa o WASD.
- RF-02: Quan el jugador intente desplaçar-se cap a una casella marcada com a paret, el sistema ha d'impedir que travessi la paret i mantenir la posició actual del jugador.
- RF-03: Quan el jugador passe per la casella d'una obra d'art, el sistema ha de registrar la recollida de l'obra.
- RF-04: Quan el jugador haja recollit totes les obres d'art i arribe a la casella de sortida, el sistema ha de determinar la victòria de la partida.
- RF-05: Quan un vigilant entre en contacte amb el jugador, el sistema ha de determinar la derrota de la partida.
- RF-06: El sistema ha d'implementar la lògica dels vigilants amb els estats PATRULLA (ruta fixa) i PERSECUCIÓ (quan el jugador és a prop i en línia de visió) mitjançant funcions pures en JavaScript separades del dibuix en Canvas.
- RF-07: El backend Flask ha de proveir un endpoint per a obtenir la definició del nivell en format JSON (mapa de caselles, obres, sortida i rutes de patrulla) i un endpoint per a calcular la puntuació.
- RF-08: El frontend ha de mostrar en el HUD el nombre d'obres recollides, el temps i la puntuació.
- RF-09: Quan s'inicia o es reinicia una partida, el sistema ha d'evitar que un vigilant provoqui la derrota immediata del jugador durant els primers instants de la partida.

### Increment 2: 

- RF-10: Estats avançats del vigilant
Quan un vigilant detecta un indici o perd el contacte visual amb el jugador durant una partida activa, el sistema ha de gestionar les transicions entre els estats SOSPITA, CERCA, RETORN i la resta d'estats del vigilant.

- RF-11: Visualització del con de visió del vigilant
Durant una partida activa, el sistema ha de dibuixar el con de visió de cada vigilant al tauler per fer visible la seva zona de detecció.

- RF-12: Llançament de moneda i generació de soroll
Quan el jugador prem la tecla Espai durant una partida activa i disposa de monedes disponibles, el sistema ha de llançar una moneda que genera un soroll amb un radi d'abast definit.

- RF-13: Progressió de tres nivells de dificultat creixent
Quan s'inicia o es selecciona un nivell de la partida, el sistema ha de configurar el nivell amb una dificultat creixent entre els tres nivells disponibles.

- RF-14: Bonus per temps en el càlcul de puntuació
Quan es calcula la puntuació d'una partida, el sistema ha d'afegir un bonus en funció del temps restant o de la rapidesa de resolució del nivell.

- RF-15: Penalització per detecció en la puntuació
Quan el jugador és detectat per un vigilant durant una partida, el sistema ha d'aplicar una penalització a la puntuació de la partida per cada detecció registrada.

- RF-16: Persistència i consulta del rànquing Top 10 al backend
Quan finalitza una partida o se sol·licita la classificació, el sistema ha de guardar i retornar al backend el rànquing ordenat de les deu millors puntuacions.

- RF-17: Gestió de pantalles d'inici, pausa i fi de partida
Durant el cicle de vida de l'aplicació, el sistema ha de mostrar i gestionar les pantalles d'inici, pausa i fi de partida segons l'estat de la sessió de joc.

### Iteració 3

- RF-18: Quan una partida acaba en VICTÒRIA, el sistema ha de mostrar a la pantalla FI un formulari per introduir un nom (d'1 a 20 caràcters) i enviar-lo amb la puntuació final a `POST /api/ranking`, bloquejant enviaments duplicats; en cas de DERROTA, el formulari no s'ha de mostrar.
- RF-19: Quan es carrega l'aplicació o es desa una nova entrada al rànquing, el sistema ha de consultar `GET /api/ranking` i mostrar actualitzat a la interfície el panell del Top 10 ordenat de major a menor puntuació.


## 5. Criteris d’acceptació i proves (Gherkin scenarios)

### Increment 1: Producte Mínim Viable

- GS-01: Moviment del jugador i col·lisió amb paret
Atès que el jugador està situat en una casella lliure adjacent a una paret a la dreta quan el jugador prem la fletxa dreta o la tecla D aleshores el jugador no travessa la paret i es manté a la seva casella actual.

- GS-02: Victòria en recollir totes les obres i arribar a la sortida
Atès que el jugador ha recollit totes les obres d'art del nivell i arriba a la casella de sortida quan es comprova la condició de fi de partida aleshores es produeix la victòria i es calcula la puntuació final.

- GS-03: Derrota en ser tocat per un vigilant
Atès que un vigilant entra en contacte amb el jugador quan es comprova la condició de fi de partida aleshores es produeix la derrota.

- GS-04: Transició de vigilant de PATRULLA a PERSECUCIÓ
Atès que un vigilant està en estat PATRULLA seguint la seva ruta fixa quan el jugador entra a prop i en línia de visió del vigilant aleshores el vigilant passa a l'estat PERSECUCIÓ cap al jugador.

- GS-05: Endpoints Flask de nivell i càlcul de puntuació
Atès que existeix el fitxer JSON del nivell i dades de partida per puntuar quan es consulten els endpoints Flask corresponents aleshores el servidor retorna el nivell en JSON i la puntuació calculada.

- GS-06: Inici segur sense derrota immediata
Atès que la partida s'acaba d'iniciar i el jugador encara no s'ha mogut o triga uns instants a actuar quan es comprova l'estat inicial i l'actuació dels vigilants aleshores no es produeix una derrota immediata a l'arrencada i el jugador disposa d'un marge inicial per començar a jugar.

\## Increment 2:

- GS-07: Transició cap a SOSPITA i CERCA davant d'un indici
Atès que un vigilant està en patrulla i rep un indici de presència o un avís de soroll quan es produeix l'indici o el vigilant arriba a la zona d'interès aleshores el vigilant passa a l'estat SOSPITA o CERCA segons correspongui per investigar la zona.

- GS-08: Retorn a la ruta després de CERCA sense trobar el jugador
Atès que un vigilant està en estat CERCA buscant el jugador en una zona quan s'esgota el temps o els passos de cerca sense detectar el jugador aleshores el vigilant passa a l'estat RETORN per tornar a la seva ruta de patrulla.

- GS-09: Con de visió visible al tauler durant la partida
Atès que hi ha vigilants actius en un nivell en curs quan es renderitza el tauler de la partida aleshores es mostra de manera visible el con de visió de cada vigilant reflectint la seva zona de detecció.

- GS-10: Soroll de moneda i atracció de vigilants
Atès que el jugador té monedes disponibles durant una partida activa quan el jugador prem la tecla Espai per llançar una moneda aleshores es genera un soroll al punt d'impacte i els vigilants dins del radi d'abast reaccionen acostant-se cap a la posició del soroll.

- GS-11: Selecció i progressió entre tres nivells de dificultat
Atès que existeixen tres nivells configurats amb dificultat creixent quan el jugador inicia o avança per aquests nivells aleshores el sistema aplica paràmetres més exigents en cada nivell superior.

- GS-12: Càlcul de puntuació amb bonus de temps i penalització per detecció
Atès que una partida es completa amb un temps restant i un nombre determinat de deteccions quan es calcula la puntuació final aleshores se suma el bonus associat al temps i es resta la penalització corresponent a cada detecció registrada.

- GS-13: Guardat i consulta de les deu millors puntuacions al backend
Atès que s'ha registrat puntuació de partides finalitzades al servidor quan se sol·licita el rànquing al backend aleshores el sistema retorna fins a deu entrades ordenades de major a menor puntuació.

- GS-14: Transició entre pantalles d'inici, pausa i fi de partida
Atès que l'aplicació es troba en un estat determinat del cicle de partida quan s'inicia el joc, es pausa o s'arriba a la condició de fi de partida aleshores el sistema mostra la pantalla corresponent d'inici, pausa o fi de partida.


### Iteració 3

- GS-15: Desar el nom al rànquing en VICTÒRIA sense duplicats
Atès que la partida ha finalitzat en VICTÒRIA i es mostra la pantalla FI amb la puntuació final quan el jugador escriu un nom vàlid (d'1 a 20 caràcters) i prem el botó de desar aleshores s'envia l'entrada a `POST /api/ranking` i es desactiva el formulari per evitar enviaments repetits.

- GS-16: Sense formulari de rànquing en cas de DERROTA
Atès que la partida ha finalitzat en DERROTA quan es mostra la pantalla FI aleshores el formulari per introduir el nom i desar la puntuació al rànquing no és visible.

- GS-17: Visualització i refresc del panell Top 10 a la interfície
Atès que existeixen puntuacions registrades al backend quan es carrega la pàgina o es desa una nova puntuació des de la pantalla FI aleshores el panell Top 10 de la interfície mostra fins a 10 entrades ordenades de major a menor puntuació amb posició, nom i punts.