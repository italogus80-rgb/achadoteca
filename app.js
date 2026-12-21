const CATS = {
  "casa-cozinha": ["🏠", "Casa e cozinha"],
  "tech": ["🎧", "Tech e acessórios"],
  "infantil": ["🧸", "Infantil"],
  "biblias": ["📖", "Bíblias ilustradas"],
  "historias": ["🕊️", "Histórias bíblicas"],
  "jogos": ["🎲", "Jogos e brinquedos"],
  "quebra-cabecas": ["🧩", "Quebra-cabeças"],
  "colorir": ["🖍️", "Livros de colorir"]
};
const ORDER = {
  geral: ["casa-cozinha", "tech", "infantil"],
  pequenos: ["biblias", "historias", "jogos", "quebra-cabecas", "colorir"]
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const hrefDe = (p, tag) => p.link || `https://www.amazon.com.br/dp/${encodeURIComponent(p.asin)}?tag=${tag}`;
const PROD = {};
let TAG = "";

function card(p, tag) {
  PROD[p.asin] = p; TAG = tag;
  const emoji = CATS[p.categoria]?.[0] || "🎁";
  const img = p.imagem
    ? `<img src="${esc(p.imagem)}" alt="${esc(p.nome)}" loading="lazy" width="400" height="400">`
    : `<span class="emoji" aria-hidden="true">${emoji}</span>`;
  const href = hrefDe(p, tag);
  const selo = p.selo ? `<span class="selo">${esc(p.selo)}</span>` : "";
  return `<article class="card reveal" data-nome="${esc(p.nome.toLowerCase())}">
    <div class="thumb">${selo}${img}</div>
    <div class="body"><label class="cmp"><input type="checkbox" data-asin="${esc(p.asin)}"> ⚖️ Comparar</label><h3>${esc(p.nome)}</h3><p>${esc(p.descricao)}</p>
    <a class="btn" href="${href}" target="_blank" rel="nofollow sponsored noopener">Ver na Amazon</a>
    <small class="micro">Confira preço e entrega na Amazon</small></div></article>`;
}

function observe() {
  const els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) return els.forEach(e => e.classList.add("in"));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  els.forEach(e => {
    const i = [...e.parentElement.children].indexOf(e);
    e.style.transitionDelay = (i % 4) * 90 + "ms";
    io.observe(e);
  });
}

function ligarBusca() {
  const input = document.getElementById("busca");
  if (!input) return;
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    document.querySelectorAll("#produtos .card").forEach(c => {
      c.style.display = !q || c.dataset.nome.includes(q) ? "" : "none";
      if (q) c.classList.add("in");
    });
    document.querySelectorAll("#produtos .cat").forEach(s => {
      s.style.display = [...s.querySelectorAll(".card")].some(c => c.style.display !== "none") ? "" : "none";
    });
  });
}

async function init() {
  const root = document.getElementById("produtos");
  if (!root) return observe();
  const secao = root.dataset.secao;
  try {
    const data = await (await fetch("products.json")).json();
    const list = data.products.filter(p => p.secao === secao && (p.link || (p.asin && p.asin !== "TROCAR")));
    const destaques = list.filter(p => p.destaque);
    let html = "";
    if (destaques.length) {
      html += `<section class="cat destaques" id="destaques"><h2 class="reveal">⭐ Seleção da casa</h2>
        <p class="sub">Os achados que a gente mais recomenda agora.</p>
        <div class="grid">${destaques.map(p => card(p, data.tag)).join("")}</div></section>`;
    }
    html += ORDER[secao].map(c => {
      const items = list.filter(p => p.categoria === c);
      if (!items.length) return "";
      const [emo, label] = CATS[c];
      return `<section class="cat" id="${c}"><h2 class="reveal">${emo} ${label}</h2>
        <div class="grid">${items.map(p => card(p, data.tag)).join("")}</div></section>`;
    }).join("");
    root.innerHTML = html || "<p>Em breve, novos achados!</p>";
    const nav = document.getElementById("chips");
    if (nav) nav.innerHTML = ORDER[secao].filter(c => list.some(p => p.categoria === c))
      .map(c => `<a href="#${c}"><span>${CATS[c][0]}</span>${CATS[c][1]}<em>${list.filter(p => p.categoria === c).length}</em></a>`).join("");
  } catch (e) {
    root.innerHTML = "<p>Não foi possível carregar os produtos agora.</p>";
  }
  ligarBusca();
  observe();
}
init();

(function(){
  const w = document.getElementById("zap");
  if (w) w.href = "https://wa.me/?text=" + encodeURIComponent("Olha os achados que encontrei: " + location.origin + location.pathname);
  if (localStorage.getItem('privOk')) return;
  const b = document.createElement('div');
  b.className = 'priv';
  b.innerHTML = '<p>🍪 Este site não coleta seus dados. Ao clicar nos links, a Amazon pode usar cookies. <a href="politica-de-privacidade.html">Saiba mais</a></p><button class="btn" type="button">Entendi</button>';
  b.querySelector('button').onclick = () => { localStorage.setItem('privOk', '1'); b.remove(); };
  document.body.appendChild(b);
})();

// ===== Comparador (até 3 produtos) =====
(function(){
  const sel = [];
  const bar = document.createElement('div');
  bar.id = 'cmpbar'; bar.hidden = true;
  bar.innerHTML = '<span id="cmpn"></span><button class="btn" id="cmpgo" type="button">Comparar agora</button><button id="cmpx" type="button" aria-label="Limpar">✕</button>';
  document.body.appendChild(bar);
  const modal = document.createElement('div');
  modal.id = 'cmpmodal'; modal.hidden = true;
  document.body.appendChild(modal);

  const sync = () => {
    document.querySelectorAll('.cmp input').forEach(i => (i.checked = sel.includes(i.dataset.asin)));
    bar.hidden = sel.length === 0;
    document.getElementById('cmpn').textContent = sel.length + ' de 3 escolhido(s)';
    document.getElementById('cmpgo').disabled = sel.length < 2;
  };
  document.addEventListener('change', e => {
    const i = e.target.closest && e.target.closest('.cmp input');
    if (!i) return;
    const a = i.dataset.asin, k = sel.indexOf(a);
    if (k >= 0) sel.splice(k, 1);
    else if (sel.length < 3) sel.push(a);
    else alert('Você pode comparar até 3 produtos. Desmarque um para escolher outro.');
    sync();
  });
  document.getElementById('cmpx').onclick = () => { sel.length = 0; sync(); };
  document.getElementById('cmpgo').onclick = () => {
    const L = sel.map(a => PROD[a]).filter(Boolean);
    const rot = { 'casa-cozinha': 'Casa e cozinha', tech: 'Tech e acessórios', infantil: 'Infantil', biblias: 'Bíblias ilustradas', historias: 'Histórias bíblicas', jogos: 'Jogos e brinquedos', 'quebra-cabecas': 'Quebra-cabeças', colorir: 'Livros de colorir' };
    modal.innerHTML = '<div class="cmpbox"><button class="cmpclose" type="button" aria-label="Fechar">✕</button><h2>⚖️ Comparar achados</h2><div class="cmpgrid" style="--n:' + L.length + '">' +
      L.map(p => '<div class="cmpcol">' + (p.imagem ? '<img src="' + esc(p.imagem) + '" alt="" loading="lazy">' : '') +
        '<h3>' + esc(p.nome) + '</h3><p class="cmpcat">' + esc(rot[p.categoria] || '') + '</p><p>' + esc(p.descricao) + '</p>' +
        '<a class="btn" href="' + hrefDe(p, TAG) + '" target="_blank" rel="nofollow sponsored noopener">Ver na Amazon</a>' +
        '<small class="micro">Confira preço e entrega na Amazon</small></div>').join('') + '</div></div>';
    modal.hidden = false;
  };
  modal.addEventListener('click', e => { if (e.target === modal || e.target.closest('.cmpclose')) modal.hidden = true; });
})();
