const CONFIG = {{config}};
const $ = id => document.getElementById(id);
const lista = $('tarjetas'), buscar = $('buscar'), sector = $('sector'), orden = $('orden'), hora = $('hora'), grupos = $('grupos'), sectores = $('sectores'), periodo = $('periodo');
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const cartas = [...lista.children].map(el => ({
  el, s: el.dataset.s, c: el.dataset.c.split(',').map(v => v ? +v : null),
  clases: [...el.querySelectorAll('.p [data-k]')].map(e => e.className), t: el.querySelector('b').textContent, b: plano(el.querySelector('.n').innerHTML.replace(/<[^>]+>/g, ' '))
}));
const porPeriodo = document.querySelectorAll('[data-k]');
const ids = [...periodo.children].map(b => b.dataset.p);
// Las acciones sin dato del periodo van al final.
const falta = c => c.c[k] === null;
const orden_por = { alza: (a, b) => falta(a) - falta(b) || b.c[k] - a.c[k], baja: (a, b) => falta(a) - falta(b) || a.c[k] - b.c[k], az: (a, b) => a.t < b.t ? -1 : 1 };
let actual = 'alza', agrupado = false, colocado = false, k = 0, ordenado = 0;
const secciones = new Map([...sector.options].slice(1).map(({ value: s }) => {
  const el = document.createElement('section'), titulo = document.createElement('div'), h2 = document.createElement('h2');
  const todas = document.createElement('button'), ul = document.createElement('ul');
  titulo.className = 'titulo';
  h2.textContent = s;
  todas.type = 'button';
  todas.textContent = `Ver las ${cartas.filter(c => c.s === s).length}`;
  todas.setAttribute('aria-label', `${todas.textContent} acciones de ${s}`);
  todas.addEventListener('click', () => {
    sector.value = s;
    agrupado = false;
    aplicar();
    scrollTo(0, 0);
    sector.focus();
  });
  titulo.append(h2, todas);
  el.append(titulo, ul);
  sectores.append(el);
  return [s, { el, ul }];
}));
function contar() {
  const n = { sube: 0, baja: 0, igual: 0 };
  for (const c of cartas) if (!falta(c)) n[c.clases[k]]++;
  [['suben', n.sube], ['bajan', n.baja], ['iguales', n.igual]].forEach(([id, v], i) => {
    $(id).textContent = v;
    $('barra').children[i].style.flexGrow = v;
  });
}
function elegir(id) {
  k = Math.max(0, ids.indexOf(id));
  for (const e of porPeriodo) e.toggleAttribute('hidden', +e.dataset.k !== k);
  for (const b of periodo.children) b.setAttribute('aria-pressed', b.dataset.p === ids[k]);
  contar();
  aplicar();
}
function aplicar() {
  const q = plano(buscar.value.trim());
  if (orden.value !== actual || agrupado !== colocado || k !== ordenado) {
    actual = orden.value;
    colocado = agrupado;
    ordenado = k;
    cartas.sort(orden_por[actual]);
    for (const c of cartas) (agrupado ? secciones.get(c.s).ul : lista).append(c.el);
  }
  const vistas = {};
  let hay = false;
  for (const c of cartas) {
    let ok = c.b.includes(q) && (!sector.value || c.s === sector.value);
    if (ok) vistas[c.s] = (vistas[c.s] || 0) + 1;
    if (agrupado && vistas[c.s] > CONFIG.por_sector) ok = false;
    c.el.hidden = !ok;
    hay ||= ok;
  }
  $('vacio').hidden = hay;
  for (const [s, { el }] of secciones) el.hidden = !vistas[s];
  lista.hidden = agrupado;
  sectores.hidden = !agrupado;
  grupos.setAttribute('aria-pressed', agrupado);
  const h = new URLSearchParams();
  if (buscar.value) h.set('q', buscar.value);
  if (sector.value) h.set('s', sector.value);
  if (actual !== 'alza') h.set('o', actual);
  if (agrupado) h.set('v', 'sector');
  if (k) h.set('p', ids[k]);
  history.replaceState(null, '', '#' + h);
}
// Los filtros viven en la URL: sobreviven a la recarga automatica.
const h = new URLSearchParams(location.hash.slice(1));
buscar.value = h.get('q') || '';
sector.value = h.get('s') || '';
if (sector.selectedIndex < 0) sector.value = '';
orden.value = h.get('o') in orden_por ? h.get('o') : 'alza';
agrupado = h.get('v') === 'sector';
elegir(h.get('p'));
periodo.addEventListener('click', e => { if (e.target.dataset.p) elegir(e.target.dataset.p); });
grupos.addEventListener('click', () => { agrupado = !agrupado; aplicar(); });
const raiz = document.documentElement, tema = $('tema');
const marcar = () => tema.setAttribute('aria-pressed', raiz.dataset.tema === 'oscuro');
marcar();
tema.addEventListener('click', () => {
  raiz.dataset.tema = raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro';
  marcar();
  try { localStorage.setItem('tema', raiz.dataset.tema); } catch {}
});
$('filtros').addEventListener('input', aplicar);
$('filtros').addEventListener('submit', e => { e.preventDefault(); buscar.blur(); });
const fecha = d => d.toLocaleString(CONFIG.formato_fecha, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
hora.textContent = fecha(new Date(hora.dataset.t * 1000));
const { zona, desde_min, hasta_min, cada_min } = CONFIG.horario;
const enZona = new Intl.DateTimeFormat('en-US', { timeZone: zona, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function proxima(ahora) {
  const paso = cada_min * 60000;
  // Cuatro dias cubren el fin de semana.
  for (let t = (Math.floor(ahora / paso) + 1) * paso; t < ahora + 4 * 86400000; t += paso) {
    const p = Object.fromEntries(enZona.formatToParts(t).map(x => [x.type, x.value]));
    const min = p.hour * 60 + +p.minute;
    if (p.weekday !== 'Sat' && p.weekday !== 'Sun' && min >= desde_min && min <= hasta_min) return new Date(t);
  }
}
function anunciar() {
  const d = proxima(Date.now());
  $('proxima').hidden = !d;
  if (d) $('proxima').querySelector('time').textContent = fecha(d);
}
anunciar();
setInterval(anunciar, 30000);
setInterval(() => { if (document.visibilityState === 'visible') location.reload(); }, CONFIG.recarga_min * 60 * 1000);
