// Selling charges on Nigerian shares, as Naijafolio works them out:
// commission + VAT, plus exchange (0.30%) and clearing (0.30%) fees + VAT, plus 0.08% stamp duty. VAT is 7.5%.
(() => {
  const $ = (id) => document.getElementById(id);
  const fields = ['units', 'price', 'commission'].map($);
  const note = $('pad-note');
  const help = note.textContent;
  const money = (n) => n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const read = (el, max) => {
    const text = el.value.replace(/[,\s₦%]/g, '');
    const ok = /^\d*\.?\d+$|^\d+\.$/.test(text) && Number(text) <= max;
    el.setAttribute('aria-invalid', String(!ok));
    return ok ? Number(text) : NaN;
  };
  const update = () => {
    const [units, price, commission] = [read(fields[0], 1e9), read(fields[1], 1e6), read(fields[2], 10)];
    const value = Math.round(units * price * 100) / 100;
    const charges = Math.round(value * (commission * 1.075 + 0.6 * 1.075 + 0.08)) / 100;
    const ok = Number.isFinite(value) && Number.isFinite(charges);
    $('value').textContent = ok ? money(value) : '';
    $('charges').textContent = ok ? `(${money(charges)})` : '';
    $('keep').textContent = ok ? money(value - charges) : '';
    const message = ok ? help : 'Enter numbers only, with a commission between 0 and 10%.';
    if (note.textContent !== message) note.textContent = message;
  };
  fields.forEach((el) => el.addEventListener('input', update));
  $('pad').addEventListener('submit', (e) => e.preventDefault());
  update();
})();

// Workbook: turns the list of projects into tabs with small pictures. Without JavaScript every project simply shows.
(() => {
  const names = { techtronix: 'Techtronix', hospital: 'Hospital', legacy: 'Real estate', hr: 'HR', son: 'Clothing brand', sip: 'Drinks producer', microsoft: 'Microsoft', tecos: 'Retail workforce', bee: 'Supermarket', sales: 'Sales', bigtech: 'BigTech' };
  const sheets = [...document.querySelectorAll('.sheet')];
  const list = document.createElement('div');
  list.className = 'tabs';
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', 'Projects');
  const tabs = sheets.map((sheet) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `tab-${sheet.id}`;
    const thumb = document.createElement('img');
    thumb.src = sheet.querySelector('img').getAttribute('src');
    thumb.alt = '';
    tab.append(thumb, names[sheet.id.slice(2)]);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', sheet.id);
    sheet.setAttribute('role', 'tabpanel');
    sheet.setAttribute('aria-labelledby', tab.id);
    list.append(tab);
    return tab;
  });
  const show = (i, focus) => {
    tabs.forEach((tab, n) => {
      tab.setAttribute('aria-selected', String(n === i));
      tab.tabIndex = n === i ? 0 : -1;
      sheets[n].hidden = n !== i;
    });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((tab, i) => tab.addEventListener('click', () => show(i)));
  list.addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    const next = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i - 1 + tabs.length) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    show(next, true);
  });
  document.getElementById('book').append(list);
  show(0);
})();
