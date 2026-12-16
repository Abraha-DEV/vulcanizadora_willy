(() => {
  'use strict';

  // Los teléfonos y horarios se leen de los datos del negocio.
  const business = JSON.parse(document.querySelector('#business-data').textContent);
  const messages = JSON.parse(document.querySelector('#contact-messages').textContent);
  const contacts = {
    general: business.telephone[0],
    mobile: business.telephone[1],
  };
  document.querySelectorAll('[data-contact]').forEach((link) => {
    const isCall = link.dataset.contact.endsWith('-call');
    const contact = link.dataset.contact.replace('-call', '');
    const phone = contacts[contact];
    if (!phone) return;
    link.href = isCall
      ? `tel:${phone}`
      : `https://wa.me/${phone.replace('+', '')}?text=${encodeURIComponent(messages[link.dataset.message] || messages.general)}`;
  });

  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const compactLayout = window.matchMedia('(max-width: 1000px)');
  if (toggle && nav) {
    const setMenu = (open) => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
      nav.inert = compactLayout.matches && !open;
    };
    setMenu(false);
    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener('click', (event) => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) setMenu(false);
    });
    compactLayout.addEventListener('change', () => {
      if (nav.contains(document.activeElement) && compactLayout.matches) toggle.focus();
      setMenu(false);
    });
  }

  const year = document.querySelector('#current-year');
  if (year) year.textContent = new Date().getFullYear();

  const status = document.querySelector('#business-status');
  if (!status) return;
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const schedule = business.openingHoursSpecification || [];
  const minutesFor = (value) => {
    const [hour, minute] = value.split(':').map(Number);
    return hour * 60 + minute;
  };
  const hoursFor = (day) => schedule.filter((row) => {
    const weekdays = Array.isArray(row.dayOfWeek) ? row.dayOfWeek : [row.dayOfWeek];
    return weekdays.some((value) => value.split('/').pop() === day) && row.opens !== row.closes;
  }).sort((a, b) => minutesFor(a.opens) - minutesFor(b.opens));
  const formatTime = (value) => {
    const [hour, minute] = value.split(':').map(Number);
    return `${hour % 12 || 12}:${String(minute).padStart(2, '0')} ${hour < 12 ? 'a. m.' : 'p. m.'}`;
  };
  const updateBusinessStatus = () => {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Monterrey', weekday: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date());
    const now = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
    const minutes = Number(now.hour) * 60 + Number(now.minute);
    const today = hoursFor(now.weekday);
    const active = today.find((row) => minutes >= minutesFor(row.opens) && minutes < minutesFor(row.closes));
    status.classList.toggle('is-open', Boolean(active));
    status.classList.toggle('is-closed', !active);
    status.querySelector('.status-copy').textContent = active ? 'Taller abierto' : 'Taller cerrado';
    let detail = 'Consulta el próximo horario';
    if (active) {
      detail = `Cierra a las ${formatTime(active.closes)}`;
    } else {
      // Buscar hasta una semana permite días cerrados sin asumir que abre mañana.
      for (let offset = 0; offset <= 7; offset += 1) {
        const day = days[(days.indexOf(now.weekday) + offset) % 7];
        const next = hoursFor(day).find((row) => offset > 0 || minutesFor(row.opens) > minutes);
        if (!next) continue;
        const label = offset === 0 ? 'hoy' : offset === 1 ? 'mañana' : `el ${['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][days.indexOf(day)]}`;
        detail = `Abre ${label} a las ${formatTime(next.opens)}`;
        break;
      }
    }
    status.querySelector('.status-detail').textContent = `${detail} · Móvil 24 h`;
  };
  updateBusinessStatus();
  window.setInterval(updateBusinessStatus, 60_000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) updateBusinessStatus();
  });
})();
