
/*
  MEUS LPs
  Autenticação, proteção de páginas e logout
*/

// =====================================
// PROTEGER PÁGINAS INTERNAS
// =====================================

async function protegerPagina() {

    const { data, error } = await window.supabaseClient
        .auth.getSession();

    if (error || !data.session) {
        window.location.replace("login.html");
        return false;
    }

    return true;
}


// =====================================
// LOGIN
// =====================================

const formLogin = document.getElementById("formLogin");

if (formLogin) {

    const mensagem = document.getElementById("mensagem");
    const btnLogin = document.getElementById("btnLogin");

    formLogin.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const senha = document.getElementById("senha").value;

        mensagem.textContent = "Verificando acesso...";
        btnLogin.disabled = true;

        try {

            const { error } = await window.supabaseClient.auth
                .signInWithPassword({
                    email: email,
                    password: senha
                });

            if (error) {
                throw error;
            }

            window.location.replace("../index.html");

        } catch (error) {

            console.error("Erro no login:", error);

            mensagem.textContent =
                "Não foi possível entrar. Confira seu e-mail e senha.";

        } finally {

            btnLogin.disabled = false;

        }

    });

    // Verificar sessão existente
    async function verificarSessao() {

        const { data, error } = await window.supabaseClient
            .auth.getSession();

        if (error) {
            console.error("Erro ao verificar sessão:", error);
            return;
        }

        if (data.session) {
            window.location.replace("../index.html");
        }
    }

    verificarSessao();
}


// =====================================
// LOGOUT - SAIR DA CONTA
// =====================================

const btnSair = document.getElementById("btnSair");

if (btnSair) {

    btnSair.addEventListener("click", async function() {

        btnSair.disabled = true;
        btnSair.textContent = "Saindo...";

        try {

            const { error } = await window.supabaseClient
                .auth.signOut();

            if (error) {
                throw error;
            }

            window.location.replace("login.html");

        } catch (error) {

            console.error("Erro ao sair:", error);

            alert("Não foi possível encerrar a sessão.");

            btnSair.disabled = false;
            btnSair.textContent = "Sair da conta";

        }

    });

}
