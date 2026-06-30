document.addEventListener('DOMContentLoaded', () => {
    const bg = document.getElementById('kinetic-bg');
    const MAX_PIECES = 30; // Limite máximo para não travar

    // 1. Criar peças iniciais
    for (let i = 0; i < MAX_PIECES; i++) {
        createBackgroundPiece(bg);
    }

    // 2. Reposição inteligente: só cria uma nova quando uma antiga sumir
    // Isso evita o acúmulo infinito de elementos
    setInterval(() => {
        const currentPieces = document.querySelectorAll('.tech-piece').length;
        if (currentPieces < MAX_PIECES) {
            createBackgroundPiece(bg);
        }
    }, 1000); 

    // 3. Spotlight (Otimizado com requestAnimationFrame se necessário, 
    // mas o CSS puro já é bom)
    document.addEventListener('mousemove', (e) => {
        document.documentElement.style.setProperty('--mouse-x', `${e.clientX}px`);
        document.documentElement.style.setProperty('--mouse-y', `${e.clientY}px`);
    });
});

function createBackgroundPiece(container) {
    if (!container) return;

    const piece = document.createElement('div');
    piece.className = 'tech-piece';
    
    const size = Math.random() * 70 + 30; 
    piece.style.width = `${size}px`;
    piece.style.height = `${size}px`;

    const side = Math.floor(Math.random() * 4);
    let startX, startY;
    if (side === 0) { startX = Math.random() * 100; startY = -10; }
    else if (side === 1) { startX = 110; startY = Math.random() * 100; }
    else if (side === 2) { startX = Math.random() * 100; startY = 110; }
    else { startX = -10; startY = Math.random() * 100; }

    piece.style.left = `${startX}vw`;
    piece.style.top = `${startY}vh`;

    const moveX = (Math.random() - 0.5) * 800; // Reduzi a distância para poupar GPU
    const moveY = (Math.random() - 0.5) * 800;
    const rotation = Math.random() * 360;

    piece.style.setProperty('--move-x', `${moveX}px`);
    piece.style.setProperty('--move-y', `${moveY}px`);
    piece.style.setProperty('--rotation', `${rotation}deg`);

    const duration = Math.random() * 10 + 15; 
    piece.style.animationDuration = `${duration}s`;
    
    if (Math.random() > 0.5) piece.style.borderRadius = '50%';
    
    container.appendChild(piece);

    // Remove do DOM após a animação para limpar memória
    setTimeout(() => { piece.remove(); }, duration * 1000);
}