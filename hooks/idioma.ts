import type { Idioma } from '../types'

/** Lo que dice en español, que es como se guarda, y cómo se dice en inglés. */
export const INGLES: Readonly<Record<string, string>> = {
  // Mimos y ocurrencias
  '¡Te quiero!': 'I love you!',
  '¡Un abrazo!': 'Hug time!',
  '¡Ay, nya~!': 'Aw, nya~!',
  'Mira esto': 'Look at this',
  '¿Te ayudo?': 'Need a hand?',
  'Un ratito de código': 'A little coding',
  'Programando': 'Coding',
  '¡Aquí estoy!': 'Here I am!',
  '¡Aquí!': 'Here!',
  'Nya~': 'Nya~',
  // Con agentes a su cargo
  'Administrando': 'Managing',
  'Planeando lo que sigue': 'Planning what’s next',
  'Planeando': 'Planning',
  'Anotando los avances': 'Noting the progress',
  'Anotando': 'Taking notes',
  'Revisando los avances': 'Checking the progress',
  'Revisando': 'Reviewing',
  '¡Ánimo, equipo!': 'Go, team!',
  '¡Ánimo!': 'Go, team!',
  // Herramientas
  'Ejecutando un comando': 'Running a command',
  'Ejecutando': 'Running',
  'Editando código': 'Editing code',
  'Editando': 'Editing',
  'Escribiendo un archivo': 'Writing a file',
  'Escribiendo': 'Writing',
  'Editando un notebook': 'Editing a notebook',
  'Leyendo archivos': 'Reading files',
  'Leyendo': 'Reading',
  'Buscando archivos': 'Looking for files',
  'Buscando': 'Searching',
  'Buscando en el código': 'Searching the code',
  'Buscando en la web': 'Searching the web',
  'En la web': 'On the web',
  'Leyendo una página': 'Reading a page',
  '¡Refuerzos!': 'Backup!',
  'Pide ayuda': 'Getting help',
  '¡Ultracode!': 'Ultracode!',
  'Dando instrucciones': 'Giving directions',
  'Dirigiendo': 'Directing',
  'Usando un conector': 'Using a connector',
  'Un conector': 'A connector',
  'Usando una herramienta': 'Using a tool',
  'Usando algo': 'Using a tool',
  // Cómo va la sesión
  '¡Buenos días!': 'Good morning!',
  '¡Buenas tardes!': 'Good afternoon!',
  '¡Buenas noches!': 'Good evening!',
  '¡Hola!': 'Hello!',
  'Esperando': 'Waiting',
  'Pensando': 'Thinking',
  'Tac, tac, tac…': 'Tap, tap, tap…',
  'Tac, tac…': 'Tap, tap…',
  'Descansando': 'Resting',
  '¿Me das permiso?': 'May I?',
  'Te toca a ti': 'Your turn',
  '¡Listo!': 'Done!',
  '¡Ay! Ya paro': 'Oh! Stopping',
  '¡Ya paro!': 'Stopping!',
  'Algo salió mal…': 'Something went wrong…',
  'Algo falló': 'It failed',
  // Lo que leen los lectores de pantalla
  'Chica gato de pie, sonriendo': 'Cat girl standing, smiling',
  'Chica gato caminando': 'Cat girl walking',
  'Chica gato escribiendo en una laptop': 'Cat girl typing on a laptop',
  'Chica gato mostrando una tablet': 'Cat girl showing a tablet',
  'Chica gato repasando una lista en su tabla': 'Cat girl going over a checklist',
  'Chica gato pensando': 'Cat girl thinking',
  'Chica gato dormida abrazando una almohada': 'Cat girl asleep, hugging a pillow',
  'Chica gato haciendo un corazón con las manos': 'Cat girl making a heart with her hands',
  'Chica gato con los brazos abiertos': 'Cat girl with open arms',
  'Chica gato con las manos en las mejillas': 'Cat girl with her hands on her cheeks',
  // Las tareas de la demostración
  'Arreglar la pared': 'Fix the wall',
  'Dibujar los letreros': 'Draw the signs',
  'Pedir refuerzos': 'Call for backup',
  'Buscar documentación': 'Look up the docs',
  'Pasar las pruebas': 'Run the tests',
  'Revisar los cambios': 'Review the changes',
  'Mirar el calendario': 'Check the calendar',
  'Ordenar los sprites': 'Sort the sprites',
}

/** Traduce al dibujar: así cambia en el acto, también lo que ya estaba dicho. */
export const traduce = (idioma: Idioma, texto: string): string =>
  idioma === 'en' && Object.hasOwn(INGLES, texto) ? INGLES[texto]! : texto

/** Las órdenes de `/gatita` valen en los dos idiomas, esté en el que esté. */
const ORDENES: Readonly<Record<string, string>> = {
  full: 'completa', peek: 'asomada', hidden: 'oculta', still: 'quieta', animated: 'animada',
  walk: 'camina', split: 'divide', pet: 'mimo',
  ingles: 'english', inglés: 'english', en: 'english',
  espanol: 'español', spanish: 'español', es: 'español',
}
export const ordenDe = (dicha: string): string =>
  Object.hasOwn(ORDENES, dicha) ? ORDENES[dicha]! : dicha

/** La ayuda de `/gatita`, como sale en la lista de comandos. */
export const AYUDA: Readonly<Record<Idioma, { description: string; argumentHint: string; usa: string }>> = {
  es: {
    description:
      'La gatita: completa, asomada, oculta, quieta, animada, camina, divide, ultra, mimo o english',
    argumentHint: '[completa|asomada|oculta|quieta|animada|camina|divide 5|ultra|mimo|english]',
    usa: 'Usa /gatita completa, asomada, oculta, quieta, animada, camina, divide, ultra, mimo o english.',
  },
  en: {
    description:
      'The kitty: full, peek, hidden, still, animated, walk, split, ultra, pet or español',
    argumentHint: '[full|peek|hidden|still|animated|walk|split 5|ultra|pet|español]',
    usa: 'Use /gatita full, peek, hidden, still, animated, walk, split, ultra, pet or español.',
  },
}
