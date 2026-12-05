// ===== Página de favoritos do usuário logado =====
async function iniciarFavoritos() {
    const area = document.getElementById("lista-favoritos");
    if (!getUsuario()) {
        window.location.href = "login.html";
        return;
    }
    try {
        await carregarFavoritos();
        const todos = await api("/projetos");
        desenhar(todos);
        ativarFavoritos(area, () => desenhar(todos)); // ao desfavoritar, o card sai da lista
    } catch (erro) {
        erroServidor("lista-favoritos");
    }

    function desenhar(todos) {
        const favoritos = todos.filter(p => ehFavorito(p.id));
        area.innerHTML = favoritos.length
            ? favoritos.map(htmlCard).join("")
            : `<div class="col-12"><div class="alert alert-secondary mb-0">Você ainda não marcou nenhum projeto como favorito. <a href="index.html#projetos" class="alert-link">Ver projetos</a></div></div>`;
    }
}

iniciarFavoritos();
