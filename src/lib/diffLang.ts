/**
 * Map a file path to a limn language id for the code browser and diffs.
 *
 * limn's registry is smaller than highlight.js and uses its own canonical
 * names (rs, ts, py, rb, md, make, docker, ...). Map common extensions to
 * those ids; unknown extensions fall back to plain instead of guessing.
 */

const EXT_TO_LANG: Record<string, string> = {
  // JS / TS family
  js: 'js',
  mjs: 'js',
  cjs: 'js',
  jsx: 'jsx',
  ts: 'ts',
  mts: 'ts',
  cts: 'ts',
  tsx: 'tsx',
  // systems / systems-y
  rs: 'rs',
  go: 'go',
  c: 'c',
  h: 'c',
  cc: 'cpp',
  cpp: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  hh: 'cpp',
  zig: 'zig',
  dart: 'dart',
  swift: 'swift',
  // JVM / .NET
  java: 'java',
  kt: 'kt',
  kts: 'kt',
  scala: 'scala',
  groovy: 'groovy',
  gradle: 'groovy',
  cs: 'cs',
  // scripting
  py: 'py',
  pyi: 'py',
  pyw: 'py',
  rb: 'rb',
  rake: 'rb',
  php: 'php',
  lua: 'lua',
  r: 'r',
  // shells
  sh: 'bash',
  bash: 'bash',
  zsh: 'bash',
  fish: 'bash',
  ps1: 'powershell',
  psm1: 'powershell',
  bat: 'bat',
  cmd: 'bat',
  // web / markup
  html: 'html',
  htm: 'html',
  xhtml: 'html',
  xml: 'xml',
  svg: 'xml',
  css: 'css',
  scss: 'scss',
  sass: 'scss',
  less: 'scss',
  vue: 'vue',
  svelte: 'svelte',
  svx: 'svelte',
  astro: 'astro',
  // data / config
  json: 'json',
  jsonc: 'json',
  json5: 'json',
  yml: 'yaml',
  yaml: 'yaml',
  toml: 'toml',
  ini: 'ini',
  conf: 'ini',
  cfg: 'ini',
  env: 'ini',
  properties: 'ini',
  // docs
  md: 'md',
  mdx: 'md',
  markdown: 'md',
  rst: 'md',
  tex: 'tex',
  latex: 'tex',
  typ: 'typst',
  mmd: 'mermaid',
  // other
  sql: 'sql',
  graphql: 'graphql',
  gql: 'graphql',
  proto: 'proto',
  nix: 'nix',
  tf: 'hcl',
  hcl: 'hcl',
  nginx: 'nginx',
  prisma: 'prisma',
  sol: 'solidity',
  gleam: 'gleam',
  wgsl: 'wgsl',
  vert: 'glsl',
  frag: 'glsl',
  http: 'http',
  log: 'log',
  regex: 'regex',
  dockerfile: 'docker',
  cmake: 'cmake',
  mk: 'make',
  make: 'make',
  diff: 'diff',
  patch: 'diff',
  // languages limn does not ship
  m: 'plain',
  mm: 'plain',
  fs: 'plain',
  fsx: 'plain',
  pl: 'plain',
  pm: 'plain',
  ex: 'plain',
  exs: 'plain',
  erl: 'plain',
  hs: 'plain',
  lhs: 'plain',
  clj: 'plain',
  cljs: 'plain',
  elm: 'plain',
  wasm: 'plain',
  wat: 'plain',
};

const BASENAME_TO_LANG: Record<string, string> = {
  dockerfile: 'docker',
  containerfile: 'docker',
  makefile: 'make',
  gnumakefile: 'make',
  'cmakelists.txt': 'cmake',
  'cargo.toml': 'toml',
  'cargo.lock': 'toml',
  'go.mod': 'go',
  'go.sum': 'plain',
  gemfile: 'rb',
  rakefile: 'rb',
  podfile: 'rb',
  brewfile: 'rb',
  procfile: 'yaml',
  '.gitignore': 'plain',
  '.dockerignore': 'plain',
  '.env': 'ini',
  '.env.example': 'ini',
  '.eslintrc': 'json',
  '.prettierrc': 'json',
  'tsconfig.json': 'json',
  'package.json': 'json',
  'composer.json': 'json',
};

/**
 * Resolve a limn language id from a repo-relative path.
 */
export function langFromPath(path: string | null | undefined): string {
  if (!path) return 'plain';
  const normalized = path.replace(/\\/g, '/');
  const base = normalized.split('/').pop() ?? '';
  const baseLower = base.toLowerCase();

  if (BASENAME_TO_LANG[baseLower]) {
    return BASENAME_TO_LANG[baseLower];
  }

  // e.g. Dockerfile.dev, Makefile.am
  if (/^dockerfile(\.|$)/i.test(base)) return 'docker';
  if (/^makefile(\.|$)/i.test(base)) return 'make';

  const dot = baseLower.lastIndexOf('.');
  if (dot <= 0 || dot === baseLower.length - 1) {
    return 'plain';
  }
  const ext = baseLower.slice(dot + 1);
  return EXT_TO_LANG[ext] ?? 'plain';
}
