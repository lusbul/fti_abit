const form = "https://docs.google.com/forms/d/e/1FAIpQLSeZfLxDY4PtFaKnPS0mb5xlbGo4BQl1sl7ACtAYbl58FpOSpA/viewform";
const weekField = "entry.1522618876";
const ticket = document.querySelector('[data-exit-week]');
if (ticket && form) {
  const responder = new URL(form);
  if (responder.origin !== 'https://docs.google.com' ||
      !/^\/forms\/(?:u\/\d+\/)?d\/(?:e\/)?[A-Za-z0-9_-]+\/viewform$/.test(responder.pathname)) {
    throw new Error('Expected a Google Forms responder URL');
  }
  if (/^entry\.\d+$/.test(weekField)) {
    responder.searchParams.set('usp','pp_url');
    responder.searchParams.set(weekField,ticket.dataset.exitWeek);
  }
  const link = ticket.querySelector('a');
  link.href = responder.href;
  link.hidden = false;
  ticket.querySelector('[data-exit-pending]').hidden = true;
  const source = new URL(responder.href);
  source.searchParams.set('embedded','true');
  const frame = document.createElement('iframe');
  frame.title = 'Вихідний квиток: дослідження №' + ticket.dataset.exitWeek;
  frame.loading = 'lazy';
  frame.src = source.href;
  frame.style.cssText = 'display:block;width:100%;height:790px;border:0;margin-top:12px;background:#fff';
  ticket.appendChild(frame);
}

const reportTicket = document.querySelector('main > [data-exit-week]');
const reportWeek = reportTicket?.dataset.exitWeek;
if (/^(0[1-9]|1[0-2])$/.test(reportWeek || '')) {
  const main = reportTicket.closest('main');
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  const button = (text) => {
    const node = el('button', text);
    node.type = 'button';
    return node;
  };

  const styles = el('style', `
    #fti-report { scroll-margin-top: 18px; }
    #fti-report[hidden] { display:none !important; }
    #fti-report .fti-report-answer { white-space:pre-wrap; overflow-wrap:anywhere; }
    #fti-report h3 { margin:1.15em 0 .3em; }
    #fti-report .fti-report-table { overflow-x:auto; margin-bottom:1em; }
    #fti-report table { width:100%; border-collapse:collapse; font-size:.9em; }
    #fti-report th, #fti-report td { border:1px solid #bcc9d7; padding:.3em; }
    #fti-report .fti-report-actions { display:flex; gap:8px; flex-wrap:wrap; }
    @media print {
      @page { size:A4; margin:15mm; }
      html.fti-report-print body { margin:0!important; background:white!important; }
      html.fti-report-print body > :not(main),
      html.fti-report-print main > :not(#fti-report),
      html.fti-report-print .fti-report-screen { display:none!important; }
      html.fti-report-print main,
      html.fti-report-print #fti-report {
        display:block!important; padding:0!important; margin:0!important;
        max-width:none!important; border:0!important; box-shadow:none!important;
        background:white!important; color:black!important; break-inside:auto!important;
      }
      #fti-report h2, #fti-report h3, #fti-report h4 { color:black; break-after:avoid; }
      #fti-report thead { display:table-header-group; }
      #fti-report tr { break-inside:avoid; }
      #fti-report .fti-report-table { overflow:visible; }
    }
  `);
  document.head.append(styles);
  const block = el('section');
  block.id = 'fti-report';
  block.hidden = true;
  block.setAttribute('aria-labelledby', 'fti-report-title');
  const lead = el('p', 'ФТІ-школа · Вектор майбутнього');
  const title = el('h2', 'Звіт дослідження №' + reportWeek);
  title.id = 'fti-report-title';
  title.tabIndex = -1;
  const topic = el('p', document.querySelector('h1')?.textContent.trim() || document.title);
  const contents = el('div');
  const warning = el('p', 'Перед збереженням перевірте, що у звіті немає ПІБ, контактів, паролів або точних координат. У вікні друку оберіть «Зберегти як PDF» і, за потреби, вимкніть колонтитули.', 'fti-report-screen');
  const actions = el('div', '', 'fti-report-screen fti-report-actions');
  const printButton = button('Зберегти як PDF');
  const refresh = button('Оновити звіт');
  actions.append(printButton, refresh);
  block.append(lead, title, topic, contents, warning, actions);
  reportTicket.before(block);

  const caption = (node) => {
    const section = node.closest('section');
    return section?.querySelector('h2, h3')?.textContent.trim() || 'Дослідження';
  };
  const render = () => {
    contents.replaceChildren();
    let group;
    let count = 0;
    for (const node of main.querySelectorAll('textarea, table')) {
      if (reportTicket.contains(node) || block.contains(node) || node.closest('[hidden]')) continue;
      const rows = node.matches('table') && [...node.tBodies].flatMap(body => [...body.rows]);
      if (rows ? rows.length === 0 : !node.value.trim()) continue;
      if (group !== node.closest('section')) {
        group = node.closest('section');
        contents.append(el('h3', caption(node)));
      }
      if (rows) {
        const wrap = el('div', '', 'fti-report-table');
        const table = el('table');
        if (node.tHead) {
          const head = table.createTHead();
          for (const row of node.tHead.rows) {
            const copy = head.insertRow();
            for (const cell of row.cells) copy.append(el('th', cell.textContent.trim()));
          }
        }
        const body = table.createTBody();
        for (const row of rows) {
          const copy = body.insertRow();
          for (const cell of row.cells) copy.insertCell().textContent = cell.textContent.trim();
        }
        wrap.append(table);
        contents.append(wrap);
      } else {
        const label = node.labels?.[0]?.textContent.trim() || node.getAttribute('placeholder');
        if (label) contents.append(el('h4', label));
        contents.append(el('p', node.value.trim(), 'fti-report-answer'));
      }
      count++;
    }
    if (!count) contents.append(el('p', 'Звіт поки порожній. Запишіть висновок або виконайте дослідження та натисніть «Оновити звіт».'));
    printButton.disabled = !count;
    return count;
  };

  const previewReport = () => {
    render();
    block.hidden = false;
    title.focus({preventScroll:true});
    block.scrollIntoView({block:'start',behavior:'instant'});
  };

  refresh.addEventListener('click', previewReport);
  printButton.addEventListener('click', () => {
    if (!render()) return;
    document.documentElement.classList.add('fti-report-print');
    window.print();
  });
  window.addEventListener('afterprint', () => document.documentElement.classList.remove('fti-report-print'));

  for (const old of main.querySelectorAll('button[onclick*="print()"], button#print')) {
    const replacement = button('Переглянути звіт для PDF');
    replacement.addEventListener('click', previewReport);
    old.hidden = true;
    old.style.display = "none";
    old.after(replacement);
    const note = replacement.nextElementSibling;
    if (note?.matches('p.small') && /PDF|друк/i.test(note.textContent)) {
      note.textContent = 'Звіт формується в браузері з Ваших відповідей і таблиць. Перегляньте його перед збереженням.';
    }
  }
}

