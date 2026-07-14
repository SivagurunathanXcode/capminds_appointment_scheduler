/**
 * Storage module. Wraps localStorage. Starts completely empty —
 * no demo/seed appointments are ever inserted.
 */
const Storage = (() => {
  const KEY = 'capminds_appointments';

  function getAll() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveAll(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  function add(appointment) {
    const list = getAll();
    const withId = { ...appointment, id: Utils.uid() };
    list.push(withId);
    saveAll(list);
    return withId;
  }

  function update(id, patch) {
    const list = getAll();
    const idx = list.findIndex(a => a.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...patch };
    saveAll(list);
    return list[idx];
  }

  function remove(id) {
    const list = getAll().filter(a => a.id !== id);
    saveAll(list);
  }

  function getById(id) {
    return getAll().find(a => a.id === id) || null;
  }

  function getByDate(iso) {
    return getAll().filter(a => a.date === iso);
  }

  function distinctValues(field) {
    return [...new Set(getAll().map(a => a[field]).filter(Boolean))];
  }

  return { getAll, add, update, remove, getById, getByDate, distinctValues };
})();
