// ===== Cadastro de itens (CRUD) - apenas administradores =====
const usuarioAtual = getUsuario();
if (!usuarioAtual || !usuarioAtual.admin) {
    window.location.href = "index.html";
}

const form = document.getElementById("form-projeto");
const campo = id => document.getElementById(id);
let listaProjetos = [];

function lerFormulario() {
    const linhas = texto => texto.split("\n").map(l => l.trim()).filter(Boolean);
    const projeto = {
        titulo: campo("titulo").value.trim(),
        descricao: campo("descricao").value.trim(),
        conteudo: campo("conteudo").value.trim(),
        categoria: campo("categoria").value.trim(),
        autor: campo("autor").value.trim(),
        data: campo("data").value || null,
        imagem: campo("imagem").value.trim(),
        destaque: campo("destaque").checked,
        tecnologias: campo("tecnologias").value.split(",").map(t => t.trim()).filter(Boolean),
        publico: campo("publico").value.trim(),
        objetivo: campo("objetivo").value.trim(),
        recursos: linhas(campo("recursos").value),
        fotos: linhas(campo("fotos").value).map(l => {
            const [titulo, imagem] = l.split("|").map(p => p.trim());
            return { titulo: titulo || "Imagem do projeto", imagem: imagem || titulo };
        })
    };
    const repositorio = campo("repositorio").value.trim();
    if (repositorio) projeto.repositorio = repositorio;
    return projeto;
}

function preencherFormulario(p) {
    campo("id").value = p.id ?? "";
    campo("titulo").value = p.titulo ?? "";
    campo("descricao").value = p.descricao ?? "";
    campo("conteudo").value = p.conteudo ?? "";
    campo("categoria").value = p.categoria ?? "";
    campo("autor").value = p.autor ?? "";
    campo("data").value = p.data ?? "";
    campo("imagem").value = p.imagem ?? "";
    campo("destaque").checked = !!p.destaque;
    campo("tecnologias").value = (p.tecnologias || []).join(", ");
    campo("publico").value = p.publico ?? "";
    campo("objetivo").value = p.objetivo ?? "";
    campo("recursos").value = (p.recursos || []).join("\n");
    campo("repositorio").value = p.repositorio ?? "";
    campo("fotos").value = (p.fotos || []).map(f => `${f.titulo} | ${f.imagem}`).join("\n");
}

function limparFormulario() {
    form.reset();
    campo("id").value = "";
}

async function listar() {
    const corpo = campo("tabela-projetos");
    try {
        listaProjetos = await api("/projetos");
    } catch (erro) {
        corpo.innerHTML = `<tr><td colspan="5" class="text-danger">Não foi possível carregar os projetos.</td></tr>`;
        return;
    }
    corpo.innerHTML = listaProjetos.map(p => `
        <tr>
            <td>${p.id}</td>
            <td>${esc(p.titulo)}</td>
            <td>${esc(p.categoria)}</td>
            <td>${p.destaque ? "Sim" : "Não"}</td>
            <td class="text-nowrap">
                <button type="button" class="btn btn-sm btn-outline-secondary" data-editar="${p.id}">Editar</button>
                <button type="button" class="btn btn-sm btn-outline-danger" data-excluir="${p.id}">Excluir</button>
            </td>
        </tr>`).join("") || `<tr><td colspan="5">Nenhum projeto cadastrado.</td></tr>`;
}

async function excluirProjeto(id) {
    if (!confirm(`Excluir o projeto ${id}? Essa ação não pode ser desfeita.`)) return;
    try {
        // remove também as marcações de favorito ligadas ao projeto
        const favs = await api(`/favoritos?projetoId=${id}`);
        for (const f of favs) await api(`/favoritos/${f.id}`, { method: "DELETE" });
        await api(`/projetos/${id}`, { method: "DELETE" });
        mostrarAviso("Projeto excluído.", "success");
        limparFormulario();
        listar();
    } catch (erro) {
        mostrarAviso("Erro ao excluir o projeto.", "danger");
    }
}

campo("btn-inserir").addEventListener("click", async () => {
    if (!form.reportValidity()) return;
    try {
        await api("/projetos", { method: "POST", body: JSON.stringify(lerFormulario()) });
        mostrarAviso("Projeto inserido.", "success");
        limparFormulario();
        listar();
    } catch (erro) { mostrarAviso("Erro ao inserir o projeto.", "danger"); }
});

campo("btn-alterar").addEventListener("click", async () => {
    const id = campo("id").value;
    if (!id) return mostrarAviso("Selecione um projeto na lista (Editar) para alterar.", "warning");
    if (!form.reportValidity()) return;
    try {
        await api(`/projetos/${id}`, { method: "PUT", body: JSON.stringify({ id: Number(id), ...lerFormulario() }) });
        mostrarAviso("Projeto alterado.", "success");
        limparFormulario();
        listar();
    } catch (erro) { mostrarAviso("Erro ao alterar o projeto.", "danger"); }
});

campo("btn-excluir").addEventListener("click", () => {
    const id = campo("id").value;
    if (!id) return mostrarAviso("Selecione um projeto na lista (Editar) para excluir.", "warning");
    excluirProjeto(id);
});

campo("btn-limpar").addEventListener("click", limparFormulario);

campo("tabela-projetos").addEventListener("click", evento => {
    const editar = evento.target.closest("[data-editar]");
    const excluir = evento.target.closest("[data-excluir]");
    if (editar) {
        const p = listaProjetos.find(x => x.id === Number(editar.dataset.editar));
        if (p) { preencherFormulario(p); window.scrollTo({ top: 0, behavior: "smooth" }); }
    }
    if (excluir) excluirProjeto(excluir.dataset.excluir);
});

listar();
