// ===== Botão flutuante do WhatsApp: aparece sem cobrir informação =====
// - balão: uma vez por visita à página, some sozinho ou na primeira rolagem
// - rolou para baixo: some · rolou para cima: volta só o botão · parou ~1 s: volta
// - nunca aparece com contatos/rodapé à vista, janela ou menu aberto, ou digitando
(() => {
  const botao = document.querySelector('.wpp-float'), menu = document.getElementById('nav');
  const ENTRADA = 2000, BALAO = 9000, PAUSA = 1000;
  let descendo = false, contato = false, digitando = false, volta;

  function desenhar() {
    const esconder = descendo || contato || digitando || Efeitos.janelaAberta() || menu.classList.contains('open');
    if (esconder) semBalao();
    if (esconder === botao.inert) return;
    botao.inert = esconder; // sem clique, sem foco e fora do leitor de tela
    botao.classList.toggle('oculto', esconder);
  }

  // ---- balão de entrada ----
  let balao = setTimeout(() => { botao.classList.add('com-balao'); balao = setTimeout(semBalao, BALAO); }, ENTRADA);
  function semBalao() { clearTimeout(balao); botao.classList.remove('com-balao'); }

  // ---- rolagem (o ouvinte é um só, em script.js, e avisa apenas quando o estado muda) ----
  Efeitos.aoRolar(estado => {
    clearTimeout(volta);
    if (estado === 'parou') volta = setTimeout(() => { descendo = false; desenhar(); }, PAUSA - 150); // "parou" já esperou 150 ms
    else { semBalao(); descendo = estado === 'desce'; desenhar(); }
  });

  // ---- contatos e rodapé (são o mesmo bloco, id="contato") ----
  new IntersectionObserver(es => { contato = es.at(-1).isIntersecting; desenhar(); }).observe(document.getElementById('contato'));

  // ---- janelas, menu e campos de texto ----
  const vigia = new MutationObserver(desenhar);
  document.querySelectorAll('dialog').forEach(d => vigia.observe(d, { attributes: true, attributeFilter: ['open'] }));
  vigia.observe(menu, { attributes: true, attributeFilter: ['class'] });
  const campo = e => e?.matches?.('input, select, textarea') || false;
  document.addEventListener('focusin', e => { digitando = campo(e.target); desenhar(); });
  document.addEventListener('focusout', e => { digitando = campo(e.relatedTarget); desenhar(); });
})();
