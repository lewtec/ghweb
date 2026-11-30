import { describe, expect, it } from 'vitest';
import { langFromPath } from '../diffLang';

describe('langFromPath', () => {
  it('maps common extensions to limn ids', () => {
    expect(langFromPath('src/main.rs')).toBe('rs');
    expect(langFromPath('pkg/foo.py')).toBe('py');
    expect(langFromPath('a/b.ts')).toBe('ts');
    expect(langFromPath('a/b.tsx')).toBe('tsx');
    expect(langFromPath('a/b.nix')).toBe('nix');
    expect(langFromPath('cfg.yml')).toBe('yaml');
    expect(langFromPath('x.go')).toBe('go');
    expect(langFromPath('App.svelte')).toBe('svelte');
  });

  it('handles special basenames', () => {
    expect(langFromPath('Dockerfile')).toBe('docker');
    expect(langFromPath('path/Makefile')).toBe('make');
    expect(langFromPath('package.json')).toBe('json');
    expect(langFromPath('Cargo.toml')).toBe('toml');
  });

  it('falls back safely', () => {
    expect(langFromPath('')).toBe('plain');
    expect(langFromPath(null)).toBe('plain');
    expect(langFromPath('LICENSE')).toBe('plain');
    expect(langFromPath('notes.unknown')).toBe('plain');
  });
});
