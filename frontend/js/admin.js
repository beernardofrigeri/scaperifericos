const API_BASE_URL = 'http://localhost:3000';
const ADMIN_TOKEN_KEY = 'scaAdminToken';

const categorias = document.getElementById("categorias");
const botao = document.getElementById("botao");
const produtos = document.getElementById("produtos");
const botaoProdutos = document.getElementById("botao-produtos");
const usuarios = document.getElementById("usuarios");
const botaoUsuarios = document.getElementById("botao-usuarios");

// Área de estudos sobre funções assíncronas (async/await) e rotas de API
async function ListarCategorias() {
    const resultado = await fetch("http://localhost:3000/categorias");
    const dados = await resultado.json();
    categorias.innerHTML = "";

    dados.forEach(item => {
        categorias.innerHTML += `<tr>
            <td>${item.nome_categoria}</td>
            <td>${item.id_categoria}</td>
            <td>${item.id_raiz}</td>
        </tr>`;
    });
}

async function ListarProdutos() {
    const resultado = await fetch("http://localhost:3000/produtos");
    const dados = await resultado.json();
    produtos.innerHTML = "";

    dados.forEach(item => {
        produtos.innerHTML += `<tr>
            <td>${item.nome_produto}</td>
            <td>${item.preco_produto}</td>
            <td>${item.quantidade_produto}</td>
            <td>${item.id_produtos}</td>
            <td>${item.id_categoria}</td>
        </tr>`;
    });
}

async function ListarUsuarios() {
    const resultado = await fetch("http://localhost:3000/usuarios");
    const dados = await resultado.json();
    usuarios.innerHTML = "";

    dados.forEach(item => {
        usuarios.innerHTML += `<tr>
            <td>${item.nome_usuario}</td>
            <td>${item.email_usuario}</td>
            <td>${item.tipo_usuario}</td>
            <td>${item.id_usuario}</td>
        </tr>`;
    });
}

// Questões de autenticação do administrador
async function autenticarSenhaAdmin(senha) {
    const resposta = await fetch(`${API_BASE_URL}/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senha })
    });

    if (!resposta.ok) {
        const erro = await resposta.json().catch(() => ({}));
        throw new Error(erro.mensagem || 'Senha incorreta.');
    }

    const dados = await resposta.json();
    sessionStorage.setItem(ADMIN_TOKEN_KEY, dados.token);
    return dados.token;
}

async function verificarSessaoAdmin() {
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) return false;

    try {
        const resposta = await fetch(`${API_BASE_URL}/admin/verify`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (!resposta.ok) {
            sessionStorage.removeItem(ADMIN_TOKEN_KEY);
            return false;
        }
        return true;
    } catch {
        return false;
    }
}

async function encerrarSessaoAdmin() {
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);

    if (token) {
        await fetch(`${API_BASE_URL}/admin/logout`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` }
        }).catch(() => {});
    }
}

function inicializarModalSecreto() {
    const trigger = document.getElementById('admin-secret-btn');
    const modal = document.getElementById('admin-login-modal');
    const closeBtn = document.getElementById('admin-modal-close');
    const form = document.getElementById('admin-login-form');
    const input = document.getElementById('admin-password-input');
    const errorEl = document.getElementById('admin-login-error');

    if (!trigger || !modal || !form || !input) return;

    const abrirModal = async () => {
        if (await verificarSessaoAdmin()) {
            window.location.href = 'frontend/html/admin.html';
            return;
        }
        errorEl.textContent = '';
        input.value = '';
        modal.hidden = false;
        input.focus();
    };

    const fecharModal = () => {
        modal.hidden = true;
        errorEl.textContent = '';
    };

    trigger.addEventListener('click', abrirModal);
    closeBtn?.addEventListener('click', fecharModal);
    modal.addEventListener('click', (event) => {
        if (event.target === modal) fecharModal();
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !modal.hidden) fecharModal();
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        errorEl.textContent = '';
        try {
            await autenticarSenhaAdmin(input.value);
            window.location.href = 'frontend/html/admin.html';
        } catch (err) {
            errorEl.textContent = err instanceof TypeError
                ? 'Não foi possível conectar ao servidor (localhost:3000).'
                : err.message;
        }
    });
}

async function inicializarPaginaAdmin() {
    const gate = document.getElementById('admin-gate');
    const content = document.getElementById('admin-content');
    const gateForm = document.getElementById('admin-gate-form');
    const gateInput = document.getElementById('admin-gate-password');
    const gateError = document.getElementById('admin-gate-error');
    const logoutBtn = document.getElementById('admin-logout-btn');

    if (!gate || !content) return;

    const mostrarEstado = (autenticado) => {
        gate.hidden = autenticado;
        content.hidden = !autenticado;
    };

    mostrarEstado(await verificarSessaoAdmin());

    gateForm?.addEventListener('submit', async (event) => {
        event.preventDefault();
        gateError.textContent = '';
        try {
            await autenticarSenhaAdmin(gateInput.value);
            gateInput.value = '';
            mostrarEstado(true);
        } catch (err) {
            gateError.textContent = err instanceof TypeError
                ? 'Não foi possível conectar ao servidor (localhost:3000).'
                : err.message;
        }
    });

    logoutBtn?.addEventListener('click', async () => {
        await encerrarSessaoAdmin();
        window.location.href = '../../index.html';
    });
}

document.addEventListener('DOMContentLoaded', () => {
    inicializarModalSecreto();
    inicializarPaginaAdmin();
});