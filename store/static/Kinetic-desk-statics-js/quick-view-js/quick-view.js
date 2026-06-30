/**
 * ============================================================================
 * QUICK VIEW - Modal de Visualização Rápida de Produtos
 * ============================================================================
 * 
 * Gerencia o modal que exibe detalhes do produto sem sair da página atual.
 * Carrega dados dinamicamente e permite interação com variantes e quantidade.
 * 
 * Funcionalidades:
 * - Abertura/fechamento do modal
 * - Renderização dinâmica de dados do produto
 * - Seleção de variantes (configs)
 * - Controle de quantidade
 * - Produtos relacionados
 * - Accordion de detalhes
 * - Fechamento via ESC, backdrop ou botão
 * 
 * @author Kinetic Desk
 * @version 1.0
 */

'use strict';

/**
 * Obtém referências aos elementos do modal
 * Útil para lidar com carregamento assíncrono do modal
 * 
 * @returns {Object} Objeto com referências aos elementos do DOM
 */
function getModalElements() {
	return {
		modal: document.getElementById('quick-view'),
		imgEl: document.getElementById('qv-image'),
		titleEl: document.getElementById('qv-title'),
		subtitleEl: document.getElementById('qv-subtitle'),
		priceEl: document.getElementById('qv-price'),
		configsEl: document.getElementById('qv-configs'),
		qtyInput: document.getElementById('qv-qty'),
		relatedEl: document.getElementById('qv-related'),
		accordionEl: document.getElementById('qv-accordion')
	};
}

/**
 * Formata valor numérico para moeda brasileira (BRL)
 * 
 * @param {number} value - Valor numérico a ser formatado
 * @returns {string} Valor formatado como moeda (ex: "R$ 649,90")
 */
function currencyBRL(value) {
	return value.toLocaleString('pt-BR', { 
		style: 'currency', 
		currency: 'BRL' 
	});
}

/**
 * Abre o modal e popula com os dados do produto
 * 
 * @param {string} productId - ID do produto a ser exibido
 */
function openModal(productId) {
	const product = window.PRODUCTS && window.PRODUCTS[productId];
	if (!product) {
		console.warn(`Produto com ID "${productId}" não encontrado.`);
		return;
	}

	const elements = getModalElements();
	if (!elements.modal) {
		console.error('Modal não encontrado. Certifique-se de que o HTML do modal foi carregado.');
		return;
	}

	// Preenche informações básicas
	elements.imgEl.src = product.image;
	elements.imgEl.alt = product.title;
	elements.titleEl.textContent = product.title;
	elements.subtitleEl.textContent = product.subtitle || '';
	elements.priceEl.textContent = currencyBRL(product.price);
	elements.qtyInput.value = 1;

	// Reseta transformação da imagem (se houver zoom)
	const media = document.querySelector('.modal__media');
	if (media) {
		media.style.transform = '';
	}

	// Renderiza configurações/variantes
	elements.configsEl.innerHTML = '';
	if (product.configs) {
		Object.entries(product.configs).forEach(([group, options]) => {
			const wrapper = document.createElement('div');
			wrapper.className = 'qv-config-group';

			const label = document.createElement('label');
			label.textContent = group;

			const chips = document.createElement('div');
			chips.className = 'variant-chips';

			// Cria botões para cada opção
			options.forEach((opt, idx) => {
				const btn = document.createElement('button');
				btn.type = 'button';
				btn.className = 'chip' + (idx === 0 ? ' active' : '');
				btn.textContent = opt;

				// Toggle de seleção
				btn.addEventListener('click', () => {
					chips.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
					btn.classList.add('active');
				});

				chips.appendChild(btn);
			});

			wrapper.appendChild(label);
			wrapper.appendChild(chips);
			elements.configsEl.appendChild(wrapper);
		});
	}

	// Renderiza accordion de detalhes
	elements.accordionEl.innerHTML = '';
	if (product.details && product.details.length) {
		product.details.forEach((item, idx) => {
			const acc = document.createElement('div');
			
			// REMOVIDO: logic isFirstOpen = idx === 0;
			// Agora todos começam apenas com a classe 'qv-acc-item' (fechados)
			acc.className = 'qv-acc-item'; 
			
			acc.innerHTML = `
				<button class="qv-acc-header" type="button">
					<span>${item.title}</span>
					<span class="chevron" aria-hidden="true"></span>
				</button>
				<div class="qv-acc-panel">${item.content}</div>
			`;

			const panel = acc.querySelector('.qv-acc-panel');
			
			// REMOVIDO: O bloco "if (isFirstOpen)" que forçava estilos de abertura
			// Isso garante que o painel comece com altura 0 e opacidade 0 (conforme seu CSS base)

			const header = acc.querySelector('.qv-acc-header');
			header.addEventListener('click', () => {
				const isOpen = acc.classList.contains('open');

				if (isOpen) {
					// Fecha o accordion
					const currentHeight = panel.scrollHeight;
					panel.style.maxHeight = currentHeight + 'px';
					panel.offsetHeight; // Força reflow
					
					requestAnimationFrame(() => {
						acc.classList.remove('open');
						panel.style.maxHeight = '0px';
						panel.style.opacity = '0';
						panel.style.padding = '0';
					});
				} else {
					// Abre o accordion
					acc.classList.add('open');
					panel.style.padding = '0 0 1rem 0';
					panel.offsetHeight; // Força reflow
					
					const targetHeight = panel.scrollHeight;
					panel.style.maxHeight = targetHeight + 'px';
					panel.style.opacity = '1';
					
					panel.addEventListener('transitionend', function transitionEnd(e) {
						if (e.propertyName === 'max-height' && acc.classList.contains('open')) {
							panel.style.maxHeight = 'none';
							panel.removeEventListener('transitionend', transitionEnd);
						}
					});
				}
			});

			elements.accordionEl.appendChild(acc);
		});
	}

	// Renderiza produtos relacionados
	elements.relatedEl.innerHTML = '';
	(product.related || []).forEach(relId => {
		const rel = window.PRODUCTS && window.PRODUCTS[relId];
		if (!rel) return;

		const card = document.createElement('a');
		card.href = '#';
		card.className = 'related-card';
		card.innerHTML = `
			<img src="${rel.image}" alt="${rel.title}">
			<div>
				<strong>${rel.title}</strong>
				<span>${currencyBRL(rel.price)}</span>
			</div>
		`;

		// Abre o modal com o produto relacionado ao clicar
		card.addEventListener('click', (e) => {
			e.preventDefault();
			openModal(rel.id);
		});

		elements.relatedEl.appendChild(card);
	});

	// Exibe o modal e bloqueia scroll do body
	elements.modal.setAttribute('aria-hidden', 'false');
	document.body.style.overflow = 'hidden';
}

/**
 * Fecha o modal e restaura o scroll do body
 */
function closeModal() {
	const elements = getModalElements();
	if (elements.modal) {
		elements.modal.setAttribute('aria-hidden', 'true');
		document.body.style.overflow = '';
	}
}

/**
 * Event Listeners
 */

// Gerencia cliques no documento
document.addEventListener('click', (e) => {
	const elements = getModalElements();

	// Abre modal ao clicar em elementos com classe .js-quick-view
	const trigger = e.target.closest('.js-quick-view');
	if (trigger) {
		e.preventDefault();
		const productId = trigger.getAttribute('data-product-id');
		if (productId) {
			openModal(productId);
		}
		return;
	}

	// Fecha modal ao clicar em elementos com atributo data-close
	if (e.target.matches('[data-close]')) {
		closeModal();
		return;
	}

	// Fecha modal ao clicar no backdrop
	if (elements.modal && e.target === elements.modal) {
		closeModal();
		return;
	}

	// Controla quantidade ao clicar nos botões +/-
	if (e.target.matches('#quick-view .quantity-btn')) {
		if (elements.qtyInput) {
			const delta = parseInt(e.target.getAttribute('data-qty'), 10);
			const currentValue = parseInt(elements.qtyInput.value, 10) || 1;
			const newValue = Math.max(1, currentValue + delta);
			elements.qtyInput.value = newValue;
		}
	}
});

// Fecha modal com tecla ESC
document.addEventListener('keydown', (e) => {
	if (e.key === 'Escape') {
		closeModal();
	}
});


document.addEventListener('click', function(e) {
    // Verifica se clicou no botão de Adicionar ao Carrinho dentro do Modal
    if (e.target && e.target.id === 'qv-add') {
        e.preventDefault();

        // 1. Pega os dados direto dos elementos do Modal
        const title = document.getElementById('qv-title').innerText;
        const priceText = document.getElementById('qv-price').innerText; // Ex: "R$ 649,90"
        const quantity = parseInt(document.getElementById('qv-qty').value) || 1;

        // 2. Converte o preço de String para Número
        // Remove "R$", espaços e troca a vírgula por ponto
        const priceClean = parseFloat(priceText.replace('R$', '').replace('.', '').replace(',', '.').trim());

        // 3. Cria o objeto do produto
        const productData = {
            id: title, // Usando o título como ID simples
            name: title,
            price: priceClean,
            qty: quantity
        };

        // 4. Manda para a função global no side-cart.js
        if (typeof window.addToCart === 'function') {
            window.addToCart(productData);
            
            // Opcional: Fecha o modal após adicionar
            // document.getElementById('quick-view').setAttribute('aria-hidden', 'true');
        } else {
            console.error("Função addToCart não encontrada!");
        }
    }
});