(function () {
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const visitModal = document.getElementById('visit-modal');
  const visitModalDialog = document.getElementById('visit-modal-dialog');
  const visitConfirmation = document.getElementById('visit-confirmation');
  const inlineRegConfirmation = document.getElementById('inline-reg-confirmation');
  const qrHubModal = document.getElementById('qr-hub-modal');
  const qrHubModalDialog = document.getElementById('qr-hub-modal-dialog');
  const qrCodeContainer = document.getElementById('qr-code-container');
  const qrWebsiteLink = document.getElementById('qr-website-link');
  const qrWebsiteUrlText = document.getElementById('qr-website-url-text');
  let lastFocusedElement = null;

  const baseUrl = window.location.origin && window.location.origin !== 'null'
    ? window.location.origin + window.location.pathname
    : 'https://miniminds.childEd.com';

  const qrTargets = {
    hub: `${baseUrl}#connect`,
    whatsapp: 'https://wa.me/201279349229',
    facebook: 'https://www.facebook.com/profile.php?id=61597273395889',
    website: baseUrl,
  };

  function toggleMobileMenu() {
    if (!mobileMenu || !mobileMenuBtn) return;
    const isHidden = mobileMenu.hasAttribute('hidden');
    if (isHidden) {
      mobileMenu.removeAttribute('hidden');
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
    } else {
      mobileMenu.setAttribute('hidden', '');
      mobileMenuBtn.setAttribute('aria-expanded', 'false');
    }
  }

  function openVisitModal() {
    if (!visitModal) return;
    lastFocusedElement = document.activeElement;
    visitModal.removeAttribute('hidden');
    if (visitConfirmation) {
      visitConfirmation.setAttribute('hidden', '');
    }
    const firstInput = visitModal.querySelector('input');
    if (firstInput) {
      firstInput.focus();
    }
  }

  function closeVisitModal() {
    if (!visitModal) return;
    visitModal.setAttribute('hidden', '');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  function openQrHubModal() {
    if (!qrHubModal) return;
    lastFocusedElement = document.activeElement;
    if (qrWebsiteLink) {
      qrWebsiteLink.href = baseUrl;
    }
    if (qrWebsiteUrlText) {
      qrWebsiteUrlText.textContent = baseUrl;
    }
    qrHubModal.removeAttribute('hidden');
    const firstLink = qrHubModal.querySelector('a, button');
    if (firstLink) {
      firstLink.focus();
    }
  }

  function closeQrHubModal() {
    if (!qrHubModal) return;
    qrHubModal.setAttribute('hidden', '');
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
    }
  }

  function renderQrSvg(url) {
    if (!qrCodeContainer || typeof window.qrcode !== 'function') return;
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(url);
      qr.make();
      const count = qr.getModuleCount();
      const pad = 2;
      const size = count + pad * 2;
      let rects = `<rect width="${size}" height="${size}" rx="2" fill="#FFFFFF"/>`;
      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (qr.isDark(r, c)) {
            const isTopLeft = r < 7 && c < 7;
            const isTopRight = r < 7 && c >= count - 7;
            const isBottomLeft = r >= count - 7 && c < 7;
            let fill = '#3A4556';
            if (isTopLeft) fill = '#894D4E';
            else if (isTopRight) fill = '#426373';
            else if (isBottomLeft) fill = '#705D11';
            rects += `<rect x="${c + pad}" y="${r + pad}" width="1" height="1" rx="0.2" fill="${fill}"/>`;
          }
        }
      }
      qrCodeContainer.innerHTML = `<svg aria-label="Scannable QR code for ${url}" class="w-32 h-32" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">${rects}</svg>`;
    } catch (_err) {
      // Keep fallback SVG if QR generation fails
    }
  }

  function setQrMode(mode) {
    const targetUrl = qrTargets[mode] || qrTargets.hub;
    renderQrSvg(targetUrl);
    const buttons = document.querySelectorAll('.qr-mode-btn');
    buttons.forEach(function (btn) {
      const isActive = btn.getAttribute('data-qr-mode') === mode;
      btn.classList.toggle('bg-light-primary', isActive);
      btn.classList.toggle('text-light-on-primary', isActive);
      btn.classList.toggle('bg-light-surface-container-lowest', !isActive);
      btn.classList.toggle('text-ink-dark', !isActive);
    });
  }

  function submitVisitForm(event) {
    event.preventDefault();
    const form = event.target;
    const nameInput = form.querySelector('input[type="text"]');
    const parentName = nameInput ? nameInput.value.trim() : '';
    if (visitConfirmation) {
      visitConfirmation.textContent = parentName
        ? `Thank you, ${parentName}! Our team will reach out soon to welcome you and your little one.`
        : 'Thank you! Our team will reach out soon to welcome you and your little one.';
      visitConfirmation.removeAttribute('hidden');
    }
    form.reset();
  }

  function submitInlineReg(event) {
    event.preventDefault();
    const form = event.target;
    const childInput = form.querySelector('input[name="childName"]');
    const childName = childInput ? childInput.value.trim() : '';
    if (inlineRegConfirmation) {
      inlineRegConfirmation.textContent = childName
        ? `Registration received for ${childName}! Our admissions team will contact you shortly.`
        : 'Registration received! Our admissions team will contact you shortly.';
      inlineRegConfirmation.removeAttribute('hidden');
    }
    form.reset();
  }

  if (visitModal) {
    visitModal.addEventListener('click', function (event) {
      if (visitModalDialog && !visitModalDialog.contains(event.target)) {
        closeVisitModal();
      }
    });
  }

  if (qrHubModal) {
    qrHubModal.addEventListener('click', function (event) {
      if (qrHubModalDialog && !qrHubModalDialog.contains(event.target)) {
        closeQrHubModal();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (visitModal && !visitModal.hasAttribute('hidden')) {
        closeVisitModal();
      }
      if (qrHubModal && !qrHubModal.hasAttribute('hidden')) {
        closeQrHubModal();
      }
    }
  });

  // Render initial QR code & handle #connect scan destination
  setQrMode('hub');
  if (window.location.hash === '#connect') {
    openQrHubModal();
  }

  window.toggleMobileMenu = toggleMobileMenu;
  window.openVisitModal = openVisitModal;
  window.closeVisitModal = closeVisitModal;
  window.openQrHubModal = openQrHubModal;
  window.closeQrHubModal = closeQrHubModal;
  window.setQrMode = setQrMode;
  window.submitVisitForm = submitVisitForm;
  window.submitInlineReg = submitInlineReg;
})();
