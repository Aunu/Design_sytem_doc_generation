"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseComponent = parseComponent;
function parseComponent(tsFilePath, project) {
    var _a, _b, _c;
    var sourceFile = project.getSourceFile(tsFilePath);
    if (!sourceFile)
        return null;
    var cls = sourceFile.getClasses()[0];
    if (!cls)
        return null;
    var decorator = cls.getDecorator('Component');
    if (!decorator)
        return null;
    var decoratorText = decorator.getArguments()[0].getText();
    var selectorMatch = decoratorText.match(/selector:\s*['"`](.*?)['"`]/);
    var inputs = {};
    var outputs = {};
    cls.getProperties().forEach(function (prop) {
        var _a, _b, _c, _d;
        if (prop.getDecorator('Input')) {
            inputs[prop.getName()] = {
                type: prop.getType().getText(),
                default: (_b = (_a = prop.getInitializer()) === null || _a === void 0 ? void 0 : _a.getText()) !== null && _b !== void 0 ? _b : null,
                description: (_d = (_c = prop.getJsDoc()) === null || _c === void 0 ? void 0 : _c.getComment()) !== null && _d !== void 0 ? _d : null
            };
        }
        if (prop.getDecorator('Output')) {
            outputs[prop.getName()] = prop.getType().getText();
        }
    });
    const imports = buildComponentImports(componentClass, project);
    return {
        name: (_a = cls.getName()) === null || _a === void 0 ? void 0 : _a.replace('Component', ''),
        selector: selectorMatch === null || selectorMatch === void 0 ? void 0 : selectorMatch[1],
        inputs: inputs,
        outputs: outputs,
        imports: imports,
        description: (_c = (_b = cls.getJsDoc()) === null || _b === void 0 ? void 0 : _b.getComment()) !== null && _c !== void 0 ? _c : null
    };
}
