//=================== NAVEGAÇÃO ===================

const telas = document.querySelectorAll(".tela");

function mostrarTela(id) {
    telas.forEach(t => t.style.display = "none");
    document.getElementById(id).style.display = "block";
}

document.getElementById("ad").onclick = () => mostrarTela("adicionar");
document.getElementById("re").onclick = () => mostrarTela("remover");
document.getElementById("ve").onclick = () => mostrarTela("verificar");

document.querySelectorAll(".btnVoltar").forEach(btn =>
    btn.onclick = () => mostrarTela("opções")
);



// =================== VARIÁVEIS ===================
const nome = document.getElementById("nome");
const categoria = document.getElementById("categoria");
const quantidade = document.getElementById("quantidade");
const estoqueMinimo = document.getElementById("estoqueMinimo");
const validade = document.getElementById("validade");
const precoCompra = document.getElementById("precoCompra");
const precoVenda = document.getElementById("precoVenda");

// =================== ESTOQUE ===================
let produtos = JSON.parse(localStorage.getItem("produtos")) || [];
let produtoSelecionadoRemocao = null;
let movimentacoes = JSON.parse(localStorage.getItem("movimentacoes")) || [];

function salvarProdutos() {
    localStorage.setItem("produtos", JSON.stringify(produtos));
    localStorage.setItem("movimentacoes", JSON.stringify(movimentacoes));
}

// =================== ADICIONAR ===================
document.getElementById("adicionarProduto").onclick = () => {
    if (!nome.value || !quantidade.value) {
        alert("Preencha os campos obrigatórios");
        return;
    }

    const existente = produtos.find(p =>
        p.nome.toLowerCase() === nome.value.toLowerCase() &&
        p.categoria === categoria.value
    );

    if (existente) {
        if (!confirm("Produto já existe. Somar quantidade?")) return;
        existente.quantidade += Number(quantidade.value);
        registrarMovimentacao(existente, "entrada", quantidade.value);
    } else {
        produtos.push({
            id: Date.now(),
            nome: nome.value,
            categoria: categoria.value,
            quantidade: Number(quantidade.value),
            estoqueMinimo: Number(estoqueMinimo.value),
            validade: validade.value,
            precoCompra: Number(precoCompra.value),
            precoVenda: Number(precoVenda.value)
        });
    }

    salvarProdutos();
    alert("Produto salvo!");
};

// =================== REMOVER ===================
const btnRemover = document.getElementById("btnRemover")
const btnRemoverTudo = document.getElementById("btnRemoverTudo")
const categoriaRemover = document.getElementById("categoria_remover");
const listaRemover = document.getElementById("listaRemover");
const quantidadeRemover = (document.getElementById("quantidadeRemover"));

document.getElementById("btnRemover").onclick = () => {

    const nomeRemover = document.getElementById("nome_remover").value.trim();
    const qtdRemover = Number(quantidadeRemover.value);
    const categoriaSel = categoriaRemover.value;

    if (!nomeRemover || isNaN(qtdRemover) || qtdRemover <= 0) {
        alert("Preencha os campos corretamente");
        return;
    }

    let produto = produtoSelecionadoRemocao;

    if (!produto) {
        produto = produtos.find(p =>
            p.nome.toLowerCase() === nomeRemover.toLowerCase() &&
            (categoriaSel === "" || p.categoria === categoriaSel)
        );
    }

    if (!produto) {
        alert("Produto não encontrado");
        return;
    }

    if (qtdRemover > produto.quantidade) {
        alert("Quantidade maior que o estoque disponível");
        return;
    }

    produto.quantidade -= qtdRemover;

    if (produto.quantidade === 0) {
        const index = produtos.indexOf(produto);
        produtos.splice(index, 1);
    }

    salvarProdutos();
    alert("Quantidade removida com sucesso!");
    quantidadeRemover.value = "";
};


document.getElementById("btnRemoverTudo").onclick = () => {
    const nomeRemover = document.getElementById("nome_remover").value.trim();
    const categoriaSel = categoriaRemover.value;
    if (!nomeRemover) {
        alert("Coloque o Nome do Produto que você deseja remover");
        return;
    }

    const produto = produtos.find(p =>
        p.nome.toLowerCase() === nomeRemover.toLowerCase() &&
        p.categoria === categoriaSel
    );

    if (!produto) {
        alert("Produto não encontrado");
        return;
    }

    // Confirmação antes de excluir tudo
    const confirmar = confirm(`Deseja remover todo o estoque de "${produto.nome}"?`);

    if (!confirmar) return;


    const index = produtos.indexOf(produto);
    produtos.splice(index, 1);
    salvarProdutos();
}

//Procura um produto parecido com o digitado no input
const inputRemover = document.getElementById("nome_remover");
inputRemover.addEventListener("input", () => {

    const texto = inputRemover.value.toLowerCase().trim();
    const categoriaSel = categoriaRemover.value;

    listaRemover.innerHTML = "";
    produtoSelecionadoRemocao = null;

    if (texto === "") return;

    const filtrados = produtos.filter(p =>
        p.nome.toLowerCase().includes(texto) &&
        (categoriaSel === "" || p.categoria === categoriaSel)
    );

    filtrados
        .sort((a, b) => a.nome.localeCompare(b.nome))
        .slice(0, 8) // limita sugestões
        .forEach(produto => {

            const li = document.createElement("li");
            li.textContent = `${produto.nome} (Estoque: ${produto.quantidade})`;
            li.style.cursor = "pointer";
            li.style.listStyle = "none";
            li.style.padding = "5px";
            li.style.borderBottom = "1px solid #ccc";

            li.onclick = () => {
                inputRemover.value = produto.nome;
                produtoSelecionadoRemocao = produto;
                listaRemover.innerHTML = "";
            };

            listaRemover.appendChild(li);
        });
});

categoriaRemover.addEventListener("change", () => {
    inputRemover.dispatchEvent(new Event("input"));
});



// =================== VERIFICAR ===================
const categoriaPesquisa = document.getElementById("categoriaVerificar");
const inputVerificar = document.getElementById("nomePVerificar");
const listaProdutos = document.getElementById("listaProdutos");

let produtoSelecionadoVerificar = null;

inputVerificar.addEventListener("input", () => {

    const texto = inputVerificar.value.toLowerCase().trim();
    const categoriaSel = categoriaPesquisa.value;

    listaProdutos.innerHTML = "";
    produtoSelecionadoVerificar = null;

    if (texto === "") return;

    const filtrados = produtos.filter(p =>
        p.nome.toLowerCase().includes(texto) &&
        (categoriaSel === "" || p.categoria === categoriaSel)
    );

    filtrados
        .sort((a, b) => a.nome.localeCompare(b.nome))
        .slice(0, 8)
        .forEach(produto => {

            const li = document.createElement("li");
            li.textContent = `${produto.nome} | Categoria: ${produto.categoria} | Estoque: ${produto.quantidade}`;
            li.style.cursor = "pointer";
            li.style.listStyle = "none";
            li.style.padding = "5px";
            li.style.borderBottom = "1px solid #ccc";

            li.onclick = () => {
                inputVerificar.value = produto.nome;
                produtoSelecionadoVerificar = produto;
                listaProdutos.innerHTML = "";
            };

            listaProdutos.appendChild(li);
        });
});

categoriaPesquisa.addEventListener("change", () => {
    inputVerificar.dispatchEvent(new Event("input"));
});

function verificarValidadeProxima () {
    const hoje = new Date()
    const seteDias = 7 * 24 * 60 * 60 * 1000;

    return produtos.filter(produto => {
        if (!produto.validade) return false;

        const dataValidade = new Date(produto.validade);
        const diferenca = dataValidade - hoje;

        return diferenca > 0 && diferenca <= seteDias;
    });
}

function verificarEstoqueBaixo() {
    return produtos.filter(produto =>
        produto.quantidade <= produto.estoqueMinimo
    );
}



function totalSaidas(produtoId) {
    return movimentacoes
        .filter(m => m.produtoId === produtoId && m.tipo.includes("saida"))
        .reduce((total, m) => total + Number(m.quantidade), 0);
}

function produtosPrioridadeCompra() {
    return produtos.filter(produto => {
        const estoqueBaixo = produto.quantidade <= produto.estoqueMinimo;
        const saidasAltas = totalSaidas(produto.id) > 20; // critério ajustável
        return estoqueBaixo && saidasAltas;
    });
}

function produtosParaDescarte() {
    const hoje = new Date();
    const seteDias = 7 * 24 * 60 * 60 * 1000;

    return produtos.filter(produto => {
        if (!produto.validade) return false;

        const dataValidade = new Date(produto.validade);
        const diferenca = dataValidade - hoje;

        return diferenca <= seteDias;
    });
}

function produtosParados() {
    const hoje = new Date();
    const trintaDias = 30 * 24 * 60 * 60 * 1000;

    return produtos.filter(produto => {
        const ultimasSaidas = movimentacoes
            .filter(m => m.produtoId === produto.id && m.tipo.includes("saida"));

        if (ultimasSaidas.length === 0) return true;

        const ultimaData = new Date(
            ultimasSaidas[ultimasSaidas.length - 1].data
        );

        return (hoje - ultimaData) > trintaDias;
    });
}


document.getElementById("btnListarCategoria").onclick = () => {

    const categoriaSel = categoriaPesquisa.value;
    listaProdutos.innerHTML = "";

    const filtrados = produtos.filter(p =>
        categoriaSel === "" || p.categoria === categoriaSel
    );

    if (filtrados.length === 0) {
        listaProdutos.innerHTML = "<li>Nenhum produto encontrado.</li>";
        return;
    }

    filtrados
        .sort((a, b) => a.nome.localeCompare(b.nome))
        .forEach(produto => {

            const li = document.createElement("li");
            li.textContent =
                `${produto.nome} | Categoria: ${produto.categoria} | Estoque: ${produto.quantidade}`;

            listaProdutos.appendChild(li);
        });
};

document.getElementById("btnVerificarProduto").onclick = () => {

    if (!produtoSelecionadoVerificar) {
        alert("Selecione um produto na lista.");
        return;
    }

    const produto = produtoSelecionadoVerificar;

    // MOSTRA A DIV COMPLETA
    document.getElementById("verificarProduto").style.display = "block";

    // Limpa listas antes de preencher
    document.getElementById("listaAlertas").innerHTML = "";
    document.getElementById("listaDecisoes").innerHTML = "";

    // INFORMAÇÕES
    document.getElementById("pValidade").textContent =
        produto.validade
            ? `Validade: ${produto.validade}`
            : "Sem validade cadastrada";

    document.getElementById("pQuantidade").textContent =
        `Estoque atual: ${produto.quantidade}`;

    // ================= ALERTAS =================
    const listaAlertas = document.getElementById("listaAlertas");
    const hoje = new Date();
    const seteDias = 7 * 24 * 60 * 60 * 1000;

    if (produto.validade) {
        const dataValidade = new Date(produto.validade);
        const diferenca = dataValidade - hoje;

        if (diferenca <= 0) {
            listaAlertas.innerHTML += "<li>⚠ Produto vencido</li>";
        } else if (diferenca <= seteDias) {
            listaAlertas.innerHTML += "<li>⚠ Validade próxima</li>";
        }
    }

    if (produto.quantidade <= produto.estoqueMinimo) {
        listaAlertas.innerHTML += "<li>⚠ Estoque abaixo do mínimo</li>";
    }

    if (listaAlertas.innerHTML === "") {
        listaAlertas.innerHTML = "<li>Sem alertas.</li>";
    }

    // ================= DECISÕES =================
    const listaDecisoes = document.getElementById("listaDecisoes");

    const saidas = totalSaidas(produto.id);

    if (produto.quantidade <= produto.estoqueMinimo && saidas > 20) {
        listaDecisoes.innerHTML += "<li>🛒 Prioridade de compra</li>";
    }

    if (produto.validade) {
        const dataValidade = new Date(produto.validade);
        if (dataValidade - hoje <= seteDias) {
            listaDecisoes.innerHTML += "<li>🗑 Avaliar descarte ou promoção</li>";
        }
    }

    const ultimasSaidas = movimentacoes
        .filter(m => m.produtoId === produto.id && m.tipo.includes("saida"));

    if (ultimasSaidas.length === 0) {
        listaDecisoes.innerHTML += "<li>📉 Produto parado - considerar promoção</li>";
    }

    if (listaDecisoes.innerHTML === "") {
        listaDecisoes.innerHTML = "<li>Nenhuma ação necessária.</li>";
    }
};
