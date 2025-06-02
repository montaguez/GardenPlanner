class GardenPlanner {
    constructor() {
        this.garden = Array(8).fill().map(() => Array(10).fill(null));
        this.plants = [
            {
                name: 'Tomato',
                type: 'vegetable',
                season: 'spring',
                spacing: 2,
                days: 70,
                color: '#ff6b6b'
            },
            {
                name: 'Lettuce',
                type: 'leafy',
                season: 'cool',
                spacing: 1,
                days: 45,
                color: '#51cf66'
            },
            {
                name: 'Carrot',
                type: 'root',
                season: 'cool',
                spacing: 1,
                days: 60,
                color: '#ff8c42'
            },
            {
                name: 'Bell Pepper',
                type: 'vegetable',
                season: 'warm',
                spacing: 2,
                days: 80,
                color: '#ffd43b'
            },
            {
                name: 'Spinach',
                type: 'leafy',
                season: 'cool',
                spacing: 1,
                days: 40,
                color: '#40c057'
            },
            {
                name: 'Cucumber',
                type: 'vine',
                season: 'warm',
                spacing: 3,
                days: 55,
                color: '#37b24d'
            },
            {
                name: 'Radish',
                type: 'root',
                season: 'cool',
                spacing: 1,
                days: 25,
                color: '#e03131'
            },
            {
                name: 'Basil',
                type: 'herb',
                season: 'warm',
                spacing: 1,
                days: 60,
                color: '#51cf66'
            },
            {
                name: 'Onion',
                type: 'bulb',
                season: 'cool',
                spacing: 1,
                days: 90,
                color: '#f59f00'
            },
            {
                name: 'Zucchini',
                type: 'squash',
                season: 'warm',
                spacing: 4,
                days: 50,
                color: '#74c0fc'
            }
        ];

        this.init();
    }

    init() {
        this.createGardenGrid();
        this.populatePlantList();
        this.setupTabNavigation();
        this.setupDragAndDrop();
    }

    createGardenGrid() {
        const gridContainer = document.getElementById('garden-grid');
        gridContainer.innerHTML = '';

        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 10; col++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                gridContainer.appendChild(cell);
            }
        }
    }

    populatePlantList() {
        const plantList = document.getElementById('plant-list');
        plantList.innerHTML = '';

        this.plants.forEach(plant => {
            const plantItem = document.createElement('div');
            plantItem.className = 'plant-item';
            plantItem.draggable = true;
            plantItem.dataset.plant = JSON.stringify(plant);

            plantItem.innerHTML = `
                <div class="plant-name" style="color: ${plant.color}">${plant.name}</div>
                <div class="plant-info">${plant.days} days • ${plant.season} • ${plant.type}</div>
            `;

            plantList.appendChild(plantItem);
        });
    }

    setupTabNavigation() {
        const tabs = document.querySelectorAll('.tab-btn');
        const views = document.querySelectorAll('.view');

        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                views.forEach(v => v.classList.remove('active'));

                tab.classList.add('active');
                const viewId = tab.id.replace('-tab', '-view');
                document.getElementById(viewId).classList.add('active');
            });
        });
    }

    setupDragAndDrop() {
        const plantItems = document.querySelectorAll('.plant-item');
        const gridCells = document.querySelectorAll('.grid-cell');

        plantItems.forEach(item => {
            item.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', item.dataset.plant);
                item.classList.add('dragging');
            });

            item.addEventListener('dragend', () => {
                item.classList.remove('dragging');
            });
        });

        gridCells.forEach(cell => {
            cell.addEventListener('dragover', (e) => {
                e.preventDefault();
                cell.style.background = '#c8e6c9';
            });

            cell.addEventListener('dragleave', () => {
                cell.style.background = '';
            });

            cell.addEventListener('drop', (e) => {
                e.preventDefault();
                const plantData = JSON.parse(e.dataTransfer.getData('text/plain'));
                this.plantInCell(cell, plantData);
                cell.style.background = '';
            });
        });
    }

    plantInCell(cell, plant) {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);

        this.garden[row][col] = plant;
        cell.classList.add('planted');
        cell.innerHTML = `<span style="color: ${plant.color}">${plant.name.charAt(0)}</span>`;
        cell.title = `${plant.name} - ${plant.days} days`;
    }

    generatePlantingSchedule() {
        const schedule = [];
        const today = new Date();

        this.plants.forEach(plant => {
            const plantingDate = this.calculatePlantingDate(plant, today);
            const harvestDate = new Date(plantingDate);
            harvestDate.setDate(harvestDate.getDate() + plant.days);

            schedule.push({
                plant: plant.name,
                plantDate: plantingDate.toLocaleDateString(),
                harvestDate: harvestDate.toLocaleDateString(),
                season: plant.season
            });
        });

        return schedule.sort((a, b) => new Date(a.plantDate) - new Date(b.plantDate));
    }

    calculatePlantingDate(plant, baseDate) {
        const seasonOffsets = {
            'spring': 30,
            'cool': 0,
            'warm': 60
        };

        const plantDate = new Date(baseDate);
        plantDate.setDate(plantDate.getDate() + (seasonOffsets[plant.season] || 0));
        return plantDate;
    }

    renderSchedule() {
        const scheduleContent = document.getElementById('schedule-content');
        const schedule = this.generatePlantingSchedule();

        scheduleContent.innerHTML = `
            <div class="schedule-table">
                <div class="schedule-header">
                    <div>Plant</div>
                    <div>Plant Date</div>
                    <div>Harvest Date</div>
                    <div>Season</div>
                </div>
                ${schedule.map(item => `
                    <div class="schedule-row">
                        <div class="plant-name">${item.plant}</div>
                        <div>${item.plantDate}</div>
                        <div>${item.harvestDate}</div>
                        <div class="season-${item.season}">${item.season}</div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    initializeNotes() {
        const notesContent = document.getElementById('notes-content');
        notesContent.innerHTML = `
            <div class="notes-section">
                <div class="add-note">
                    <textarea id="note-input" placeholder="Add a garden note..." rows="3"></textarea>
                    <button id="add-note-btn" class="btn-primary">Add Note</button>
                </div>
                <div id="notes-list">
                    <!-- Notes will appear here -->
                </div>
            </div>
        `;

        this.loadNotes();
        this.setupNoteHandlers();
    }

    setupNoteHandlers() {
        const addBtn = document.getElementById('add-note-btn');
        const noteInput = document.getElementById('note-input');

        addBtn.addEventListener('click', () => {
            const noteText = noteInput.value.trim();
            if (noteText) {
                this.addNote(noteText);
                noteInput.value = '';
            }
        });

        noteInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && e.ctrlKey) {
                addBtn.click();
            }
        });
    }

    addNote(text) {
        const notes = this.getNotes();
        const newNote = {
            id: Date.now(),
            text: text,
            date: new Date().toLocaleDateString(),
            timestamp: new Date().toLocaleTimeString()
        };

        notes.unshift(newNote);
        this.saveNotes(notes);
        this.renderNotes();
    }

    getNotes() {
        return JSON.parse(localStorage.getItem('garden-notes') || '[]');
    }

    saveNotes(notes) {
        localStorage.setItem('garden-notes', JSON.stringify(notes));
    }

    loadNotes() {
        this.renderNotes();
    }

    renderNotes() {
        const notesList = document.getElementById('notes-list');
        const notes = this.getNotes();

        if (notes.length === 0) {
            notesList.innerHTML = '<p class="no-notes">No garden notes yet. Start tracking your progress!</p>';
            return;
        }

        notesList.innerHTML = notes.map(note => `
            <div class="note-item" data-id="${note.id}">
                <div class="note-content">${note.text}</div>
                <div class="note-meta">
                    <span class="note-date">${note.date} at ${note.timestamp}</span>
                    <button class="delete-note" onclick="planner.deleteNote(${note.id})">×</button>
                </div>
            </div>
        `).join('');
    }

    deleteNote(id) {
        const notes = this.getNotes().filter(note => note.id !== id);
        this.saveNotes(notes);
        this.renderNotes();
    }
}

let planner;

document.addEventListener('DOMContentLoaded', () => {
    planner = new GardenPlanner();

    // Render schedule when tab is clicked
    document.getElementById('schedule-tab').addEventListener('click', () => {
        planner.renderSchedule();
    });

    // Initialize notes when tab is clicked
    document.getElementById('notes-tab').addEventListener('click', () => {
        planner.initializeNotes();
    });
});