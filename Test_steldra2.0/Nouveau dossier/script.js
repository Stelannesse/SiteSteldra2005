// Gestion de la bibliothèque de mangas avec sauvegarde automatique

class MangaLibrary {
    constructor() {
        this.mangas = this.loadMangas();
        this.currentCategory = 'all';
        this.searchQuery = '';
        this.init();
    }

    init() {
        const form = document.getElementById('addMangaForm');
        const addSection = document.getElementById('addMangaSection');
        const typeSelector = document.getElementById('typeSelector');
        const formElement = document.getElementById('addMangaForm');
        const addSectionTitle = document.getElementById('addSectionTitle');
        
        form.addEventListener('submit', (e) => this.handleAddManga(e));
        
        // Bouton ajouter dans la navbar
        document.getElementById('addMangaBtn').addEventListener('click', () => {
            addSection.classList.remove('hidden');
            typeSelector.classList.remove('hidden');
            formElement.classList.add('hidden');
        });
        
        // Sélection du type
        document.querySelectorAll('.type-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const selectedType = e.target.closest('.type-btn').dataset.type;
                const typeNames = {
                    'manga': 'Manga',
                    'manhwa': 'Manhwa',
                    'kdrama': 'K-drama',
                    'film': 'Film',
                    'serie': 'Série'
                };
                
                // Masquer le sélecteur et afficher le formulaire
                typeSelector.classList.add('hidden');
                formElement.classList.remove('hidden');
                
                // Pré-remplir la catégorie et mettre à jour le titre
                document.getElementById('mangaCategory').value = selectedType;
                addSectionTitle.textContent = `Ajouter un ${typeNames[selectedType]}`;
            });
        });
        
        // Bouton annuler
        document.getElementById('cancelBtn').addEventListener('click', () => {
            addSection.classList.add('hidden');
            typeSelector.classList.remove('hidden');
            formElement.classList.add('hidden');
            form.reset();
        });
        
        // Catégories
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentCategory = e.target.dataset.category;
                this.renderMangas();
            });
        });
        
        // Recherche
        const searchInput = document.getElementById('searchInput');
        const searchBtn = document.getElementById('searchBtn');
        
        searchInput.addEventListener('input', () => {
            this.searchQuery = searchInput.value.toLowerCase();
            this.renderMangas();
        });
        
        searchBtn.addEventListener('click', () => {
            this.searchQuery = searchInput.value.toLowerCase();
            this.renderMangas();
        });
        
        this.renderMangas();
    }

    loadMangas() {
        const saved = localStorage.getItem('mangaLibrary');
        return saved ? JSON.parse(saved) : [];
    }

    saveMangas() {
        localStorage.setItem('mangaLibrary', JSON.stringify(this.mangas));
    }

    handleAddManga(e) {
        e.preventDefault();
        
        const title = document.getElementById('mangaTitle').value.trim();
        const category = document.getElementById('mangaCategory').value;
        const image = document.getElementById('mangaImage').value.trim();
        const totalTomes = parseInt(document.getElementById('mangaTotalTomes').value);
        const ownedTomes = parseInt(document.getElementById('mangaOwnedTomes').value);

        if (!title || !category || totalTomes < 1) {
            alert('Veuillez remplir tous les champs correctement.');
            return;
        }

        if (ownedTomes > totalTomes) {
            alert('Le nombre de tomes possédés ne peut pas être supérieur au nombre total de tomes.');
            return;
        }

        const manga = {
            id: Date.now(),
            title: title,
            category: category,
            image: image || null,
            totalTomes: totalTomes,
            ownedTomes: ownedTomes || 0
        };

        this.mangas.push(manga);
        this.saveMangas();
        
        // Fermer le formulaire et réinitialiser
        const addSection = document.getElementById('addMangaSection');
        const typeSelector = document.getElementById('typeSelector');
        const formElement = document.getElementById('addMangaForm');
        
        addSection.classList.add('hidden');
        typeSelector.classList.remove('hidden');
        formElement.classList.add('hidden');
        e.target.reset();
        
        // Afficher la catégorie correspondante
        this.currentCategory = category;
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        const categoryBtn = document.querySelector(`[data-category="${category}"]`);
        if (categoryBtn) {
            categoryBtn.classList.add('active');
        }
        
        this.renderMangas();
    }

    getFilteredMangas() {
        let filtered = this.mangas;
        
        // Filtrer par catégorie
        if (this.currentCategory !== 'all') {
            filtered = filtered.filter(m => m.category === this.currentCategory);
        }
        
        // Filtrer par recherche
        if (this.searchQuery) {
            filtered = filtered.filter(m => 
                m.title.toLowerCase().includes(this.searchQuery)
            );
        }
        
        return filtered;
    }

    addTome(mangaId) {
        const manga = this.mangas.find(m => m.id === mangaId);
        if (manga && manga.ownedTomes < manga.totalTomes) {
            manga.ownedTomes++;
            this.saveMangas();
            this.renderMangas();
        }
    }

    addTotalTome(mangaId) {
        const manga = this.mangas.find(m => m.id === mangaId);
        if (manga) {
            manga.totalTomes++;
            this.saveMangas();
            this.renderMangas();
        }
    }

    removeTome(mangaId) {
        const manga = this.mangas.find(m => m.id === mangaId);
        if (manga && manga.ownedTomes > 0) {
            manga.ownedTomes--;
            this.saveMangas();
            this.renderMangas();
        }
    }

    deleteManga(mangaId) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce manga de votre bibliothèque ?')) {
            this.mangas = this.mangas.filter(m => m.id !== mangaId);
            this.saveMangas();
            this.renderMangas();
        }
    }

    renderMangas() {
        const grid = document.getElementById('mangasGrid');
        const emptyState = document.getElementById('emptyState');
        const filteredMangas = this.getFilteredMangas();

        if (filteredMangas.length === 0) {
            grid.classList.add('hidden');
            emptyState.classList.remove('hidden');
            return;
        }

        grid.classList.remove('hidden');
        emptyState.classList.add('hidden');
        grid.innerHTML = '';

        filteredMangas.forEach(manga => {
            const card = this.createMangaCard(manga);
            grid.appendChild(card);
        });
    }

    createMangaCard(manga) {
        const card = document.createElement('div');
        card.className = 'card';

        const imageDiv = document.createElement('div');
        imageDiv.className = 'card-image';
        
        if (manga.image) {
            const img = document.createElement('img');
            img.src = manga.image;
            img.alt = manga.title;
            img.className = 'poster';
            img.onerror = () => {
                imageDiv.innerHTML = '<div class="no-image">📚</div>';
            };
            imageDiv.appendChild(img);
        } else {
            imageDiv.innerHTML = '<div class="no-image">📚</div>';
        }

        const info = document.createElement('div');
        info.className = 'card-info';

        const title = document.createElement('h2');
        const categoryNames = {
            'manga': 'Manga',
            'manhwa': 'Manhwa',
            'kdrama': 'K-drama',
            'film': 'Film',
            'serie': 'Série'
        };
        const categoryDisplay = categoryNames[manga.category] || manga.category;
        title.innerHTML = `${manga.title} <small>(${categoryDisplay})</small>`;

        const tomes = document.createElement('div');
        tomes.className = 'card-tomes';
        tomes.innerHTML = `
            <div class="tomes-row">
                <span>Possédés: <strong>${manga.ownedTomes}</strong></span>
                <span>Total: <strong>${manga.totalTomes}</strong></span>
            </div>
        `;

        const actions = document.createElement('div');
        actions.className = 'card-actions';

        const removeBtn = document.createElement('button');
        removeBtn.className = 'card-btn card-btn-remove';
        removeBtn.textContent = '-';
        removeBtn.disabled = manga.ownedTomes <= 0;
        removeBtn.title = 'Enlever un tome possédé';
        removeBtn.addEventListener('click', () => this.removeTome(manga.id));

        const addBtn = document.createElement('button');
        addBtn.className = 'card-btn card-btn-add';
        addBtn.textContent = '+';
        addBtn.disabled = manga.ownedTomes >= manga.totalTomes;
        addBtn.title = 'Ajouter un tome possédé';
        addBtn.addEventListener('click', () => this.addTome(manga.id));

        const addTotalBtn = document.createElement('button');
        addTotalBtn.className = 'card-btn card-btn-total';
        addTotalBtn.textContent = '📖 +';
        addTotalBtn.title = 'Ajouter un tome au total';
        addTotalBtn.addEventListener('click', () => this.addTotalTome(manga.id));

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'card-btn card-btn-delete';
        deleteBtn.textContent = '🗑️';
        deleteBtn.title = 'Supprimer';
        deleteBtn.addEventListener('click', () => this.deleteManga(manga.id));

        actions.appendChild(removeBtn);
        actions.appendChild(addBtn);
        actions.appendChild(addTotalBtn);
        actions.appendChild(deleteBtn);

        info.appendChild(title);
        info.appendChild(tomes);
        info.appendChild(actions);

        card.appendChild(imageDiv);
        card.appendChild(info);

        return card;
    }
}

// Initialiser l'application au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    new MangaLibrary();
});
