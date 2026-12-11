#!/usr/bin/env node
// Hook PostToolUse para Edit y Write: corre `npx eslint --fix` sobre el archivo editado.
// Solo actúa sobre .ts, .tsx, .js y .mjs dentro del proyecto.
// Si quedan errores que ESLint no puede corregir solo, termina con código 2 y los escribe
// en stderr para que el agente los arregle. Los fallos del propio hook (ESLint no arranca,
// configuración rota, entrada inválida) terminan con código 1: se le avisan a la persona
// sin trabar al agente, porque la edición ya se hizo y no es algo que el agente deba corregir.

import { spawnSync } from 'node:child_process';
import path from 'node:path';

const EXTENSIONES = new Set(['.ts', '.tsx', '.js', '.mjs']);

function avisarFalloDelHook(mensaje) {
  process.stderr.write(`El hook corregir-estilo no pudo revisar el archivo: ${mensaje}\n`);
  process.exit(1);
}

function revisar(entrada) {
  const evento = JSON.parse(entrada);
  const archivo = evento?.tool_input?.file_path;
  if (typeof archivo !== 'string' || archivo === '') {
    throw new Error('tool_input.file_path no llegó o no es texto');
  }

  if (!EXTENSIONES.has(path.extname(archivo).toLowerCase())) process.exit(0);

  const proyecto = process.env.CLAUDE_PROJECT_DIR || evento.cwd || process.cwd();
  const relativa = path.relative(proyecto, path.resolve(proyecto, archivo));
  // Archivos fuera del proyecto (scratchpad, otros repos) no se tocan.
  if (relativa.startsWith('..') || path.isAbsolute(relativa)) process.exit(0);

  // En Windows npx es un .cmd y necesita shell; la ruta va entre comillas por si tiene espacios.
  const resultado = spawnSync('npx', ['--no-install', 'eslint', '--fix', `"${relativa}"`], {
    cwd: proyecto,
    encoding: 'utf8',
    shell: true,
    timeout: 60_000,
  });

  if (resultado.error) throw resultado.error;

  // ESLint: 0 = sin errores, 1 = quedan errores de lint, 2 = fallo de configuración o interno.
  if (resultado.status === 0) process.exit(0);
  if (resultado.status === 1) {
    process.stderr.write(
      `ESLint corrigió lo que pudo en ${relativa}, pero quedan errores que debes arreglar:\n` +
        `${resultado.stdout}${resultado.stderr}`,
    );
    process.exit(2);
  }
  avisarFalloDelHook(
    `ESLint terminó con código ${resultado.status ?? resultado.signal}.\n${resultado.stdout}${resultado.stderr}`,
  );
}

process.on('uncaughtException', (error) => avisarFalloDelHook(error?.message ?? String(error)));

let entrada = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (parte) => {
  entrada += parte;
});
process.stdin.on('end', () => revisar(entrada));
