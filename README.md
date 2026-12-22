<h1 align="center">Claude Mascot v2</h1>

<p align="center"><b>English</b> | <a href="#spanish">Español</a></p>

<p align="center">
  <img src="docs/img/portada.en.svg" width="800" alt="The cat girl above a prompt bar. She types while a message is written, thinks, reads, edits, splits into three when Claude launches two agents, makes a heart when it is done and goes for a walk.">
</p>

A pixel cat girl who lives above your Claude Code prompt bar and acts out what Claude is doing.
She types when you type, reads when Claude reads, and splits into copies when Claude launches agents.

## Install

In Claude Code 2.1.275 or later:

```
/plugin install mascot-v2 --marketplace Zourian/claude-mascot-v2
```

Then run `/reload-plugins`, or start a new session. She speaks Spanish at first. Type
`/gatita english` and she switches, for your next sessions too.

## What she does

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/img/teclea.en.svg" width="384" alt="Typing on her laptop. She says: Tap, tap, tap…"><br><b>You type</b><br>She types along on her laptop. She does it too when Claude edits or runs commands.</td>
    <td width="50%" valign="top"><img src="docs/img/piensa.svg" width="384" alt="Hand on her chin, with a thought bubble"><br><b>Claude thinks</b><br>So does she.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/img/lee.en.svg" width="384" alt="Holding a tablet. She says: Reading files"><br><b>Claude reads or searches</b><br>She takes out her tablet. She also uses it to tell you a permission or a question is waiting.</td>
    <td valign="top"><img src="docs/img/listo.en.svg" width="384" alt="Making a heart with her hands. She says: Done!"><br><b>Claude finishes</b><br>She celebrates. If something went wrong, she tells you.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/img/mimo.en.svg" width="384" alt="Hands on her cheeks, blushing, next to the Pet button. She says: Aw, nya~!"><br><b>You pet her</b><br>The button on the right does it, and she keeps count.</td>
    <td valign="top"><img src="docs/img/duerme.svg" width="384" alt="Asleep, hugging a pillow, under the stars"><br><b>Nothing is going on</b><br>She strolls around, and after five quiet minutes she falls asleep.</td>
  </tr>
</table>

## When Claude launches agents

<p align="center">
  <img src="docs/img/agentes.en.svg" width="800" alt="Five cat girls in a row. The middle one manages with a checklist, and the others have signs saying Running, Reading, Editing and Thinking.">
</p>

She splits: one copy per agent, doing what that agent does, with a sign at her feet. Hover over a
copy to see its task. When the agent ends, its copy joins her again. She draws up to eight, depending
on the width.

## With ultracode

<p align="center">
  <img src="docs/img/ultracode.svg" width="800" alt="Nine cat girls close together at night, with stars and a purple pixel line running around the edge">
</p>

A purple line runs around her while ultracode is on or in use, and stars come out when a workflow's
agents are working. To see the line without using ultracode, type `/gatita ultra`.

## Commands

| Command | What it does |
| --- | --- |
| `/gatita` | Hides her or brings her back |
| `/gatita full`, `peek`, `hidden` | Shows all of her, a close-up, or nothing |
| `/gatita still`, `animated` | Stops or starts her movement |
| `/gatita walk` | Sends her for a walk |
| `/gatita split 5` | Shows how she splits, without launching agents |
| `/gatita ultra` | Shows the purple line for twelve seconds |
| `/gatita pet` | Pets her |
| `/gatita english`, `español` | Changes her language |

She works in the terminal too, with a simpler drawing: no signs and no purple line.

## What she knows

She knows that a key was pressed, which agents there are and which tool each one uses. She doesn't
read what you type or the conversation, and she sends nothing. She only stores the pet count and your
preferences. [All the details](README.en.md)

<br>

<p align="center">
  <img src="docs/img/paseo.svg" width="800" alt="The cat girl walking from one side to the other">
</p>

<h1 align="center" id="spanish">Claude Mascot v2 en español</h1>

<p align="center"><a href="#claude-mascot-v2">English</a> | <b>Español</b></p>

<p align="center">
  <img src="docs/img/portada.es.svg" width="800" alt="La chica gato encima de una barra de prompts. Teclea mientras se escribe un mensaje, piensa, lee, edita, se divide en tres cuando Claude lanza dos agentes, hace un corazón al terminar y sale a pasear.">
</p>

Una chica gato pixel que vive encima de la barra de prompts de Claude Code y actúa lo que hace Claude.
Teclea cuando escribes, lee cuando Claude lee y se divide en copias cuando Claude lanza agentes.

## Instalación

En Claude Code 2.1.275 o posterior:

```
/plugin install mascot-v2 --marketplace Zourian/claude-mascot-v2
```

Luego ejecuta `/reload-plugins` o abre una sesión nueva. Habla español desde el principio. Con
`/gatita english` pasa al inglés, y se acuerda para las próximas sesiones.

## Lo que hace

<table>
  <tr>
    <td width="50%" valign="top"><img src="docs/img/teclea.es.svg" width="384" alt="Escribe en su laptop. Dice: Tac, tac, tac…"><br><b>Escribes</b><br>Ella teclea contigo en su laptop. También cuando Claude edita o ejecuta comandos.</td>
    <td width="50%" valign="top"><img src="docs/img/piensa.svg" width="384" alt="Con la mano en la barbilla y una burbuja de pensamiento"><br><b>Claude piensa</b><br>Ella también.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/img/lee.es.svg" width="384" alt="Con una tablet en la mano. Dice: Leyendo archivos"><br><b>Claude lee o busca</b><br>Saca su tablet. También la usa para avisarte de que hay un permiso o una pregunta pendientes.</td>
    <td valign="top"><img src="docs/img/listo.es.svg" width="384" alt="Hace un corazón con las manos. Dice: ¡Listo!"><br><b>Claude termina</b><br>Lo celebra. Si algo salió mal, te lo dice.</td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/img/mimo.es.svg" width="384" alt="Sonrojada, con las manos en las mejillas, junto al botón Dar mimo. Dice: ¡Ay, nya~!"><br><b>Le das un mimo</b><br>Con el botón de la derecha, y lleva la cuenta.</td>
    <td valign="top"><img src="docs/img/duerme.svg" width="384" alt="Dormida, abrazando una almohada, bajo las estrellas"><br><b>No pasa nada</b><br>Pasea un rato, y tras cinco minutos tranquilos se duerme.</td>
  </tr>
</table>

## Cuando Claude lanza agentes

<p align="center">
  <img src="docs/img/agentes.es.svg" width="800" alt="Cinco chicas gato en fila. La del medio administra con una lista, y las otras llevan letreros: Ejecutando, Leyendo, Editando y Pensando.">
</p>

Se divide: una copia por agente, que hace lo que hace el suyo, con un letrero a los pies. Pasa el
ratón por una copia para ver su tarea. Cuando el agente termina, su copia se junta con ella. Dibuja
hasta ocho, según el ancho.

## Con ultracode

<p align="center">
  <img src="docs/img/ultracode.svg" width="800" alt="Nueve chicas gato muy juntas de noche, con estrellas y una línea morada de píxeles que recorre el borde">
</p>

Una línea morada recorre el borde mientras ultracode está encendido o en uso, y salen estrellas cuando
trabajan los agentes de un workflow. Para ver la línea sin usar ultracode, escribe `/gatita ultra`.

## Comandos

| Comando | Qué hace |
| --- | --- |
| `/gatita` | La esconde o la devuelve |
| `/gatita completa`, `asomada`, `oculta` | La enseña entera, de cerca o nada |
| `/gatita quieta`, `animada` | Para o reanuda su movimiento |
| `/gatita camina` | La manda a pasear |
| `/gatita divide 5` | Enseña cómo se divide, sin lanzar agentes |
| `/gatita ultra` | Enseña la línea morada doce segundos |
| `/gatita mimo` | Le da un mimo |
| `/gatita español`, `english` | Cambia de idioma |

También funciona en la terminal, con un dibujo más sencillo: sin letreros ni línea morada.

## Lo que sabe

Sabe que se pulsó una tecla, qué agentes hay y qué herramienta usa cada uno. No lee lo que escribes ni
la conversación, y no envía nada. Solo guarda la cuenta de mimos y tus preferencias.
[Todos los detalles](README.es.md)

---

<p align="center"><sub>
Unofficial project, not made or endorsed by Anthropic. The pictures are her own sprites, drawn with <code>node docs/dibuja.mjs</code>.<br>
Proyecto no oficial, ni hecho ni respaldado por Anthropic. Las imágenes son sus propios sprites, dibujados con <code>node docs/dibuja.mjs</code>.
</sub></p>
