# SPECIFICATIONS.md — Sistema Tasks_app (v1.0)

## 1. Visió General
**Furt al Museu** és un joc web 2D d'infiltració amb vista zenital sobre un mapa de caselles en HTML5 Canvas i backend en Flask[cite: 3, 4]. El jugador controla un lladre que ha de recollir les obres d'art d'un museu i arribar a la sortida sense ser atrapat pels vigilants (NPC).

## 2. User Stories (Històries d'Usuari)
- US-01: Com a jugador, vull moure el lladre pel mapa amb les tecles de fletxa o WASD i xocar amb les parets per desplaçar-me per les sales sense travessar murs.
- US-02: Com a jugador, vull recollir totes les obres d'art i arribar a la sortida per guanyar la partida, o perdre si un vigilant em toca.
- US-03: Com a jugador, vull enfrontar-me a vigilants que patrullen una ruta fixa i em persegueixen si em detecten.
- US-04: Com a jugador, vull veure al HUD les obres recollides, el temps transcorregut i la puntuació per fer el seguiment de la partida.

## 3. Model de Dades (Mermaid)
```mermaid
  stateDiagram-v2
      [*] --> PATRULLA

      PATRULLA --> PERSECUCIÓ : jugador_detectat() [jugador_a_prop_i_linia_visio] / fixar_objectiu(pos_jugador)
      PERSECUCIÓ --> PATRULLA : perd_jugador() [fora_abast_o_sense_linia_visio] / tornar_ruta_patrulla()
      PERSECUCIÓ --> PERSECUCIÓ : actualitzar_objectiu() [jugador_a_prop_i_linia_visio] / perseguir_posicio(pos_jugador)
      PERSECUCIÓ --> PATRULLA : contacte_jugador() [jugador_en_mateixa_casella_o_rang] / activar_derrota()


flowchart TD
    A[Actualització de la partida] --> B{Un vigilant toca el jugador?}
    B -- Sí --> C[Estat: DERROTA]
    B -- No --> D{Totes les obres recollides i jugador a la sortida?}
    D -- Sí --> E[Estat: VICTÒRIA i càlcul de puntuació]
    D -- No --> F[Continua la partida i actualitza HUD]

```

## 4. Requisits
- RF-01: El sistema ha de permetre al jugador moure el personatge pel mapa de caselles mitjançant les tecles de fletxa o WASD.
- RF-02: Quan el jugador intente desplaçar-se cap a una casella marcada com a paret, el sistema ha d'impedir que travessi la paret i mantenir la posició actual del jugador.
- RF-03: Quan el jugador passe per la casella d'una obra d'art, el sistema ha de registrar la recollida de l'obra.
- RF-04: Quan el jugador haja recollit totes les obres d'art i arribe a la casella de sortida, el sistema ha de determinar la victòria de la partida.
- RF-05: Quan un vigilant entre en contacte amb el jugador, el sistema ha de determinar la derrota de la partida.
- RF-06: El sistema ha d'implementar la lògica dels vigilants amb els estats PATRULLA (ruta fixa) i PERSECUCIÓ (quan el jugador és a prop i en línia de visió) mitjançant funcions pures en JavaScript separades del dibuix en Canvas.
- RF-07: El backend Flask ha de proveir un endpoint per a obtenir la definició del nivell en format JSON (mapa de caselles, obres, sortida i rutes de patrulla) i un endpoint per a calcular la puntuació.
- RF-08: El frontend ha de mostrar en el HUD el nombre d'obres recollides, el temps i la puntuació.
- RF-09: Quan s'inicia o es reinicia una partida, el sistema ha d'evitar que un vigilant provoqui la derrota immediata del jugador durant els primers instants de la partida.

## 5. Criteris d’acceptació i proves (Gherkin scenarios)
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
Atès que la partida s'acaba d'iniciar o reiniciar i el jugador encara no s'ha mogut o triga uns instants a actuar quan es comprova l'estat inicial i l'actuació dels vigilants aleshores no es produeix una derrota immediata a l'arrencada i el jugador disposa d'un marge inicial per començar a jugar.