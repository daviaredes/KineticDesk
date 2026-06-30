/**
 * ============================================================================
 * SELLER FORM - Formulário de Cadastro de Produtos
 * ============================================================================
 * 
 * Gerencia o formulário completo para cadastro de produtos por vendedores.
 * Inclui upload de imagens, configuração de variantes, especificações e preview.
 * 
 * Funcionalidades:
 * - Upload de imagens (URL ou arquivo)
 * - Configuração de variantes (ex: Cor, Switch)
 * - Especificações detalhadas
 * - Produtos relacionados
 * - Pré-visualização em tempo real
 * - Exportação para JSON
 * - Salvamento no localStorage
 * 
 * @author Kinetic Desk
 * @version 1.0
 */

'use strict';

/**
 * Referências aos elementos do formulário
 */
const formEls = {
	title: document.getElementById('title'),
	subtitle: document.getElementById('subtitle'),
	price: document.getElementById('price'),
	category: document.getElementById('category'),
	imageUrl: document.getElementById('image-url'),
	addImage: document.getElementById('add-image'),
	imageFile: document.getElementById('image-file'),
	addImageFile: document.getElementById('add-image-file'),
	imagesList: document.getElementById('images-list'),
	imagesPreview: document.getElementById('images-preview'),
	configName: document.getElementById('config-name'),
	configOptions: document.getElementById('config-options'),
	addConfig: document.getElementById('add-config'),
	configs: document.getElementById('configs'),
	detailTitle: document.getElementById('detail-title'),
	detailContent: document.getElementById('detail-content'),
	addDetail: document.getElementById('add-detail'),
	details: document.getElementById('details'),
	related: document.getElementById('related'),
	output: document.getElementById('output'),
	copyJson: document.getElementById('copy-json'),
	saveLocal: document.getElementById('save-local')
};

/**
 * Estado do formulário
 */
const state = {
	images: [],    // Array de strings (URL) ou objetos { src, name }
	configs: {},  // { Grupo: [opções] }
	details: []   // [{ title, content }]
};

/**
 * Elementos da pré-visualização
 */
const previewEls = {
	image: document.getElementById('pv-image'),
	title: document.getElementById('pv-title'),
	subtitle: document.getElementById('pv-subtitle'),
	price: document.getElementById('pv-price'),
	configs: document.getElementById('pv-configs'),
	accordion: document.getElementById('pv-accordion'),
	related: document.getElementById('pv-related')
};

/**
 * Converte texto para slug (URL-friendly)
 * 
 * @param {string} text - Texto a ser convertido
 * @returns {string} Slug gerado
 */
function slugify(text) {
	return (text || '')
		.toString()
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/(^-|-$)+/g, '')
		.slice(0, 24);
}

/**
 * Obtém a URL da imagem de uma entrada
 * 
 * @param {string|Object} entry - Entrada (string URL ou objeto { src, name })
 * @returns {string} URL da imagem
 */
function getImageSrc(entry) {
	return typeof entry === 'string' ? entry : (entry && entry.src) || '';
}

/**
 * Obtém o nome legível de uma imagem
 * 
 * @param {string|Object} entry - Entrada da imagem
 * @param {number} idx - Índice da imagem
 * @returns {string} Nome da imagem
 */
function getImageName(entry, idx) {
	if (typeof entry === 'object' && entry && entry.name) {
		return entry.name;
	}

	const src = getImageSrc(entry);
	
	try {
		const url = new URL(src);
		const parts = url.pathname.split('/');
		return parts[parts.length - 1] || `imagem-${idx + 1}`;
	} catch {
		return src.startsWith('data:') 
			? `arquivo-${idx + 1}.png` 
			: `imagem-${idx + 1}`;
	}
}

/**
 * Formata valor numérico para moeda brasileira (BRL)
 * 
 * @param {number} value - Valor a ser formatado
 * @returns {string} Valor formatado
 */
function currencyBRL(value) {
	return (value || 0).toLocaleString('pt-BR', {
		style: 'currency',
		currency: 'BRL'
	});
}

/**
 * Renderiza a lista de imagens e preview
 */
function renderImages() {
	if (!formEls.imagesList || !formEls.imagesPreview) return;

	formEls.imagesList.innerHTML = '';
	formEls.imagesPreview.innerHTML = '';

	state.images.forEach((entry, idx) => {
		const src = getImageSrc(entry);
		const name = getImageName(entry, idx);
		const typeLabel = idx === 0 ? 'Principal' : 'Imagem';

		// Cria linha da lista
		const row = document.createElement('div');
		row.className = 'row';

		const left = document.createElement('div');
		left.style.display = 'flex';
		left.style.gap = '.5rem';
		left.style.alignItems = 'center';
		left.innerHTML = `
			<span class="muted">${typeLabel}:</span>
			<span style="border:1px solid var(--color-border);border-radius:6px;padding:.25rem .5rem;">
				${name}
			</span>
		`;
		row.appendChild(left);

		// Botões de ação
		const actionsWrap = document.createElement('div');
		actionsWrap.style.display = 'flex';
		actionsWrap.style.gap = '.5rem';

		const viewBtn = document.createElement('a');
		viewBtn.className = 'btn';
		viewBtn.textContent = 'Ver';
		viewBtn.href = src;
		viewBtn.target = '_blank';
		actionsWrap.appendChild(viewBtn);

		const delBtn = document.createElement('button');
		delBtn.type = 'button';
		delBtn.className = 'btn btn-danger';
		delBtn.textContent = 'Remover';
		delBtn.addEventListener('click', () => {
			state.images.splice(idx, 1);
			renderImages();
			updateOutput();
		});
		actionsWrap.appendChild(delBtn);

		row.appendChild(actionsWrap);
		formEls.imagesList.appendChild(row);

		// Preview da imagem
		const img = document.createElement('img');
		img.src = src;
		img.alt = 'Pré-visualização';
		formEls.imagesPreview.appendChild(img);
	});
}

/**
 * Renderiza as configurações/variantes
 */
function renderConfigs() {
	if (!formEls.configs) return;

	formEls.configs.innerHTML = '';

	Object.entries(state.configs).forEach(([group, options]) => {
		const block = document.createElement('div');
		block.className = 'row';
		block.innerHTML = `
			<strong>${group}:</strong> 
			<span class="muted">${options.join(', ')}</span>
		`;

		const delBtn = document.createElement('button');
		delBtn.type = 'button';
		delBtn.className = 'btn btn-danger';
		delBtn.textContent = 'Remover';
		delBtn.addEventListener('click', () => {
			delete state.configs[group];
			renderConfigs();
			updateOutput();
		});

		block.appendChild(delBtn);
		formEls.configs.appendChild(block);
	});
}

/**
 * Renderiza os detalhes/especificações
 */
function renderDetails() {
	if (!formEls.details) return;

	formEls.details.innerHTML = '';

	state.details.forEach((detail, idx) => {
		const row = document.createElement('div');
		row.className = 'row';
		row.innerHTML = `
			<strong>${detail.title}:</strong> 
			<span class="muted">${detail.content}</span>
		`;

		const delBtn = document.createElement('button');
		delBtn.type = 'button';
		delBtn.className = 'btn btn-danger';
		delBtn.textContent = 'Remover';
		delBtn.addEventListener('click', () => {
			state.details.splice(idx, 1);
			renderDetails();
			updateOutput();
		});

		row.appendChild(delBtn);
		formEls.details.appendChild(row);
	});
}

/**
 * Converte o formulário em objeto de produto
 * 
 * @returns {Object} Objeto do produto no formato esperado
 */
function toProductObject() {
	const title = formEls.title.value.trim();
	const id = slugify(title) || 'item-' + Math.random().toString(36).slice(2, 8);
	const price = parseFloat(formEls.price.value);
	const category = formEls.category.value;
	const subtitle = formEls.subtitle.value.trim();
	const related = (formEls.related.value || '')
		.split(',')
		.map(s => s.trim())
		.filter(Boolean);

	const urls = state.images.map(e => getImageSrc(e)).filter(Boolean);
	const image = urls[0] || '';
	const gallery = urls.slice();

	const product = {
		id,
		title,
		subtitle: subtitle || undefined,
		price: isNaN(price) ? 0 : price,
		image,
		gallery: gallery.length ? gallery : undefined,
		category,
		configs: Object.keys(state.configs).length ? state.configs : undefined,
		related: related.length ? related : undefined,
		details: state.details.length ? state.details : undefined
	};

	return product;
}

/**
 * Atualiza o output JSON e a pré-visualização
 */
function updateOutput() {
	const product = toProductObject();
	
	if (formEls.output) {
		formEls.output.value = JSON.stringify(product, null, 2);
	}
	
	renderPreview(product);
}

/**
 * Renderiza a pré-visualização do produto
 * 
 * @param {Object} product - Objeto do produto
 */
function renderPreview(product) {
	if (!previewEls.image) return;

	// Imagem
	previewEls.image.src = product.image || (product.gallery && product.gallery[0]) || '';
	previewEls.image.alt = product.title || 'Produto';

	// Informações básicas
	if (previewEls.title) previewEls.title.textContent = product.title || 'Nome do produto';
	if (previewEls.subtitle) previewEls.subtitle.textContent = product.subtitle || '';
	if (previewEls.price) {
		previewEls.price.textContent = product.price ? currencyBRL(product.price) : '';
	}

	// Configurações (chips)
	if (previewEls.configs) {
		previewEls.configs.innerHTML = '';
		
		if (product.configs) {
			Object.entries(product.configs).forEach(([group, options]) => {
				const wrapper = document.createElement('div');
				wrapper.className = 'qv-config-group';

				const label = document.createElement('label');
				label.textContent = group;

				const chips = document.createElement('div');
				chips.className = 'variant-chips';

				(options || []).forEach((opt, idx) => {
					const btn = document.createElement('button');
					btn.type = 'button';
					btn.className = 'chip' + (idx === 0 ? ' active' : '');
					btn.textContent = opt;
					btn.addEventListener('click', () => {
						chips.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
						btn.classList.add('active');
					});
					chips.appendChild(btn);
				});

				wrapper.appendChild(label);
				wrapper.appendChild(chips);
				previewEls.configs.appendChild(wrapper);
			});
		}
	}

	// Accordion de detalhes
	if (previewEls.accordion) {
		previewEls.accordion.innerHTML = '';
		
		if (product.details && product.details.length) {
			product.details.forEach((item, idx) => {
				const acc = document.createElement('div');
				acc.className = 'qv-acc-item' + (idx === 0 ? ' open' : '');
				acc.innerHTML = `
					<button class="qv-acc-header" type="button">
						<span>${item.title}</span>
						<span class="chevron" aria-hidden="true"></span>
					</button>
					<div class="qv-acc-panel">${item.content}</div>
				`;

				const header = acc.querySelector('.qv-acc-header');
				header.addEventListener('click', () => {
					const panel = acc.querySelector('.qv-acc-panel');
					const isOpen = acc.classList.contains('open');

					if (isOpen) {
						panel.style.maxHeight = panel.scrollHeight + 'px';
						requestAnimationFrame(() => {
							acc.classList.remove('open');
							panel.style.maxHeight = '0px';
							panel.style.opacity = '0';
						});
					} else {
						acc.classList.add('open');
						panel.style.maxHeight = panel.scrollHeight + 'px';
						panel.style.opacity = '1';
						
						panel.addEventListener('transitionend', function transitionEnd(e) {
							if (e.propertyName === 'max-height') {
								panel.style.maxHeight = 'unset';
								panel.removeEventListener('transitionend', transitionEnd);
							}
						});
					}
				});

				previewEls.accordion.appendChild(acc);
			});
		}
	}

	// Produtos relacionados
	if (previewEls.related) {
		previewEls.related.innerHTML = '';
		
		if (product.related && product.related.length) {
			product.related.forEach(relId => {
				const card = document.createElement('a');
				card.href = '#';
				card.className = 'related-card';
				card.innerHTML = `
					<div style="grid-column: span 2; color: var(--color-text-muted);">
						ID relacionado: <strong>${relId}</strong>
					</div>
				`;
				previewEls.related.appendChild(card);
			});
		}
	}
}

/**
 * Lê arquivo como DataURL
 * 
 * @param {File} file - Arquivo a ser lido
 * @returns {Promise<string>} Promise com DataURL
 */
function readAsDataURL(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result);
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});
}

/**
 * Inicialização dos event listeners
 */
function initEventListeners() {
	// Adicionar imagem por URL
	if (formEls.addImage) {
		formEls.addImage.addEventListener('click', () => {
			const url = formEls.imageUrl.value.trim();
			if (!url) return;

			try {
				new URL(url);
			} catch {
				return;
			}

			const filename = (() => {
				try {
					const u = new URL(url);
					return u.pathname.split('/').pop() || 'imagem';
				} catch {
					return 'imagem';
				}
			})();

			state.images.push({ src: url, name: filename });
			formEls.imageUrl.value = '';
			renderImages();
			updateOutput();
		});
	}

	// Adicionar imagem por arquivo
	if (formEls.addImageFile) {
		formEls.addImageFile.addEventListener('click', async () => {
			const files = Array.from(formEls.imageFile.files || []);
			if (!files.length) return;

			try {
				const dataUrls = await Promise.all(files.map(f => readAsDataURL(f)));
				const entries = dataUrls.map((src, i) => ({
					src,
					name: files[i].name || `arquivo-${i + 1}`
				}));
				state.images.push(...entries);
				formEls.imageFile.value = '';
				renderImages();
				updateOutput();
			} catch (e) {
				alert('Não foi possível ler a(s) imagem(ns).');
			}
		});
	}

	// Adicionar configuração
	if (formEls.addConfig) {
		formEls.addConfig.addEventListener('click', () => {
			const name = formEls.configName.value.trim();
			const opts = formEls.configOptions.value
				.split(',')
				.map(s => s.trim())
				.filter(Boolean);

			if (!name || !opts.length) return;

			state.configs[name] = opts;
			formEls.configName.value = '';
			formEls.configOptions.value = '';
			renderConfigs();
			updateOutput();
		});
	}

	// Adicionar detalhe
	if (formEls.addDetail) {
		formEls.addDetail.addEventListener('click', () => {
			const title = formEls.detailTitle.value.trim();
			const content = formEls.detailContent.value.trim();

			if (!title || !content) return;

			state.details.push({ title, content });
			formEls.detailTitle.value = '';
			formEls.detailContent.value = '';
			renderDetails();
			updateOutput();
		});
	}

	// Atualizar output em tempo real
	['title', 'subtitle', 'price', 'category', 'related'].forEach(id => {
		const el = document.getElementById(id);
		if (el) {
			el.addEventListener('input', updateOutput);
			el.addEventListener('change', updateOutput);
		}
	});

	// Copiar JSON
	if (formEls.copyJson) {
		formEls.copyJson.addEventListener('click', async () => {
			try {
				await navigator.clipboard.writeText(formEls.output.value);
				alert('JSON copiado!');
			} catch (e) {
				alert('Não foi possível copiar.');
			}
		});
	}

	// Salvar no localStorage
	if (formEls.saveLocal) {
		formEls.saveLocal.addEventListener('click', () => {
			const product = toProductObject();
			
			if (!product.title || !product.category || !product.price) {
				alert('Preencha ao menos nome, categoria e preço.');
				return;
			}

			const key = 'CUSTOM_PRODUCTS';
			const data = JSON.parse(localStorage.getItem(key) || '{}');
			data[product.id] = product;
			localStorage.setItem(key, JSON.stringify(data));
			alert('Produto salvo no navegador.');
		});
	}

	// Limpar formulário
	const clearBtn = document.getElementById('clear');
	if (clearBtn) {
		clearBtn.addEventListener('click', () => {
			state.images = [];
			state.configs = {};
			state.details = [];
			renderImages();
			renderConfigs();
			renderDetails();
			updateOutput();
		});
	}
}

/**
 * Inicialização quando o DOM estiver pronto
 */
document.addEventListener('DOMContentLoaded', () => {
	initEventListeners();
	updateOutput();
});
