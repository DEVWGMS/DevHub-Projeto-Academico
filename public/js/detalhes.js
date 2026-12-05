// ===== Página de detalhes do projeto =====
async function carregarDetalhes() {
    const area = document.getElementById("detalhes");
    const id = Number(new URLSearchParams(window.location.search).get("id"));

    let projeto;
    try {
        projeto = await api(`/projetos/${id}`);
        await carregarFavoritos();
    } catch (erro) {
        area.innerHTML = `
            <div class="alert alert-warning">
                <h2 class="h4">Projeto não encontrado</h2>
                <p class="mb-2">Verifique o endereço, confirme se o servidor está ativo ou volte para a página inicial.</p>
                <a class="btn btn-devhub" href="index.html">Voltar aos projetos</a>
            </div>`;
        return;
    }

    document.title = `${projeto.titulo} | DevHub`;
    const tecnologias = (projeto.tecnologias || []).map(t => `<span class="badge-tecnologia">${esc(t)}</span>`).join("");
    const recursos = (projeto.recursos || []).map(r => `<li>${esc(r)}</li>`).join("");
    const fotos = (projeto.fotos || []).map(f => `
        <div class="col-12 col-md-6 col-lg-4">
            <figure class="foto-galeria h-100">
                <img src="${esc(f.imagem)}" alt="${esc(f.titulo)}">
                <figcaption>${esc(f.titulo)}</figcaption>
            </figure>
        </div>`).join("");

    area.innerHTML = `
        <article class="detalhe-projeto">
            <div class="row g-4 align-items-center">
                <div class="col-12 col-lg-5">
                    <img class="imagem-principal" src="${esc(projeto.imagem)}" alt="Imagem relacionada ao projeto: ${esc(projeto.titulo)}">
                </div>
                <div class="col-12 col-lg-7">
                    <div class="d-flex justify-content-between align-items-start gap-3">
                        <span class="categoria">${esc(projeto.categoria)}</span>
                        ${htmlCoracao(projeto.id, "inline")}
                    </div>
                    <h1>${esc(projeto.titulo)}</h1>
                    <p class="lead">${esc(projeto.descricao)}</p>
                    <ul class="lista-informacoes">
                        <li><strong>Autor:</strong> ${esc(projeto.autor)}</li>
                        <li><strong>Data de cadastro:</strong> ${formatarData(projeto.data)}</li>
                        <li><strong>Público-alvo:</strong> ${esc(projeto.publico)}</li>
                        <li><strong>Objetivo:</strong> ${esc(projeto.objetivo)}</li>
                        <li><strong>Tecnologias:</strong> ${tecnologias}</li>
                    </ul>
                </div>
            </div>
            <hr>
            <section class="secao-detalhe"><h2>Sobre o projeto</h2><p>${esc(projeto.conteudo)}</p></section>
            <section class="secao-detalhe"><h2>Principais recursos propostos</h2><ul class="lista-recursos">${recursos}</ul></section>
            ${projeto.repositorio ? `<section class="secao-detalhe"><a class="btn btn-devhub" href="${esc(projeto.repositorio)}" target="_blank" rel="noopener noreferrer">Acessar repositório no GitHub</a></section>` : ""}
            <section class="secao-detalhe">
                <h2>Galeria de imagens</h2>
                <p class="texto-auxiliar">Confira abaixo imagens relacionadas à interface e à apresentação do projeto.</p>
                <div class="row g-3">${fotos}</div>
            </section>
        </article>`;
    ativarFavoritos(area);
}

carregarDetalhes();
