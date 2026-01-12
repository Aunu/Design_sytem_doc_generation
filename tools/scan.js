"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getComponentTsFiles = getComponentTsFiles;
// tools/scan.ts
var fs_1 = require("fs");
var path_1 = require("path");
function getComponentTsFiles(srcPath) {
    return fs_1.default.readdirSync(srcPath)
        .map(function (folder) { return path_1.default.join(srcPath, folder); })
        .filter(function (p) { return fs_1.default.statSync(p).isDirectory(); })
        .map(function (dir) {
        var name = path_1.default.basename(dir);
        return path_1.default.join(dir, "".concat(name, ".ts"));
    })
        .filter(fs_1.default.existsSync);
}
