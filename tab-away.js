if (window === window.top) {
  const originalTitle = document.title;
  const updateTitle = () => {
    document.title = document.hidden ? 'Gone hiking…' : originalTitle;
  };
  document.addEventListener('visibilitychange', updateTitle);
  window.addEventListener('pageshow', updateTitle);
  updateTitle();
}
