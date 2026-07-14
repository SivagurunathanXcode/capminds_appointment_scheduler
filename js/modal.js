// Modal module

const ModalCtrl = (() => {
  const appointmentOverlay = document.getElementById('appointmentModalOverlay');
  const detailsOverlay = document.getElementById('detailsModalOverlay');
  const confirmOverlay = document.getElementById('confirmModalOverlay');
  const form = document.getElementById('appointmentForm');
  const modalTitle = document.getElementById('appointmentModalTitle');

  let prefilledDate = null;
  let confirmDeleteId = null;

  const dateInput = document.getElementById('appointmentDate');
  const timeInput = document.getElementById('appointmentTime');
  const datePlaceholder = document.getElementById('appointmentDatePlaceholder');
  const timePlaceholder = document.getElementById('appointmentTimePlaceholder');

  // Input field data
  function syncDateTimeDisplay() {
    datePlaceholder.textContent = dateInput.value
      ? Utils.formatDateReadable(dateInput.value)
      : 'Select Date';
    timePlaceholder.textContent = timeInput.value
      ? Utils.formatTime12(timeInput.value)
      : 'Select Time';
  }

  function clearErrors() {
    form.querySelectorAll('.form-error').forEach(el => el.textContent = '');
    form.querySelectorAll('.field-box.has-error, .form-group.has-error')
      .forEach(el => el.classList.remove('has-error'));
  }

  function populateDatalists() {
    fillDatalist('patientNameList', Storage.distinctValues('patientName'));
  }

  function fillDatalist(id, values) {
    const el = document.getElementById(id);
    el.innerHTML = values.map(v => `<option value="${Utils.escapeHtml(v)}"></option>`).join('');
  }

  function fillSelect(id, values, placeholder) {
    const el = document.getElementById(id);
    const current = el.value;
    el.innerHTML = `<option value="">${placeholder}</option>` +
      values.map(v => `<option value="${Utils.escapeHtml(v)}">${Utils.escapeHtml(v)}</option>`).join('');
    if (values.includes(current)) el.value = current;
  }

  function openAppointmentModal({ date, editId } = {}) {
    clearErrors();
    form.reset();
    document.getElementById('appointmentId').value = '';
    populateDatalists();

    const y = new Date().getFullYear(), m = String(new Date().getMonth()+1).padStart(2,'0'), d = String(new Date().getDate()).padStart(2,'0');
    dateInput.min = `${y}-${m}-${d}`;

    if (editId) {
      const appt = Storage.getById(editId);
      if (appt) {
        modalTitle.textContent = 'Edit Appointment';
        document.getElementById('appointmentId').value = appt.id;
        document.getElementById('patientName').value = appt.patientName;
        document.getElementById('doctorName').value = appt.doctorName;
        document.getElementById('hospitalName').value = appt.hospitalName;
        document.getElementById('specialty').value = appt.specialty;
        document.getElementById('appointmentDate').value = appt.date;
        document.getElementById('appointmentTime').value = appt.time;
        document.getElementById('reason').value = appt.reason || '';
      }
    } else {
      modalTitle.textContent = 'Schedule Appointment';
      if (date) document.getElementById('appointmentDate').value = date;
    }

    syncDateTimeDisplay();
    appointmentOverlay.classList.add('is-open');
  }

  function closeAppointmentModal() {
    appointmentOverlay.classList.remove('is-open');
  }

  function setFieldError(id, message) {
    const errEl = document.getElementById('err-' + id);
    if (errEl) errEl.textContent = message;
    const box = document.getElementById(id)?.closest('.field-box') || document.getElementById(id)?.closest('.form-group');
    if (box) box.classList.add('has-error');
  }

  function validateForm() {
    clearErrors();
    let valid = true;

    const patient = document.getElementById('patientName').value.trim();
    const doctor = document.getElementById('doctorName').value.trim();
    const hospital = document.getElementById('hospitalName').value.trim();
    const specialty = document.getElementById('specialty').value;
    const date = document.getElementById('appointmentDate').value;
    const time = document.getElementById('appointmentTime').value;
    const reason = document.getElementById('reason').value.trim();

    if (!patient) {
      setFieldError('patientName', 'Please enter the patient\u2019s name.');
      valid = false;
    } else if (patient.length < 3) {
      setFieldError('patientName', 'Patient name should be at least 3 characters.');
      valid = false;
    }

    if (!doctor) {
      setFieldError('doctorName', 'Please enter the doctor\u2019s name.');
      valid = false;
    }

    if (!hospital) {
      setFieldError('hospitalName', 'Please enter the hospital name.');
      valid = false;
    }

    if (!specialty) {
      setFieldError('specialty', 'Please select a specialty.');
      valid = false;
    }

    if (!date) {
      setFieldError('appointmentDate', 'Please choose a date.');
      valid = false;
    } else {
      const [y, m, d] = date.split('-').map(Number);
      const chosen = new Date(y, m - 1, d);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (chosen < today) {
        setFieldError('appointmentDate', 'Date cannot be in the past.');
        valid = false;
      }
    }

    if (!time) {
      setFieldError('appointmentTime', 'Please choose a time.');
      valid = false;
    }

    if (!reason) {
      setFieldError('reason', 'Please share a reason for the visit.');
      valid = false;
    } else if (reason.length < 10) {
      setFieldError('reason', 'Reason should be at least 10 characters.');
      valid = false;
    }

    return valid;
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;

    const id = document.getElementById('appointmentId').value;
    const payload = {
      patientName: document.getElementById('patientName').value.trim(),
      doctorName: document.getElementById('doctorName').value.trim(),
      hospitalName: document.getElementById('hospitalName').value.trim(),
      specialty: document.getElementById('specialty').value,
      date: document.getElementById('appointmentDate').value,
      time: document.getElementById('appointmentTime').value,
      reason: document.getElementById('reason').value.trim(),
    };

    if (id) {
      Storage.update(id, payload);
      Utils.showToast('Appointment updated');
    } else {
      Storage.add(payload);
      Utils.showToast('Appointment booked');
    }

    closeAppointmentModal();
    document.dispatchEvent(new CustomEvent('appointments:changed'));
  }

  //  Details (per-day) modal 
  function openDetailsModal(iso) {
    prefilledDate = iso;
    const list = document.getElementById('detailsModalList');
    const appts = Storage.getByDate(iso);
    document.getElementById('detailsModalTitle').textContent =
      'Appointments — ' + Utils.formatDateReadable(iso);

    if (!appts.length) {
      list.innerHTML = `<p class="details-empty">No appointments on this date yet.</p>`;
    } else {
      list.innerHTML = appts.map(a => `
        <div class="detail-item">
          <div class="detail-item__info">
            <span class="detail-item__name">${Utils.escapeHtml(a.patientName)}</span>
            <span class="detail-item__meta">${Utils.escapeHtml(a.doctorName)} · ${Utils.escapeHtml(a.specialty)} · ${Utils.formatTime12(a.time)}</span>
          </div>
          <div class="detail-item__actions">
            <button class="edit-btn" data-edit="${a.id}" aria-label="Edit">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 20h9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>
            </button>
            <button class="delete-btn" data-delete="${a.id}" aria-label="Delete">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M4 7H20" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3H13.5A1.5 1.5 0 0 1 15 4.5V7" stroke="currentColor" stroke-width="1.8"/><path d="M6.5 7L7.3 19.2A2 2 0 0 0 9.3 21H14.7A2 2 0 0 0 16.7 19.2L17.5 7" stroke="currentColor" stroke-width="1.8"/></svg>
            </button>
          </div>
        </div>
      `).join('');
    }

    list.querySelectorAll('[data-edit]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeDetailsModal();
        openAppointmentModal({ editId: btn.dataset.edit });
      });
    });
    list.querySelectorAll('[data-delete]').forEach(btn => {
      btn.addEventListener('click', () => {
        openConfirmDelete(btn.dataset.delete, () => openDetailsModal(iso));
      });
    });

    detailsOverlay.classList.add('is-open');
  }

  function closeDetailsModal() {
    detailsOverlay.classList.remove('is-open');
  }

  //  Confirm delete 
  function openConfirmDelete(id, onDeletedRefresh) {
    confirmDeleteId = id;
    confirmOverlay.classList.add('is-open');
    confirmOverlay._onDeletedRefresh = onDeletedRefresh;
  }
  function closeConfirmDelete() {
    confirmOverlay.classList.remove('is-open');
    confirmDeleteId = null;
  }

  document.getElementById('confirmDeleteBtn').addEventListener('click', () => {
    if (confirmDeleteId) {
      Storage.remove(confirmDeleteId);
      Utils.showToast('Appointment deleted');
      const refresh = confirmOverlay._onDeletedRefresh;
      closeConfirmDelete();
      document.dispatchEvent(new CustomEvent('appointments:changed'));
      if (refresh) refresh();
    }
  });
  document.getElementById('confirmCancelBtn').addEventListener('click', closeConfirmDelete);

  //  Add note 
  const noteOverlay = document.getElementById('noteModalOverlay');
  const noteText = document.getElementById('noteText');
  let noteApptId = null;
  let noteRefreshCb = null;

  function openNoteModal(id, onSavedRefresh) {
    noteApptId = id;
    noteRefreshCb = onSavedRefresh;
    const appt = Storage.getById(id);
    noteText.value = (appt && appt.note) || '';
    document.getElementById('err-noteText').textContent = '';
    noteOverlay.classList.add('is-open');
  }

  function closeNoteModal() {
    noteOverlay.classList.remove('is-open');
    noteApptId = null;
  }

  document.getElementById('saveNoteBtn').addEventListener('click', () => {
    if (!noteApptId) return;
    Storage.update(noteApptId, { note: noteText.value.trim() });
    Utils.showToast('Note saved');
    const refresh = noteRefreshCb;
    closeNoteModal();
    document.dispatchEvent(new CustomEvent('appointments:changed'));
    if (refresh) refresh();
  });
  document.getElementById('cancelNoteBtn').addEventListener('click', closeNoteModal);
  document.getElementById('closeNoteModalBtn').addEventListener('click', closeNoteModal);

  dateInput.addEventListener('input', syncDateTimeDisplay);
  timeInput.addEventListener('input', syncDateTimeDisplay);

  //  wiring 
  document.getElementById('bookAppointmentBtn').addEventListener('click', () => openAppointmentModal());
  document.getElementById('closeAppointmentModalBtn').addEventListener('click', closeAppointmentModal);
  document.getElementById('cancelAppointmentBtn').addEventListener('click', closeAppointmentModal);
  form.addEventListener('submit', handleSubmit);

  document.getElementById('closeDetailsModalBtn').addEventListener('click', closeDetailsModal);
  document.getElementById('detailsAddAnotherBtn').addEventListener('click', () => {
    closeDetailsModal();
    openAppointmentModal({ date: prefilledDate });
  });

  [appointmentOverlay, detailsOverlay, confirmOverlay, noteOverlay].forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) overlay.classList.remove('is-open');
    });
  });

  return { openAppointmentModal, closeAppointmentModal, openDetailsModal, openConfirmDelete, openNoteModal };
})();
