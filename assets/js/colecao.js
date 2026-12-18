
/* ========================================
   MEUS LPs
   Cadastro, listagem, edição, exclusão,
   pesquisa e filtros
======================================== */

const formColecao = document.getElementById("formColecao");
const mensagemColecao = document.getElementById("mensagemColecao");
const btnCadastrar = document.getElementById("btnCadastrar");
const listaColecao = document.getElementById("listaColecao");

const pesquisaColecao = document.getElementById("pesquisaColecao");
const filtroLP = document.getElementById("filtroLP");
const filtroCapa = document.getElementById("filtroCapa");
const btnLimparFiltros = document.getElementById("btnLimparFiltros");

let lpEditandoId = null;

// ======================================
// BOTÃO CANCELAR EDIÇÃO
// ======================================

const btnCancelarEdicao = document.createElement("button");

btnCancelarEdicao.type = "button";
btnCancelarEdicao.textContent = "Cancelar edição";
btnCancelarEdicao.className = "btn btn-secundario";
btnCancelarEdicao.style.display = "none";

btnCadastrar.insertAdjacentElement("afterend", btnCancelarEdicao);

btnCancelarEdicao.addEventListener("click", function() {

    formColecao.reset();

    lpEditandoId = null;

    btnCadastrar.textContent = "Cadastrar LP";
    btnCancelarEdicao.style.display = "none";

    mensagemColecao.textContent = "Edição cancelada.";
});

// ======================================
// CADASTRAR OU ATUALIZAR LP
// ======================================

formColecao.addEventListener("submit", async function(event) {

    event.preventDefault();

    const artista = document.getElementById("artista").value.trim();
    const album = document.getElementById("album").value.trim();
    const imagem_url = document.getElementById("imagem_url").value.trim();

    const conservacao_lp =
        document.getElementById("conservacao_lp").value;

    const conservacao_capa =
        document.getElementById("conservacao_capa").value;

    const observacoes =
        document.getElementById("observacoes").value.trim();

    const dadosLP = {
        artista,
        album,
        imagem_url: imagem_url || null,
        conservacao_lp,
        conservacao_capa,
        observacoes: observacoes || null
    };

    btnCadastrar.disabled = true;
    btnCadastrar.textContent = "Salvando...";
    mensagemColecao.textContent = "";

    try {

        if (lpEditandoId) {

            const { error } = await window.supabaseClient
                .from("colecao")
                .update(dadosLP)
                .eq("id", lpEditandoId);

            if (error) throw error;

            mensagemColecao.textContent =
                "LP atualizado com sucesso!";

            lpEditandoId = null;

        } else {

            const { data: usuarioData, error: usuarioErro } =
                await window.supabaseClient.auth.getUser();

            if (usuarioErro) throw usuarioErro;

            const usuario = usuarioData.user;

            if (!usuario) {
                throw new Error("Usuário não autenticado.");
            }

            dadosLP.user_id = usuario.id;

            const { error } = await window.supabaseClient
                .from("colecao")
                .insert([dadosLP]);

            if (error) throw error;

            mensagemColecao.textContent =
                "LP cadastrado com sucesso!";
        }

        formColecao.reset();

        btnCadastrar.textContent = "Cadastrar LP";
        btnCancelarEdicao.style.display = "none";

        await carregarColecao();

    } catch (error) {

        console.error("Erro ao salvar LP:", error);

        mensagemColecao.textContent =
            "Não foi possível salvar o LP. Verifique os dados e tente novamente.";

    } finally {

        btnCadastrar.disabled = false;

        if (lpEditandoId) {
            btnCadastrar.textContent = "Salvar alterações";
        } else {
            btnCadastrar.textContent = "Cadastrar LP";
        }
    }
});

// ======================================
// CRIAR ESPAÇO RESERVADO PARA CAPA
// ======================================

function criarCapaSemImagem() {

    const placeholder = document.createElement("div");

    placeholder.className = "capa-sem-imagem";
    placeholder.textContent = "Sem capa";

    return placeholder;
}

// ======================================
// CARREGAR E FILTRAR A COLEÇÃO
// ======================================

async function carregarColecao() {

    listaColecao.innerHTML =
        "<p>Carregando seus discos...</p>";

    try {

        const { data, error } = await window.supabaseClient
            .from("colecao")
            .select("*")
            .order("artista", { ascending: true });

        if (error) throw error;

        if (!data || data.length === 0) {

            listaColecao.innerHTML =
                "<p>Você ainda não cadastrou nenhum LP.</p>";

            return;
        }

        const termoPesquisa = pesquisaColecao.value
            .trim()
            .toLowerCase();

        const conservacaoSelecionadaLP = filtroLP.value;
        const conservacaoSelecionadaCapa = filtroCapa.value;

        const discosFiltrados = data.filter(function(lp) {

            const artista = lp.artista.toLowerCase();
            const album = lp.album.toLowerCase();

            const correspondePesquisa =
                artista.includes(termoPesquisa) ||
                album.includes(termoPesquisa);

            const correspondeLP =
                !conservacaoSelecionadaLP ||
                lp.conservacao_lp === conservacaoSelecionadaLP;

            const correspondeCapa =
                !conservacaoSelecionadaCapa ||
                lp.conservacao_capa === conservacaoSelecionadaCapa;

            return correspondePesquisa &&
                   correspondeLP &&
                   correspondeCapa;
        });

        listaColecao.innerHTML = "";

        if (discosFiltrados.length === 0) {

            listaColecao.innerHTML =
                "<p>Nenhum LP encontrado com esses critérios.</p>";

            return;
        }

        discosFiltrados.forEach(function(lp) {

            const card = document.createElement("article");
            card.className = "card";

            // IMAGEM DA CAPA

            let imagem;

            if (lp.imagem_url) {

                imagem = document.createElement("img");

                imagem.src = lp.imagem_url;
                imagem.alt = "Capa do álbum " + lp.album;

                imagem.onerror = function() {
                    imagem.replaceWith(criarCapaSemImagem());
                };

            } else {

                imagem = criarCapaSemImagem();
            }

            // ARTISTA EM DESTAQUE

            const artista = document.createElement("h3");
            artista.className = "card-artista";
            artista.textContent = lp.artista;

            // NOME DO ÁLBUM

            const titulo = document.createElement("p");
            titulo.className = "card-album";
            titulo.textContent = lp.album;

            // CONSERVAÇÃO DO LP

            const conservacaoLP = document.createElement("p");
            conservacaoLP.textContent =
                "Conservação do LP: " + lp.conservacao_lp;

            // CONSERVAÇÃO DA CAPA

            const conservacaoCapa = document.createElement("p");
            conservacaoCapa.textContent =
                "Conservação da capa: " + lp.conservacao_capa;

            card.appendChild(imagem);
            card.appendChild(artista);
            card.appendChild(titulo);
            card.appendChild(conservacaoLP);
            card.appendChild(conservacaoCapa);

            // OBSERVAÇÕES

            if (lp.observacoes) {

                const observacoes = document.createElement("p");

                observacoes.textContent =
                    "Observações: " + lp.observacoes;

                card.appendChild(observacoes);
            }

            // BOTÃO EDITAR

            const btnEditar = document.createElement("button");

            btnEditar.textContent = "Editar";
            btnEditar.className = "btn btn-primario";

            btnEditar.addEventListener("click", function() {
                editarLP(lp);
            });

            card.appendChild(btnEditar);

            // BOTÃO EXCLUIR

            const btnExcluir = document.createElement("button");

            btnExcluir.textContent = "Excluir LP";
            btnExcluir.className = "btn btn-secundario";

            btnExcluir.addEventListener("click", function() {
                excluirLP(lp.id, lp.album);
            });

            card.appendChild(btnExcluir);

            listaColecao.appendChild(card);
        });

    } catch (error) {

        console.error("Erro ao carregar coleção:", error);

        listaColecao.innerHTML =
            "<p>Não foi possível carregar sua coleção.</p>";
    }
}

// ======================================
// PREPARAR EDIÇÃO
// ======================================

function editarLP(lp) {

    lpEditandoId = lp.id;

    document.getElementById("artista").value = lp.artista;
    document.getElementById("album").value = lp.album;
    document.getElementById("imagem_url").value = lp.imagem_url || "";

    document.getElementById("conservacao_lp").value =
        lp.conservacao_lp;

    document.getElementById("conservacao_capa").value =
        lp.conservacao_capa;

    document.getElementById("observacoes").value =
        lp.observacoes || "";

    btnCadastrar.textContent = "Salvar alterações";
    btnCancelarEdicao.style.display = "inline-block";

    mensagemColecao.textContent =
        "Editando: " + lp.album;

    formColecao.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// ======================================
// EXCLUIR LP
// ======================================

async function excluirLP(id, album) {

    const confirmar = confirm(
        'Tem certeza que deseja excluir o álbum "' + album + '"?'
    );

    if (!confirmar) return;

    try {

        const { error } = await window.supabaseClient
            .from("colecao")
            .delete()
            .eq("id", id);

        if (error) throw error;

        alert("LP excluído com sucesso!");

        await carregarColecao();

    } catch (error) {

        console.error("Erro ao excluir LP:", error);

        alert("Não foi possível excluir o LP.");
    }
}

// ======================================
// EVENTOS DOS FILTROS
// ======================================

pesquisaColecao.addEventListener("input", carregarColecao);

filtroLP.addEventListener("change", carregarColecao);

filtroCapa.addEventListener("change", carregarColecao);

// ======================================
// LIMPAR FILTROS
// ======================================

btnLimparFiltros.addEventListener("click", function() {

    pesquisaColecao.value = "";
    filtroLP.value = "";
    filtroCapa.value = "";

    carregarColecao();
});

// ======================================
// INICIAR SISTEMA
// ======================================

carregarColecao();
