
/*
  MEUS LPs
  Gerenciamento da lista de artistas para ouvir
*/

// =====================================
// ELEMENTOS DA TELA
// =====================================

const formArtista = document.getElementById("formArtista");
const mensagemArtista = document.getElementById("mensagemArtista");
const btnCadastrar = document.getElementById("btnCadastrar");
const listaArtistas = document.getElementById("listaArtistas");
const pesquisaArtistas = document.getElementById("pesquisaArtistas");

let artistas = [];
let artistaEditandoId = null;

// =====================================
// BOTÃO CANCELAR EDIÇÃO
// =====================================

const btnCancelarEdicao = document.createElement("button");

btnCancelarEdicao.type = "button";
btnCancelarEdicao.textContent = "Cancelar edição";
btnCancelarEdicao.style.display = "none";

btnCancelarEdicao.addEventListener("click", cancelarEdicao);

formArtista.appendChild(btnCancelarEdicao);

// =====================================
// CADASTRAR OU ATUALIZAR ARTISTA
// =====================================

formArtista.addEventListener("submit", async function(event) {

    event.preventDefault();

    const artista = document.getElementById("artista").value.trim();
    const album = document.getElementById("album").value.trim();
    const imagem_url = document.getElementById("imagem_url").value.trim();

    mensagemArtista.textContent = artistaEditandoId
        ? "Atualizando artista..."
        : "Salvando artista...";

    btnCadastrar.disabled = true;

    try {

        const { data: sessao, error: erroSessao } =
            await window.supabaseClient.auth.getSession();

        if (erroSessao) throw erroSessao;

        if (!sessao.session) {
            throw new Error("Usuário não autenticado.");
        }

        const user_id = sessao.session.user.id;

        let error;

        if (artistaEditandoId) {

            // ATUALIZAR ARTISTA

            const resultado = await window.supabaseClient
                .from("artistas_ouvir")
                .update({
                    artista: artista,
                    album: album || null,
                    imagem_url: imagem_url || null
                })
                .eq("id", artistaEditandoId)
                .eq("user_id", user_id);

            error = resultado.error;

        } else {

            // CADASTRAR ARTISTA

            const resultado = await window.supabaseClient
                .from("artistas_ouvir")
                .insert([
                    {
                        user_id: user_id,
                        artista: artista,
                        album: album || null,
                        imagem_url: imagem_url || null
                    }
                ]);

            error = resultado.error;
        }

        if (error) throw error;

        mensagemArtista.textContent = artistaEditandoId
            ? "Artista atualizado com sucesso!"
            : "Artista adicionado com sucesso!";

        cancelarEdicao();

        await carregarArtistas();

    } catch (error) {

        console.error("Erro ao salvar artista:", error);

        mensagemArtista.textContent =
            "Não foi possível salvar as informações. Tente novamente.";

    } finally {

        btnCadastrar.disabled = false;

    }

});

// =====================================
// CARREGAR ARTISTAS
// =====================================

async function carregarArtistas() {

    listaArtistas.textContent = "Carregando artistas...";

    try {

        const { data, error } = await window.supabaseClient
            .from("artistas_ouvir")
            .select("*")
            .order("artista", { ascending: true });

        if (error) throw error;

        artistas = data || [];

        exibirArtistas();

    } catch (error) {

        console.error("Erro ao carregar artistas:", error);

        listaArtistas.textContent =
            "Não foi possível carregar sua lista de artistas.";

    }

}

// =====================================
// EXIBIR ARTISTAS
// =====================================

function exibirArtistas() {

    listaArtistas.innerHTML = "";

    const termo = pesquisaArtistas.value.trim().toLowerCase();

    const artistasFiltrados = artistas.filter(function(item) {

        return (
            item.artista.toLowerCase().includes(termo) ||
            (item.album || "").toLowerCase().includes(termo)
        );

    });

    if (artistasFiltrados.length === 0) {

        const mensagem = document.createElement("p");

        mensagem.textContent = termo
            ? "Nenhum artista encontrado."
            : "Sua lista de artistas está vazia.";

        listaArtistas.appendChild(mensagem);

        return;
    }

    artistasFiltrados.forEach(function(item) {

        const card = document.createElement("article");
        card.className = "card";

        // IMAGEM OU ESPAÇO RESERVADO

        if (item.imagem_url) {

            const imagem = document.createElement("img");

            imagem.src = item.imagem_url;

            imagem.alt = item.album
                ? "Capa do álbum " + item.album
                : "Imagem do artista " + item.artista;

            imagem.style.width = "100%";
            imagem.style.maxWidth = "220px";
            imagem.style.aspectRatio = "1 / 1";
            imagem.style.objectFit = "cover";
            imagem.style.borderRadius = "8px";

            imagem.onerror = function() {
                imagem.style.display = "none";
            };

            card.appendChild(imagem);

        } else {

            const semImagem = document.createElement("div");

            semImagem.textContent = "Sem capa";

            semImagem.style.width = "100%";
            semImagem.style.maxWidth = "220px";
            semImagem.style.aspectRatio = "1 / 1";
            semImagem.style.backgroundColor = "#282828";
            semImagem.style.color = "#B3B3B3";
            semImagem.style.display = "flex";
            semImagem.style.alignItems = "center";
            semImagem.style.justifyContent = "center";
            semImagem.style.borderRadius = "8px";

            card.appendChild(semImagem);

        }

        // NOME DO ARTISTA

        const titulo = document.createElement("h3");

        titulo.textContent = item.artista;
        titulo.style.fontSize = "18px";
        titulo.style.fontWeight = "bold";
        titulo.style.marginBottom = "6px";

        card.appendChild(titulo);

        // ÁLBUM (SOMENTE SE INFORMADO)

        if (item.album) {

            const album = document.createElement("p");

            album.textContent = "Álbum: " + item.album;
            album.style.fontSize = "14px";
            album.style.color = "#B3B3B3";
            album.style.marginTop = "0";

            card.appendChild(album);

        }

        // BOTÃO EDITAR

        const botaoEditar = document.createElement("button");

        botaoEditar.type = "button";
        botaoEditar.textContent = "Editar";

        botaoEditar.addEventListener("click", function() {
            editarArtista(item.id);
        });

        // BOTÃO EXCLUIR

        const botaoExcluir = document.createElement("button");

        botaoExcluir.type = "button";
        botaoExcluir.textContent = "Excluir";

        botaoExcluir.addEventListener("click", function() {
            excluirArtista(item.id);
        });

        card.appendChild(botaoEditar);
        card.appendChild(botaoExcluir);

        listaArtistas.appendChild(card);

    });

}

// =====================================
// INICIAR EDIÇÃO
// =====================================

function editarArtista(id) {

    const item = artistas.find(function(artista) {
        return artista.id === id;
    });

    if (!item) return;

    artistaEditandoId = id;

    document.getElementById("artista").value = item.artista;
    document.getElementById("album").value = item.album || "";
    document.getElementById("imagem_url").value = item.imagem_url || "";

    btnCadastrar.textContent = "Salvar alterações";
    btnCancelarEdicao.style.display = "inline-block";

    mensagemArtista.textContent = "Editando artista: " + item.artista;

    formArtista.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}

// =====================================
// CANCELAR EDIÇÃO
// =====================================

function cancelarEdicao() {

    artistaEditandoId = null;

    formArtista.reset();

    btnCadastrar.textContent = "Adicionar artista";
    btnCancelarEdicao.style.display = "none";

    mensagemArtista.textContent = "";

}

// =====================================
// PESQUISAR ARTISTAS
// =====================================

pesquisaArtistas.addEventListener("input", function() {
    exibirArtistas();
});

// =====================================
// EXCLUIR ARTISTA
// =====================================

async function excluirArtista(id) {

    const confirmar = confirm(
        "Tem certeza de que deseja excluir este artista da sua lista?"
    );

    if (!confirmar) return;

    try {

        const { error } = await window.supabaseClient
            .from("artistas_ouvir")
            .delete()
            .eq("id", id);

        if (error) throw error;

        if (artistaEditandoId === id) {
            cancelarEdicao();
        }

        await carregarArtistas();

    } catch (error) {

        console.error("Erro ao excluir artista:", error);

        alert("Não foi possível excluir o artista.");

    }

}

// =====================================
// INICIAR SISTEMA
// =====================================

carregarArtistas();
