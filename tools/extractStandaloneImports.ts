import { ClassDeclaration } from 'ts-morph';
import { ImportEntry } from './interface';

export function extractStandaloneImports(
  cls: ClassDeclaration
): ImportEntry[] {

  const decorator = cls.getDecorator('Component');
  if (!decorator) return [];

  const arg = decorator.getArguments()[0];
  if (!arg || !arg.asKind) return [];

  const obj = arg.asKindOrThrow(ts.SyntaxKind.ObjectLiteralExpression);

  const importsProp = obj.getProperty('imports');
  if (!importsProp) return [];

  const initializer = importsProp
    .asKindOrThrow(ts.SyntaxKind.PropertyAssignment)
    .getInitializerIfKind(ts.SyntaxKind.ArrayLiteralExpression);

  if (!initializer) return [];

  return initializer.getElements().map(el => ({
    symbol: el.getText(),
    from: 'unknown', // resolved later if needed
    type: 'standalone'
  }));
}
