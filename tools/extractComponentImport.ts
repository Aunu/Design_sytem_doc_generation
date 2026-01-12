import { ClassDeclaration, Project } from 'ts-morph';
import { ImportEntry } from './interface';

export function extractComponentPrimaryImport(
  cls: ClassDeclaration,
  project: Project
): ImportEntry | null {

  const sourceFile = cls.getSourceFile();
  const filePath = sourceFile.getFilePath();

  // Example:
  // src/autocomplete/autocomplete.module.ts
  const match = filePath.match(/src[\\/](.+?)[\\/]/);
  if (!match) return null;

  const packageName = match[1]; // autocomplete

  // Find Module class
  const moduleClass = sourceFile.getClasses().find(c =>
    c.getName()?.endsWith('Module')
  );

  if (!moduleClass) return null;

  return {
    symbol: moduleClass.getName()!,
    from: `primeng/${packageName}`,
    type: 'module'
  };
}
