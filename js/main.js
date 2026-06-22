const N8N_WEBHOOK_URL = 'https://mexamerik.app.n8n.cloud/webhook-test/data-client';

// ============================================
//  ELEMENTOS DEL DOM
// ============================================
const form = document.getElementById('leadForm');
const btnSubmit = document.getElementById('btnSubmit');
const formArea = document.getElementById('formArea');
const successArea = document.getElementById('successArea');
const newLeadBtn = document.getElementById('newLeadBtn');
const toast = document.getElementById('toast');
let toastTimer = null;

// ============================================
//  VALIDACIONES
// ============================================
const validators = {
  nombre: v => v.trim().length >= 3,
  telefono: v => /^[0-9]{10}$/.test(v.replace(/\s/g, '')),
  correo: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
  ingreso_mensual: v => parseFloat(v) > 0,
  tipo_comprobacion: v => v !== '',
  historial: v => v !== '',
  valor_vivienda: v => parseFloat(v) > 0,
  estado: v => v !== '',
};

const errorMessages = {
  nombre: 'Ingresa tu nombre completo (mín. 3 caracteres)',
  telefono: 'Ingresa un teléfono válido de 10 dígitos',
  correo: 'Ingresa un correo electrónico válido',
  ingreso_mensual: 'Ingresa un ingreso mensual mayor a $0',
  tipo_comprobacion: 'Selecciona el tipo de comprobación',
  historial: 'Selecciona tu historial crediticio',
  valor_vivienda: 'Ingresa el valor de la vivienda mayor a $0',
  estado: 'Selecciona tu estado',
};

function validateField(id) {
  const input = document.getElementById(id);
  const errEl = document.getElementById(`err_${id}`);
  if (!input || !validators[id]) return true;

  const valid = validators[id](input.value);
  input.classList.toggle('invalid', !valid);
  if (errEl) {
    errEl.textContent = valid ? '' : errorMessages[id];
    errEl.classList.toggle('show', !valid);
  }
  return valid;
}

function validateAll() {
  return Object.keys(validators).map(id => validateField(id)).every(Boolean);
}

// Live validation on blur
Object.keys(validators).forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('blur', () => validateField(id));
    el.addEventListener('input', () => {
      if (el.classList.contains('invalid')) validateField(id);
    });
  }
});

// ============================================
//  TOAST
// ============================================
function showToast(msg, type = 'success') {
  clearTimeout(toastTimer);
  toast.textContent = '';
  const icon = document.createElement('span');
  icon.className = 'toast-icon';
  icon.textContent = type === 'success' ? '✅' : '❌';
  const text = document.createElement('span');
  text.textContent = msg;
  toast.appendChild(icon);
  toast.appendChild(text);
  toast.className = `toast ${type} show`;
  toastTimer = setTimeout(() => toast.classList.remove('show'), 4500);
}

// ============================================
//  ENVÍO A N8N
// ============================================
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validateAll()) {
    showToast('Por favor corrige los campos marcados en rojo', 'error');
    // Scroll al primer error
    const firstInvalid = form.querySelector('.invalid');
    if (firstInvalid) firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  // Construir payload
  const payload = {
    nombre: document.getElementById('nombre').value.trim(),
    telefono: document.getElementById('codigo_pais').value + document.getElementById('telefono').value.replace(/\D/g, ''),
    correo: document.getElementById('correo').value.trim(),
    ingreso_mensual: parseFloat(document.getElementById('ingreso_mensual').value),
    tipo_comprobacion: document.getElementById('tipo_comprobacion').value,
    historial_crediticio: document.getElementById('historial').value,
    valor_vivienda: parseFloat(document.getElementById('valor_vivienda').value),
    estado: document.getElementById('estado').value,
    fecha_registro: new Date().toISOString(),
    fuente: 'Formulario Web SOC Asesores',
  };

  // Estado de carga
  btnSubmit.classList.add('loading');
  btnSubmit.disabled = true;

  try {
    const response = await fetch(N8N_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      // Éxito
      formArea.style.display = 'none';
      successArea.classList.add('show');
      successArea.querySelector('.success-name').textContent = payload.nombre.split(' ')[0];
    } else {
      throw new Error(`Servidor respondió: ${response.status}`);
    }
  } catch (err) {
    console.error('Error al enviar a N8N:', err);
    showToast('No se pudo conectar con el servidor. Intenta de nuevo.', 'error');
  } finally {
    btnSubmit.classList.remove('loading');
    btnSubmit.disabled = false;
  }
});

// ============================================
//  NUEVA SOLICITUD
// ============================================
newLeadBtn.addEventListener('click', () => {
  form.reset();
  successArea.classList.remove('show');
  formArea.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
  // Limpiar errores
  document.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
  document.querySelectorAll('.field-error').forEach(el => el.classList.remove('show'));
});

// ============================================
//  FORMATEO DE NÚMEROS
// ============================================
['ingreso_mensual', 'valor_vivienda'].forEach(id => {
  const input = document.getElementById(id);
  if (!input) return;
  input.addEventListener('keydown', (e) => {
    // Solo permitir números, backspace, delete, tab, flechas, punto
    if (![8, 9, 13, 37, 38, 39, 40, 46, 110, 190].includes(e.keyCode) && !/[0-9]/.test(e.key)) {
      e.preventDefault();
    }
  });
});

// ============================================
//  ANIMACIÓN DE ENTRADA
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  const card = document.querySelector('.glass-card');
  if (card) card.style.animationDelay = '0.1s';
});
