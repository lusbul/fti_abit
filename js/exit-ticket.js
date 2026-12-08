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
