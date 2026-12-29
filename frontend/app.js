const CONFIG = {{config}};
const $ = id => document.getElementById(id);
const lista = $('tarjetas'), buscar = $('buscar'), sector = $('sector'), orden = $('orden'), hora = $('hora'), grupos = $('grupos'), sectores = $('sectores'), periodo = $('periodo');
const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const cartas = [...lista.children].map(el => ({
  el, s: el.dataset.s, d: +el.dataset.c, w: 'w' in el.dataset ? +el.dataset.w : null, t: el.querySelector('b').textContent, b: plano(el.querySelector('.n').innerHTML.replace(/<[^>]+>/g, ' '))
}));
// Las acciones sin dato del periodo van al final.
const falta = c => c[dias] === null;
const orden_por = { alza: (a, b) => falta(a) - falta(b) || b[dias] - a[dias], baja: (a, b) => falta(a) - falta(b) || a[dias] - b[dias], az: (a, b) => a.t < b.t ? -1 : 1 };
let actual = 'alza', agrupado = false, colocado = false, dias = 'd', ordenado = 'd';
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
  for (const c of cartas) if (!falta(c)) n[c.el.querySelector(`.p .${dias}`).classList[1]]++;
  [['suben', n.sube], ['bajan', n.baja], ['iguales', n.igual]].forEach(([id, v], i) => {
    $(id).textContent = v;
    $('barra').children[i].style.flexGrow = v;
  });
}
function elegir(p) {
  dias = p;
  document.body.classList.toggle('semana', p === 'w');
  for (const b of periodo.children) b.setAttribute('aria-pressed', b.dataset.p === p);
  contar();
  aplicar();
}
function aplicar() {
  const q = plano(buscar.value.trim());
  if (orden.value !== actual || agrupado !== colocado || dias !== ordenado) {
    actual = orden.value;
    colocado = agrupado;
    ordenado = dias;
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
  if (dias === 'w') h.set('p', 'largo');
  history.replaceState(null, '', '#' + h);
}
// Los filtros viven en la URL: sobreviven a la recarga automatica.
const h = new URLSearchParams(location.hash.slice(1));
buscar.value = h.get('q') || '';
sector.value = h.get('s') || '';
if (sector.selectedIndex < 0) sector.value = '';
orden.value = h.get('o') in orden_por ? h.get('o') : 'alza';
agrupado = h.get('v') === 'sector';
elegir(h.get('p') === 'largo' ? 'w' : 'd');
periodo.addEventListener('click', e => { if (e.target.dataset.p) elegir(e.target.dataset.p); });
grupos.addEventListener('click', () => { agrupado = !agrupado; aplicar(); });
$('filtros').addEventListener('input', aplicar);
$('filtros').addEventListener('submit', e => e.preventDefault());
hora.textContent = new Date(hora.dataset.t * 1000).toLocaleString(CONFIG.formato_fecha, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
setInterval(() => { if (document.visibilityState === 'visible') location.reload(); }, CONFIG.recarga_min * 60 * 1000);
