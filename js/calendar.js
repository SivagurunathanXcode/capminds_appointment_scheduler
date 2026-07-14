/**
 * Calendar module. Renders the monthly grid, keeps it in sync with
 * whatever the Dashboard's search/date filters currently are, and wires
 * up month navigation plus per-appointment edit/delete/note actions on
 * each chip.
 */
const Calendar = (() => {
  const grid = document.getElementById('calendarGrid');
  const weekdaysEl = document.getElementById('calendarWeekdays');
  const titleEl = document.getElementById('calendarTitle');
  const subtitleEl = document.getElementById('calendarSubtitle');

  const today = new Date();
  let viewYear = today.getFullYear();
  let viewMonth = today.getMonth();

  // ---------- weekday header ----------

  function renderWeekdays() {
    weekdaysEl.innerHTML = Utils.WEEKDAYS.map(w => `<div>${w}</div>`).join('');
  }

  // ---------- month grid ----------

  /** Builds the list of cells for the visible month, including the
   *  leading/trailing days from the previous/next month needed to
   *  complete full weeks. */
  function buildCells() {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startDay = firstOfMonth.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells = [];

    // leading days from the previous month
    for (let i = startDay - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const m = viewMonth === 0 ? 11 : viewMonth - 1;
      const y = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({ day: d, month: m, year: y, otherMonth: true });
    }

    // days in the current month
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, month: viewMonth, year: viewYear, otherMonth: false });
    }

    // trailing days to complete the final week row (grid is always a multiple of 7)
    let next = 1;
    while (cells.length % 7 !== 0) {
      const m = viewMonth === 11 ? 0 : viewMonth + 1;
      const y = viewMonth === 11 ? viewYear + 1 : viewYear;
      cells.push({ day: next, month: m, year: y, otherMonth: true });
      next++;
    }

    return cells;
  }

  /** Builds one appointment chip, including its edit/delete/note actions. */
  function buildChip(appt) {
    const chip = document.createElement('div');
    chip.className = 'event-chip';
    chip.innerHTML = `
      <span class="event-chip__top">
        <span class="event-chip__label">
          <img src="assets/icons/patient.png" class="event-chip__icon" alt="Patient">
          <span class="event-chip__text">
            ${Utils.escapeHtml(appt.patientName)}
            <span class="event-chip__status">(Arrived)</span>
            ${Utils.formatTimeRange(appt.time)}
          </span>
        </span>
      </span>
      <span class="event-chip__actions">
        <button data-edit="${appt.id}" aria-label="Edit">
          <img src="assets/icons/edit-chip.png" width="16" height="15" alt="Edit">
        </button>
        <button data-delete="${appt.id}" aria-label="Delete">
          <img src="assets/icons/delete-chip.png" width="16" height="15" alt="Delete">
        </button>
        <button data-note="${appt.id}" aria-label="Add note">
          <img src="assets/icons/add-chip.png" width="16" height="15" alt="Add note">
        </button>
      </span>`;

    chip.querySelector('[data-edit]').addEventListener('click', (e) => {
      e.stopPropagation();
      ModalCtrl.openAppointmentModal({ editId: appt.id });
    });
    chip.querySelector('[data-delete]').addEventListener('click', (e) => {
      e.stopPropagation();
      ModalCtrl.openConfirmDelete(appt.id, () => render());
    });
    chip.querySelector('[data-note]').addEventListener('click', (e) => {
      e.stopPropagation();
      ModalCtrl.openNoteModal(appt.id, () => render());
    });

    return chip;
  }

  /** Builds one full calendar-day cell: date label + visible chips + "+N more". */
  function buildDayCell(cell) {
    const iso = Utils.toISODate(cell.year, cell.month, cell.day);
    const isToday = iso === Utils.toISODate(today.getFullYear(), today.getMonth(), today.getDate());
    const isFirstOfMonth = cell.day === 1;

    const div = document.createElement('div');
    div.className = 'calendar-cell'
      + (cell.otherMonth ? ' is-other-month' : '')
      + (isToday ? ' is-today' : '');
    div.dataset.date = iso;

    const dateEl = document.createElement('div');
    dateEl.className = 'calendar-cell__date';
    dateEl.textContent = isFirstOfMonth
      ? `${Utils.MONTH_NAMES[cell.month].slice(0, 3)} ${cell.day}`
      : String(cell.day);
    div.appendChild(dateEl);

    const eventsWrap = document.createElement('div');
    eventsWrap.className = 'calendar-cell__events';

    const dayAppts = Storage.getByDate(iso);
    const visibleAppts = dayAppts.filter(a => Utils.matchesFilters(a, Dashboard.getFilters()));
    const shown = visibleAppts.slice(0, 2);

    shown.forEach(appt => eventsWrap.appendChild(buildChip(appt)));

    if (visibleAppts.length > shown.length) {
      const more = document.createElement('div');
      more.className = 'event-chip-more';
      more.textContent = `+${visibleAppts.length - shown.length} more`;
      eventsWrap.appendChild(more);
    }

    div.appendChild(eventsWrap);

    div.addEventListener('click', () => {
      if (dayAppts.length) {
        ModalCtrl.openDetailsModal(iso);
      } else {
        ModalCtrl.openAppointmentModal({ date: iso });
      }
    });

    return div;
  }

  function render() {
    titleEl.textContent = `${Utils.MONTH_NAMES[viewMonth]} ${viewYear}`;
    subtitleEl.textContent = 'James Marry';

    grid.innerHTML = '';
    buildCells().forEach(cell => grid.appendChild(buildDayCell(cell)));
  }

  // ---------- month navigation ----------

  function prevMonth() {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    render();
  }

  function nextMonth() {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    render();
  }

  function goToday() {
    viewYear = today.getFullYear();
    viewMonth = today.getMonth();
    render();
  }

  // ---------- wiring ----------

  document.getElementById('prevMonthBtn').addEventListener('click', prevMonth);
  document.getElementById('nextMonthBtn').addEventListener('click', nextMonth);
  document.getElementById('todayBtn').addEventListener('click', goToday);
  document.addEventListener('appointments:changed', render);

  renderWeekdays();

  return { render };
})();
