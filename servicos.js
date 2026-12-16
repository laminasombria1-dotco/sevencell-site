// ===== "Vantagem Seven": todos os serviços, com ícone e descrição =====
// Os nomes vêm de precos.js. Para mudar a descrição, edite o texto abaixo.
(() => {
  const CEL = '<rect x="18" y="4" width="28" height="56" rx="6"/>';
  const INFO = {
    'Troca de tela (display)': ['Substituímos o display quebrado, manchado, sem imagem ou sem toque.',
      '<rect x="18" y="4" width="28" height="56" rx="6"/><path d="M28.0 9h8M27.0 55h10"/><path d="M34 27l-5-17M34 27l12-8M34 27l12 9M34 27l3 27M34 27L18 40M34 27l-16-9"/><path d="M28 21l11-1 3 11-8 7-7-6z"/>'],
    'Troca somente do vidro': ['Trocamos só o vidro trincado quando a imagem e o toque ainda funcionam bem.',
      '<rect x="9" y="10" width="28" height="50" rx="6"/><path d="M19.0 15h8M18.0 55h10"/><path class="f" d="M29 4h22a4 4 0 0 1 4 4v38a4 4 0 0 1-4 4H29a4 4 0 0 1-4-4V8a4 4 0 0 1 4-4z"/><path d="M31 20l12-12M31 31l18-18M40 33l9-9"/>'],
    'Troca de bateria': ['Para quando o celular descarrega rápido, desliga sozinho ou a bateria está estufada.',
      '<path d="M25 9V5h14v4"/><rect class="f" x="16" y="9" width="32" height="51" rx="6"/><path d="M35 18L24 37h9l-4 15 12-20h-9z"/>'],
    'Conector de carga': ['Conserto da entrada quando o aparelho não carrega, falha ou só carrega em certa posição.',
      '<path class="f" d="M17 4h30v26a6 6 0 0 1-6 6H23a6 6 0 0 1-6-6z"/><path d="M27 31h10M22 31h.5M42 31h.5"/><path d="M28 43v-4h8v4"/><rect x="23" y="43" width="18" height="11" rx="3"/><path d="M32 54v8M11 41l6 3M10 51h7M53 41l-6 3M54 51h-7"/>'],
    'Troca de câmera': ['Para câmera embaçada, tremendo, com manchas, lente quebrada ou que não abre.',
      '<rect x="10" y="4" width="44" height="56" rx="8"/><rect class="f" x="15" y="9" width="34" height="34" rx="9"/><circle cx="25" cy="19" r="6"/><circle cx="25" cy="19" r="2"/><circle cx="25" cy="33" r="6"/><circle cx="25" cy="33" r="2"/><circle cx="39" cy="26" r="6"/><circle cx="39" cy="26" r="2"/><circle cx="40" cy="14" r="2"/>'],
    'Alto-falante ou microfone': ['Quando o som está baixo ou chiado, ou ninguém ouve você nas ligações.',
      '<path class="f" d="M5 23h9l13-11v40L14 41H5z"/><path d="M33 25q5 7 0 14"/><rect class="f" x="43" y="11" width="13" height="27" rx="6.5"/><path d="M45 19h4M45 25h4M38 29a11.500 11.500 0 0 0 23 0M49.500 41v11M43 53h13"/>'],
    'Botões (volume ou liga/desliga)': ['Reparo de botão afundado, travado ou que não responde.',
      '<rect x="10" y="4" width="28" height="56" rx="6"/><path d="M20.0 9h8M19.0 55h10"/><path class="f" d="M38 14h4v9h-4zM38 26h4v9h-4z"/><path d="M38 42h4v8h-4"/><path d="M47 18.500h12M47 30.500h12M53 24.500v-12M48 46h10"/><path d="M52 15l-5 3.500 5 3.500M52 27l-5 3.500 5 3.500"/>'],
    'Troca da tampa traseira': ['Nova tampa para quem está com a traseira trincada, quebrada ou descolando.',
      '<rect x="8" y="12" width="27" height="48" rx="6"/><path d="M17.5 17h8M16.5 55h10"/><path class="f" d="M31 5l23 4a4 4 0 0 1 3 5l-6 38a4 4 0 0 1-5 3l-20-4z"/><rect x="36" y="12" width="11" height="12" rx="3" transform="rotate(10 41 18)"/><circle cx="41" cy="16" r="2"/><circle cx="40" cy="21" r="2"/>'],
    'Aparelho molhado (desoxidação)': ['Limpeza interna contra a oxidação. Quanto antes trouxer, maior a chance de salvar.',
      '<rect x="18" y="3" width="28" height="46" rx="6"/><path d="M28.0 8h8M27.0 44h10"/><path class="f" d="M32 14c-4 6-7 9-7 13a7 7 0 0 0 14 0c0-4-3-7-7-13z"/><path d="M9 14c-2 3-4 5-4 7a4 4 0 0 0 8 0c0-2-2-4-4-7zM55 24c-2 3-4 5-4 7a4 4 0 0 0 8 0c0-2-2-4-4-7z"/><path d="M4 53q7-6 14 0t14 0 14 0 14 0M4 61q7-6 14 0t14 0 14 0 14 0"/>'],
    'Reparo em placa': ['Diagnóstico e solda na placa para curtos, quedas e aparelho que não liga.',
      '<rect x="4" y="12" width="46" height="46" rx="4"/><rect class="f" x="17" y="27" width="18" height="18" rx="2"/><path d="M22 27v-7h-9M30 27v-8M35 33h9v-8M35 40h8v10M26 45v8M17 36H9M17 42h-5v9"/><circle cx="11" cy="20" r="2"/><circle cx="30" cy="17" r="2"/><circle cx="43" cy="52" r="2"/><path class="f" d="M38 24l5-9 14-12 4 4-12 14z"/><path d="M38 24l-4 6"/>'],
    'Software, travamento ou formatação': ['Para celular lento, travando, reiniciando ou preso na logo.',
      '<rect x="18" y="4" width="28" height="56" rx="6"/><path d="M28.0 9h8M27.0 55h10"/><path d="M40 27a9 9 0 0 0-15-4M24 36a9 9 0 0 0 15 4M24 17v7h7M40 47v-7h-7"/>'],
    'Backup ou transferência de dados': ['Guardamos ou passamos fotos, contatos e arquivos para outro aparelho.',
      '<rect x="3" y="20" width="18" height="38" rx="6"/><path d="M8.0 25h8M7.0 53h10"/><rect x="43" y="20" width="18" height="38" rx="6"/><path d="M48.0 25h8M47.0 53h10"/><path class="f" d="M24 20h18a6 6 0 0 0 0-12 9 9 0 0 0-17-1 7 7 0 0 0-1 13z"/><path d="M25 34h14M34 29l5 5-5 5M39 46H25M30 41l-5 5 5 5"/>'],
    'Aplicação de película': ['Aplicamos a película de proteção alinhada e sem bolhas.',
      '<rect x="8" y="8" width="28" height="52" rx="6"/><path d="M18.0 13h8M17.0 55h10"/><path class="f" d="M27 3h24a4 4 0 0 1 4 4v28L41 49H27a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z"/><path d="M41 49v-10a4 4 0 0 1 4-4h10"/><path d="M30 24l6 6 12-13"/>'],
    'Limpeza interna': ['Retiramos poeira e sujeira que atrapalham o som, a carga e o aquecimento.',
      '<rect x="6" y="6" width="27" height="52" rx="6"/><path d="M15.5 11h8M14.5 53h10"/><path d="M60 4L47 23"/><path class="f" d="M41 19l12 8-3 6-14-9z"/><path d="M36 24l-6 15M41 27l-4 16M45 30l-2 14M50 33l1 11"/><path d="M19 20l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM55 49l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z"/>'],
    'Outro / não sei o defeito': ['Não sabe o que houve? Avaliamos o aparelho e explicamos antes de consertar.',
      '<rect x="8" y="4" width="28" height="54" rx="6"/><path d="M18.0 9h8M17.0 53h10"/><circle class="f" cx="40" cy="33" r="17"/><path d="M52 45l9 11M35 28a5.500 5.500 0 1 1 8 5q-3 2-3 5M40 43.500v.5"/>']
  };

  const grade = document.getElementById('svGrid');
  grade.innerHTML = PRECOS.servicos.map((s, i) => {
    const [texto, desenho] = INFO[s.nome] || ['Fale com a gente para saber mais.', CEL];
    return `<article class="sv-card" tabindex="0">
      <div class="sv-frente"><svg class="sv-arte" viewBox="0 0 64 64" aria-hidden="true">${desenho}</svg><h3>${s.nome}</h3></div>
      <div class="sv-desc"><p>${texto}</p><a href="#" data-orcamento data-servico="${i}">Pedir orçamento ›</a></div>
    </article>`;
  }).join('');

  // no celular não existe mouse: tocar no cartão mostra a descrição
  document.addEventListener('click', e => {
    const card = e.target.closest('.sv-card');
    grade.querySelectorAll('.sv-card.aberto').forEach(c => c !== card && c.classList.remove('aberto'));
    if (card && !e.target.closest('a') && matchMedia('(hover: none)').matches) card.classList.toggle('aberto');
  });
})();
