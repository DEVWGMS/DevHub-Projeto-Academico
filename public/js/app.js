// ===== Home: carrossel, cards com pesquisa/favoritos e gráficos =====
let projetos = [];

const normalizar = texto => String(texto ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function carregarCarrossel() {
    const area = document.getElementById("itens-carrossel");
    const indicadores = document.getElementById("indicadores-carrossel");
    const destaques = projetos.filter(p => p.destaque);
    if (destaques.length === 0) {
        area.innerHTML = `<div class="carousel-item active"><div class="slide-placeholder">Nenhum projeto em destaque.</div></div>`;
        indicadores.innerHTML = "";
        return;
    }
    area.innerHTML = destaques.map((p, i) => `
        <div class="carousel-item ${i === 0 ? "active" : ""}">
            <div class="slide-destaque" style="background-image: linear-gradient(90deg, rgba(35, 5, 10, .92), rgba(35, 5, 10, .25)), url('${esc(p.imagem)}')">
                <div class="slide-texto">
                    <span class="etiqueta">Projeto em destaque</span>
                    <h1>${esc(p.titulo)}</h1>
                    <p>${esc(p.descricao)}</p>
                    <a class="btn btn-light fw-semibold" href="detalhes.html?id=${p.id}">Ver detalhes &rarr;</a>
                </div>
            </div>
        </div>`).join("");
    indicadores.innerHTML = destaques.map((p, i) => `
        <button type="button" data-bs-target="#carrosselDestaques" data-bs-slide-to="${i}"
            class="${i === 0 ? "active" : ""}" ${i === 0 ? 'aria-current="true"' : ""}
            aria-label="Ir para o destaque ${i + 1}"></button>`).join("");
}

function renderizarCards(lista) {
    const area = document.getElementById("lista-projetos");
    if (lista.length === 0) {
        area.innerHTML = `<div class="col-12"><div class="alert alert-secondary mb-0">Nenhum projeto encontrado para a pesquisa.</div></div>`;
        return;
    }
    area.innerHTML = lista.map(htmlCard).join("");
}

// Pesquisa por título e/ou descrição; campo vazio volta a mostrar todos.
function pesquisar() {
    const termo = normalizar(document.getElementById("campo-pesquisa").value.trim());
    const filtrados = termo === ""
        ? projetos
        : projetos.filter(p => normalizar(p.titulo).includes(termo) || normalizar(p.descricao).includes(termo));
    renderizarCards(filtrados);
}

function iniciarPesquisa() {
    document.getElementById("form-pesquisa").addEventListener("submit", e => { e.preventDefault(); pesquisar(); });
    document.getElementById("campo-pesquisa").addEventListener("input", pesquisar);
}

// Visualização avançada: gráficos (Chart.js) com dados vindos do JSON Server.
function desenharGraficos() {
    const aviso = document.getElementById("aviso-grafico");
    if (typeof Chart === "undefined") {
        aviso.textContent = "Não foi possível carregar a biblioteca de gráficos (verifique a internet).";
        return;
    }
    const contar = (chaveFn) => {
        const contagem = {};
        projetos.forEach(p => [].concat(chaveFn(p)).forEach(c => { contagem[c] = (contagem[c] || 0) + 1; }));
        return Object.entries(contagem).sort((a, b) => b[1] - a[1]);
    };
    const tecnologias = contar(p => p.tecnologias);
    const categorias = contar(p => p.categoria);
    const cores = ["#530707", "#7a111b", "#a63a44", "#c98189", "#e3b5b9", "#3d2c2c"];

    new Chart(document.getElementById("grafico-tecnologias"), {
        type: "bar",
        data: {
            labels: tecnologias.map(t => t[0]),
            datasets: [{ label: "Projetos que usam a tecnologia", data: tecnologias.map(t => t[1]), backgroundColor: "#7a111b", borderRadius: 6 }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { precision: 0 } } }
        }
    });
    new Chart(document.getElementById("grafico-categorias"), {
        type: "doughnut",
        data: {
            labels: categorias.map(c => c[0]),
            datasets: [{ data: categorias.map(c => c[1]), backgroundColor: cores }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } }
    });
}

async function iniciarHome() {
    try {
        projetos = await api("/projetos");
        await carregarFavoritos();
    } catch (erro) {
        erroServidor("lista-projetos");
        document.getElementById("itens-carrossel").innerHTML =
            `<div class="carousel-item active"><div class="slide-placeholder">Servidor indisponível.</div></div>`;
        return;
    }
    carregarCarrossel();
    renderizarCards(projetos);
    iniciarPesquisa();
    ativarFavoritos(document.getElementById("lista-projetos"));
    desenharGraficos();
}

iniciarHome();
