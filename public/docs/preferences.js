(() => {
  try {
    const value = localStorage.getItem('catcss.docs.theme');
    if (value === 'dark' || value === 'light') document.documentElement.dataset.catTheme = value;
  } catch {
    /* The system theme remains available without storage. */
  }
})();
