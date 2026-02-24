/**
 * RC06 - Programação de Sistemas de Comunicação
 * Miniprojeto: Pesquisa de Jogos (RAWG API)
 */

// A Tua API Key da RAWG
const API_KEY = '7e8a01ea71644e55b92c848ad2f94a72';
const BASE_URL = 'https://api.rawg.io/api';

// Elementos do DOM
const logo = document.getElementById('logo');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const filterSelect = document.getElementById('filterSelect');
const gamesGrid = document.getElementById('gamesGrid');
const sectionTitle = document.getElementById('sectionTitle');
const modal = document.getElementById('gameDetailsModal');
const modalBody = document.getElementById('modalBody');
const closeBtn = document.querySelector('.close-btn');

// Jogos Iniciais Configurados
const INITIAL_GAMES = [
    'Needy streamer overload',
    'steins gate',
    'danganronpa trigger happy havoc',
    'omori',
    'steins gate 0',
    'metal gear solid 2 sons of liberty'
];

/**
 * Inicialização do Projeto
 */
window.addEventListener('DOMContentLoaded', () => {
    loadInitialGames();

    // Eventos
    logo.addEventListener('click', returnHome);
    searchBtn.addEventListener('click', handleSearch);
    filterSelect.addEventListener('change', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    closeBtn.onclick = () => modal.style.display = "none";
    window.onclick = (e) => {
        if (e.target == modal) {
            modal.style.display = "none";
        }
    };
});

/**
 * Volta para a página inicial, limpando a pesquisa e recarregando os jogos iniciais
 */
function returnHome() {
    // Esconder o modal se estiver aberto
    modal.style.display = "none";

    // Limpar input de pesquisa e filtro
    searchInput.value = '';
    filterSelect.value = '';

    // Resetar o título da secção
    sectionTitle.textContent = 'Jogos em Destaque';

    // Recarregar os favoritos
    loadInitialGames();

    // Subir suavemente para o topo do site
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

/**
 * Carrega os jogos iniciais pedidos pelo utilizador
 */
async function loadInitialGames() {
    gamesGrid.innerHTML = '<div class="loader">Carregando favoritos...</div>';

    // Vamos carregar cada jogo inicial individualmente para garantir que aparecem
    const promises = INITIAL_GAMES.map(gameName =>
        fetch(`${BASE_URL}/games?key=${API_KEY}&search=${encodeURIComponent(gameName)}&page_size=1`)
            .then(res => res.json())
            .then(data => data.results[0])
            .catch(err => {
                console.error(`Erro ao carregar ${gameName}:`, err);
                return null;
            })
    );

    const results = await Promise.all(promises);
    const validResults = results.filter(game => game !== null);

    renderGames(validResults);
}

/**
 * Lida com o clique no botão de pesquisa
 */
async function handleSearch() {
    const query = searchInput.value.trim();
    const ordering = filterSelect.value;
    if (!query) return;

    sectionTitle.textContent = `Resultados para: "${query}"`;
    gamesGrid.innerHTML = '<div class="loader">A pesquisar...</div>';

    try {
        let url = `${BASE_URL}/games?key=${API_KEY}&search=${encodeURIComponent(query)}&page_size=20`;
        if (ordering) {
            url += `&ordering=${ordering}`;
        }

        const response = await fetch(url);
        const data = await response.json();

        if (data.results && data.results.length > 0) {
            renderGames(data.results);
        } else {
            gamesGrid.innerHTML = '<p class="loader">Nenhum jogo encontrado.</p>';
        }
    } catch (error) {
        console.error('Erro na pesquisa:', error);
        gamesGrid.innerHTML = '<p class="loader" style="color:red">Erro ao comunicar com o servidor.</p>';
    }
}

/**
 * Renderiza os cartões de jogos na grelha
 */
function renderGames(games) {
    gamesGrid.innerHTML = '';

    games.forEach(game => {
        const card = document.createElement('div');
        card.className = 'game-card';

        // Se não houver imagem, usamos um placeholder
        const imgUrl = game.background_image || 'https://via.placeholder.com/600x400?text=Sem+Imagem';

        card.innerHTML = `
            <img src="${imgUrl}" alt="${game.name}">
            <div class="game-info">
                <h3>${game.name}</h3>
                <span class="rating">⭐ ${game.rating || 'N/A'}/5</span>
            </div>
        `;

        card.onclick = () => openGameDetails(game.id);
        gamesGrid.appendChild(card);
    });
}

/**
 * Abre o modal com os detalhes completos do jogo
 */
async function openGameDetails(gameId) {
    modal.style.display = "block";
    modalBody.innerHTML = '<div class="loader">Carregando detalhes...</div>';

    try {
        // Pedidos paralelos: Detalhes, Screenshots e Vídeos
        const [detailsRes, screenshotsRes, moviesRes] = await Promise.all([
            fetch(`${BASE_URL}/games/${gameId}?key=${API_KEY}`),
            fetch(`${BASE_URL}/games/${gameId}/screenshots?key=${API_KEY}`),
            fetch(`${BASE_URL}/games/${gameId}/movies?key=${API_KEY}`)
        ]);

        const details = await detailsRes.json();
        const screenshots = await screenshotsRes.json();
        const movies = await moviesRes.json();

        renderDetails(details, screenshots.results, movies.results);
    } catch (error) {
        console.error('Erro ao buscar detalhes:', error);
        modalBody.innerHTML = '<p>Erro ao carregar detalhes do jogo.</p>';
    }
}

/**
 * Renderiza a informação detalhada no modal
 */
function renderDetails(game, screenshots, movies) {
    const platforms = game.platforms?.map(p => p.platform.name).join(', ') || 'N/A';

    // Screenshots
    let screensHtml = '';
    if (screenshots && screenshots.length > 0) {
        screensHtml = `
            <div class="screenshots-section">
                <h4>Screenshots</h4>
                <div class="screenshots-grid">
                    ${screenshots.slice(0, 4).map(s => `<img src="${s.image}" alt="Screenshot">`).join('')}
                </div>
            </div>
        `;
    }

    modalBody.innerHTML = `
        <div class="detail-header" style="background-image: url('${game.background_image}')">
            <div class="detail-header-info">
                <h2>${game.name}</h2>
                <span class="modal-rating">⭐ ${game.rating}/5</span>
            </div>
        </div>
        <div class="detail-info">
            <div class="description">${game.description || 'Sem descrição disponível.'}</div>
            
            <div class="meta-grid">
                <div class="meta-item">
                    <h4>Lançamento</h4>
                    <p>${game.released || 'Brevemente'}</p>
                </div>
                <div class="meta-item">
                    <h4>Plataformas</h4>
                    <p>${platforms}</p>
                </div>
                <div class="meta-item">
                    <h4>Website</h4>
                    <p><a href="${game.website}" target="_blank" class="official-link">Visitar Site Oficial</a></p>
                </div>
            </div>

            ${screensHtml}
        </div>
    `;
}
