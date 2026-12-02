/* Banner de consentimento Zivug — Google Consent Mode v2 (modo avançado).

   Os valores por omissão (tudo "denied" menos o necessário) estão num <script>
   inline no <head>, ANTES do GTM. Este ficheiro só trata da interface: mostrar
   o banner, guardar a escolha e enviar o "consent update".

   Autónomo: traz o próprio CSS (não depende da folha de estilos do site).
   Link da política: atributo data-privacidade no <script> (sem ele, não há link).
   Escolha no localStorage (chave zv-consent), pedida de novo ao fim de 180 dias
   ou quando a VERSAO mudar. Rejeitar = o Google recebe só pings sem cookies. */
(function () {
  'use strict';
  var CHAVE = 'zv-consent', VERSAO = 1, VALIDADE_MS = 180 * 864e5;
  var script = document.currentScript;
  var privacidade = script && script.getAttribute('data-privacidade');

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  function ler() {
    try {
      var c = JSON.parse(localStorage.getItem(CHAVE) || 'null');
      return c && c.v === VERSAO && Date.now() - c.t < VALIDADE_MS ? c : null;
    } catch (e) { return null; }
  }
  function aplicar(a, m) {
    gtag('consent', 'update', {
      analytics_storage: a ? 'granted' : 'denied', ad_storage: m ? 'granted' : 'denied',
      ad_user_data: m ? 'granted' : 'denied', ad_personalization: m ? 'granted' : 'denied'
    });
    window.dataLayer.push({ event: 'consent_update', consent_analytics: a, consent_marketing: m });
  }
  function guardar(a, m) {
    try { localStorage.setItem(CHAVE, JSON.stringify({ v: VERSAO, t: Date.now(), a: !!a, m: !!m })); } catch (e) {}
    aplicar(a, m);
  }

  var css = document.createElement('style');
  css.textContent =
    '.zvc{position:fixed;z-index:2147483000;left:16px;right:16px;bottom:16px;max-width:420px;max-height:calc(100vh - 32px);overflow-y:auto;' +
    'background:#14161a;color:#f4f5f7;border-radius:14px;padding:20px 20px 16px;box-shadow:0 24px 60px -20px rgba(0,0,0,.55);' +
    'font:14px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:left}' +
    '.zvc[hidden],.zvc__opts[hidden]{display:none}' +
    '.zvc h2{font-size:16px;font-weight:700;margin:0 0 6px;color:#fff;letter-spacing:-.01em}' +
    '.zvc p{margin:0 0 14px;color:#c9ccd3}.zvc a{color:#fff;text-decoration:underline}' +
    '.zvc__row{display:flex;flex-wrap:wrap;gap:10px}' +
    '.zvc__btn{flex:1 1 120px;border:1px solid #fff;background:#fff;color:#14161a;font:600 14px/1 inherit;padding:12px 14px;border-radius:10px;cursor:pointer}' +
    '.zvc__btn:hover{opacity:.88}' +
    '.zvc__link{flex:1 0 100%;background:none;border:0;padding:6px 0 0;color:#c9ccd3;font-size:13px;text-decoration:underline;text-align:left;cursor:pointer}' +
    '.zvc__opts{display:grid;gap:12px;margin:0 0 14px;padding:12px 0;border-top:1px solid #2c3038;border-bottom:1px solid #2c3038}' +
    '.zvc__opt{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;cursor:pointer}' +
    '.zvc__opt b{display:block;color:#fff;font-size:14px}.zvc__opt small{display:block;color:#c9ccd3;font-size:12.5px;line-height:1.45}' +
    '.zvc__opt input{width:20px;height:20px;margin-top:2px;flex:0 0 auto}' +
    '.zvc button:focus-visible{outline:2px solid #8ab4f8;outline-offset:2px}';

  var banner = document.createElement('section');
  banner.className = 'zvc';
  banner.hidden = true;
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-labelledby', 'zvc-titulo');
  banner.innerHTML =
    '<h2 id="zvc-titulo">Cookies neste site</h2>' +
    '<p>Usamos cookies de estatística e de publicidade para perceber que páginas são úteis e medir campanhas. ' +
    'Só são ativados se aceitar.' + (privacidade ? ' <a href="' + privacidade + '">Saber mais</a>' : '') + '</p>' +
    '<div class="zvc__opts" hidden>' +
      '<label class="zvc__opt"><span><b>Necessários</b><small>Guardam a sua escolha e fazem o site funcionar. Sempre ativos.</small></span><input type="checkbox" checked disabled></label>' +
      '<label class="zvc__opt"><span><b>Estatística</b><small>Contagem de visitas e páginas vistas, de forma agregada.</small></span><input type="checkbox" data-c="a"></label>' +
      '<label class="zvc__opt"><span><b>Publicidade</b><small>Medir resultados de anúncios e mostrar anúncios relevantes.</small></span><input type="checkbox" data-c="m"></label>' +
    '</div>' +
    '<div class="zvc__row">' +
      '<button type="button" class="zvc__btn" data-acao="rejeitar">Rejeitar</button>' +
      '<button type="button" class="zvc__btn" data-acao="aceitar">Aceitar</button>' +
      '<button type="button" class="zvc__link" data-acao="personalizar">Personalizar</button>' +
    '</div>';

  var opts = banner.querySelector('.zvc__opts');
  var cxA = banner.querySelector('[data-c="a"]'), cxM = banner.querySelector('[data-c="m"]');
  var btnPers = banner.querySelector('[data-acao="personalizar"]');

  function abrir(comOpcoes) {
    var c = ler();
    cxA.checked = !!(c && c.a); cxM.checked = !!(c && c.m);
    opts.hidden = !comOpcoes;
    btnPers.textContent = comOpcoes ? 'Guardar escolha' : 'Personalizar';
    banner.hidden = false;
  }
  banner.addEventListener('click', function (e) {
    var acao = e.target.getAttribute && e.target.getAttribute('data-acao');
    if (!acao) return;
    if (acao === 'aceitar') { guardar(true, true); banner.hidden = true; }
    else if (acao === 'rejeitar') { guardar(false, false); banner.hidden = true; }
    else if (opts.hidden) { opts.hidden = false; btnPers.textContent = 'Guardar escolha'; cxA.focus(); }
    else { guardar(cxA.checked, cxM.checked); banner.hidden = true; }
  });

  function montar() {
    document.head.appendChild(css);
    document.body.appendChild(banner);
    if (!ler()) abrir(false);
    document.querySelectorAll('.js-cookie-prefs,[href="#cookies"]').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); abrir(true); });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
})();
