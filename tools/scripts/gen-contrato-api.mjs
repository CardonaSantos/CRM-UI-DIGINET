// Genera docs/api/*.md con el contrato HTTP de SERVER_CRM_NOVA leído del código.
// Uso: node tools/scripts/gen-contrato-api.mjs [ruta-al-servidor]
// Solo lee el servidor; usa su propio TypeScript (necesita `npm ci` y `prisma generate` allí).
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const server = resolve(process.argv[2] ?? '../SERVER_CRM_NOVA');
const out = resolve('docs/api');
const ts = createRequire(join(server, 'package.json'))('typescript');

const configFile = ts.readConfigFile(join(server, 'tsconfig.json'), ts.sys.readFile);
const config = ts.parseJsonConfigFileContent(configFile.config, ts.sys, server);
// strictNullChecks solo para esta lectura: así se ven los `| null` declarados.
const program = ts.createProgram(config.fileNames, { ...config.options, strictNullChecks: true });
const checker = program.getTypeChecker();

const rel = (file) => relative(server, file).replaceAll('\\', '/');
const decorators = (node) =>
  (ts.canHaveDecorators(node) ? (ts.getDecorators(node) ?? []) : []).map((d) => {
    const e = d.expression;
    const call = ts.isCallExpression(e);
    return {
      name: (call ? e.expression : e).getText(),
      args: call ? e.arguments.map((a) => a.getText().replace(/\s+/g, ' ')) : [],
      nodes: call ? e.arguments : [],
    };
  });
const literal = (node) => (node && ts.isStringLiteralLike(node) ? node.text : '');

/** Forma compacta de un tipo, tal como viaja en JSON. */
function shape(type, depth = 0, seen = new Set(), nest = 0) {
  if (nest > 12) return '…';
  const name = type.aliasSymbol?.name ?? type.symbol?.name;
  if (/Json/.test(name ?? '')) return 'json';
  const F = ts.TypeFlags;
  if (type.flags & (F.Any | F.Unknown)) return 'unknown';
  if (type.flags & F.String) return 'string';
  if (type.flags & F.Number) return 'number';
  if (type.flags & (F.Boolean | F.BooleanLiteral)) return 'boolean';
  if (type.flags & F.Null) return 'null';
  if (type.flags & (F.Undefined | F.Void)) return 'void';
  if (type.flags & F.StringLiteral) return `'${type.value}'`;
  if (type.flags & F.NumberLiteral) return String(type.value);
  if (type.isUnion()) {
    const parts = [...new Set(type.types.filter((t) => !(t.flags & F.Undefined)).map((t) => shape(t, depth, seen, nest + 1)))];
    return parts.join(' | ');
  }
  const symbolName = type.symbol?.name;
  if (symbolName === 'Promise') return shape(checker.getTypeArguments(type)[0], depth, seen, nest + 1);
  if (symbolName === 'Date') return 'ISO';
  if (symbolName === 'Decimal') return 'decimal';
  if (['Buffer', 'StreamableFile', 'Observable'].includes(symbolName)) return symbolName;
  if (checker.isArrayType(type)) {
    const item = shape(checker.getTypeArguments(type)[0], depth, seen, nest + 1);
    return item.includes(' | ') ? `(${item})[]` : `${item}[]`;
  }
  const props = checker.getPropertiesOfType(type).filter((p) => {
    const d = p.valueDeclaration ?? p.declarations?.[0];
    if (!d) return true;
    if (ts.isMethodDeclaration(d) || ts.isMethodSignature(d)) return false;
    return !(ts.getCombinedModifierFlags(d) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected));
  });
  if (!props.length) {
    const index = type.getStringIndexType?.();
    return index ? `Record<string, ${shape(index, depth + 1, seen, nest + 1)}>` : '{}';
  }
  if (depth >= 4 || seen.has(type)) return symbolName && symbolName !== '__type' && symbolName !== '__object' ? symbolName : '{…}';
  seen.add(type);
  const body = props
    .map((p) => {
      const optional = p.flags & ts.SymbolFlags.Optional ? '?' : '';
      return `${p.name}${optional}: ${shape(checker.getTypeOfSymbol(p), depth + 1, seen, nest + 1)}`;
    })
    .join('; ');
  seen.delete(type);
  return `{ ${body} }`;
}

const HIDDEN = new Set(['ApiProperty', 'ApiPropertyOptional', 'Type', 'Expose']);

/** Campos de un DTO (incluye heredados y PartialType/OmitType) con sus validadores. */
function fields(type) {
  return checker.getPropertiesOfType(type).map((p) => {
    const decl = p.valueDeclaration ?? p.declarations?.[0];
    const rules = decl ? decorators(decl) : [];
    const optional = p.flags & ts.SymbolFlags.Optional || rules.some((r) => r.name === 'IsOptional');
    const text = rules
      .filter((r) => !HIDDEN.has(r.name) && r.name !== 'IsOptional')
      .map((r) => {
        if (r.name === 'Transform') return 'transforma';
        const args = r.args.filter((a) => !a.startsWith('{'));
        return args.length ? `${r.name}(${args.join(', ')})` : r.name;
      });
    let kind = shape(checker.getTypeOfSymbol(p), 1);
    if (kind.length > 220) kind = `${kind.slice(0, 217)}…`;
    return `    - \`${p.name}${optional ? '?' : ''}\`: \`${kind}\`${text.length ? ` — ${[...new Set(text)].join(', ')}` : ''}`;
  });
}

const VERBS = { Get: 'GET', Post: 'POST', Put: 'PUT', Patch: 'PATCH', Delete: 'DELETE' };
const accessOf = (list) =>
  list
    .filter((d) => ['Roles', 'Public', 'OperacionSensible', 'EndpointRetirado'].includes(d.name) || d.name.startsWith('LimitarIntentos'))
    .map((d) => (d.name === 'Roles' ? `Roles: ${d.args.join(', ').replaceAll('...', '')}` : d.name === 'EndpointRetirado' ? 'RETIRADO (410): no usar' : d.name));

const modules = new Map();
const roleGroups = new Map();

for (const source of program.getSourceFiles()) {
  const file = rel(source.fileName);
  if (!file.startsWith('src/')) continue;

  source.forEachChild((node) => {
    if (ts.isVariableStatement(node)) {
      for (const v of node.declarationList.declarations) {
        const id = v.name.getText();
        if (/^ROLES_[A-Z_]+$/.test(id) && id !== 'ROLES_PERMITIDOS' && v.initializer) roleGroups.set(id, v.initializer.getText().replace(/\s+/g, ' '));
      }
    }
    if (!ts.isClassDeclaration(node)) return;
    const controller = decorators(node).find((d) => d.name === 'Controller');
    if (!controller) return;

    const base = literal(controller.nodes[0]);
    const classAccess = accessOf(decorators(node));
    const module = /^src\/modules\/([^/]+)/.exec(file)?.[1] ?? file.split('/')[1].replace(/\..*$/, '');
    const lines = [`## \`${node.name.getText()}\``, '', `Código: \`${file}\``, ''];

    for (const method of node.members.filter(ts.isMethodDeclaration)) {
      const list = decorators(method);
      const verb = list.find((d) => VERBS[d.name]);
      if (!verb) continue;
      const path = '/' + [base, literal(verb.nodes[0])].map((s) => s.replace(/^\/|\/$/g, '')).filter(Boolean).join('/');
      lines.push(`### ${VERBS[verb.name]} ${path}`, '');

      const own = accessOf(list);
      const access = own.length ? own : classAccess;
      lines.push(`- Acceso: ${access.length ? access.join(' · ') : 'cualquier sesión'}`);
      const code = list.find((d) => d.name === 'HttpCode');
      if (code) lines.push(`- Código: ${code.args[0]}`);
      const upload = list.filter((d) => d.name === 'UseInterceptors').flatMap((d) => d.args).filter((a) => /File/.test(a));
      if (upload.length) lines.push(`- Multipart: \`${upload.join(', ')}\``);

      for (const param of method.parameters) {
        for (const d of decorators(param)) {
          if (!['Body', 'Query', 'Param', 'UploadedFile', 'UploadedFiles', 'Headers'].includes(d.name)) continue;
          const key = literal(d.nodes[0]);
          const type = checker.getTypeAtLocation(param);
          const isObject = !key && type.symbol && checker.getPropertiesOfType(type).length && !checker.isArrayType(type);
          const label = { Body: 'Body', Query: 'Query', Param: 'Ruta', Headers: 'Cabecera' }[d.name] ?? 'Archivo';
          if (isObject && (d.name === 'Body' || d.name === 'Query')) {
            lines.push(`- ${label} \`${type.symbol.name}\`:`, ...fields(type));
          } else {
            lines.push(`- ${label} \`${key || param.name.getText()}\`: \`${shape(type, 1)}\``);
          }
        }
      }

      const signature = checker.getSignatureFromDeclaration(method);
      let result = shape(checker.getReturnTypeOfSignature(signature));
      if (result.length > 1800) result = `${result.slice(0, 1800)}…`;
      lines.push(`- Responde: \`${result}\``, '');
    }

    if (!modules.has(module)) modules.set(module, []);
    modules.get(module).push(lines.join('\n'));
  });
}

const commit = execFileSync('git', ['-C', server, 'log', '-1', '--format=%h %s']).toString().trim();
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const index = [
  '# Contrato HTTP de SERVER_CRM_NOVA (generado)',
  '',
  `> Generado con \`node tools/scripts/gen-contrato-api.mjs\` sobre \`${commit}\`. No editar a mano.`,
  '> Es la forma de los datos; las reglas, errores y `codigo` están en `docs/cambios-contrato-ui.md` del servidor.',
  '',
  'Convenciones: `campo?` opcional · `ISO` fecha en texto ISO 8601 · `decimal` Decimal de Prisma (verificar si llega como texto) · `unknown`/`{}` el controlador no declara el tipo (confirmar en el presenter).',
  '',
  '## Grupos de roles',
  '',
  ...[...roleGroups].map(([k, v]) => `- \`${k}\` = \`${v}\``),
  '',
  '## Módulos',
  '',
];
for (const [module, blocks] of [...modules].sort(([a], [b]) => a.localeCompare(b))) {
  const body = blocks.join('\n');
  writeFileSync(join(out, `${module}.md`), `# ${module}\n\n${body}`);
  index.push(`- [${module}](${module}.md) — ${(body.match(/^### /gm) ?? []).length} rutas`);
}
writeFileSync(join(out, 'README.md'), index.join('\n') + '\n');
console.log(`${modules.size} módulos en ${out}`);
