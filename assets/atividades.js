'use strict';
(() => {
  const one = (selector, base=document) => base.querySelector(selector);
  const all = (selector, base=document) => Array.from(base.querySelectorAll(selector));
  const normalize = text => text.toLocaleLowerCase('pt-BR').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const date = one('#data');
  if (date) {
    const now = new Date();
    date.min = [now.getFullYear(),String(now.getMonth()+1).padStart(2,'0'),String(now.getDate()).padStart(2,'0')].join('-');
  }
  all('form[data-demo]').forEach((form,formIndex) => {
    form.noValidate = true;
    const fields = all('input,select',form);
    const status = one('[role=status]',form);
    fields.forEach((field,n) => {
      const error = document.createElement('span');
      error.className = 'error'; error.id = 'erro-'+formIndex+'-'+n;
      const label = field.closest('label') || field;
      label.after(error);
      field.setAttribute('aria-describedby',error.id);
      field.addEventListener('input', () => {
        error.textContent = ''; field.removeAttribute('aria-invalid'); status.textContent = '';
      });
    });
    form.addEventListener('submit',event => {
      event.preventDefault();
      let first;
      for (const field of fields) {
        let message = '';
        if (!field.value.trim()) message = field.tagName==='SELECT' ? 'Escolha uma opção.' : 'Preencha este campo.';
        else if (field.validity.typeMismatch) message = 'Informe um e-mail fictício como visitante@example.org.';
        else if (field.validity.rangeUnderflow) message = 'Escolha a data de hoje ou uma data posterior.';
        else if (field.minLength > 0 && field.value.trim().length < field.minLength) message = 'Use pelo menos '+field.minLength+' caracteres.';
        else if (!field.validity.valid) message = 'Confira o valor informado.';
        document.getElementById(field.getAttribute('aria-describedby')).textContent = message;
        if (message) { first ??= field; field.setAttribute('aria-invalid','true'); }
        else field.removeAttribute('aria-invalid');
      }
      if (first) { status.textContent = 'Revise os campos indicados.'; first.focus(); return; }
      if (form.hasAttribute('data-comment')) {
        const item = document.createElement('li'); item.textContent = fields[0].value.trim();
        one('[data-comentarios]',form.parentElement).append(item); form.reset(); status.textContent = 'Comentário adicionado.';
      } else if (form.hasAttribute('data-agendamento')) {
        status.textContent = 'Agendamento simulado de '+fields[0].value+' para '+one('#apelido').value+', em '+date.value.split('-').reverse().join('/')+' às '+one('#hora').value+'. Nenhuma reserva foi criada.';
      } else status.textContent = form.id==='pedido' ? 'Compra simulada concluída. Nenhum pedido foi enviado.' : 'Preenchimento confirmado.';
    });
  });
  all('[data-pratica],#teclado button').forEach(button => button.onclick = () => {
    one('[role=status]',button.closest('article')).textContent = button.textContent+' ativado.';
  });
  const contrast = one('#contraste button');
  if (contrast) contrast.onclick = () => {
    const enabled = contrast.getAttribute('aria-pressed') !== 'true';
    contrast.setAttribute('aria-pressed',String(enabled));
    one('.contrast-sample').classList.toggle('contrast-good',enabled);
  };
  all('fieldset[data-resposta]').forEach(set => set.onchange = e => {
    one('[role=status]',set).textContent = e.target.value===set.dataset.resposta ? 'Resposta correta!' : 'Tente novamente. Consulte a transcrição da aula.';
  });
  all('[data-like],[data-save]').forEach(button => button.onclick = () => {
    const pressed = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed',String(pressed));
    if (button.hasAttribute('data-like')) button.textContent = 'Curtir ('+(Number(button.dataset.like)+Number(pressed))+')';
  });
  const social = one('#busca-social');
  if (social) social.oninput = () => {
    let count = 0;
    for (const post of all('.post')) {
      post.hidden = !normalize(post.textContent).includes(normalize(social.value.trim()));
      one('a[href="#'+post.id+'"]').hidden = post.hidden;
      if (!post.hidden) count++;
    }
    one('#social-status').textContent = count+' publicação(ões) encontrada(s).';
  };
  const products = all('.produto');
  if (!products.length) return;
  function filter() {
    let count = 0;
    for (const product of products) {
      const category = one('#categoria').value;
      product.hidden = (category !== 'Todos' && category !== product.dataset.categoria) || !normalize(one('h2',product).textContent).includes(normalize(one('#busca-loja').value.trim()));
      if (!product.hidden) count++;
    }
    one('#busca-status').textContent = count ? count+' produto(s) encontrado(s).' : 'Nenhum produto encontrado. Altere a busca ou a categoria.';
  }
  one('#busca-loja').oninput = one('#categoria').onchange = filter;
  const cart = new Map(), checkout = one('#checkout'), order = one('#pedido');
  function change(product,delta,fromCart=false) {
    const id = product.dataset.id, qty = Math.max(0,(cart.get(id)||0)+delta);
    if (qty) cart.set(id,qty); else cart.delete(id);
    const list = one('#itens'); list.replaceChildren();
    let cents = 0;
    for (const item of products) {
      const count = cart.get(item.dataset.id);
      if (!count) continue;
      cents += count*Number(item.dataset.centavos);
      const name = one('h2',item).textContent;
      const li = document.createElement('li'); li.append(name+' · '+count+' unidade(s) ');
      for (const step of [-1,1]) {
        const btn = document.createElement('button');
        btn.type='button'; btn.textContent = step<0?'−':'+';
        btn.setAttribute('aria-label',(step<0?'Remover uma unidade de ':'Adicionar uma unidade de ')+name);
        btn.id='q-'+item.dataset.id+'-'+step;
        btn.onclick=()=>change(item,step,true); li.append(btn);
      }
      list.append(li);
    }
    const total = (cents/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
    one('#total').textContent = cents?'Total: '+total:'Seu carrinho está vazio.';
    one('#carrinho-status').textContent = one('h2',product).textContent+' · '+qty+' unidade(s) no carrinho. Total: '+total;
    checkout.disabled = !cents;
    if (!cents) { order.hidden=true; checkout.setAttribute('aria-expanded','false'); order.reset(); }
    one('[role=status]',order).textContent='';
    if (fromCart) (document.getElementById('q-'+id+'-'+delta)||one('button',list)||one('#carrinho')).focus();
  }
  products.forEach(product => one('[data-add]',product).onclick=()=>change(product,1));
  checkout.onclick=()=>{order.hidden=!order.hidden; checkout.setAttribute('aria-expanded',String(!order.hidden)); if(!order.hidden) one('input',order).focus();};
})();

