/* Abertura do Calculadora de Frete.
   Abertura animada do app, no mesmo estilo da abertura do Servir Cristo (pedido do Cleiton, 13/12/2026).

   Como funciona, em portugues simples:
   - aparece so na primeira vez que o app abre em cada sessao (fechou o navegador, abre de novo);
   - dura cerca de 2,3 segundos; um toque na tela, o botao "Pular" ou a tecla Esc encerram na hora;
   - quem pediu "menos movimento" no aparelho ve so a marca parada por meio segundo;
   - nao segura o app: ele continua carregando por baixo enquanto a abertura passa;
   - nao baixa nada da internet (a marca e desenhada aqui mesmo), entao nao tem custo nenhum.

   Arquivo gerado pelo mesmo molde nos apps da Renovar. Para mudar so este app, mexa no bloco A abaixo. */
(function () {
  var A = {
    chave: 'abertura-frete-renovar',
    pularSe: null,
    nome: 'RENOVAR TECH',
    lema: 'Calculadora de Frete',
    fonte: '\'Oswald\',system-ui,-apple-system,\'Segoe UI\',Roboto,sans-serif',
    fundo: 'radial-gradient(700px 500px at 50% 42%,#3a3300 0%,#1a1a1a 55%,#0a0a0a 100%)',
    poeira: 'radial-gradient(1px 1px at 20% 30%, #fff, transparent),radial-gradient(1px 1px at 70% 20%, #fff, transparent),radial-gradient(1.6px 1.6px at 40% 70%, #FFD600, transparent),radial-gradient(1px 1px at 85% 65%, #fff, transparent),radial-gradient(1px 1px at 10% 85%, #fff, transparent),radial-gradient(1.2px 1.2px at 55% 45%, #fff, transparent),radial-gradient(1px 1px at 30% 55%, #fff, transparent),radial-gradient(1.4px 1.4px at 65% 85%, #FFD600, transparent)',
    brilho: 'rgba(255,214,0,.30)',
    corNome: 'linear-gradient(90deg,#fff 0%,#fff 55%,#FFD600 62%,#FFD600 100%)',
    corLema: '#cfcfcf',
    tamanho: 130,
    marca: '<svg class="ab-marca" viewBox="0 0 200 260" role="img" aria-label="Renovar Tech"><circle class="ab-surge" cx="100" cy="100" r="95" fill="#1a1a1a" style="--d:.5s;--t:.1s"/><circle class="ab-traco" pathLength="1" cx="100" cy="100" r="95" fill="none" stroke="#FFD600" stroke-width="4" transform="rotate(-90 100 100)" style="--d:1s;--t:.1s"/><text class="ab-erre" x="100" y="126" font-family="Oswald,Impact,\'Arial Black\',sans-serif" font-size="80" font-weight="700" fill="#FFD600" text-anchor="middle">R</text><path class="ab-estrada" d="M10 235H190" stroke="#FFD600" stroke-width="5" stroke-linecap="round" stroke-dasharray="16 12"/></svg>',
    cssProprio: '.ab-erre{opacity:0;transform-box:fill-box;transform-origin:center;animation:ab-acende .55s cubic-bezier(.2,.8,.2,1.4) .8s forwards}@keyframes ab-acende{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}.ab-estrada{opacity:0;animation:ab-aparece .4s ease .9s forwards,ab-anda .6s linear .9s infinite}@keyframes ab-anda{from{stroke-dashoffset:28}to{stroke-dashoffset:0}}',
    cssParado: '.ab-erre,.ab-estrada{opacity:1}',
    duracao: 2300
  };

  var w = window, d = document;
  try {
    if (A.pularSe && A.pularSe(w.location)) return;
    if (w.sessionStorage.getItem(A.chave)) return;
    w.sessionStorage.setItem(A.chave, '1');
  } catch {
    return; // sem como lembrar que ja mostrou: melhor nao mostrar do que repetir a cada tela
  }
  var menos = false;
  try { menos = w.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { /* aparelho antigo: segue com movimento */ }

  var css =
    '.ab{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;overflow:hidden;cursor:pointer;' +
    '-webkit-tap-highlight-color:transparent;font-family:' + A.fonte + ';background:' + A.fundo + ';transition:opacity .38s ease,transform .38s ease}' +
    '.ab-sai{opacity:0;transform:scale(1.04);pointer-events:none}' +
    '.ab-centro{position:relative;text-align:center;padding:0 24px}' +
    '.ab-poeira{position:absolute;inset:-50%;opacity:0;pointer-events:none;background-image:' + A.poeira + ';background-size:340px 340px;' +
    'animation:ab-aparece 1.6s ease .2s forwards,ab-deriva 9s linear infinite}' +
    '.ab-marca{display:block;margin:0 auto;width:' + A.tamanho + 'px;max-width:60vw;height:auto;overflow:visible;filter:drop-shadow(0 0 18px ' + A.brilho + ');' +
    'animation:ab-entra 1.1s cubic-bezier(.2,.8,.2,1) both}' +
    '.ab-traco{stroke-dasharray:1;stroke-dashoffset:1;animation:ab-traca var(--d,.8s) cubic-bezier(.6,0,.2,1) var(--t,0s) forwards}' +
    '.ab-surge{opacity:0;animation:ab-aparece var(--d,.6s) ease var(--t,0s) forwards}' +
    '.ab-nome{margin-top:22px;font-weight:700;font-size:clamp(14px,5.2vw,22px);letter-spacing:.32em;padding-left:.32em;white-space:nowrap;opacity:0;' +
    'background:' + A.corNome + ';-webkit-background-clip:text;background-clip:text;color:transparent;' +
    'animation:ab-nome 1s cubic-bezier(.2,.8,.2,1) 1.05s forwards}' +
    '.ab-lema{margin-top:10px;font-size:14px;color:' + A.corLema + ';opacity:0;animation:ab-aparece .8s ease 1.5s forwards}' +
    '.ab-pular{position:absolute;bottom:calc(24px + env(safe-area-inset-bottom));right:20px;background:rgba(255,255,255,.08);color:' + A.corLema + ';' +
    'border:1px solid rgba(255,255,255,.14);border-radius:999px;padding:8px 16px;min-height:44px;min-width:64px;font:inherit;font-size:13px;cursor:pointer}' +
    '@keyframes ab-aparece{from{opacity:0}to{opacity:1}}' +
    '@keyframes ab-deriva{from{transform:translate3d(0,0,0)}to{transform:translate3d(-40px,-20px,0)}}' +
    '@keyframes ab-entra{from{transform:scale(.86);opacity:0}to{transform:none;opacity:1}}' +
    '@keyframes ab-traca{to{stroke-dashoffset:0}}' +
    '@keyframes ab-nome{from{opacity:0;transform:scale(1.12)}to{opacity:1;transform:none}}' +
    A.cssProprio +
    // quem pede menos movimento: tudo ja no lugar, sem animacao nenhuma
    '@media (prefers-reduced-motion:reduce){.ab,.ab *{animation:none!important;transition:none!important}' +
    '.ab-traco{stroke-dashoffset:0}.ab-surge,.ab-nome,.ab-lema,.ab-poeira,.ab-marca{opacity:1}' + A.cssParado + '}' +
    '@media print{.ab{display:none}}';

  var raiz = d.createElement('div');
  raiz.className = 'ab';
  raiz.setAttribute('role', 'presentation');
  raiz.innerHTML =
    '<div class="ab-poeira" aria-hidden="true"></div>' +
    '<div class="ab-centro">' + A.marca +
    '<div class="ab-nome">' + A.nome + '</div>' +
    '<div class="ab-lema">' + A.lema + '</div></div>' +
    '<button type="button" class="ab-pular">Pular</button>';
  var estilo = d.createElement('style');
  estilo.textContent = css;
  (d.head || d.documentElement).appendChild(estilo);
  (d.body || d.documentElement).appendChild(raiz);

  var saiu = false;
  var relogio;
  function tecla(e) { if (e.key === 'Escape') fim(); }
  function fim() {
    if (saiu) return;
    saiu = true;
    clearTimeout(relogio);
    d.removeEventListener('keydown', tecla);
    raiz.className = 'ab ab-sai';
    setTimeout(function () {
      if (raiz.parentNode) raiz.parentNode.removeChild(raiz);
      if (estilo.parentNode) estilo.parentNode.removeChild(estilo);
    }, menos ? 0 : 380);
  }
  raiz.addEventListener('click', fim);
  d.addEventListener('keydown', tecla);
  relogio = setTimeout(fim, menos ? 500 : A.duracao);
})();
