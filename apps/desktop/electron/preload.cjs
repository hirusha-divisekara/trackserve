const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('trackserveDesktop', {
  platform: process.platform,
  appName: 'TrackServe',
});
