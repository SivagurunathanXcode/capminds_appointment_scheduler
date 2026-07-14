/**
 * App entry point. Wires up the sidebar navigation (Calendar / Dashboard
 * tabs) and the collapse toggle, then triggers the first render.
 */
(function () {
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');

  const navButtons = document.querySelectorAll('.sidebar__link');
  const views = document.querySelectorAll('.view');

  function switchView(name) {
    navButtons.forEach(btn => btn.classList.toggle('is-active', btn.dataset.view === name));
    views.forEach(v => v.classList.toggle('is-active', v.id === name + 'View'));
    if (name === 'dashboard') Dashboard.render();
    if (name === 'calendar') Calendar.render();
  }

  navButtons.forEach(btn => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  sidebarToggle.addEventListener('click', () => {
    sidebar.classList.toggle('is-collapsed');
  });

  // initial render
  Calendar.render();
  Dashboard.render();
})();
