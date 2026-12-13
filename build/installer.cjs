const fs = require('node:fs/promises');
const path = require('node:path');
const { build, Platform, Arch } = require('electron-builder');
const { compileWizard } = require('./wizard.cjs');

async function main() {
  if (process.platform !== 'win32') throw new Error('Build installer di Windows.');
  const projectDir = path.resolve(__dirname, '..');
  const { version } = require('./config.json');
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error('Isi version di build/config.json dengan format seperti 0.1.0.');
  }
  const output = path.join(projectDir, 'dist', version);
  await fs.mkdir(output, { recursive: true });
  const lock = path.join(output, '.build-lock');
  const reservation = await fs.open(lock, 'wx');
  try {
    const engineDir = path.join(output, 'engine');
    await build({ projectDir, targets: Platform.WINDOWS.createTarget('nsis', Arch.x64), publish: 'never',
      config: {
        extends: null,
        // Use the configured version in the packaged app and installer metadata.
        extraMetadata: { version },
        appId: 'com.nexspace.app', productName: 'Nexspace',
        directories: { output: engineDir, buildResources: __dirname },
        files: ['out/**/*', 'package.json'],
        electronDist: path.join(projectDir, 'node_modules', 'electron', 'dist'),
        electronLanguages: ['en-US', 'id'],
        // node-pty ships N-API prebuilds. Rebuilding would unnecessarily require Visual Studio.
        npmRebuild: false,
        asarUnpack: ['node_modules/node-pty/**/*'],
        win: { icon: path.join(__dirname, 'icon.ico'), signExecutable: false, artifactName: 'Nexspace-${version}-engine.${ext}' },
        nsis: { include: path.join(__dirname, 'installer.nsh'), installerIcon: path.join(__dirname, 'icon.ico'),
          uninstallerIcon: path.join(__dirname, 'icon.ico'), oneClick: false, perMachine: false,
          allowToChangeInstallationDirectory: true, createDesktopShortcut: true, shortcutName: 'Nexspace', runAfterFinish: false },
      },
    });
    const enginePath = path.join(engineDir, `Nexspace-${version}-engine.exe`);
    const pending = path.join(output, `Nexspace-${version}.pending.exe`);
    const installer = path.join(output, `Nexspace-${version}.exe`);
    await compileWizard({ version, enginePath, outputPath: pending });
    if ((await fs.stat(pending)).size <= (await fs.stat(enginePath)).size) throw new Error('Installer tidak berisi payload aplikasi.');
    await fs.rename(pending, installer);
    await fs.writeFile(path.join(output, 'build-status.json'), JSON.stringify({ version, status: 'complete', installer: path.basename(installer) }, null, 2));
    console.log(`Installer ready: ${installer}`);
  } finally {
    await reservation.close();
    await fs.unlink(lock);
  }
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
