if (window === window.top && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/offline-worker.js').catch(error => {
    console.warn('Offline page unavailable', error);
  });
}
