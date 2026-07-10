(function () {
  const emailForm = document.getElementById('emailForm');
  const otpForm = document.getElementById('otpForm');
  const signedInState = document.getElementById('signedInState');

  const emailInput = document.getElementById('email');
  const otpInput = document.getElementById('otp');
  const otpEmailLabel = document.getElementById('otpEmailLabel');
  const signedInEmailLabel = document.getElementById('signedInEmailLabel');

  const emailError = document.getElementById('emailError');
  const otpError = document.getElementById('otpError');

  const sendCodeBtn = document.getElementById('sendCodeBtn');
  const verifyBtn = document.getElementById('verifyBtn');
  const resendBtn = document.getElementById('resendBtn');
  const changeEmailBtn = document.getElementById('changeEmailBtn');
  const signOutBtn = document.getElementById('signOutBtn');

  let pendingEmail = '';

  function showError(el, message) {
    el.textContent = message;
    el.classList.remove('d-none');
  }

  function hideError(el) {
    el.classList.add('d-none');
  }

  function setLoading(btn, isLoading) {
    btn.disabled = isLoading;
    btn.classList.toggle('btn-loading', isLoading);
  }

  async function parseResponse(res) {
    return res.json().catch(() => ({}));
  }

  function showForm(form) {
    emailForm.classList.add('d-none');
    otpForm.classList.add('d-none');
    signedInState.classList.add('d-none');
    form.classList.remove('d-none');
  }

  function showSignedIn(email) {
    emailForm.classList.add('d-none');
    otpForm.classList.add('d-none');
    signedInEmailLabel.textContent = email;
    signedInState.classList.remove('d-none');
  }

  async function checkSession() {
    try {
      const res = await fetch('/api/auth/get-session');
      if (!res.ok) return;
      const data = await parseResponse(res);
      if (data && data.user && data.user.email) {
        showSignedIn(data.user.email);
      }
    } catch (err) {
      // Not signed in, or offline — leave the sign-in form visible.
    }
  }

  emailForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    hideError(emailError);

    const email = emailInput.value.trim();
    if (!email) return;

    setLoading(sendCodeBtn, true);
    try {
      const res = await fetch('/api/auth/email-otp/send-verification-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, type: 'sign-in' }),
      });
      const data = await parseResponse(res);
      if (!res.ok) {
        throw new Error(data.message || 'Could not send the code. Please try again.');
      }

      pendingEmail = email;
      otpEmailLabel.textContent = email;
      otpInput.value = '';
      showForm(otpForm);
      otpInput.focus();
    } catch (err) {
      showError(emailError, err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(sendCodeBtn, false);
    }
  });

  otpForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    hideError(otpError);

    const otp = otpInput.value.trim();
    if (!otp) return;

    setLoading(verifyBtn, true);
    try {
      const res = await fetch('/api/auth/sign-in/email-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingEmail, otp }),
      });
      const data = await parseResponse(res);
      if (!res.ok) {
        throw new Error(data.message || 'Invalid or expired code. Please try again.');
      }

      showSignedIn(pendingEmail);
    } catch (err) {
      showError(otpError, err.message || 'Invalid or expired code. Please try again.');
    } finally {
      setLoading(verifyBtn, false);
    }
  });

  resendBtn.addEventListener('click', async function () {
    if (!pendingEmail) return;
    hideError(otpError);
    resendBtn.disabled = true;
    try {
      await fetch('/api/auth/email-otp/send-verification-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: pendingEmail, type: 'sign-in' }),
      });
    } catch (err) {
      // The user can retry by clicking again.
    } finally {
      resendBtn.disabled = false;
    }
  });

  changeEmailBtn.addEventListener('click', function () {
    hideError(otpError);
    showForm(emailForm);
    emailInput.focus();
  });

  signOutBtn.addEventListener('click', async function () {
    signOutBtn.disabled = true;
    try {
      await fetch('/api/auth/sign-out', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{}',
      });
    } catch (err) {
      // Ignore — reload will still reflect the current session state.
    } finally {
      window.location.reload();
    }
  });

  checkSession();
})();
