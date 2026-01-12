// tools/component-parser.ts
import { Project } from 'ts-morph';

import { buildComponentImports } from './buildImports.js';

export function parseComponent(tsFilePath: string, project: Project) {
  const sourceFile = project.getSourceFile(tsFilePath);
  if (!sourceFile) return null;

  const cls = sourceFile.getClasses()[0];
  if (!cls) return null;

  const decorator = cls.getDecorator('Component');
  if (!decorator) return null;

  const decoratorText = decorator.getArguments()[0].getText();
  const selectorMatch = decoratorText.match(/selector:\s*['"`](.*?)['"`]/);

  const inputs: Record<string, any> = {};
  const outputs: Record<string, any> = {};

  cls.getProperties().forEach(prop => {
    if (prop.getDecorator('Input')) {
      inputs[prop.getName()] = {
        type: prop.getType().getText(),
        default: prop.getInitializer()?.getText() ?? null,
        description: prop.getJsDocs()[0]?.getComment() ?? null
      };
    }

    if (prop.getDecorator('Output')) {
      outputs[prop.getName()] = prop.getType().getText();
    }
  });
  const imports = buildComponentImports(cls, project);
  return {
    name: cls.getName()?.replace('Component', ''),
    selector: selectorMatch?.[1],
    inputs,
    outputs,
    imports,
    description: cls.getJsDocs()[0]?.getComment() ?? null
  };
}