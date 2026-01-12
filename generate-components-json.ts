import path from 'path';
import fs from 'fs-extra';
import { cloneRepo } from './clone-repo.js';
import { Project } from 'ts-morph';
import { parseComponent } from './tools/component-parser.js';
import { getComponentTsFiles } from './tools/scan.js';

const REPO_URL = 'https://github.com/primefaces/primeng.git';
const LOCAL_REPO_PATH = path.join(process.cwd(), 'tmp/design-system');

async function run() {
  // 1️⃣ Clone repo
  await cloneRepo(REPO_URL, LOCAL_REPO_PATH);

  // 2️⃣ Create ts-morph project FROM LOCAL PATH
  const project = new Project({
    tsConfigFilePath: path.join(LOCAL_REPO_PATH, 'tsconfig.json')
  });

  const srcPath = path.join(LOCAL_REPO_PATH, 'packages/primeng/src');
  const files = getComponentTsFiles(srcPath);

  const registry: Record<string, any> = {};

  for (const file of files) {
    const meta = parseComponent(file, project);
    if (!meta) continue;

    registry[meta.name.toLowerCase()] = meta;
  }

  // 3️⃣ Write output locally
  await fs.writeJson(
    path.join(process.cwd(), 'components.json'),
    registry,
    { spaces: 2 }
  );

  console.log('✅ components.json generated');
}

run();
