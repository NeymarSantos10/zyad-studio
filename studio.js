'use strict';
const scenarios = Object.freeze({
 normal: Object.freeze([[0,'allow'],[18,'deny'],[43,'allow']]),
 burst: Object.freeze([[3,'deny'],[11,'deny'],[29,'deny'],[51,'deny']]),
 boundary: Object.freeze([[9,'deny'],[27,'deny'],[60,'deny']])
});
function analyze(events) {
 if (!Array.isArray(events) || events.some(e => !Array.isArray(e) || e.length !== 2 || !Number.isInteger(e[0]) || e[0] < 0 || !['allow','deny'].includes(e[1]))) throw new TypeError('Événement invalide');
 const count = events.filter(([sec,action]) => sec < 60 && action === 'deny').length;
 return {count, alert: count >= 3};
}
if (typeof module !== 'undefined') module.exports = {analyze, scenarios};
if (typeof document !== 'undefined') {
 const buttons = [...document.querySelectorAll('[data-case]')];
 const list = document.getElementById('events');
 function render(key) {
  const events = scenarios[key];
  const {count,alert} = analyze(events);
  for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.case === key));
  document.getElementById('count').textContent = String(count);
  document.getElementById('verdict').textContent = alert ? 'À vérifier' : 'Pas d’alerte';
  list.replaceChildren(...events.map(([second,action]) => {
   const li = document.createElement('li');
   li.textContent = String(second).padStart(2,'0') + ' s · Accès ' + (action === 'deny' ? 'refusé' : 'autorisé') + (second >= 60 ? ' · hors fenêtre' : '');
   return li;
  }));
  document.getElementById('detail').textContent = key === 'boundary' ? 'La fenêtre est [0, 60[ : le refus à 60 s ne compte pas.' : 'À partir de trois refus, une vérification humaine est recommandée. Ce seuil est pédagogique.';
 }
 buttons.forEach(b => b.addEventListener('click', () => render(b.dataset.case)));
}
