// ===== Funções comuns a todas as páginas: API, sessão, menu e favoritos =====
const API = ""; // mesma origem do JSON Server (ele serve a pasta public)
const CHAVE_SESSAO = "usuarioCorrente";

function esc(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

async function api(caminho, opcoes = {}) {
    const resposta = await fetch(API + caminho, { headers: { "Content-Type": "application/json" }, ...opcoes });
    if (!resposta.ok) throw new Error(`Erro ${resposta.status} em ${caminho}`);
    return resposta.json();
}

// ----- Sessão (sessionStorage) -----
function getUsuario() {
    try { return JSON.parse(sessionStorage.getItem(CHAVE_SESSAO)); } catch { return null; }
}
function setUsuario(usuario) {
    const { senha, ...seguro } = usuario; // nunca guarda a senha na sessão
    sessionStorage.setItem(CHAVE_SESSAO, JSON.stringify(seguro));
}
function logout() {
    sessionStorage.removeItem(CHAVE_SESSAO);
    window.location.href = "index.html";
}

// ----- Avisos -----
function mostrarAviso(mensagem, tipo = "warning", link = null) {
    document.querySelectorAll(".aviso-flutuante").forEach(a => a.remove());
    const aviso = document.createElement("div");
    aviso.className = `alert alert-${tipo} aviso-flutuante shadow`;
    aviso.setAttribute("role", "alert");
    aviso.innerHTML = esc(mensagem) + (link ? ` <a href="${link}" class="alert-link">Entrar</a>` : "");
    document.body.appendChild(aviso);
    setTimeout(() => aviso.remove(), 4500);
}

// ----- Menu que reflete o estado do usuário -----
function montarMenu() {
    const lista = document.getElementById("menu-nav");
    if (!lista) return;
    const usuario = getUsuario();
    const pagina = window.location.pathname.split("/").pop() || "index.html";
    const item = (href, texto) => {
        const ativo = href === pagina ? "active" : "";
        return `<li class="nav-item"><a class="nav-link ${ativo}" href="${href}">${texto}</a></li>`;
    };

    let html = item("index.html", "Início") + item("index.html#projetos", "Projetos") +
        item("index.html#visualizacao", "Gráficos") + item("index.html#sobre", "Sobre");
    if (usuario && usuario.admin) html += item("cadastro_itens.html", "Cadastro");
    if (usuario) {
        html += item("favoritos.html", "Favoritos");
        html += `<li class="nav-item"><span class="nav-link usuario-nome">Olá, ${esc(usuario.nome.split(" ")[0])}</span></li>`;
        html += `<li class="nav-item"><a class="nav-link" href="#" id="btn-logout">Logout</a></li>`;
    } else {
        html += item("login.html", "Login");
    }
    lista.innerHTML = html;

    const botao = document.getElementById("btn-logout");
    if (botao) botao.addEventListener("click", e => { e.preventDefault(); logout(); });
}

// ----- Favoritos -----
let mapaFavoritos = new Map(); // projetoId -> id do registro em /favoritos

async function carregarFavoritos() {
    mapaFavoritos = new Map();
    const usuario = getUsuario();
    if (!usuario) return;
    const lista = await api(`/favoritos?usuarioId=${usuario.id}`);
    lista.forEach(f => mapaFavoritos.set(Number(f.projetoId), f.id));
}

function ehFavorito(projetoId) {
    return mapaFavoritos.has(Number(projetoId));
}

async function alternarFavorito(projetoId) {
    const usuario = getUsuario();
    if (!usuario) {
        mostrarAviso("Faça login para marcar favoritos.", "warning", "login.html");
        return false;
    }
    projetoId = Number(projetoId);
    if (mapaFavoritos.has(projetoId)) {
        await api(`/favoritos/${mapaFavoritos.get(projetoId)}`, { method: "DELETE" });
        mapaFavoritos.delete(projetoId);
    } else {
        const novo = await api("/favoritos", { method: "POST", body: JSON.stringify({ usuarioId: usuario.id, projetoId }) });
        mapaFavoritos.set(projetoId, novo.id);
    }
    return true;
}

function htmlCoracao(projetoId, extraClasse = "") {
    const fav = ehFavorito(projetoId);
    return `<button type="button" class="btn-favorito ${extraClasse} ${fav ? "ativo" : ""}" data-fav="${projetoId}"
        aria-pressed="${fav}" aria-label="${fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}"
        title="${fav ? "Remover dos favoritos" : "Adicionar aos favoritos"}">${fav ? "♥" : "♡"}</button>`;
}

function atualizarCoracao(botao) {
    const fav = ehFavorito(botao.dataset.fav);
    botao.classList.toggle("ativo", fav);
    botao.textContent = fav ? "♥" : "♡";
    botao.setAttribute("aria-pressed", fav);
    botao.setAttribute("aria-label", fav ? "Remover dos favoritos" : "Adicionar aos favoritos");
    botao.title = fav ? "Remover dos favoritos" : "Adicionar aos favoritos";
}

// Delegação de eventos: funciona mesmo quando os cards são redesenhados (pesquisa).
function ativarFavoritos(container, aoMudar) {
    container.addEventListener("click", async evento => {
        const botao = evento.target.closest("[data-fav]");
        if (!botao) return;
        evento.preventDefault();
        try {
            const mudou = await alternarFavorito(botao.dataset.fav);
            if (mudou) {
                atualizarCoracao(botao);
                if (aoMudar) aoMudar(Number(botao.dataset.fav));
            }
        } catch (erro) {
            mostrarAviso("Não foi possível atualizar o favorito. O JSON Server está rodando?", "danger");
        }
    });
}

// ----- Card de projeto (usado na home e na página de favoritos) -----
function htmlCard(projeto) {
    return `
        <div class="col-12 col-md-6 col-lg-4">
            <article class="card-projeto h-100">
                ${htmlCoracao(projeto.id)}
                <img src="${esc(projeto.imagem)}" class="card-img-top" alt="Imagem relacionada ao projeto: ${esc(projeto.titulo)}">
                <div class="card-body d-flex flex-column">
                    <span class="categoria">${esc(projeto.categoria)}</span>
                    <h3 class="card-title">${esc(projeto.titulo)}</h3>
                    <p class="card-text">${esc(projeto.descricao)}</p>
                    <a class="btn btn-devhub mt-auto" href="detalhes.html?id=${projeto.id}">Ver detalhes</a>
                </div>
            </article>
        </div>`;
}

function formatarData(data) {
    if (!data) return "Não informada";
    const partes = data.split("-");
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function erroServidor(areaId) {
    const area = document.getElementById(areaId);
    if (area) area.innerHTML = `<div class="alert alert-danger">Não foi possível carregar os dados. Inicie o servidor com <code>npm start</code> e acesse <code>http://localhost:3000</code>.</div>`;
}

document.addEventListener("DOMContentLoaded", montarMenu);
