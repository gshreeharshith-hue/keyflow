const { app, BrowserWindow, shell } = require('electron');
const path = require('path');
const remote = process.env.KEYFLOW_URL || (require('../package.json').keyflow || {}).appUrl || '';
// Only hand real web links to the system browser (never file:, smb:, custom app protocols, etc.).
const isWebUrl = (u) => { try { return ['https:', 'http:'].includes(new URL(u).protocol); } catch (e) { return false; } };
function create() {
  const w = new BrowserWindow({
    width: 1180, height: 800, minWidth: 520, minHeight: 560, backgroundColor: '#13181b', title: 'Keyflow', autoHideMenuBar: true,
    icon: path.join(__dirname, '../build/icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, webSecurity: true }
  });
  remote ? w.loadURL(remote) : w.loadFile(path.join(__dirname, '../index.html'));
  w.webContents.setWindowOpenHandler(({ url }) => { if (isWebUrl(url)) shell.openExternal(url); return { action: 'deny' }; });
  // Block navigation to anything that is not a web page or the bundled app file.
  w.webContents.on('will-navigate', (e, url) => { if (!isWebUrl(url) && !url.startsWith('file://')) e.preventDefault(); });
}
app.whenReady().then(() => { create(); app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) create(); }); });
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
