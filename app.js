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

function card(p, tag) {
  const emoji = CATS[p.categoria]?.[0] || "🎁";
  const img = p.imagem
    ? `<img src="${esc(p.imagem)}" alt="${esc(p.nome)}" loading="lazy" width="400" height="400">`
    : `<span class="emoji" aria-hidden="true">${emoji}</span>`;
  const href = p.link || `https://www.amazon.com.br/dp/${encodeURIComponent(p.asin)}?tag=${tag}`;
  const selo = p.selo ? `<span class="selo">${esc(p.selo)}</span>` : "";
  return `<article class="card reveal" data-nome="${esc(p.nome.toLowerCase())}">
    <div class="thumb">${selo}${img}</div>
    <div class="body"><h3>${esc(p.nome)}</h3><p>${esc(p.descricao)}</p>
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
