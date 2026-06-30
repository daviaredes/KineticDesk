/**
 * ============================================================================
 * QUICK VIEW - Controle do Modal de Visualização Rápida de Produtos
 * ============================================================================
 * * Gerencia a abertura, fechamento e preenchimento dinâmico do modal Quick View.
 * Utiliza delegação de eventos para garantir compatibilidade com o HTML injetado
 * assincronamente pelo 'load-modal.js'.
 * * Funcionalidades:
 * - Captura cliques em elementos '.js-quick-view'
 * - Preenche dados do produto (título, preço, imagem, etc.) vindos de 'productsData'
 * - Controla o seletor de quantidade (+ / -) dentro do modal
 * - Abre e fecha o modal manipulando classes CSS e atributos ARIA
 * * @author Kinetic Desk
 * @version 1.0
 */

'use strict';

document.addEventListener('DOMContentLoaded', function() {
    
    // ==========================================
    // 1. DELEGAÇÃO DE EVENTOS: ABRIR O MODAL
    // ==========================================
    document.addEventListener('click', function(event) {
        // Verifica se o clique ocorreu em um gatilho do quick view (ou dentro dele)
        const trigger = event.target.closest('.js-quick-view');
        
        if (trigger) {
            event.preventDefault();
            
            // Obtém o ID do produto associado ao elemento clicado (ex: 'k2', 'mx3s')
            const productId = trigger.getAttribute('data-product-id');
            
            if (productId) {
                openQuickView(productId);
            } else {
                console.warn('Gatilho do Quick View encontrado, mas sem o atributo [data-product-id].');
            }
        }
    });

    // ==========================================
    // 2. DELEGAÇÃO DE EVENTOS: FECHAR O MODAL
    // ==========================================
    document.addEventListener('click', function(event) {
        // Verifica se clicou em um elemento com o atributo 'data-close' (botão X ou fundo escuro)
        if (event.target.hasAttribute('data-close') || event.target.closest('[data-close]')) {
            closeQuickView();
        }
    });

    // Fecha o modal caso o usuário aperte a tecla 'ESC' do teclado
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            closeQuickView();
        }
    });

    // ==========================================
    // 3. DELEGAÇÃO DE EVENTOS: SELETOR DE QUANTIDADE
    // ==========================================
    document.addEventListener('click', function(event) {
        const qtyBtn = event.target.closest('.quantity-btn');
        if (!qtyBtn) return;

        const qtyInput = document.getElementById('qv-qty');
        if (!qtyInput) return;

        // Obtém o valor de alteração (-1 ou 1) definido no atributo data-qty do botão
        const change = parseInt(qtyBtn.getAttribute('data-qty'), 10);
        let currentQty = parseInt(qtyInput.value, 10) || 1;

        currentQty += change;

        // Garante que a quantidade nunca seja menor que 1
        if (currentQty < 1) {
            currentQty = 1;
        }

        qtyInput.value = currentQty;
    });
});

/**
 * Abre o modal Quick View e renderiza as informações dinâmicas do produto.
 * @param {string} productId - O identificador único do produto.
 */
function openQuickView(productId) {
    const modal = document.getElementById('quick-view');
    
    if (!modal) {
        console.error('O modal (#quick-view) ainda não foi injetado no DOM pelo load-modal.js ou o elemento não existe.');
        alert('O componente de visualização rápida está sendo carregado. Por favor, tente novamente em um instante.');
        return;
    }

    // Verifica se o arquivo /js/products-data.js declarou a estrutura globalmente
    if (typeof productsData === 'undefined') {
        console.error('A variável global "productsData" não foi encontrada. Certifique-se de que o script products-data.js foi carregado no index.html.');
        return;
    }

    const product = productsData[productId];

    if (!product) {
        console.error(`Produto com o ID "${productId}" não foi encontrado dentro do objeto "productsData".`);
        return;
    }

    // Mapeamento dos elementos internos do modal-placeholder.html
    const qvImage = document.getElementById('qv-image');
    const qvTitle = document.getElementById('qv-title');
    const qvSubtitle = document.getElementById('qv-subtitle');
    const qvPrice = document.getElementById('qv-price');
    const qvQty = document.getElementById('qv-qty');

    // Injeta os dados do produto se os elementos existirem no modal
    if (qvImage) {
        qvImage.src = product.image || product.img || '';
        qvImage.alt = product.name || 'Produto';
    }
    if (qvTitle) qvTitle.innerText = product.name || '';
    if (qvSubtitle) qvSubtitle.innerText = product.subtitle || product.description || '';
    if (qvPrice) qvPrice.innerText = product.price || '';
    
    // Reseta o seletor de quantidade para 1 sempre que abrir o modal de um novo produto
    if (qvQty) qvQty.value = 1;

    // Configurações extras opcionais do produto (Ex: Cores, Switches, Conectividade)
    const qvConfigs = document.getElementById('qv-configs');
    if (qvConfigs) {
        if (product.configs && product.configs.length > 0) {
            let configsHTML = '';
            product.configs.forEach(config => {
                configsHTML += `<div class="config-option"><strong>${config.label}:</strong> ${config.value}</div>`;
            });
            qvConfigs.innerHTML = configsHTML;
            qvConfigs.style.display = 'block';
        } else {
            qvConfigs.innerHTML = '';
            qvConfigs.style.display = 'none';
        }
    }

    // Itens Relacionados dentro do Modal (Permite navegar para outro produto por dentro do modal)
    const qvRelated = document.getElementById('qv-related');
    if (qvRelated) {
        if (product.related && product.related.length > 0) {
            let relatedHTML = '';
            product.related.forEach(item => {
                relatedHTML += `
                    <div class="related-item js-quick-view" data-product-id="${item.id}" style="cursor: pointer;">
                        <img src="${item.image}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: contain;">
                        <span>${item.name}</span>
                    </div>
                `;
            });
            qvRelated.innerHTML = relatedHTML;
        } else {
            qvRelated.innerHTML = '<p style="font-size:12px; color:#888;">Nenhum item relacionado disponível.</p>';
        }
    }

    // Guarda o ID do produto atual no botão de compras para sua futura lógica de adicionar ao carrinho
    const qvAddBtn = document.getElementById('qv-add');
    if (qvAddBtn) {
        qvAddBtn.setAttribute('data-current-product-id', productId);
    }

    // Executa a transição visual adicionando a classe ativa e ajustando a acessibilidade
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Remove o scroll da página de fundo enquanto o modal está ativo
}

/**
 * Fecha o modal Quick View limpando estados de estilo e devolvendo o scroll do site.
 */
function closeQuickView() {
    const modal = document.getElementById('quick-view');
    if (modal) {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Devolve o comportamento normal de scroll à página
    }
}