import simpleGit from 'simple-git';
import fs from 'fs-extra';

export async function cloneRepo(repoUrl: string, targetPath: string) {
  if (await fs.pathExists(targetPath)) {
    await fs.remove(targetPath);
  }

  console.log('📥 Cloning design system repo...');
  await simpleGit().clone(repoUrl, targetPath);
}
