
/* =========================================
   MEUS LPs - EXPORTAÇÃO DE DADOS CSV
========================================= */

// Obtém o usuário atualmente autenticado
async function obterUsuarioExportacao() {

    const { data, error } = await window.supabaseClient.auth.getUser();

    if (error || !data.user) {
        alert("Não foi possível identificar o usuário. Faça login novamente.");
        return null;
    }

    return data.user;
}

// Converte os dados em arquivo CSV
function gerarCSV(dados, colunas, nomeArquivo) {

    if (!dados || dados.length === 0) {
        alert("Não existem dados para exportar.");
        return;
    }

    const separador = ";";

    const escaparCSV = (valor) => {

        if (valor === null || valor === undefined) {
            return '""';
        }

        const texto = String(valor)
            .replace(/"/g, '""')
            .replace(/\r?\n/g, " ");

        return `"${texto}"`;
    };

    const cabecalho = colunas
        .map(coluna => escaparCSV(coluna.titulo))
        .join(separador);

    const linhas = dados.map(item => {

        return colunas.map(coluna => {

            return escaparCSV(item[coluna.campo]);

        }).join(separador);

    });

    const conteudo = "\uFEFF" + [cabecalho, ...linhas].join("\r\n");

    const arquivo = new Blob(
        [conteudo],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(arquivo);

    const link = document.createElement("a");

    link.href = url;
    link.download = nomeArquivo;

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

// Exporta a coleção de LPs
async function exportarColecao() {

    const usuario = await obterUsuarioExportacao();

    if (!usuario) return;

    const { data, error } = await window.supabaseClient
        .from("colecao")
        .select("*")
        .eq("user_id", usuario.id)
        .order("artista", { ascending: true });

    if (error) {
        console.error(error);
        alert("Erro ao exportar sua coleção.");
        return;
    }

    gerarCSV(data, [
        { campo: "artista", titulo: "Artista" },
        { campo: "album", titulo: "Álbum" },
        { campo: "imagem_url", titulo: "Imagem da capa" },
        { campo: "conservacao_lp", titulo: "Conservação do LP" },
        { campo: "conservacao_capa", titulo: "Conservação da capa" },
        { campo: "observacoes", titulo: "Observações" },
        { campo: "created_at", titulo: "Data de cadastro" }
    ], "minha_colecao.csv");
}

// Exporta a lista de desejos
async function exportarDesejos() {

    const usuario = await obterUsuarioExportacao();

    if (!usuario) return;

    const { data, error } = await window.supabaseClient
        .from("lista_desejos")
        .select("*")
        .eq("user_id", usuario.id)
        .order("artista", { ascending: true });

    if (error) {
        console.error(error);
        alert("Erro ao exportar sua lista de desejos.");
        return;
    }

    gerarCSV(data, [
        { campo: "artista", titulo: "Artista" },
        { campo: "album", titulo: "Álbum" },
        { campo: "imagem_url", titulo: "Imagem da capa" },
        { campo: "created_at", titulo: "Data de cadastro" }
    ], "lista_de_desejos.csv");
}

// Exporta artistas para ouvir
async function exportarArtistas() {

    const usuario = await obterUsuarioExportacao();

    if (!usuario) return;

    const { data, error } = await window.supabaseClient
        .from("artistas_ouvir")
        .select("*")
        .eq("user_id", usuario.id)
        .order("artista", { ascending: true });

    if (error) {
        console.error(error);
        alert("Erro ao exportar artistas.");
        return;
    }

    gerarCSV(data, [
        { campo: "artista", titulo: "Artista" },
        { campo: "album", titulo: "Álbum recomendado" },
        { campo: "imagem_url", titulo: "Imagem da capa" },
        { campo: "created_at", titulo: "Data de cadastro" }
    ], "artistas_para_ouvir.csv");
}

// Exportação completa das três categorias
async function exportarTudo() {

    const usuario = await obterUsuarioExportacao();

    if (!usuario) return;

    const tabelas = [
        { nome: "colecao", categoria: "Minha coleção" },
        { nome: "lista_desejos", categoria: "Lista de desejos" },
        { nome: "artistas_ouvir", categoria: "Artistas para ouvir" }
    ];

    let dadosCompletos = [];

    for (const tabela of tabelas) {

        const { data, error } = await window.supabaseClient
            .from(tabela.nome)
            .select("*")
            .eq("user_id", usuario.id);

        if (error) {
            console.error(error);
            alert("Erro ao exportar os dados completos.");
            return;
        }

        data.forEach(item => {

            dadosCompletos.push({
                categoria: tabela.categoria,
                artista: item.artista,
                album: item.album,
                imagem_url: item.imagem_url,
                conservacao_lp: item.conservacao_lp,
                conservacao_capa: item.conservacao_capa,
                observacoes: item.observacoes,
                created_at: item.created_at
            });

        });
    }

    gerarCSV(dadosCompletos, [
        { campo: "categoria", titulo: "Categoria" },
        { campo: "artista", titulo: "Artista" },
        { campo: "album", titulo: "Álbum" },
        { campo: "imagem_url", titulo: "Imagem da capa" },
        { campo: "conservacao_lp", titulo: "Conservação do LP" },
        { campo: "conservacao_capa", titulo: "Conservação da capa" },
        { campo: "observacoes", titulo: "Observações" },
        { campo: "created_at", titulo: "Data de cadastro" }
    ], "meus_lps_completo.csv");
}
