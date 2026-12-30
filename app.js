"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, p = {}, ...f) => { const e = Object.assign(document.createElement(t), p); e.append(...f); return e; };

/* ---------- Páginas (abas) ---------- */
const PAGINAS = ["projeto", "inscricoes", "fotos", "informacoes"];
document.documentElement.classList.add("js");
function abrir(foco) {
  const h = location.hash.slice(1);
  if (h && !PAGINAS.includes(h)) return;
  const p = h || "projeto";
  PAGINAS.forEach(n => $("#p-" + n).hidden = n !== p);
  $$("nav a").forEach(a => a.hash === "#" + p ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.title = (p === "projeto" ? "" : $("#p-" + p + " h1").textContent + " | ") + "Circuito Correndo Juntos";
  if (foco) { scrollTo({ top: 0, behavior: "instant" }); $("#conteudo").focus({ preventScroll: true }); }
}
addEventListener("hashchange", () => abrir(true));
abrir(false);

/* ---------- Vídeo de fundo ---------- */
const video = $("#video"), pausar = $("#pausar");
const rotulo = () => pausar.textContent = video.paused ? "Ligar vídeo de fundo" : "Pausar vídeo de fundo";
video.addEventListener("play", rotulo); video.addEventListener("pause", rotulo);
pausar.onclick = () => video.paused ? video.play() : video.pause();
if (matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) rotulo();
else video.play().catch(rotulo);

/* ---------- Etapas e distâncias ---------- */
const nomeEtapa = id => { const e = DADOS.etapas.find(x => x.id === id); return e ? e.cidade : ""; };
DADOS.etapas.forEach(e => {
  $("#lista-etapas").append(el("li", {}, el("b", { textContent: e.cidade }), el("span", { textContent: `${e.mes} de ${DADOS.ano}` }), el("span", { textContent: e.tema })));
  $("#b-etapa").append(new Option(e.cidade, e.id));
});
$("#etapa").append(new Option("Escolha", ""), ...DADOS.etapas.map(e => new Option(`${e.cidade}, ${e.mes.toLowerCase()} de ${DADOS.ano}`, e.id)));
DADOS.distancias.forEach((d, i) => $("#distancias").append(el("label", {}, el("input", { type: "radio", name: "distancia", value: d.km, required: true, id: i ? "" : "distancia" }), el("span", { textContent: d.km + " km" }))));
$("#idade-min").textContent = DADOS.distancias.map(d => `${d.idadeMinima} anos para ${d.km} km`).join(" e ") + `, completados até 31 de dezembro de ${DADOS.ano}. A regra será confirmada com a Confederação Brasileira de Atletismo antes da abertura das inscrições.`;

/* ---------- Inscrição ---------- */
const form = $("#form"), CHAVE = "circuito-correndo-juntos";
const hoje = new Date();
$("#nascimento").max = [hoje.getFullYear(), String(hoje.getMonth() + 1).padStart(2, "0"), String(hoje.getDate()).padStart(2, "0")].join("-");
$("#nascimento").min = "1920-01-01";
function ler() { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; } }
function gravar(l) { try { localStorage.setItem(CHAVE, JSON.stringify(l)); return true; } catch { return false; } }

function idades() {
  const v = $("#nascimento").value;
  if (!v || !$("#nascimento").validity.valid) return null;
  const [a, m, d] = v.split("-").map(Number);
  const e = DADOS.etapas.find(x => x.id === form.etapa.value) || DADOS.etapas[0];
  const [ea, em, ed] = e.inicio.split("-").map(Number);
  return { ano: DADOS.ano - a, prova: ea - a - (em < m || (em === m && ed < d) ? 1 : 0) };
}
function faixa(i) {
  if (i < 20) return "Até 19 anos";
  if (i >= 80) return "80 anos ou mais";
  const b = Math.floor(i / 5) * 5; return `${b} a ${b + 4} anos`;
}
function erroIdade() {
  const i = idades(), d = DADOS.distancias.find(x => String(x.km) === form.distancia.value);
  const min = d ? d.idadeMinima : Math.min(...DADOS.distancias.map(x => x.idadeMinima));
  return i && i.ano < min ? `Para ${d ? d.km + " km" : "participar"}, é preciso ter ${min} anos completos até 31 de dezembro de ${DADOS.ano}.` : "";
}
let confirmado = false;
function atualizar() {
  if (confirmado) { confirmado = false; $("#pt-num").textContent = "0000"; $("#peito").classList.remove("pronto"); $("#recibo").replaceChildren(); }
  const i = idades(), km = form.distancia.value;
  $("#faixa").textContent = i ? `${i.ano} anos em ${DADOS.ano}. Faixa: ${faixa(i.ano).toLowerCase()}` : "Preencha a data de nascimento";
  const menor = !!i && i.prova < 18; $("#responsavel").hidden = !menor; $("#responsavel").disabled = !menor;
  $("#peito").dataset.km = km;
  $("#pt-dist").textContent = km ? km + " km" : "Distância";
  $("#pt-nome").textContent = form.nome.value.trim() || "Seu nome";
  $("#pt-etapa").textContent = nomeEtapa(form.etapa.value) || "Etapa";
  $("#pt-faixa").textContent = i ? faixa(i.ano) : "Faixa etária";
}
form.addEventListener("input", atualizar);
$$('input[type=tel]').forEach(c => c.addEventListener("blur", () => {
  const n = c.value.replace(/\D/g, ""); if (n.length === 10 || n.length === 11) c.value = `(${n.slice(0, 2)}) ${n.slice(2, -4)}-${n.slice(-4)}`;
}));

const MSG = { etapa: "Escolha a etapa.", distancia: "Escolha a distância.", nome: "Escreva seu nome completo.", nascimento: "Preencha uma data de nascimento válida.", sexo: "Escolha o sexo.", documento: "Preencha o CPF ou RG.", email: "Escreva um e-mail válido, como nome@exemplo.com.", celular: "Escreva o celular com DDD.", cidade: "Escreva sua cidade.", camiseta: "Escolha o tamanho da camiseta.", respNome: "Escreva o nome do responsável.", respCelular: "Escreva o celular do responsável com DDD.", respAutoriza: "O responsável precisa autorizar a participação.", emergNome: "Escreva o nome do contato de emergência.", emergCelular: "Escreva o celular do contato de emergência com DDD.", termo: "Leia e aceite o termo de participação.", antidopagem: "Confirme a declaração antidopagem.", imagem: "Para se inscrever, é preciso aceitar o uso de fotos e vídeos do evento." };
function validar() {
  const erros = [], vistos = new Set();
  for (const c of form.elements) {
    if (!c.name || vistos.has(c.name) || !c.willValidate) continue; vistos.add(c.name);
    let ruim = !c.validity.valid || (c.required && c.type !== "checkbox" && c.type !== "radio" && !c.value.trim());
    if (c.type === "tel" && ![10, 11].includes(c.value.replace(/\D/g, "").length)) ruim = true;
    if (c.name === "nome" && c.value.trim().split(/\s+/).length < 2) ruim = true;
    let m = ruim ? MSG[c.name] : ""; if (c.name === "nascimento" && !m) m = erroIdade();
    $$(`[name="${c.name}"]`, form).forEach(x => m ? x.setAttribute("aria-invalid", "true") : x.removeAttribute("aria-invalid"));
    if (m) erros.push([c.id, m]);
  }
  return erros;
}
form.addEventListener("submit", ev => {
  ev.preventDefault();
  const erros = validar(), cx = $("#erros"); cx.hidden = !erros.length;
  if (erros.length) {
    cx.replaceChildren(el("p", { textContent: erros.length === 1 ? "Falta 1 campo:" : `Faltam ${erros.length} campos:` }),
      el("ul", {}, ...erros.map(([id, m]) => el("li", {}, el("button", { type: "button", className: "link", textContent: m, onclick: () => { const c = document.getElementById(id); c.focus(); c.scrollIntoView({ block: "center" }); } })))));
    cx.focus(); cx.scrollIntoView({ block: "center" }); return;
  }
  const lista = ler(), km = Number(form.distancia.value), d = DADOS.distancias.find(x => x.km === km);
  const numero = Math.max(d.primeiroNumero - 1, ...lista.filter(x => x.km === km).map(x => x.numero)) + 1;
  // Só o resumo é guardado: documento, contatos e data de nascimento não são salvos.
  lista.push({ numero, nome: form.nome.value.trim(), km, faixa: faixa(idades().ano), etapa: form.etapa.value, imagem: form.imagem.value });
  const salvo = gravar(lista);
  $("#pt-num").textContent = numero; $("#peito").classList.add("pronto"); 
  $("#recibo").replaceChildren(el("h2", { textContent: "Inscrição confirmada" }),
    el("p", { textContent: `Número ${numero}, ${km} km em ${nomeEtapa(form.etapa.value)}. Esta é uma demonstração: a inscrição não vale para o evento.` }),
    ...(salvo ? [] : [el("p", { textContent: "Este navegador não permitiu salvar o resumo no aparelho." })]));
  form.reset(); $("#faixa").textContent = "Preencha a data de nascimento"; $("#responsavel").hidden = $("#responsavel").disabled = true;
  confirmado = true; mostrarRegistros();
  $("#peito").scrollIntoView({ block: "center" }); $("#recibo").focus({ preventScroll: true });
});
function mostrarRegistros() {
  const l = ler(); $("#registros").hidden = !l.length;
  $("#tab-reg tbody").replaceChildren(...l.map(r => el("tr", {}, ...[r.numero, r.nome, r.km + " km", r.faixa, nomeEtapa(r.etapa), r.imagem].map(v => el("td", { textContent: v })))));
}
mostrarRegistros();
$("#baixar").onclick = () => {
  const cel = v => { v = String(v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
  const linhas = [["Número", "Nome", "Distância", "Faixa etária", "Etapa", "Aceite de fotos"], ...ler().map(r => [r.numero, r.nome, r.km + " km", r.faixa, nomeEtapa(r.etapa), r.imagem])];
  const url = URL.createObjectURL(new Blob(["\ufeff" + linhas.map(l => l.map(cel).join(";")).join("\r\n")], { type: "text/csv" }));
  el("a", { href: url, download: "inscricoes-demonstracao.csv" }).click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
};
$("#apagar").onclick = () => { if (confirm("Apagar todas as inscrições salvas neste aparelho?")) { try { localStorage.removeItem(CHAVE); } catch {} atualizar(); mostrarRegistros(); } };

/* ---------- Fotos ---------- */
const dlg = $("#foto");
function procurar() {
  const n = $("#b-num").value.trim(), et = $("#b-etapa").value;
  const r = DADOS.fotos.filter(f => (!n || f.numeros.includes(Number(n))) && (!et || f.etapa === et));
  const qt = r.length === 1 ? "1 foto" : r.length + " fotos";
  $("#b-result").textContent = r.length ? (n ? `${qt} com o número ${n}.` : `${qt}.`)
    : n ? `Nenhuma foto com o número ${n}. Confira o número${et ? " ou procure em todas as etapas" : ""}.` : "Ainda não há fotos desta etapa.";
  $("#galeria").replaceChildren(...r.map(f => el("li", {}, el("button", { type: "button", onclick: () => ampliar(f) }, el("img", { src: f.arquivo, alt: f.texto, loading: "lazy" }), el("span", { textContent: nomeEtapa(f.etapa) })))));
}
function ampliar(f) {
  const i = $("img", dlg); i.src = f.arquivo; i.alt = f.texto; $("p", dlg).textContent = `Etapa ${nomeEtapa(f.etapa)}. Foto de exemplo.`;
  $("a", dlg).href = f.arquivo; dlg.showModal();
}
$("button", dlg).onclick = () => dlg.close();
dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
$("#busca").addEventListener("submit", e => { e.preventDefault(); procurar(); });
$$("[data-num]").forEach(b => b.onclick = () => { $("#b-num").value = b.dataset.num; $("#b-etapa").value = ""; procurar(); });
procurar();
