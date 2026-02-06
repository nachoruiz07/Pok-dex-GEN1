const pokeContainer = document.getElementById('pokedex-grid');
const pokemonCount = 151;
const colors = {
    fire: '#FF421C',
    grass: '#78C850',
    electric: '#F7D02C',
    water: '#6390F0',
    ground: '#E2BF65',
    rock: '#B6A136',
    fairy: '#D685AD',
    poison: '#A33EA1',
    bug: '#A6B91A',
    dragon: '#6F35FC',
    psychic: '#F95587',
    flying: '#A98FF3',
    fighting: '#C22E28',
    normal: '#A8A77A',
    ice: '#96D9D6',
    ghost: '#735797',
    steel: '#B7B7CE'
};

const mainTypes = Object.keys(colors);

// Modal Elements
const modal = document.getElementById("pokemonModal");
const modalBody = document.querySelector(".modal-body");
const closeBtn = document.querySelector(".close-btn");
const loadingSpinner = document.getElementById('loading');

let allPokemonData = [];
let myTeam = [];

// --- Gym Leaders Data ---
const gymLeaders = [
    { name: "Brock", city: "Pewter City", type: "rock", badge: "Boulder Badge", team: [74, 95] }, // Geodude, Onix
    { name: "Misty", city: "Cerulean City", type: "water", badge: "Cascade Badge", team: [120, 121] }, // Staryu, Starmie
    { name: "Lt. Surge", city: "Vermilion City", type: "electric", badge: "Thunder Badge", team: [100, 25, 26] }, // Voltorb, Pikachu, Raichu
    { name: "Erika", city: "Celadon City", type: "grass", badge: "Rainbow Badge", team: [71, 114, 45] }, // Victreebel, Tangela, Vileplume
    { name: "Koga", city: "Fuchsia City", type: "poison", badge: "Soul Badge", team: [109, 89, 110, 109] }, // Koffing, Muk, Weezing, Koffing
    { name: "Sabrina", city: "Saffron City", type: "psychic", badge: "Marsh Badge", team: [64, 122, 49, 65] }, // Kadabra, Mr. Mime, Venomoth, Alakazam
    { name: "Blaine", city: "Cinnabar Island", type: "fire", badge: "Volcano Badge", team: [58, 77, 78, 59] }, // Growlithe, Ponyta, Rapidash, Arcanine
    { name: "Giovanni", city: "Viridian City", type: "ground", badge: "Earth Badge", team: [111, 51, 31, 34, 112] } // Rhyhorn, Dugtrio, Nidoqueen, Nidoking, Rhydon
];

// --- Type Effectiveness (Simplified) ---
// Key: Attacker, Value: Array of types it is Super Effective against
// Using Gen 1 mechanics largely, but simplified
const typeChart = {
    normal: [],
    fire: ['grass', 'ice', 'bug', 'steel'],
    water: ['fire', 'ground', 'rock'],
    electric: ['water', 'flying'],
    grass: ['water', 'ground', 'rock'],
    ice: ['grass', 'ground', 'flying', 'dragon'],
    fighting: ['normal', 'ice', 'rock', 'steel'],
    poison: ['grass', 'fairy'],
    ground: ['fire', 'electric', 'poison', 'rock', 'steel'],
    flying: ['grass', 'fighting', 'bug'],
    psychic: ['fighting', 'poison'],
    bug: ['grass', 'psychic'],
    rock: ['fire', 'ice', 'flying', 'bug'],
    ghost: ['psychic', 'ghost'],
    dragon: ['dragon'],
    steel: ['ice', 'rock', 'fairy'],
    fairy: ['fighting', 'dragon', 'dark']
};

const fetchPokemons = async () => {
    try {
        for (let i = 1; i <= pokemonCount; i++) {
            await getPokemon(i);
        }
        loadingSpinner.style.display = 'none';
        allPokemonData.sort((a, b) => a.id - b.id);
        renderPokemonList(allPokemonData);
        renderGymLeaders();
    } catch (error) {
        console.error("Error fetching Pokemon:", error);
    }
};

const getPokemon = async (id) => {
    const url = `https://pokeapi.co/api/v2/pokemon/${id}`;
    const res = await fetch(url);
    const data = await res.json();
    allPokemonData.push(data);
};

const renderPokemonList = (pokemonList) => {
    pokeContainer.innerHTML = '';
    pokemonList.forEach(pokemon => {
        createPokemonCard(pokemon);
    });
};

const createPokemonCard = (pokemon) => {
    const pokemonEl = document.createElement('div');
    pokemonEl.classList.add('pokemon-card');

    const name = pokemon.name[0].toUpperCase() + pokemon.name.slice(1);
    const id = pokemon.id.toString().padStart(3, '0');

    const pokeTypes = pokemon.types.map(type => type.type.name);
    const type = mainTypes.find(type => pokeTypes.indexOf(type) > -1);
    const color = colors[type];

    pokemonEl.style.borderColor = 'rgba(255, 255, 255, 0.2)';

    // Add event listener for modal
    pokemonEl.addEventListener('click', () => showModal(pokemon, color));

    // Type badges
    const typesHtml = pokeTypes.map(t => {
        const typeColor = colors[t] || '#777';
        return `<span class="type-badge" style="background-color: ${typeColor};">${t}</span>`;
    }).join('');

    const pokemonInnerHTML = `
        <div class="pokemon-id">#${id}</div>
        <div class="card-image-container">
            <img class="pokemon-img" 
                 src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png" 
                 alt="${name}">
        </div>
        <h3 class="pokemon-name" style="color: ${color}">${name}</h3>
        <div class="types-container">
            ${typesHtml}
        </div>
    `;

    pokemonEl.innerHTML = pokemonInnerHTML;
    pokeContainer.appendChild(pokemonEl);
};

// --- Gym Logic ---
const renderGymLeaders = () => {
    const gymContainer = document.getElementById('gym-leaders-grid');
    gymContainer.innerHTML = '';

    gymLeaders.forEach(leader => {
        const leaderEl = document.createElement('div');
        leaderEl.classList.add('gym-card');
        leaderEl.style.borderColor = colors[leader.type] || '#fff';

        // Get signature pokemon data (last in team usually strongest, using 0 for simple avatar here or specific logic)
        // Let's use the type color for styling

        const teamHtml = leader.team.map(pokeId => {
            return `<img class="mini-poke" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokeId}.png" title="Pokemon ${pokeId}">`;
        }).join('');

        leaderEl.innerHTML = `
            <div class="gym-badge-icon">
                 <i class="fa-solid fa-certificate"></i>
            </div>
            <div class="leader-info">
                <div class="leader-avatar" style="border-color: ${colors[leader.type]}">
                     <!-- Using signature pokemon as avatar representation since no trainer sprites -->
                     <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${leader.team[leader.team.length - 1]}.png" alt="${leader.name}">
                </div>
                <h3>${leader.name}</h3>
                <p style="color: #ccc; font-size: 0.9rem;">${leader.city}</p>
                <div style="margin-top: 5px; color: ${colors[leader.type]}; font-weight: bold; text-transform: uppercase;">${leader.type} Type</div>
                <div style="font-size: 0.8rem; margin-top: 2px;">${leader.badge}</div>
            </div>
            <div class="leader-team">
                ${teamHtml}
            </div>
        `;
        gymContainer.appendChild(leaderEl);
    });
};


// --- Modal & Team Builder Integration ---
const showModal = (pokemon, mainColor) => {
    const name = pokemon.name[0].toUpperCase() + pokemon.name.slice(1);
    const id = pokemon.id.toString().padStart(3, '0');

    // Check if in team
    const isInTeam = myTeam.some(p => p.id === pokemon.id);
    const teamBtnText = isInTeam ? "Quitar del Equipo" : "Añadir al Equipo";
    const teamBtnClass = isInTeam ? "remove-from-team-btn" : "add-to-team-btn";
    const teamBtnColor = isInTeam ? "#ff421c" : "#78C850"; // Red or Green

    const statsHtml = pokemon.stats.map(stat => {
        const value = stat.base_stat;
        const max = 255;
        const percentage = (value / max) * 100;
        return `
            <div class="stat-row">
                <div class="stat-name">${getStatAbbr(stat.stat.name)}</div>
                <div class="stat-bar-bg">
                    <div class="stat-bar-fill" style="width: ${percentage}%; background-color: ${mainColor}"></div>
                </div>
                <div>${value}</div>
            </div>
        `;
    }).join('');

    const modalContent = `
        <div class="modal-header-bg" style="background: linear-gradient(180deg, ${mainColor} 0%, transparent 100%);"></div>
        <img class="modal-img-large" src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.id}.png" alt="${name}">
        <h2 style="font-size: 2rem; margin-top: 10px; text-transform: capitalize;">${name} <span style="font-size: 1rem; color: #aaa;">#${id}</span></h2>
        
        <button id="modalTeamBtn" style="background: ${teamBtnColor}; border: none; padding: 10px 20px; color: white; border-radius: 20px; font-weight: bold; cursor: pointer; margin-bottom: 10px; box-shadow: 0 5px 15px rgba(0,0,0,0.3);">${teamBtnText}</button>

        <div class="stats-container">
            ${statsHtml}
        </div>
    `;

    modalBody.innerHTML = modalContent;
    modal.style.display = 'flex';

    // Button Listener
    document.getElementById('modalTeamBtn').addEventListener('click', () => {
        if (isInTeam) {
            removeFromTeam(pokemon.id);
        } else {
            addToTeam(pokemon);
        }
        closeBtn.onclick(); // Close modal after action
    });

    setTimeout(() => {
        modal.classList.add('show');
    }, 10);
};

// --- Team Builder Logic ---
const addToTeam = (pokemon) => {
    if (myTeam.length >= 6) {
        alert("¡Tu equipo está completo! (Máximo 6)");
        return;
    }
    if (myTeam.some(p => p.id === pokemon.id)) {
        alert("¡Este Pokémon ya está en tu equipo!");
        return;
    }
    myTeam.push(pokemon);
    renderTeamSlots();
};

const removeFromTeam = (pokemonId) => {
    myTeam = myTeam.filter(p => p.id !== pokemonId);
    renderTeamSlots();
};

// Make accessible to inline onclick
window.removeFromTeam = removeFromTeam;

const renderTeamSlots = () => {
    const slotsContainer = document.getElementById('team-slots');
    slotsContainer.innerHTML = '';

    for (let i = 0; i < 6; i++) {
        const pokemon = myTeam[i];
        const slotEl = document.createElement('div');

        if (pokemon) {
            slotEl.classList.add('team-slot', 'filled');
            slotEl.innerHTML = `
                <div class="remove-btn" onclick="removeFromTeam(${pokemon.id})">x</div>
                <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png" style="width: 100%; height: 100%; object-fit: contain;">
            `;
            // Re-open modal on click? Maybe later.
        } else {
            slotEl.classList.add('team-slot', 'empty');
            slotEl.innerText = i + 1;
            slotEl.addEventListener('click', () => {
                // Switch to Pokedex tab to pick
                document.querySelector('.nav-btn[data-tab="pokedex"]').click();
            });
        }
        slotsContainer.appendChild(slotEl);
    }
};

// --- Evaluation Logic ---
const evaluateTeam = () => {
    const resultsContainer = document.getElementById('evaluation-results');
    resultsContainer.innerHTML = '';

    if (myTeam.length === 0) {
        resultsContainer.innerHTML = '<p>Añade Pokémon a tu equipo para analizar.</p>';
        return;
    }

    gymLeaders.forEach(leader => {
        const gymType = leader.type;
        let advantage = false;
        let disadvantage = true;

        // Simple logic: If ANY of my pokemon is super effective against gym type -> Win
        // If NONE are effective, and Gym type is effective against ALL of mine -> Lose
        // Otherwise -> Neutral

        // Check my team's offense
        for (let pokemon of myTeam) {
            for (let typeObj of pokemon.types) {
                const typeName = typeObj.type.name;
                if (typeChart[typeName] && typeChart[typeName].includes(gymType)) {
                    advantage = true;
                }
            }
        }

        const resultEl = document.createElement('div');
        resultEl.classList.add('gym-result');

        let statusHtml = '';
        if (advantage) {
            statusHtml = `<span class="result-badge result-win">Victoria Probable</span>`;
        } else {
            statusHtml = `<span class="result-badge result-neutral">Neutro / Difícil</span>`;
        }

        resultEl.innerHTML = `
            <span><strong>${leader.name}</strong> (${leader.type})</span>
            ${statusHtml}
        `;
        resultsContainer.appendChild(resultEl);
    });
};

document.getElementById('evaluate-btn').addEventListener('click', evaluateTeam);


const getStatAbbr = (name) => {
    const map = {
        'hp': 'HP',
        'attack': 'ATK',
        'defense': 'DEF',
        'special-attack': 'SATK',
        'special-defense': 'SDEF',
        'speed': 'SPD'
    };
    return map[name] || name;
}

closeBtn.onclick = () => {
    modal.classList.remove('show');
    setTimeout(() => {
        modal.style.display = "none";
    }, 300);
}

window.onclick = (event) => {
    if (event.target == modal) {
        closeBtn.onclick();
    }
}

// Search Logic
const searchInput = document.getElementById('searchInput');

searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredPokemon = allPokemonData.filter(pokemon => {
        return pokemon.name.toLowerCase().includes(searchTerm) ||
            pokemon.id.toString().includes(searchTerm);
    });
    renderPokemonList(filteredPokemon);
});

// Tab Switching
const navBtns = document.querySelectorAll('.nav-btn');
const tabContents = document.querySelectorAll('.tab-content');

navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        // Remove active class from all
        navBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));

        // Add to clicked
        btn.classList.add('active');
        const tabId = btn.getAttribute('data-tab');

        // Map tab IDs to section IDs
        let sectionId = '';
        if (tabId === 'pokedex') sectionId = 'pokedex-section';
        if (tabId === 'gyms') sectionId = 'gyms-section';
        if (tabId === 'team') sectionId = 'team-section';

        document.getElementById(sectionId).classList.add('active');
    });
});

// Initial Render
fetchPokemons();
renderTeamSlots(); // show empty slots initially
