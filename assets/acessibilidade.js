'use strict';
(() => {
  const dialog = document.querySelector('#painel');
  const root = document.documentElement;
  const defaults = {size:100, contrast:false, links:false, spacing:false, motion:false, rate:1};
  const prefs = {...defaults};
  try {
    const saved = JSON.parse(localStorage.getItem('acessoweb-php') || '{}');
    for (const key of Object.keys(defaults)) {
      if (typeof saved[key] === typeof defaults[key]) prefs[key] = saved[key];
    }
  } catch {}
  if (![0.75,1,1.25,1.5].includes(prefs.rate)) prefs.rate = 1;
  prefs.size = Math.max(100, Math.min(200, Math.round(prefs.size / 10)*10));
  function apply(save) {
    root.style.fontSize = prefs.size + '%';
    for (const key of ['contrast','links','spacing','motion']) root.classList.toggle('aw-'+key, prefs[key]);
    dialog.querySelectorAll('[data-pref]').forEach(control => {
      const value = prefs[control.dataset.pref];
      if (control.type === 'checkbox') control.checked = value;
      else control.value = value;
    });
    document.querySelector('#escala').textContent = prefs.size+'%';
    document.querySelector('#tamanho').setAttribute('aria-valuetext', prefs.size+' por cento');
    document.querySelector('#menor').disabled = prefs.size <= 100;
    document.querySelector('#maior').disabled = prefs.size >= 200;
    if (save) { try { localStorage.setItem('acessoweb-php',JSON.stringify(prefs)); } catch {} }
  }
  apply(false);
  const mast = document.querySelector('.mast');
  const reserveHeader = () => root.style.setProperty('--mast-height', mast.offsetHeight+'px');
  reserveHeader();
  new ResizeObserver(reserveHeader).observe(mast);
  for (const [id, step] of [['menor',-10],['maior',10]]) {
    document.getElementById(id).onclick = () => {
      prefs.size = Math.max(100,Math.min(200,prefs.size+step));
      apply(true);
      if (document.getElementById(id).disabled) document.getElementById('tamanho').focus();
    };
  }
  dialog.addEventListener('input', e => {
    if (!e.target.dataset.pref) return;
    prefs[e.target.dataset.pref] = e.target.type === 'checkbox' ? e.target.checked : Number(e.target.value);
    apply(true);
  });
  let opener, selection = '';
  const synth = window.speechSynthesis;
  const status = document.querySelector('#fala-status');
  const pause = document.querySelector('#pausa'), stop = document.querySelector('#parar');
  const available = !!synth && 'SpeechSynthesisUtterance' in window;
  let generation = 0, active = false, paused = false, current;
  function state(message) {
    status.textContent = message;
    pause.disabled = stop.disabled = !active;
    pause.textContent = paused ? 'Continuar' : 'Pausar';
  }
  function end(message) {
    ++generation;
    active = paused = false;
    if (available) synth.cancel();
    current = null;
    state(message);
  }
  function speak(text) {
    if (!available) return state('Leitura por voz indisponível neste navegador.');
    end('');
    const voices = synth.getVoices();
    const voice = voices.find(v => /^pt[-_]br$/i.test(v.lang)) || voices.find(v => /^pt\b/i.test(v.lang));
    if (voices.length && !voice) return state('Nenhuma voz em português disponível. Verifique os idiomas de fala do dispositivo.');
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (!words.length) return state('Nenhum texto disponível para leitura.');
    const parts = [];
    for (const word of words) {
      const last = parts.length - 1;
      if (last < 0 || parts[last].length + word.length > 180) parts.push(word);
      else parts[last] += ' ' + word;
    }
    let index = 0;
    const token = generation;
    active = true;
    function next() {
      if (generation !== token) return;
      if (index === parts.length) { active = paused = false; current = null; return state('Leitura concluída.'); }
      current = new SpeechSynthesisUtterance(parts[index++]);
      current.lang = 'pt-BR';
      if (voice) current.voice = voice;
      current.rate = prefs.rate;
      current.onend = next;
      current.onerror = () => { if (token === generation) end('A voz não conseguiu ler. Verifique o idioma e o áudio do dispositivo.'); };
      synth.speak(current);
    }
    state('Leitura iniciada.'); next();
  }
  function open(button) {
    opener = button;
    const range = window.getSelection();
    selection = range && range.rangeCount && document.querySelector('main').contains(range.getRangeAt(0).commonAncestorContainer) ? range.toString().trim() : '';
    document.querySelector('#trecho').disabled = !selection || !available;
    document.querySelector('#ler').disabled = !available;
    if (!available) state('Leitura por voz indisponível neste navegador.');
    dialog.showModal();
  }
  document.querySelectorAll('[data-panel],[data-ouvir]').forEach(button => button.addEventListener('click', () => {
    open(button);
    if (button.dataset.ouvir) speak(document.getElementById(button.dataset.ouvir).innerText);
  }));
  document.querySelector('#fechar').onclick = () => dialog.close();
  dialog.addEventListener('close', () => opener?.focus());
  document.querySelector('#ler').onclick = () => {
    const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
    const text = [];
    while (walker.nextNode()) {
      const node = walker.currentNode, el = node.parentElement;
      if (!el || el.closest('[hidden],[aria-hidden="true"],svg,script,style,button,select,.sr-only') || !el.getClientRects().length) continue;
      if (el.closest('details:not([open])') && !el.closest('summary')) continue;
      text.push(node.textContent.trim());
    }
    speak(text.join(' '));
  };
  document.querySelector('#trecho').onclick = () => speak(selection);
  stop.onclick = () => end('Leitura interrompida.');
  pause.onclick = () => {
    if (paused) synth.resume(); else synth.pause();
    paused = !paused; state(paused ? 'Leitura pausada.' : 'Leitura retomada.');
  };
  window.addEventListener('pagehide', () => end(''));
  document.querySelector('#restaurar').onclick = () => {
    Object.assign(prefs, defaults); apply(true); end('');
    document.querySelector('#preferencias-status').textContent = 'Preferências restauradas.';
  };
  const libras = document.querySelector('#libras'), message = document.querySelector('#libras-status');
  let loaded = false;
  libras.onclick = () => {
    if (loaded) { dialog.close(); return; }
    libras.disabled = true;
    message.textContent = 'Carregando o tradutor…';
    const widget = document.createElement('div');
    widget.setAttribute('vw',''); widget.className = 'enabled';
    widget.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
    document.body.append(widget);
    const script = document.createElement('script');
    const timeout = setTimeout(fail, 18000);
    function fail() {
      clearTimeout(timeout); script.onload = script.onerror = null; script.remove(); widget.remove();
      libras.disabled = false; message.textContent = 'Falha ao carregar o VLibras. Verifique a conexão e tente novamente.';
    }
    script.onload = () => {
      try {
        new window.VLibras.Widget('https://vlibras.gov.br/app');
        clearTimeout(timeout); loaded = true; libras.disabled = false;
        libras.textContent = 'Fechar painel para usar VLibras';
        message.textContent = 'Tradutor iniciado. Feche o painel para acessar o widget.';
      } catch { fail(); }
    };
    script.onerror = fail; script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js'; document.body.append(script);
  };
})();
