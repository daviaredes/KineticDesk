/**
 * ============================================================================
 * ACCOUNT MENU - Menu Dropdown da Conta
 * ============================================================================
 * 
 * Gerencia a abertura e fechamento do menu dropdown da conta no header.
 * Utiliza atributos ARIA para acessibilidade.
 * 
 * Funcionalidades:
 * - Toggle do menu ao clicar no trigger
 * - Fechamento ao clicar fora do menu
 * - Gerenciamento de estado via aria-hidden
 * 
 * @author Kinetic Desk
 * @version 1.0
 */

'use strict';

(function() {
	/**
	 * Elementos do DOM
	 */
	const trigger = document.querySelector('.account-trigger');
	const dropdown = document.querySelector('.account-dropdown');

	/**
	 * Verifica se os elementos existem antes de adicionar listeners
	 */
	if (trigger && dropdown) {
		/**
		 * Abre/fecha o menu ao clicar no trigger
		 */
		trigger.addEventListener('click', (e) => {
			e.preventDefault();
			const isOpen = dropdown.getAttribute('aria-hidden') === 'false';
			dropdown.setAttribute('aria-hidden', isOpen ? 'true' : 'false');
		});

		/**
		 * Fecha o menu ao clicar fora dele
		 */
		document.addEventListener('click', (e) => {
			if (!e.target.closest('.account-menu')) {
				dropdown.setAttribute('aria-hidden', 'true');
			}
		});
	}
})();


