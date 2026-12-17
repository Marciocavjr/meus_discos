
/*
  MEUS LPs
  Gerenciamento da lista de desejos
*/

// =====================================
// ELEMENTOS DA TELA
// =====================================

const formDesejo = document.getElementById("formDesejo");
const mensagemDesejo = document.getElementById("mensagemDesejo");
const btnCadastrar = document.getElementById("btnCadastrar");
const listaDesejos = document.getElementById("listaDesejos");
const pesquisaDesejos = document.getElementById("pesquisaDesejos");

// Armazena os desejos carregados do banco
let desejos = [];

// =====================================
// CADASTRAR ÁLBUM NA LISTA DE DESEJOS
// =====================================

formDesejo.addEventListener("submit", async function(event) {
    event.preventDefault();

    const artista = document.getElementById("artista").value.trim();
    const album = document.getElementById("album").value.trim();
    const imagem_url = document.getElementById("imagem_url").value.trim();

    mensagemDesejo.textContent = "Salvando álbum...";
    btnCadastrar.disabled = true;

    try {
        // Identifica o usuário conectado
        const { data: sessao, error: erroSessao } =
            await window.supabaseClient.auth.getSession();

        if (erroSessao) throw erroSessao;

        if (!sessao.session) {
            throw new Error("Usuário não autenticado.");
        }

        const user_id = sessao.session.user.id;

        // Insere o álbum no Supabase
        const { error } = await window.supabaseClient
            .from("lista_desejos")
            .insert([
                {
                    user_id: user_id,
                    artista: artista,
                    album: album,
                    imagem_url: imagem_url
                }
            ]);

        if (error) throw error;

        mensagemDesejo.textContent = "Álbum adicionado com sucesso!";

        formDesejo.reset();

        await carregarDesejos();

    } catch (error) {
        console.error("Erro ao cadastrar desejo:", error);

        mensagemDesejo.textContent =
            "Não foi possível adicionar o álbum. Tente novamente.";
    } finally {
        btnCadastrar.disabled = false;
    }
});

// =====================================
// CARREGAR ÁLBUNS DO SUPABASE
// =====================================

async function carregarDesejos() {

    listaDesejos.textContent = "Carregando álbuns...";

    try {
        const { data, error } = await window.supabaseClient
            .from("lista_desejos")
            .select("*")
            .order("artista", { ascending: true });

        if (error) throw error;

        desejos = data || [];

        exibirDesejos();

    } catch (error) {
        console.error("Erro ao carregar desejos:", error);

        listaDesejos.textContent =
            "Não foi possível carregar sua lista de desejos.";
    }
}

// =====================================
// EXIBIR ÁLBUNS NA TELA
// =====================================

function exibirDesejos() {

    listaDesejos.innerHTML = "";

    const termo = pesquisaDesejos.value.trim().toLowerCase();

    const desejosFiltrados = desejos.filter(function(desejo) {

        return (
            desejo.artista.toLowerCase().includes(termo) ||
            desejo.album.toLowerCase().includes(termo)
        );

    });

    if (desejosFiltrados.length === 0) {

        const mensagem = document.createElement("p");

        mensagem.textContent = termo
            ? "Nenhum álbum encontrado."
            : "Sua lista de desejos está vazia.";

        listaDesejos.appendChild(mensagem);

        return;
    }

    desejosFiltrados.forEach(function(desejo) {

        const card = document.createElement("article");
        card.className = "card";

        const imagem = document.createElement("img");
        imagem.src = desejo.imagem_url;
        imagem.alt = "Capa do álbum " + desejo.album;
        imagem.style.width = "100%";
        imagem.style.maxWidth = "220px";
        imagem.style.aspectRatio = "1 / 1";
        imagem.style.objectFit = "cover";

        imagem.onerror = function() {
            imagem.alt = "Não foi possível carregar a capa.";
        };

        const titulo = document.createElement("h3");
        titulo.textContent = desejo.album;

        const artista = document.createElement("p");
        artista.textContent = desejo.artista;

        const botaoExcluir = document.createElement("button");
        botaoExcluir.type = "button";
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.addEventListener("click", function() {
            excluirDesejo(desejo.id);
        });

        card.appendChild(imagem);
        card.appendChild(titulo);
        card.appendChild(artista);
        card.appendChild(botaoExcluir);

        listaDesejos.appendChild(card);

    });
}

// =====================================
// PESQUISAR ÁLBUNS
// =====================================

pesquisaDesejos.addEventListener("input", function() {
    exibirDesejos();
});

// =====================================
// EXCLUIR ÁLBUM DA LISTA
// =====================================

async function excluirDesejo(id) {

    const confirmar = confirm(
        "Tem certeza de que deseja excluir este álbum da sua lista de desejos?"
    );

    if (!confirmar) return;

    try {

        const { error } = await window.supabaseClient
            .from("lista_desejos")
            .delete()
            .eq("id", id);

        if (error) throw error;

        await carregarDesejos();

    } catch (error) {

        console.error("Erro ao excluir desejo:", error);

        alert("Não foi possível excluir o álbum.");

    }
}

// =====================================
// INICIAR SISTEMA
// =====================================

carregarDesejos();
