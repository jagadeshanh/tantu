(() => {
  const KEY = 'tantu-theme', LEGACY_KEY = 'querydeck-theme', mq = matchMedia('(prefers-color-scheme: dark)'), subs = [];
  const get = () => { try { return localStorage.getItem(KEY) || localStorage.getItem(LEGACY_KEY) || 'system'; } catch { return 'system'; } };
  const isDark = () => get() === 'dark' || (get() === 'system' && mq.matches);
  const apply = () => { document.documentElement.classList.toggle('dark', isDark()); subs.forEach((f) => f(isDark(), get())); };
  const set = (v) => { try { localStorage.setItem(KEY, v); } catch {} apply(); };
  mq.addEventListener('change', apply);
  window.Theme = { get, set, isDark, onChange: (f) => subs.push(f) };
  document.documentElement.classList.toggle('dark', isDark());
})();
