const $ = id => document.getElementById(id);
const lista = $('tarjetas'), buscar = $('buscar'), sector = $('sector'), orden = $('orden'), hora = $('hora');
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const cartas = [...lista.children].map(el => ({
  el, s: el.dataset.s, c: +el.dataset.c, t: el.querySelector('b').textContent, b: plano(el.querySelector('.n').innerHTML.replace(/<[^>]+>/g, ' '))
}));
const orden_por = { alza: (a, b) => b.c - a.c, baja: (a, b) => a.c - b.c, az: (a, b) => a.t < b.t ? -1 : 1 };
let actual = 'alza';
function aplicar() {
  const q = plano(buscar.value.trim());
  let hay = false;
  for (const c of cartas) {
    const ok = c.b.includes(q) && (!sector.value || c.s === sector.value);
    c.el.hidden = !ok;
    hay ||= ok;
  }
  $('vacio').hidden = hay;
  if (orden.value !== actual) {
    actual = orden.value;
    lista.append(...cartas.sort(orden_por[actual]).map(c => c.el));
  }
  const h = new URLSearchParams();
  if (buscar.value) h.set('q', buscar.value);
  if (sector.value) h.set('s', sector.value);
  if (actual !== 'alza') h.set('o', actual);
  history.replaceState(null, '', '#' + h);
}
// Los filtros viven en la URL: sobreviven a la recarga automatica.
const h = new URLSearchParams(location.hash.slice(1));
buscar.value = h.get('q') || '';
sector.value = h.get('s') || '';
if (sector.selectedIndex < 0) sector.value = '';
orden.value = h.get('o') in orden_por ? h.get('o') : 'alza';
aplicar();
$('filtros').addEventListener('input', aplicar);
$('filtros').addEventListener('submit', e => e.preventDefault());
hora.textContent = new Date(hora.dataset.t * 1000).toLocaleString('es-CL', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
setInterval(() => { if (document.visibilityState === 'visible') location.reload(); }, 5 * 60 * 1000);
