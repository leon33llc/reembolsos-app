#!/usr/bin/env node
// Hook PreToolUse para Bash: bloquea comandos destructivos antes de que se ejecuten.
// Recibe por stdin el JSON del evento y revisa tool_input.command.
// Código de salida 2 = bloquear (el mensaje de stderr se le muestra a Claude).
// Cualquier error del propio script también termina con 2: un hook roto nunca deja pasar el comando.

const CODIGO_BLOQUEO = 2;

function bloquear(motivo) {
  process.stderr.write(
    `Comando bloqueado por el hook de seguridad: ${motivo}.\n` +
      'Si de verdad hace falta, debe ejecutarlo una persona directamente en su terminal.\n',
  );
  process.exit(CODIGO_BLOQUEO);
}

function fallar(error) {
  process.stderr.write(
    `El hook bloquear-comandos-peligrosos falló (${error?.message ?? error}); ` +
      'el comando se bloquea por precaución. Si de verdad hace falta, debe ejecutarlo una persona.\n',
  );
  process.exit(CODIGO_BLOQUEO);
}

process.on('uncaughtException', fallar);
process.on('unhandledRejection', fallar);

// Separadores entre comandos encadenados: ; & | y saltos de línea.
const RESTO_DEL_COMANDO = '[^;&|\\n]*';

// rm con recursivo y forzado en cualquier forma: -rf, -fr, -Rf, -r -f, --recursive --force.
function esRmRecursivoForzado(comando) {
  const patron = /(?:^|[\s;&|()`{}/])rm(?=\s)([^;&|\n]*)/g;
  for (const coincidencia of comando.matchAll(patron)) {
    let recursivo = false;
    let forzado = false;
    for (const argumento of coincidencia[1].trim().split(/\s+/)) {
      if (argumento === '--') break;
      if (argumento === '--recursive') recursivo = true;
      else if (argumento === '--force') forzado = true;
      else if (/^-[a-zA-Z]+$/.test(argumento)) {
        if (/[rR]/.test(argumento)) recursivo = true;
        if (argumento.includes('f')) forzado = true;
      }
    }
    if (recursivo && forzado) return true;
  }
  return false;
}

// git push con --force, --force-with-lease, -f (también agrupado, ej. -uf) o refspec con "+".
function esGitPushForzado(comando) {
  const patron = new RegExp(`\\bgit\\b${RESTO_DEL_COMANDO}?\\bpush\\b(${RESTO_DEL_COMANDO})`, 'g');
  for (const coincidencia of comando.matchAll(patron)) {
    for (const argumento of coincidencia[1].trim().split(/\s+/)) {
      if (/^--force(?:-with-lease|-if-includes)?(?:=|$)/.test(argumento)) return true;
      if (/^-[a-zA-Z]+$/.test(argumento) && argumento.includes('f')) return true;
      if (/^\+\S+/.test(argumento)) return true;
    }
  }
  return false;
}

const REGLAS = [
  { motivo: 'rm -rf borra archivos de forma recursiva y sin confirmación', detecta: esRmRecursivoForzado },
  { motivo: 'git push --force reescribe el historial remoto', detecta: esGitPushForzado },
  {
    motivo: 'git reset --hard descarta cambios locales sin posibilidad de recuperarlos',
    detecta: (c) => new RegExp(`\\bgit\\b${RESTO_DEL_COMANDO}\\breset\\b${RESTO_DEL_COMANDO}--hard\\b`).test(c),
  },
  {
    motivo: 'supabase db reset borra y recrea la base de datos',
    detecta: (c) => new RegExp(`\\bsupabase\\b${RESTO_DEL_COMANDO}\\bdb\\s+reset\\b`).test(c),
  },
  {
    motivo: 'DROP TABLE, DROP SCHEMA o DROP DATABASE elimina datos de forma permanente',
    detecta: (c) => /\bdrop\s+(?:table|schema|database)\b/i.test(c),
  },
];

function revisar(entrada) {
  const evento = JSON.parse(entrada);
  const comando = evento?.tool_input?.command;
  if (typeof comando !== 'string') {
    throw new Error('tool_input.command no llegó o no es texto');
  }
  for (const regla of REGLAS) {
    if (regla.detecta(comando)) bloquear(regla.motivo);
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
