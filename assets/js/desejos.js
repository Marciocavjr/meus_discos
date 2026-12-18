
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
                    imagem_url: imagem_url || null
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

        // IMAGEM OU ESPAÇO RESERVADO
        const imagemContainer = document.createElement("div");

        imagemContainer.style.width = "100%";
        imagemContainer.style.maxWidth = "220px";
        imagemContainer.style.aspectRatio = "1 / 1";
        imagemContainer.style.margin = "0 auto 15px";
        imagemContainer.style.borderRadius = "8px";
        imagemContainer.style.overflow = "hidden";
        imagemContainer.style.backgroundColor = "#282828";
        imagemContainer.style.display = "flex";
        imagemContainer.style.alignItems = "center";
        imagemContainer.style.justifyContent = "center";

        if (desejo.imagem_url) {

            const imagem = document.createElement("img");

            imagem.src = desejo.imagem_url;
            imagem.alt = "Capa do álbum " + desejo.album;

            imagem.style.width = "100%";
            imagem.style.height = "100%";
            imagem.style.objectFit = "cover";

            imagem.onerror = function() {

                imagem.remove();

                const texto = document.createElement("span");
                texto.textContent = "Capa indisponível";

                texto.style.color = "#B3B3B3";
                texto.style.fontSize = "13px";

                imagemContainer.appendChild(texto);

            };

            imagemContainer.appendChild(imagem);

        } else {

            const texto = document.createElement("span");

            texto.textContent = "Sem capa";

            texto.style.color = "#B3B3B3";
            texto.style.fontSize = "14px";

            imagemContainer.appendChild(texto);

        }

        // NOME DO ARTISTA EM DESTAQUE
        const artista = document.createElement("h3");

        artista.textContent = desejo.artista;

        artista.style.fontSize = "18px";
        artista.style.fontWeight = "700";
        artista.style.marginBottom = "5px";

        // NOME DO ÁLBUM
        const titulo = document.createElement("p");

        titulo.textContent = desejo.album;

        titulo.style.fontSize = "14px";
        titulo.style.color = "#B3B3B3";
        titulo.style.marginTop = "0";

        // BOTÃO EXCLUIR
        const botaoExcluir = document.createElement("button");

        botaoExcluir.type = "button";
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.className = "btn btn-secundario";

        botaoExcluir.addEventListener("click", function() {

            excluirDesejo(desejo.id);

        });

        // MONTAGEM DO CARD
        card.appendChild(imagemContainer);
        card.appendChild(artista);
        card.appendChild(titulo);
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
