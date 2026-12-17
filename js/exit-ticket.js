const reportTicket = document.querySelector('main > [data-exit-week]');
const reportWeek = reportTicket?.dataset.exitWeek;
if (/^(0[1-9]|1[0-2])$/.test(reportWeek || '')) {
  const main = reportTicket.closest('main');
  const longLinkLimit = 6400;
  const responder = 'https://docs.google.com/forms/d/e/1FAIpQLSciQqyKH3CGreUuc2FpAZOkWvMK1GYYESVuZ8BySSpbY2nL5A/viewform';
  const reportLink = (text = '') => {
    const url = new URL(responder);
    url.searchParams.set('usp', 'pp_url');
    url.searchParams.set('entry.2141156682', reportWeek);
    if (text) url.searchParams.set('entry.1623374553', text);
    return url.href;
  };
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
    #fti-report .fti-report-actions { display:flex; gap:8px; flex-wrap:wrap; align-items:center; }
    #fti-report .fti-send { display:inline-block; background:#163d82; color:white; border-radius:8px; padding:10px 16px; font-weight:700; text-decoration:none; }
    #fti-report .fti-send:hover { background:#245bbb; }
    #fti-report .fti-send[aria-disabled=true] { opacity:.55; cursor:default; }
    #fti-report .fti-report-fallback[hidden] { display:none!important; }
    #fti-report textarea { box-sizing:border-box; width:100%; min-height:8em; }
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
  const send = el('a', 'Передати звіт', 'fti-send');
  send.target = '_blank';
  send.rel = 'noopener noreferrer';
  const handoff = el('p', 'У Google Форму буде підставлено номер тижня й текст звіту. Ви самі надішлете відповіді після перегляду. PDF можна зберегти окремо.', 'fti-report-screen');
  const fallback = el('div', '', 'fti-report-screen fti-report-fallback');
  const fallbackLabel = el('label', 'Звіт задовгий для автоматичного підставляння. Скопіюйте весь текст і вставте його в поле «Текст звіту дослідження» у формі.');
  const fallbackText = el('textarea');
  fallbackText.readOnly = true;
  fallbackText.id = 'fti-copy-text';
  fallbackLabel.htmlFor = fallbackText.id;
  const copy = button('Скопіювати текст звіту');
  const copyStatus = el('p');
  copyStatus.setAttribute('role', 'status');
  fallback.append(fallbackLabel, fallbackText, copy, copyStatus);
  fallback.hidden = true;
  actions.append(send, printButton, refresh);
  block.append(lead, title, topic, contents, warning, actions, handoff, fallback);
  reportTicket.before(block);

  const ticketTitle = reportTicket.querySelector('h2');
  if (ticketTitle) ticketTitle.textContent = 'Передавання звіту й відгук';
  const openPreview = button('Відкрити звіт');
  openPreview.addEventListener('click', () => previewReport());
  const instructions = el('p', 'Перегляньте звіт і натисніть «Передати звіт». У формі залишиться вибрати реакцію та час. Запитання до авторів або про вступ до ФТІ й побажання можна залишити за бажанням.');
  reportTicket.replaceChildren(...(ticketTitle ? [ticketTitle] : []), instructions, openPreview);
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(fallbackText.value);
      copyStatus.textContent = 'Скопійовано. Відкрийте форму й вставте текст у поле звіту.';
    } catch {
      fallbackText.focus();
      fallbackText.select();
      copyStatus.textContent = 'Текст виділено. Скопіюйте його засобами Вашого пристрою.';
    }
  });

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
    const lines = [...contents.querySelectorAll('h3, h4, p, tr')].map(node =>
      node.matches('tr') ? [...node.cells].map(cell => cell.textContent.trim()).join(' | ') : node.textContent.trim()
    );
    const wholeReport = count ? [topic.textContent, ...lines].join('\n') : '';
    const href = count ? reportLink(wholeReport) : '';
    const overLimit = href.length > longLinkLimit;
    fallback.hidden = !overLimit;
    if (fallbackText.value !== wholeReport) {
      fallbackText.value = overLimit ? wholeReport : '';
      copyStatus.textContent = '';
    }
    send.textContent = overLimit ? 'Відкрити форму' : 'Передати звіт';
    send.setAttribute('aria-disabled', String(!count));
    if (count) send.href = overLimit ? reportLink() : href;
    else send.removeAttribute('href');
    return count;
  };

  const previewReport = () => {
    render();
    block.hidden = false;
    title.focus({preventScroll:true});
    block.scrollIntoView({block:'start',behavior:'instant'});
  };

  refresh.addEventListener('click', previewReport);
  send.addEventListener('click', event => {
    if (!render()) event.preventDefault();
  });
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
      note.textContent = 'Перегляньте звіт і збережіть PDF для себе або передайте текст авторам без вкладень.';
    }
  }
}

