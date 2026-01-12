import { ClassDeclaration } from 'ts-morph';
import { ImportEntry } from './interface';

export function extractFormsImports(cls: ClassDeclaration): ImportEntry[] {
  const imports: ImportEntry[] = [];

  // Detect ControlValueAccessor
  const implementsCVA = cls.getImplements().some(i =>
    i.getText().includes('ControlValueAccessor')
  );

  if (implementsCVA) {
    imports.push({
      symbol: 'FormsModule',
      from: '@angular/forms',
      type: 'angular'
    });
  }

  return imports;
}
