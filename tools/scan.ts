// tools/scan.ts
import fs from 'fs';
import path from 'path';

export function getComponentTsFiles(srcPath: string): string[] {
  return fs.readdirSync(srcPath)
    .map(folder => path.join(srcPath, folder))
    .filter(p => fs.statSync(p).isDirectory())
    .map(dir => {
      const name = path.basename(dir);
      return path.join(dir, `${name}.ts`);
    })
    .filter(fs.existsSync);
}
