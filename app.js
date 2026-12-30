"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (t, p = {}, ...f) => { const e = Object.assign(document.createElement(t), p); e.append(...f); return e; };

/* ---------- Páginas (abas) ---------- */
const PAGINAS = ["projeto", "inscricoes", "fotos", "informacoes", "organizacao"];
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
$("#nascimento").min = "1920-01-01"; $("#c-nasc").min = "1920-01-01"; $("#c-nasc").max = $("#nascimento").max;
function ler() { try { return JSON.parse(localStorage.getItem(CHAVE)) || []; } catch { return []; } }
function gravar(l) { try { localStorage.setItem(CHAVE, JSON.stringify(l)); return true; } catch { return false; } }

function idadeHoje(v) { const [a, m, d] = v.split("-").map(Number); return hoje.getFullYear() - a - (hoje.getMonth() + 1 < m || (hoje.getMonth() + 1 === m && hoje.getDate() < d) ? 1 : 0); }
const numeros = v => v.replace(/\D/g, "");
const mascara = v => { const n = numeros(v); return `***.${n.slice(3, 6)}.${n.slice(6, 9)}-**`; };
// Código para comparar CPFs sem guardar o número completo. Serve só para a demonstração: no sistema real, a conferência é feita no servidor.
function codigo(v) { let a = 0xdeadbeef, b = 0x41c6ce57; for (const c of numeros(v)) { a = Math.imul(a ^ c.charCodeAt(0), 2654435761); b = Math.imul(b ^ c.charCodeAt(0), 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }
$$(".cpf").forEach(c => c.addEventListener("blur", () => { const n = numeros(c.value); if (n.length === 11) c.value = n.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4"); }));
function idades() {
  const v = $("#nascimento").value;
  if (!v || !$("#nascimento").validity.valid) return null;
  const [a, m, d] = v.split("-").map(Number);
  const e = DADOS.etapas.find(x => x.id === form.etapa.value) || DADOS.etapas[0];
  const [ea, em, ed] = e.inicio.split("-").map(Number);
  return { hoje: idadeHoje(v), ano: DADOS.ano - a, prova: ea - a - (em < m || (em === m && ed < d) ? 1 : 0) };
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

const MSG = { etapa: "Escolha a etapa.", distancia: "Escolha a distância.", nome: "Escreva seu nome completo.", nascimento: "Preencha uma data de nascimento válida.", sexo: "Escolha o sexo.", cpf: "Preencha o CPF com 11 números.", vinculo: "Escolha seu vínculo com o menor.", estreante: "Responda se é a primeira corrida de rua.", vaga: "Escolha o grupo da vaga.", email: "Escreva um e-mail válido, como nome@exemplo.com.", celular: "Escreva o celular com DDD.", cidade: "Escreva sua cidade.", camiseta: "Escolha o tamanho da camiseta.", respAutoriza: "O responsável precisa autorizar a participação.", emergNome: "Escreva o nome do contato de emergência.", emergCelular: "Escreva o celular do contato de emergência com DDD.", termo: "Leia e aceite o termo de participação.", antidopagem: "Confirme a declaração antidopagem.", imagem: "Para se inscrever, é preciso aceitar o uso de fotos e vídeos do evento." };
function validar() {
  const erros = [], vistos = new Set();
  for (const c of form.elements) {
    if (!c.name || vistos.has(c.name) || !c.willValidate) continue; vistos.add(c.name);
    let ruim = !c.validity.valid || (c.required && c.type !== "checkbox" && c.type !== "radio" && !c.value.trim());
    if (c.type === "tel" && ![10, 11].includes(c.value.replace(/\D/g, "").length)) ruim = true;
    if (c.name === "nome" && c.value.trim().split(/\s+/).length < 2) ruim = true;
    let m = ruim ? MSG[c.name] : ""; if (c.name === "cpf" && numeros(c.value).length !== 11) m = MSG.cpf;
    if (c.name === "cpf" && !m && contas.some(x => x.cpf === codigo(c.value))) m = "Este CPF é de um adulto com cadastro. Informe o CPF do menor.";
    if (c.name === "nascimento" && !m) m = idades().hoje >= 18 ? "Você só pode inscrever menores de 18 anos. Adultos precisam fazer o próprio cadastro." : erroIdade();
    $$(`[name="${c.name}"]`, form).forEach(x => m ? x.setAttribute("aria-invalid", "true") : x.removeAttribute("aria-invalid"));
    if (m) erros.push([c.id, m]);
  }
  const id = cpfAtual(), rep = form.etapa.value && ler().find(r => r.cpf === id && r.etapa === form.etapa.value);
  if (rep) { erros.push(["etapa", `Este CPF já está inscrito em ${nomeEtapa(rep.etapa)}, com o número ${rep.numero}. É uma inscrição por CPF em cada etapa.`]); form.etapa.setAttribute("aria-invalid", "true"); }
  return erros;
}
form.addEventListener("submit", ev => {
  ev.preventDefault();
  const erros = validar(), cx = $("#erros"); cx.hidden = !erros.length;
  if (erros.length) {
    cx.replaceChildren(el("p", { textContent: erros.length === 1 ? "Confira 1 campo:" : `Confira ${erros.length} campos:` }),
      el("ul", {}, ...erros.map(([id, m]) => el("li", {}, el("button", { type: "button", className: "link", textContent: m, onclick: () => { const c = document.getElementById(id); c.focus(); c.scrollIntoView({ block: "center" }); } })))));
    cx.focus(); cx.scrollIntoView({ block: "center" }); return;
  }
  const lista = ler(), km = Number(form.distancia.value), d = DADOS.distancias.find(x => x.km === km);
  const numero = proximo(lista, d), menor = form.quem.value === "menor", c = conta();
  // Só o resumo é guardado: o CPF completo e os celulares não são salvos.
  lista.push({ conta: conta().email, numero, nome: form.nome.value.trim(), km, faixa: faixa(idades().ano), etapa: form.etapa.value, imagem: form.imagem.value,
    cpf: cpfAtual(), cpfVisivel: menor ? mascara(form.cpf.value) : c.cpfVisivel, idade: idades().prova, sexo: form.sexo.value, cidade: form.cidade.value.trim(), camiseta: form.camiseta.value, apoio: form.apoio.value, vaga: form.vaga.value, estreante: form.estreante.value, responsavel: menor ? `${c.nome} (${form.vinculo.value.toLowerCase()})` : "", data: new Date().toLocaleDateString("pt-BR") });
  const salvo = gravar(lista);
  $("#pt-num").textContent = numero; $("#peito").classList.add("pronto"); 
  $("#recibo").replaceChildren(el("h2", { textContent: "Inscrição confirmada" }),
    el("p", { textContent: `Número ${numero}, ${km} km em ${nomeEtapa(form.etapa.value)}. Esta é uma demonstração: a inscrição não vale para o evento.` }),
    ...(salvo ? [] : [el("p", { textContent: "Este navegador não permitiu salvar o resumo no aparelho." })]));
  form.reset();
  confirmado = true; preencher(); mostrarRegistros();
  $("#peito").scrollIntoView({ block: "center" }); $("#recibo").focus({ preventScroll: true });
});
/* ---------- Cadastro (demonstração, só neste aparelho e sem senha) ---------- */
const CONTAS = CHAVE + "-contas", ATUAL = CHAVE + "-atual";
let atual = ""; try { atual = localStorage.getItem(ATUAL) || ""; } catch {}
let contas = []; try { contas = (JSON.parse(localStorage.getItem(CONTAS)) || []).filter(c => c.cpf); } catch {}
const conta = () => contas.find(c => c.email === atual);
const minhas = () => ler().filter(r => r.conta === atual);
const linha = r => [nomeEtapa(r.etapa), "Confirmada", r.numero, r.nome, r.km + " km", r.faixa, r.imagem];
function guardarConta() { try { localStorage.setItem(CONTAS, JSON.stringify(contas)); localStorage.setItem(ATUAL, atual); } catch {} }
const proximo = (l, d) => Math.max(d.primeiroNumero - 1, ...l.filter(x => x.km === d.km).map(x => x.numero)) + 1;
const cpfAtual = () => form.quem.value === "menor" ? codigo(form.cpf.value) : conta().cpf;
// "Eu" usa os dados do cadastro, travados. "Menor" abre os campos e pede a autorização do titular.
function preencher() {
  const c = conta(); if (!c) return;
  const eu = form.quem.value !== "menor", v = { nome: c.nome, nascimento: c.nascimento, cpf: c.cpfVisivel };
  for (const k in v) { form[k].readOnly = eu; form[k].value = eu ? v[k] : ""; form[k].removeAttribute("aria-invalid"); }
  form.email.value = c.email; $("#a-cpf").hidden = eu;
  $("#responsavel").hidden = $("#responsavel").disabled = eu;
  $("#resp-texto").textContent = `A inscrição do menor fica no cadastro de ${c.nome}, que responde por ele.`;
  const i = idades(); $("#faixa").textContent = i ? `${i.ano} anos em ${DADOS.ano}. Faixa: ${faixa(i.ano).toLowerCase()}` : "Preencha a data de nascimento";
}
$$("[name=quem]").forEach(r => r.addEventListener("change", () => { preencher(); atualizar(); }));
function mostrarConta() {
  const c = conta(); $("#conta").hidden = !!c; $("#area").hidden = !c;
  if (c) { $("#ola").textContent = `Olá, ${c.nome.split(/\s+/)[0]}. Você entrou com ${c.email}.`; form.reset(); preencher(); atualizar(); }
  mostrarRegistros();
}
const novo = () => $("[name=modo]:checked").value === "novo";
function modo() {
  $("#campo-nome").hidden = $("#campo-cpf").hidden = $("#campo-nasc").hidden = !novo(); $("#erro-conta").textContent = "";
  $("#t-conta").textContent = novo() ? "Crie seu cadastro" : "Entre com seu e-mail";
  $("#b-conta").textContent = novo() ? "Criar cadastro" : "Entrar";
  $$("#cadastro input").forEach(c => c.removeAttribute("aria-invalid"));
}
$$("[name=modo]").forEach(r => { r.onchange = modo; }); modo();
$("#cadastro").addEventListener("submit", ev => {
  ev.preventDefault();
  const n = $("#c-nome"), e = $("#c-email"), p = $("#c-cpf"), a = $("#c-nasc"), nome = n.value.trim(), email = e.value.trim().toLowerCase(), existe = contas.some(c => c.email === email);
  const erro = novo() && nome.split(/\s+/).length < 2 ? [n, "Escreva seu nome completo."]
    : !email || !e.validity.valid ? [e, "Escreva um e-mail válido, como nome@exemplo.com."]
    : novo() && existe ? [e, "Este e-mail já tem cadastro. Escolha “Já tenho cadastro”."]
    : !novo() && !existe ? [e, "Não há cadastro com este e-mail neste aparelho. Escolha “Criar cadastro”."]
    : novo() && numeros(p.value).length !== 11 ? [p, MSG.cpf]
    : novo() && (contas.some(c => c.cpf === codigo(p.value)) || ler().some(r => r.cpf === codigo(p.value))) ? [p, "Este CPF já está em uso. É um cadastro por CPF."]
    : novo() && (!a.value || !a.validity.valid) ? [a, MSG.nascimento]
    : novo() && idadeHoje(a.value) < 18 ? [a, "O cadastro é para maiores de 18 anos. Peça ao seu responsável legal para se cadastrar e fazer a sua inscrição."] : null;
  [n, e, p, a].forEach(c => c.removeAttribute("aria-invalid")); $("#erro-conta").textContent = erro ? erro[1] : "";
  if (erro) { erro[0].setAttribute("aria-invalid", "true"); erro[0].focus(); return; }
  if (novo()) contas.push({ nome, email, cpf: codigo(p.value), cpfVisivel: mascara(p.value), nascimento: a.value });
  atual = email; guardarConta(); ev.target.reset(); mostrarConta(); $("#ola").focus({ preventScroll: true }); $("#area").scrollIntoView({ block: "start" });
});
$("#sair").onclick = () => { atual = ""; guardarConta(); mostrarConta(); $("[name=modo]:checked").focus(); };
$("#rever").onclick = () => abrirVinheta();
function mostrarRegistros() {
  const l = minhas(); $("#sem-reg").hidden = l.length > 0; $("#com-reg").hidden = $("#baixar").hidden = !l.length;
  $("#tab-reg tbody").replaceChildren(...l.map(r => el("tr", {}, ...linha(r).map(v => el("td", { textContent: v })))));
  mostrarPainel();
}
function baixarCsv(nome, linhas) {
  const cel = v => { v = String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
  const url = URL.createObjectURL(new Blob(["\ufeff" + linhas.map(l => l.map(cel).join(";")).join("\r\n")], { type: "text/csv" }));
  el("a", { href: url, download: nome + "-demonstracao.csv" }).click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$("#baixar").onclick = () => baixarCsv("minhas-inscricoes", [["Etapa", "Situação", "Número", "Nome", "Distância", "Faixa etária", "Aceite de fotos"], ...minhas().map(linha)]);
$("#apagar").onclick = () => { if (confirm("Apagar todos os cadastros e inscrições salvos neste aparelho?")) { try { [CHAVE, CONTAS, ATUAL].forEach(k => localStorage.removeItem(k)); } catch {} contas = []; atual = ""; mostrarConta(); $("[name=modo]:checked").focus(); } };

/* ---------- Painel da organização (demonstração, lê só este aparelho) ---------- */
const COLUNAS = [["Número", r => r.numero], ["Nome", r => r.nome], ["CPF", r => r.cpfVisivel], ["Etapa", r => nomeEtapa(r.etapa)], ["Distância", r => r.km + " km"], ["Idade na prova", r => r.idade], ["Faixa etária", r => r.faixa], ["Sexo", r => r.sexo], ["Cidade", r => r.cidade], ["Camiseta", r => r.camiseta], ["Vaga", r => r.vaga], ["Primeira corrida", r => r.estreante], ["Apoio", r => r.apoio], ["Responsável", r => r.responsavel], ["Aceite de fotos", r => r.imagem], ["Data da inscrição", r => r.data]];
const lin = (t, vs) => el("tr", {}, ...vs.map(v => el(t, { textContent: v ?? "" })));
function filtrados() {
  const t = $("#f-nome").value.trim().toLowerCase(), et = $("#f-etapa").value, km = $("#f-km").value;
  return ler().filter(r => (!t || r.nome.toLowerCase().includes(t) || String(r.numero) === t) && (!et || r.etapa === et) && (!km || String(r.km) === km));
}
function resumo() {
  const todos = ler(), conta = (l, f) => l.filter(f).length;
  const de = (nome, l, vezes) => [nome, ...DADOS.distancias.map(d => `${conta(l, r => r.km === d.km)} de ${(d.vagas * vezes).toLocaleString("pt-BR")}`), l.length, conta(l, r => r.vaga && r.vaga !== "Público geral"), conta(l, r => r.estreante === "Sim"), conta(l, r => r.responsavel)];
  return [["Etapa", ...DADOS.distancias.map(d => `Vagas de ${d.km} km`), "Inscritos", "Em vaga reservada", "Primeira corrida", "Menores"],
    ...DADOS.etapas.map(e => de(e.cidade, todos.filter(r => r.etapa === e.id), 1)), de("Total", todos, DADOS.etapas.length)];
}
function mostrarPainel() {
  const [cab, ...corpo] = resumo(), l = filtrados();
  $("#tab-resumo thead").replaceChildren(lin("th", cab)); $("#tab-resumo tbody").replaceChildren(...corpo.map(x => lin("td", x)));
  $("#tab-org thead").replaceChildren(lin("th", COLUNAS.map(c => c[0]))); $("#tab-org tbody").replaceChildren(...l.map(r => lin("td", COLUNAS.map(c => c[1](r)))));
  $("#f-result").textContent = l.length ? (l.length === 1 ? "1 inscrição." : `${l.length} inscrições.`) : "Nenhuma inscrição encontrada.";
  $("#rolar-org").hidden = !l.length; $("#rel-lista").disabled = !l.length;
  $("#exemplos").textContent = ler().some(r => r.exemplo) ? "Remover inscrições de exemplo" : "Carregar inscrições de exemplo";
}
DADOS.etapas.forEach(e => $("#f-etapa").append(new Option(e.cidade, e.id)));
DADOS.distancias.forEach(d => $("#f-km").append(new Option(d.km + " km", d.km)));
["#f-nome", "#f-etapa", "#f-km"].forEach(s => $(s).addEventListener("input", mostrarPainel));
$("#rel-lista").onclick = () => baixarCsv("inscritos", [COLUNAS.map(c => c[0]), ...filtrados().map(r => COLUNAS.map(c => c[1](r)))]);
$("#rel-resumo").onclick = () => baixarCsv("resumo-por-etapa", resumo());
$("#rel-camisetas").onclick = () => { const t = [...$("#camiseta").options].slice(1).map(o => o.text); baixarCsv("camisetas", [["Etapa", ...t], ...DADOS.etapas.map(e => [e.cidade, ...t.map(x => ler().filter(r => r.etapa === e.id && r.camiseta === x).length)])]); };
$("#exemplos").onclick = () => {
  let l = ler();
  if (l.some(r => r.exemplo)) l = l.filter(r => !r.exemplo);
  else for (let i = 0; i < 24; i++) {
    const d = DADOS.distancias[i % 3 ? 0 : 1], menor = i % 8 === 1, idade = menor ? 15 : 19 + i * 2, vaga = i % 2 ? "CadÚnico ou comunidade vulnerável" : idade >= 60 ? "Pessoa com deficiência ou idosa" : "Público geral";
    l.push({ exemplo: true, numero: proximo(l, d), nome: `Participante Exemplo ${i + 1}`, km: d.km, faixa: faixa(idade), etapa: DADOS.etapas[Math.floor(i / 3) % 3].id, imagem: "Sim", cpf: "exemplo" + i, cpfVisivel: `***.000.${String(i + 1).padStart(3, "0")}-**`, idade, sexo: i % 4 < 2 ? "Feminino" : "Masculino", cidade: DADOS.etapas[i % 3].cidade, camiseta: ["P", "M", "G", "GG"][i % 4], apoio: "Não preciso", vaga, estreante: i % 6 ? "Não" : "Sim", responsavel: menor ? "Responsável Exemplo (mãe ou pai)" : "", data: hoje.toLocaleDateString("pt-BR") });
  }
  gravar(l); mostrarRegistros();
};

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
mostrarConta();
