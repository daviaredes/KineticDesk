/**
 * PRODUCTS LISTING - Sistema de Busca e Renderização
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('grid');
    const searchInput = document.getElementById('search');

    // 1. Função para renderizar os produtos na tela
    function render(productsList) {
        if (!grid) return;
        grid.innerHTML = '';

        if (productsList.length === 0) {
            grid.innerHTML = `<p style="color: #666; grid-column: 1/-1; text-align: center; padding: 50px;">
                Nenhum produto encontrado para sua busca.
            </p>`;
            return;
        }

        productsList.forEach(product => {
            const card = document.createElement('div');
            card.className = 'product-card modern';
            
            card.innerHTML = `
                <a href="#" class="product-card__media js-quick-view" data-product-id="${product.id}">
                    <img src="${product.image}" alt="${product.title}">
                </a>
                <div class="product-card__content">
                    <a href="#" class="js-quick-view" data-product-id="${product.id}">
                        <h3 class="product-name">${product.title}</h3>
                    </a>
                    <p class="product-price">
                        ${product.price.toLocaleString('pt-BR', {
                            style: 'currency',
                            currency: 'BRL'
                        })}
                    </p>
                    <button class="btn-ghost js-quick-view" data-product-id="${product.id}">
                        Ver detalhes
                    </button>
                </div>
            `;
            grid.appendChild(card);
        });
    }

    // 2. Função de Filtro (Busca)
    function applyFilter() {
        const productsArray = Object.values(window.PRODUCTS || {});
        const query = searchInput.value.toLowerCase().trim();

        const filtered = productsArray.filter(product => {
            const matchesTitle = product.title.toLowerCase().includes(query);
            const matchesSubtitle = (product.subtitle || '').toLowerCase().includes(query);
            const matchesCategory = (product.category || '').toLowerCase().includes(query);

            return matchesTitle || matchesSubtitle || matchesCategory;
        });

        render(filtered);
    }

    // 3. Inicialização
    if (window.PRODUCTS) {
        // Converte o objeto de produtos em array e renderiza
        render(Object.values(window.PRODUCTS));
    } else {
        console.warn('window.PRODUCTS não encontrado. Verifique o products-data.js');
    }

    // 4. Ouvinte de digitação
    if (searchInput) {
        searchInput.addEventListener('input', applyFilter);
    }
});