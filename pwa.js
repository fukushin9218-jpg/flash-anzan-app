(() => {
  const status = document.getElementById('offlineStatus');
  const install = document.getElementById('installApp');
  let installEvent;
  const showStatus = message => { if (status) status.textContent = message; };
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    installEvent = event;
    if (install) install.hidden = false;
  });
  if (install) install.addEventListener('click', async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    installEvent = null;
    install.hidden = true;
  });
  window.addEventListener('appinstalled', () => { if (install) install.hidden = true; });
  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    showStatus('オフライン利用には HTTPS の公開ページから開いてください。');
    return;
  }
  navigator.serviceWorker.register('./sw.js').then(registration => {
    const watch = worker => {
      if (!worker) return;
      const check = () => {
        if (worker.state === 'redundant' && !registration.active) showStatus('オフライン用データを準備できませんでした。通信状態を確認して開き直してください。');
      };
      worker.addEventListener('statechange', check);
      check();
    };
    watch(registration.installing);
    registration.addEventListener('updatefound', () => watch(registration.installing));
    return navigator.serviceWorker.ready;
  }).then(() => {
    showStatus('オフライン用データを準備できました。');
  }).catch(() => showStatus('オフライン用データを準備できませんでした。通信状態を確認してください。'));
})();
