#!/usr/bin/env node
// Hook PreToolUse del plugin equipo: le impide al subagente implementador modificar archivos de prueba.
// Como hook de plugin corre en toda la sesión (conversación principal y cualquier subagente),
// así que solo actúa cuando el campo agent_type de la entrada es el del implementador.
// Según la documentación de hooks, agent_type llega cuando el hook se dispara dentro de un subagente
// (o con --agent), y para un agente de plugin vale el nombre con prefijo: "equipo:implementador".
// Se acepta también "implementador" por si el agente se copió a .claude/agents del proyecto.
// Recibe por stdin el JSON del evento y revisa agent_type, tool_name y tool_input.
// Para bloquear imprime en stdout una decisión "deny" y termina con código 0.
// Cualquier error del propio script termina con 2: un hook roto nunca deja pasar la herramienta.

const CODIGO_ERROR = 2;

const MOTIVO_ARCHIVO =
  'No puedes crear ni modificar archivos de prueba: las pruebas las define el subagente de pruebas. ' +
  'Si una prueba te parece incorrecta, no la toques: explícalo en tu resumen.';

const MOTIVO_BASH =
  'No puedes leer, modificar ni ejecutar archivos de prueba por Bash: las pruebas las define el subagente de pruebas. ' +
  'Para correr las pruebas usa npm test. Si una prueba te parece incorrecta, explícalo en tu resumen.';

const AGENTES_PROTEGIDOS = new Set(['implementador', 'equipo:implementador']);

const EXTENSIONES_DE_PRUEBA = ['.test.ts', '.test.tsx', '.test.js', '.test.jsx'];

function denegar(motivo) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: motivo,
      },
    }),
  );
  process.exit(0);
}

function fallar(error) {
  process.stderr.write(
    `El hook proteger-pruebas falló (${error?.message ?? error}); ` +
      'la herramienta se bloquea por precaución.\n',
  );
  process.exit(CODIGO_ERROR);
}

process.on('uncaughtException', fallar);
process.on('unhandledRejection', fallar);

function esArchivoDePrueba(ruta) {
  const minusculas = ruta.toLowerCase();
  return EXTENSIONES_DE_PRUEBA.some((extension) => minusculas.endsWith(extension));
}

function revisar(entrada) {
  const evento = JSON.parse(entrada);
  // Fuera del implementador (conversación principal u otro subagente) no se bloquea nada.
  if (!AGENTES_PROTEGIDOS.has(evento?.agent_type)) process.exit(0);

  const herramienta = evento?.tool_name;
  const datos = evento?.tool_input;
  if (typeof herramienta !== 'string') throw new Error('tool_name no llegó o no es texto');

  if (herramienta === 'Edit' || herramienta === 'Write' || herramienta === 'NotebookEdit') {
    // NotebookEdit usa notebook_path; se acepta también por si acaso.
    const ruta = datos?.file_path ?? datos?.notebook_path;
    if (typeof ruta !== 'string') throw new Error('tool_input.file_path no llegó o no es texto');
    if (esArchivoDePrueba(ruta)) denegar(MOTIVO_ARCHIVO);
  } else if (herramienta === 'Bash') {
    const comando = datos?.command;
    if (typeof comando !== 'string') throw new Error('tool_input.command no llegó o no es texto');
    if (comando.includes('.test.')) denegar(MOTIVO_BASH);
  }

  process.exit(0);
}

// Si stdin nunca se cierra, se bloquea antes de que Claude Code agote el tiempo del hook.
const limite = setTimeout(() => fallar(new Error('no llegó la entrada por stdin a tiempo')), 10_000);

let entrada = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (parte) => {
  entrada += parte;
});
process.stdin.on('error', fallar);
process.stdin.on('end', () => {
  clearTimeout(limite);
  try {
    revisar(entrada);
  } catch (error) {
    fallar(error);
  }
});
