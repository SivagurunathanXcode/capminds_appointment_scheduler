/**
 * Dashboard module. Renders the "Practice Dashboard" appointment table,
 * applying whatever patient/doctor search text and date-range filter the
 * user has entered. Shares its filter state with the Calendar via
 * getFilters() so both views always show the same appointments.
 */
const Dashboard = (() => {
  const tbody = document.getElementById('dashboardTableBody');
  const searchPatient = document.getElementById('searchPatient');
  const searchDoctor = document.getElementById('searchDoctor');
  const dateFrom = document.getElementById('filterDateFrom');
  const dateTo = document.getElementById('filterDateTo');

  const MIN_ROWS = 10; // keeps the table's height steady even with few/no appointments

  let currentFilters = { patient: '', doctor: '', from: '', to: '' };

  // ---------- filtering ----------

  function readFiltersFromInputs() {
    currentFilters = {
      patient: searchPatient.value.trim().toLowerCase(),
      doctor: searchDoctor.value.trim().toLowerCase(),
      from: dateFrom.value,
      to: dateTo.value
    };
    return currentFilters;
  }

  function getFiltered() {
    const filters = readFiltersFromInputs();
    return Storage.getAll()
      .filter(a => Utils.matchesFilters(a, filters))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }

  // ---------- rendering ----------

  function buildRow(appt) {
    return `
      <tr>
        <td class="link-cell">${Utils.escapeHtml(appt.patientName)}</td>
        <td class="link-cell">${Utils.escapeHtml(appt.doctorName)}</td>
        <td>${Utils.escapeHtml(appt.hospitalName)}</td>
        <td>${Utils.escapeHtml(appt.specialty)}</td>
        <td>${Utils.formatDateReadable(appt.date)}</td>
        <td class="link-cell">${Utils.formatTimeRange(appt.time)}</td>
        <td class="col-actions">
          <div class="row-actions">
            <button class="edit-btn" data-edit="${appt.id}">
              <img src="assets/icons/edit.png" class="action-icon" alt="Edit">
            </button>
            <button class="delete-btn" data-delete="${appt.id}">
              <img src="assets/icons/delete.png" class="action-icon" alt="Delete">
            </button>
          </div>
        </td>
      </tr>`;
  }

  /** A blank filler row, used to keep the table a consistent height. */
  function buildBlankRow() {
    return `<tr>${'<td>&nbsp;</td>'.repeat(7)}</tr>`;
  }

  function render() {
    const list = getFiltered();

    const rows = list.map(buildRow);
    for (let i = list.length; i < MIN_ROWS; i++) {
      rows.push(buildBlankRow());
    }
    tbody.innerHTML = rows.join('');

    tbody.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => ModalCtrl.openAppointmentModal({ editId: btn.dataset.edit }));
    });
    tbody.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', () => ModalCtrl.openConfirmDelete(btn.dataset.delete, render));
    });
  }

  // ---------- wiring ----------

  function refreshBothViews() {
    render();
    Calendar.render();
  }

  document.getElementById('updateFiltersBtn').addEventListener('click', refreshBothViews);
  searchPatient.addEventListener('input', refreshBothViews);
  searchDoctor.addEventListener('input', refreshBothViews);
  document.addEventListener('appointments:changed', render);

  return {
    render,
    getFilters: () => currentFilters
  };
})();
