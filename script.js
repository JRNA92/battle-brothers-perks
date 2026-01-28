let todosPerks = [];
let ordemAZ = true;

/* ===== CARREGAR PERKS ===== */
async function carregarPerks() {
    const respostaLista = await fetch("perks/all.json");
    const dados = await respostaLista.json();

    for (const arquivo of dados.perks) {
        const resposta = await fetch("perks/" + arquivo);
        const perk = await resposta.json();
        todosPerks.push(perk);
    }

    preencherFiltroGrupos();
    preencherFiltroArvores();
    renderizarTabela();
}

/* ===== FILTROS ===== */
function preencherFiltroGrupos() {
    const select = document.getElementById("groupFilter");
    select.innerHTML = '<option value="">Todos os grupos</option>';

    const grupos = [...new Set(todosPerks.map(p => p.group))].sort();

    grupos.forEach(grupo => {
        const option = document.createElement("option");
        option.value = grupo;
        option.textContent = grupo;
        select.appendChild(option);
    });
}

function preencherFiltroArvores() {
    const select = document.getElementById("treeFilter");
    select.innerHTML = '<option value="">Todas as árvores</option>';

    const arvores = new Set();

    todosPerks.forEach(p => {
        if (p.trees) {
            p.trees.forEach(t => arvores.add(t));
        }
    });

    [...arvores].sort().forEach(arvore => {
        const option = document.createElement("option");
        option.value = arvore;
        option.textContent = arvore;
        select.appendChild(option);
    });
}

/* ===== FUNÇÃO EXPANSOR (uso interno para ativo/passivo se necessário) ===== */
function criarExpansor(conteudo) {
    const wrapper = document.createElement("div");
    const botao = document.createElement("button");
    const divConteudo = document.createElement("div");

    botao.textContent = "Mostrar/Ocultar";
    botao.style.cursor = "pointer";
    botao.style.marginBottom = "4px";
    botao.style.padding = "2px 4px";
    botao.style.fontSize = "12px";

    divConteudo.innerHTML = conteudo;
    divConteudo.style.display = "none";
    divConteudo.style.maxHeight = "150px";
    divConteudo.style.overflowY = "auto";

    botao.onclick = (e) => {
        e.stopPropagation(); // impede que o clique do botão expanda a linha
        divConteudo.style.display = divConteudo.style.display === "none" ? "block" : "none";
    };

    wrapper.appendChild(botao);
    wrapper.appendChild(divConteudo);
    return wrapper;
}

/* ===== RENDERIZAR TABELA ===== */
function renderizarTabela() {
    const tabela = document.querySelector("#perks-table tbody");
    tabela.innerHTML = "";

    const busca = document.getElementById("search").value.toLowerCase();
    const grupoSelecionado = document.getElementById("groupFilter").value;
    const arvoreSelecionada = document.getElementById("treeFilter").value;

    let perksFiltrados = todosPerks.filter(p => {
        const texto = (p.name_en + p.name_pt).toLowerCase();
        const passaBusca = texto.includes(busca);
        const passaGrupo = grupoSelecionado === "" || p.group === grupoSelecionado;
        const passaArvore =
            arvoreSelecionada === "" ||
            (p.trees && p.trees.includes(arvoreSelecionada));

        return passaBusca && passaGrupo && passaArvore;
    });

    perksFiltrados.sort((a, b) => {
        const cmp = a.name_en.localeCompare(b.name_en);
        return ordemAZ ? cmp : -cmp;
    });

    perksFiltrados.forEach(perk => {
        const tr = document.createElement("tr");

        // Ícone
        const tdIcon = document.createElement("td");
        const img = document.createElement("img");
        img.src = `img/${perk.icon}`;
        img.width = 48;
        img.onerror = () => { img.src = "img/placeholder.png"; };
        tdIcon.appendChild(img);
        tr.appendChild(tdIcon);

        // Nome EN
        const tdNameEn = document.createElement("td");
        tdNameEn.textContent = perk.name_en;
        tr.appendChild(tdNameEn);

        // Nome PT
        const tdNamePt = document.createElement("td");
        tdNamePt.textContent = perk.name_pt;
        tr.appendChild(tdNamePt);

        // Descrição
        const tdDesc = document.createElement("td");
        const divDesc = document.createElement("div");
        divDesc.classList.add("conteudo");
        divDesc.innerHTML = perk.description;
        tdDesc.appendChild(divDesc);
        tr.appendChild(tdDesc);

        // Ativo
        const tdAtivo = document.createElement("td");
        const divAtivo = document.createElement("div");
        divAtivo.classList.add("conteudo");
        if (perk.active && perk.active.length) {
            divAtivo.innerHTML = perk.active.map(p => "• " + p).join("<br>");
        } else {
            divAtivo.innerHTML = "—";
        }
        tdAtivo.appendChild(divAtivo);
        tr.appendChild(tdAtivo);

        // Passivo
        const tdPassivo = document.createElement("td");
        const divPassivo = document.createElement("div");
        divPassivo.classList.add("conteudo");
        if (perk.passive && perk.passive.length) {
            divPassivo.innerHTML = perk.passive.map(p => "• " + p).join("<br>");
        } else {
            divPassivo.innerHTML = "—";
        }
        tdPassivo.appendChild(divPassivo);
        tr.appendChild(tdPassivo);

        // Grupo
        const tdGroup = document.createElement("td");
        tdGroup.textContent = perk.group;
        tr.appendChild(tdGroup);

        // Clique na linha para expandir todas as colunas de texto
        tr.addEventListener("click", () => {
            tr.classList.toggle("expandido");
        });

        tabela.appendChild(tr);
    });
}

/* ===== EVENTOS ===== */
document.getElementById("search").addEventListener("input", renderizarTabela);
document.getElementById("groupFilter").addEventListener("change", renderizarTabela);
document.getElementById("treeFilter").addEventListener("change", renderizarTabela);

document.getElementById("sortButton").addEventListener("click", () => {
    ordemAZ = !ordemAZ;
    document.getElementById("sortButton").textContent = ordemAZ ? "A–Z" : "Z–A";
    renderizarTabela();
});

carregarPerks();
