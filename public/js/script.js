// Example starter JavaScript for disabling form submissions if there are invalid fields
(() => {
  'use strict'

  // Fetch all the forms we want to apply custom Bootstrap validation styles to
  const forms = document.querySelectorAll('.needs-validation')

  // Loop over them and prevent submission
  Array.from(forms).forEach(form => {
    form.addEventListener('submit', (event) => {
      if (!form.checkValidity()) {
        event.preventDefault()
        event.stopPropagation()
      }

      form.classList.add('was-validated')
    }, false)
  })
})()

// Reusable delete confirmation modal to avoid native confirm() popups.
(() => {
  const modalEl = document.getElementById('wlDeleteConfirmModal');
  const confirmBtn = document.getElementById('wlDeleteConfirmAction');
  const confirmText = document.getElementById('wlDeleteConfirmText');
  if (!modalEl || !confirmBtn || !confirmText || typeof bootstrap === 'undefined') return;

  const deleteModal = new bootstrap.Modal(modalEl);
  let pendingForm = null;

  document.addEventListener('submit', (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement) || !form.matches('[data-confirm-delete]')) return;
    event.preventDefault();
    pendingForm = form;
    confirmText.textContent =
      form.getAttribute('data-confirm-text') ||
      'This action cannot be undone. Do you want to continue?';
    deleteModal.show();
  });

  confirmBtn.addEventListener('click', () => {
    if (!pendingForm) return;
    const formToSubmit = pendingForm;
    pendingForm = null;
    deleteModal.hide();
    formToSubmit.submit();
  });

  modalEl.addEventListener('hidden.bs.modal', () => {
    pendingForm = null;
  });
})();