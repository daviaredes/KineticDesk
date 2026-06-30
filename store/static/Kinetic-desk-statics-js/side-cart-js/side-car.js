/**
 * SISTEMA DE CARRINHO - KINETIC DESK (VERSÃO ULTRA-SEGURA)
 */

let cart = [];

// 1. CARREGAMENTO DO HTML
async function loadCartStructure() {
    try {
        // Tenta buscar o arquivo. IMPORTANTE: Verifique se o nome é side-cart.html
        const response = await fetch('/side-cart/side-cart/side-cart.html');
        
        if (!response.ok) {
            console.error("Erro: O arquivo side-cart.html não foi encontrado no caminho informado.");
            return;
        }

        const html = await response.text();
        
        // Injeta o HTML
        const wrapper = document.createElement('div');
        wrapper.id = 'side-cart-wrapper';
        wrapper.innerHTML = html;
        document.body.appendChild(wrapper);

        // Cria o overlay se não existir
        if (!document.getElementById('cart-overlay')) {
            const overlay = document.createElement('div');
            overlay.id = 'cart-overlay';
            overlay.style.display = 'none'; // Começa escondido
            document.body.appendChild(overlay);
        }
        
        console.log("Carrinho carregado e pronto.");
    } catch (err) {
        console.error("Falha ao carregar estrutura do carrinho:", err);
    }
}

// Inicializa a carga
loadCartStructure();

// 2. EVENTOS DE CLIQUE (COM PROTEÇÃO CONTRA NULL)
document.addEventListener('click', (e) => {
    const sideCart = document.getElementById('side-cart');
    const overlay = document.getElementById('cart-overlay');

    // BOTÃO ABRIR
    if (e.target.closest('#open-cart')) {
        e.preventDefault();
        // O "?" garante que se sideCart for null, o código não quebra
        sideCart?.classList.add('active');
        if (overlay) overlay.style.display = 'block';
    }

    // BOTÃO FECHAR (X ou Overlay)
    if (e.target.id === 'close-cart' || e.target.id === 'cart-overlay' || e.target.closest('#close-cart')) {
        sideCart?.classList.remove('active');
        if (overlay) overlay.style.display = 'none';
    }
});

// 3. FUNÇÕES GLOBAIS
window.addToCart = function(product) {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
        existing.qty += product.qty;
    } else {
        cart.push(product);
    }

    renderCart();
    
    // Abre o carrinho com segurança
    const sideCart = document.getElementById('side-cart');
    const overlay = document.getElementById('cart-overlay');
    
    sideCart?.classList.add('active');
    if (overlay) overlay.style.display = 'block';
};

function renderCart() {
    const list = document.getElementById('cart-items-list');
    const totalDisplay = document.getElementById('cart-total-value');
    const badge = document.getElementById('count-badge');

    if (!list) return;

    if (cart.length === 0) {
        list.innerHTML = '<div class="cart-empty-msg">Seu carrinho está vazio.</div>';
        if (totalDisplay) totalDisplay.innerText = 'R$ 0,00';
        if (badge) badge.innerText = '0';
        return;
    }

    list.innerHTML = '';
    let total = 0;

    cart.forEach((item, index) => {
        total += item.price * item.qty;
        list.innerHTML += `
            <div class="cart-item" style="display:flex; justify-content:space-between; padding:10px; border-bottom:1px solid #333; align-items:center;">
                <div class="cart-item-info">
                    <h4 style="margin:0; font-size:14px; color:#fff;">${item.name}</h4>
                    <p style="margin:0; font-size:13px; color:#007bff;">${item.qty}x R$ ${item.price.toFixed(2).replace('.', ',')}</p>
                </div>
                <button onclick="removeItem(${index})" style="background:none; border:none; color:red; cursor:pointer; font-size:18px;">&times;</button>
            </div>
        `;
    });

    if (totalDisplay) totalDisplay.innerText = `R$ ${total.toFixed(2).replace('.', ',')}`;
    if (badge) badge.innerText = cart.reduce((acc, i) => acc + i.qty, 0);
}

window.removeItem = function(index) {
    cart.splice(index, 1);
    renderCart();
};
