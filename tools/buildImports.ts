import { ClassDeclaration, Project } from 'ts-morph';
import { extractComponentPrimaryImport } from './extractComponentImport';
import { extractFormsImports } from './extractFormsImports';

export function buildComponentImports(
  cls: ClassDeclaration,
  project: Project
) {
  const required = [];
 // const optional = [];

  const primary = extractComponentPrimaryImport(cls, project);
  if (primary) required.push(primary);

  extractFormsImports(cls).forEach(i => required.push(i));

 // extractStandaloneImports(cls).forEach(i => optional.push(i));

  return { required };
}
