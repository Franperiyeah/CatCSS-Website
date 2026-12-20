const form = document.getElementById('email-demo');
const email = document.getElementById('demo-email');
const error = document.getElementById('demo-error');
const result = document.getElementById('result');
const spanish = document.documentElement.lang === 'es';
function clearMessage() {
  error.hidden = true;
  error.textContent = '';
  email.removeAttribute('aria-invalid');
  email.setAttribute('aria-describedby', 'demo-help');
  result.textContent = '';
}
function showError() {
  error.textContent = email.validity.valueMissing
    ? spanish
      ? 'Escribe tu correo electrónico.'
      : 'Enter your email address.'
    : spanish
      ? 'Revisa el formato. Prueba con ana@example.com.'
      : 'Check the format. Try ana@example.com.';
  error.hidden = false;
  email.setAttribute('aria-invalid', 'true');
  email.setAttribute('aria-describedby', 'demo-help demo-error');
  email.focus();
}
form.addEventListener('submit', (event) => {
  event.preventDefault();
  clearMessage();
  if (!email.validity.valid) return showError();
  result.textContent = spanish
    ? 'Formato válido. No se ha enviado nada.'
    : 'Valid format. Nothing was sent.';
});
form.addEventListener('reset', clearMessage);
email.addEventListener('input', () => {
  if (!error.hidden && !email.validity.valid) showError();
  else clearMessage();
});
form.noValidate = true;
form.querySelector('[type=submit]').disabled = false;
