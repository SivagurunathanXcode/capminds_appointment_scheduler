/**
 * Utils module. Small, framework-free helper functions shared by every
 * other module: date/time formatting, id generation, HTML escaping,
 * toast notifications, and the search/date-range filter check used by
 * both the Calendar and the Dashboard.
 */
const Utils = (() => {
  const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  const WEEKDAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

  // ---------- id & date helpers ----------

  function uid() {
    return 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function toISODate(y, m, d) {
    return `${y}-${pad(m + 1)}-${pad(d)}`;
  }

  // ---------- formatting helpers ----------

  function formatTime12(hhmm) {
    if (!hhmm) return '';
    const [h, m] = hhmm.split(':').map(Number);
    const period = h >= 12 ? 'PM' : 'AM';
    let h12 = h % 12;
    if (h12 === 0) h12 = 12;
    return `${h12}:${pad(m)} ${period}`;
  }

  /** Renders a 15-minute appointment slot as "12:00 AM - 12:15 AM". */
  function formatTimeRange(hhmm) {
    if (!hhmm) return '';
    const [hour, minute] = hhmm.split(':').map(Number);

    const start = new Date();
    start.setHours(hour, minute, 0, 0);
    const end = new Date(start);
    end.setMinutes(end.getMinutes() + 15);

    const format = (date) => {
      let h = date.getHours();
      const m = pad(date.getMinutes());
      const ampm = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      return `${h}:${m} ${ampm}`;
    };

    return `${format(start)} - ${format(end)}`;
  }

  function formatDateReadable(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return `${pad(d)}/${pad(m)}/${y}`;
  }

  function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  // ---------- shared search / date-range filter ----------

  /**
   * Checks a single appointment against the current patient/doctor search
   * text and date-range filter. Used identically by Calendar and Dashboard
   * so both views always agree on which appointments are visible.
   */
  function matchesFilters(appt, filters) {
    if (filters.patient && !appt.patientName.toLowerCase().includes(filters.patient)) return false;
    if (filters.doctor && !appt.doctorName.toLowerCase().includes(filters.doctor)) return false;
    if (filters.from && appt.date < filters.from) return false;
    if (filters.to && appt.date > filters.to) return false;
    return true;
  }

  // ---------- toast notifications ----------

  function showToast(message, isError = false) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast' + (isError ? ' toast--error' : '');
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  return {
    MONTH_NAMES,
    WEEKDAYS,
    uid,
    pad,
    toISODate,
    formatTime12,
    formatTimeRange,
    formatDateReadable,
    escapeHtml,
    matchesFilters,
    showToast
  };
})();
