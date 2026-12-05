// ===== Login (login.html) e cadastro de usuário (cadastro_usuario.html) =====
const formLogin = document.getElementById("form-login");
const formCadastro = document.getElementById("form-cadastro");
const mensagem = document.getElementById("mensagem");

function exibirMensagem(texto, tipo = "danger") {
    mensagem.innerHTML = `<div class="alert alert-${tipo}" role="alert">${esc(texto)}</div>`;
}

if (formLogin) {
    if (new URLSearchParams(window.location.search).get("cadastro") === "ok") {
        exibirMensagem("Cadastro realizado! Faça login para continuar.", "success");
    }
    formLogin.addEventListener("submit", async evento => {
        evento.preventDefault();
        const login = document.getElementById("login").value.trim();
        const senha = document.getElementById("senha").value;
        try {
            const encontrados = await api(`/usuarios?login=${encodeURIComponent(login)}&senha=${encodeURIComponent(senha)}`);
            if (encontrados.length === 1) {
                setUsuario(encontrados[0]);
                window.location.href = "index.html";
            } else {
                exibirMensagem("Login ou senha incorretos.");
            }
        } catch (erro) {
            exibirMensagem("Não foi possível conectar ao servidor. Execute npm start.");
        }
    });
}

if (formCadastro) {
    formCadastro.addEventListener("submit", async evento => {
        evento.preventDefault();
        const login = document.getElementById("login").value.trim();
        const nome = document.getElementById("nome").value.trim();
        const email = document.getElementById("email").value.trim();
        const senha = document.getElementById("senha").value;
        const confirmar = document.getElementById("confirmar").value;

        if (senha !== confirmar) return exibirMensagem("As senhas não conferem.");
        try {
            const existentes = await api(`/usuarios?login=${encodeURIComponent(login)}`);
            if (existentes.length > 0) return exibirMensagem("Esse login já está em uso. Escolha outro.");
            await api("/usuarios", { method: "POST", body: JSON.stringify({ login, senha, nome, email, admin: false }) });
            window.location.href = "login.html?cadastro=ok";
        } catch (erro) {
            exibirMensagem("Não foi possível concluir o cadastro. Verifique se o servidor está ativo.");
        }
    });
}
