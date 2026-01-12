// tools/project.ts
import { Project } from 'ts-morph';
import path from 'path';

export function createProject(repoPath: string) {
  return new Project({
    tsConfigFilePath: path.join(repoPath, 'tsconfig.json')
  });
}
