# Claude Mascot v2: todos los detalles

*[Portada](README.md) | [In English](README.en.md)*

La gatita del widget «Gatita pixel», viva encima de la barra de prompts de Claude Code.
Usa los sprites del widget. Las poses de la laptop y de la tabla están compuestas con piezas de
esos mismos, y la caminata de perfil (20 cuadros) está adaptada de una lámina de referencia al
mismo píxel y paleta.

- En los ratos libres pasea por la banda y hace cosas por su cuenta; tras cinco minutos sin
  actividad se duerme. Mientras Claude o sus agentes trabajan, no camina.
- Teclea en su laptop mientras escribes, y cuando Claude edita o ejecuta comandos. Saca la
  tablet cuando Claude lee o busca, piensa mientras piensa y celebra al terminar.
- Avisa cuando hay un permiso o una pregunta pendientes.
- Cuando Claude lanza agentes se divide: una copia por agente, que hace lo que hace el suyo y se
  junta con ella al terminar. Con ultracode (los agentes de un workflow) lo dice y salen
  estrellas. Dibuja hasta ocho copias, según el ancho, y al lado pone cuántos agentes hay.
- Mientras quede algo en marcha, también de fondo, no se duerme; de esas tareas solo mira si
  queda alguna. Con agentes, si no tiene otra cosa que hacer, los administra con su tabla de
  pendientes y, a ratos, planea, anota, revisa o los anima.
- Dividida, cada una lleva a los pies un letrero con lo que hace. Si son tantas que no caben, se
  juntan más y se quitan los letreros. Al pasar el ratón por una sale su tarea y lo que hace.
- El botón de la derecha le da un mimo y lleva la cuenta.
- `/gatita` la esconde o la devuelve. También: `completa`, `asomada`, `quieta`, `animada`,
  `camina`, `mimo`, `divide 5` para verla dividirse sin lanzar agentes, y `ultra` para ver la
  línea de ultracode.

## Dos variantes: español e inglés

Habla español de entrada. Con `/gatita english` pasa al inglés entera (lo que dice, los letreros, el
botón y la ayuda) y con `/gatita español` vuelve. Se acuerda para las próximas sesiones. Las órdenes
valen en los dos idiomas: `hidden` es `oculta`.

## La línea de ultracode

En la app, una línea morada de píxeles recorre el contorno de la banda, por detrás de la gatita,
mientras ultracode está encendido o en uso:

- con el modo ultracode encendido en la sesión, hasta que se apaga;
- con la palabra «ultracode» en un mensaje, hasta que acaba ese turno;
- mientras Claude usa la herramienta `Workflow` o trabajan los agentes de un workflow (también en
  la demostración de `divide`).

`/gatita ultra` la enseña doce segundos sin usar ultracode. Si está puesta la quita, salvo que
trabajen los agentes de un workflow. Con `quieta` no se mueve.

Para saberlo mira cuatro cosas, y ninguna sale de aquí:

- El tipo de cada nota que Claude Code añade a la conversación por su cuenta, y si es de un agente.
  Le importan tres: `ultra_effort_enter`, `ultra_effort_exit` y `workflow_keyword_request`. Esas
  notas llegan con su contenido, que no lee ni guarda.
- El ajuste `ultracode`: al arrancar, al empezar un turno, al ponerte a escribir, al cambiar de
  sesión y cada vez que la app relee los ajustes. De los demás ajustes no usa ninguno.
- Lo que responde `/effort` y, si no responde nada, lo que se le pidió.
- Que empieza y acaba la herramienta `Workflow`, y qué agentes son de un workflow.

Si el modo se enciende o se apaga por otro camino, la línea cambia con el siguiente mensaje.

## Lo que sabe

Sabe que se pulsó una tecla, qué agentes hay y qué herramienta usa cada uno. Enseña también la
descripción corta que Claude le puso a la tarea de cada agente, que ni se guarda ni se envía. No lee
lo que se escribe ni la conversación, y no envía nada: solo guarda la cuenta de mimos y las
preferencias.
