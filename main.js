// 1. IMPORTAR LOS MÓDULOS NECESARIOS
const { app, BrowserWindow } = require('electron');
const path = require('path');

// Inicializar el módulo remoto (CRÍTICO para que funcione el guardado)
require('@electron/remote/main').initialize();

// 2. FUNCIÓN PARA CREAR LA VENTANA
function createWindow() {
  // Crea la ventana del navegador.
  const win = new BrowserWindow({
    width: 1100, // Un poco más ancho para que se vea bien el formulario
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true 
    }
  });

  // Habilitar el módulo remoto para esta ventana
  require('@electron/remote/main').enable(win.webContents);

  // Carga el index.html de la aplicación.
  win.loadFile('index.html');

  // **** HERRAMIENTAS DE DESARROLLO DESACTIVADAS ****
  // Si alguna vez necesitas depurar, quita las dos barras // del inicio
  // win.webContents.openDevTools(); 
}

// 3. SECCIÓN QUE ARRANCA LA APLICACIÓN
app.whenReady().then(createWindow);

// Salir cuando todas las ventanas estén cerradas
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});