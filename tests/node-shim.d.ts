// Minimal Node typings for tests/privacy.test.ts, which reads files at run time (the project doesn't ship @types/node).
declare module 'node:fs' {
  export interface Dirent { name: string; isDirectory(): boolean }
  export function existsSync(path: string): boolean;
  export function readFileSync(path: string, encoding: 'utf8'): string;
  export function readdirSync(path: string, options: { withFileTypes: true }): Dirent[];
}
declare module 'node:path' {
  export function join(...parts: string[]): string;
  export function relative(from: string, to: string): string;
}
declare module 'node:url' {
  export function fileURLToPath(url: string | URL): string;
}
