import { createIcons, icons } from 'lucide';
import { generateRecipes } from './src/data.js';

// State
let recipes = [];
let filteredRecipes = [];
let favorites = JSON.parse(localStorage.getItem('culinara_favorites')) || [];
let currentCategory = 'All';
let searchQuery = '';
let currentView = 'home'; // 'home' or 'admin'

// DOM Elements - General
const app = document.getElementById('app');
const logoLink = document.getElementById('logoLink');
const searchBarContainer = document.getElementById('searchBarContainer');
const heroSection = document.getElementById('heroSection');

// DOM Elements - Consumer View
const consumerView = document.getElementById('consumerView');
const recipeGrid = document.getElementById('recipeGrid');
const searchInput = document.getElementById('searchInput');
const filterChips = document.querySelectorAll('.filter-chip');
const favoritesBtn = document.getElementById('favoritesBtn');

// DOM Elements - Admin View
const adminBtn = document.getElementById('adminBtn');
const adminView = document.getElementById('adminView');
const adminRecipeTableBody = document.getElementById('adminRecipeTableBody');
const totalRecipesCount = document.getElementById('totalRecipesCount');
const addRecipeBtn = document.getElementById('addRecipeBtn');
const addRecipeModal = document.getElementById('addRecipeModal');
const addRecipeForm = document.getElementById('addRecipeForm');

// DOM Elements - Recipe Modal
const modal = document.getElementById('recipeModal');
const modalBody = document.getElementById('modalBody');
const modalCloseTriggers = document.querySelectorAll('.modal-close-trigger');
const modalOverlay = document.querySelector('.modal__overlay');

// Initialize
async function init() {
  // Load recipes from localStorage or generate new ones
  const storedRecipes = localStorage.getItem('culinara_recipes');
  
  if (storedRecipes) {
    recipes = JSON.parse(storedRecipes);
    renderRecipes();
  } else {
    // Simulate API latency only for first load
    setTimeout(() => {
      recipes = generateRecipes(24);
      localStorage.setItem('culinara_recipes', JSON.stringify(recipes));
      renderRecipes();
      createIcons({ icons });
    }, 800);
  }

  filteredRecipes = [...recipes];
  
  // If we loaded from storage immediately
  if (storedRecipes) {
    renderRecipes();
  }

  setupEventListeners();
  createIcons({ icons });
  updateAdminStats();
}

// Event Listeners
function setupEventListeners() {
  // Search
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.toLowerCase();
    filterRecipes();
  });

  // Category Filters
  filterChips.forEach(chip => {
    chip.addEventListener('click', () => {
      // Update UI
      filterChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      
      // Update State
      currentCategory = chip.dataset.category;
      filterRecipes();
    });
  });

  // Navigation
  logoLink.addEventListener('click', (e) => {
    e.preventDefault();
    switchView('home');
  });

  adminBtn.addEventListener('click', () => {
    switchView('admin');
  });

  // Modal Actions
  modalCloseTriggers.forEach(btn => {
    btn.addEventListener('click', closeAllModals);
  });
  
  document.querySelectorAll('.modal__overlay').forEach(overlay => {
    overlay.addEventListener('click', closeAllModals);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeAllModals();
  });

  // Favorites Button
  favoritesBtn.addEventListener('click', () => {
    if (currentView === 'admin') switchView('home');
    
    const isShowingFavorites = favoritesBtn.classList.toggle('active');
    if (isShowingFavorites) {
        favoritesBtn.style.color = 'var(--primary)';
        // Filter to show only favorites
        filteredRecipes = recipes.filter(r => favorites.includes(r.id));
    } else {
        favoritesBtn.style.color = '';
        filterRecipes(); // Reset to current filters
    }
    renderRecipes();
  });

  // Admin Actions
  addRecipeBtn.addEventListener('click', () => {
    addRecipeModal.classList.remove('hidden');
  });

  addRecipeForm.addEventListener('submit', handleAddRecipe);
}

// View Switching
function switchView(view) {
  currentView = view;
  
  if (view === 'admin') {
    consumerView.classList.add('hidden');
    heroSection.classList.add('hidden');
    searchBarContainer.style.opacity = '0';
    searchBarContainer.style.pointerEvents = 'none';
    adminView.classList.remove('hidden');
    adminBtn.classList.add('active');
    renderAdminTable();
    updateAdminStats();
  } else {
    adminView.classList.add('hidden');
    consumerView.classList.remove('hidden');
    heroSection.classList.remove('hidden');
    searchBarContainer.style.opacity = '1';
    searchBarContainer.style.pointerEvents = 'auto';
    adminBtn.classList.remove('active');
    filterRecipes(); // Re-render grid
  }
  createIcons({ icons });
}

// Filtering Logic
function filterRecipes() {
  filteredRecipes = recipes.filter(recipe => {
    const matchesSearch = recipe.title.toLowerCase().includes(searchQuery) || 
                          recipe.ingredients.some(i => i.toLowerCase().includes(searchQuery));
    const matchesCategory = currentCategory === 'All' || recipe.category === currentCategory;
    
    return matchesSearch && matchesCategory;
  });
  renderRecipes();
}

// Rendering Consumer Grid
function renderRecipes() {
  recipeGrid.innerHTML = '';

  if (filteredRecipes.length === 0) {
    recipeGrid.innerHTML = `
      <div class="loading-state">
        <i data-lucide="search-x" style="width: 48px; height: 48px; margin-bottom: 1rem;"></i>
        <h3>No recipes found</h3>
        <p>Try adjusting your search or filters.</p>
      </div>
    `;
    createIcons({ icons });
    return;
  }

  filteredRecipes.forEach(recipe => {
    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.innerHTML = `
      <img src="${recipe.image}" alt="${recipe.title}" class="recipe-card__image" loading="lazy" />
      <div class="recipe-card__content">
        <div class="recipe-card__meta">
          <span style="color: var(--primary);">${recipe.category}</span>
          <div class="recipe-card__rating">
            <i data-lucide="star" style="width: 14px; height: 14px; fill: currentColor;"></i>
            <span>${recipe.rating}</span>
          </div>
        </div>
        <h3 class="recipe-card__title">${recipe.title}</h3>
        <div class="recipe-card__info">
          <div class="info-item">
            <i data-lucide="clock" style="width: 16px; height: 16px;"></i>
            <span>${recipe.time} min</span>
          </div>
          <div class="info-item">
            <i data-lucide="flame" style="width: 16px; height: 16px;"></i>
            <span>${recipe.calories} kcal</span>
          </div>
        </div>
      </div>
    `;
    
    card.addEventListener('click', () => openModal(recipe));
    recipeGrid.appendChild(card);
  });

  createIcons({ icons });
}

// Admin Panel Logic
function renderAdminTable() {
  adminRecipeTableBody.innerHTML = '';
  
  recipes.forEach(recipe => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div class="table-recipe-info">
          <img src="${recipe.image}" class="table-recipe-img" alt="${recipe.title}">
          <span>${recipe.title}</span>
        </div>
      </td>
      <td><span class="tag">${recipe.category}</span></td>
      <td>${recipe.time} min</td>
      <td>${recipe.rating}</td>
      <td>
        <button class="btn btn--danger delete-btn" data-id="${recipe.id}">
          <i data-lucide="trash-2" style="width: 16px; height: 16px;"></i>
        </button>
      </td>
    `;
    
    // Add delete listener
    const deleteBtn = tr.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteRecipe(recipe.id);
    });

    adminRecipeTableBody.appendChild(tr);
  });
  
  createIcons({ icons });
}

function updateAdminStats() {
  totalRecipesCount.textContent = recipes.length;
}

function handleAddRecipe(e) {
  e.preventDefault();
  
  const title = document.getElementById('recipeTitle').value;
  const category = document.getElementById('recipeCategory').value;
  const time = parseInt(document.getElementById('recipeTime').value);
  const image = document.getElementById('recipeImage').value;
  const ingredientsRaw = document.getElementById('recipeIngredients').value;
  const instructionsRaw = document.getElementById('recipeInstructions').value;

  const newRecipe = {
    id: crypto.randomUUID(),
    title,
    category,
    time,
    image,
    ingredients: ingredientsRaw.split(',').map(i => i.trim()).filter(i => i),
    instructions: instructionsRaw.split('\n').map(i => i.trim()).filter(i => i),
    rating: 0,
    reviews: 0,
    calories: Math.floor(Math.random() * 500) + 200, // Mock calories
    difficulty: 'Medium',
    chef: 'You',
    description: 'A delicious homemade recipe.'
  };

  recipes.unshift(newRecipe); // Add to beginning
  saveRecipes();
  
  // Reset & Close
  addRecipeForm.reset();
  closeAllModals();
  
  // Refresh View
  renderAdminTable();
  updateAdminStats();
}

function deleteRecipe(id) {
  if (confirm('Are you sure you want to delete this recipe?')) {
    recipes = recipes.filter(r => r.id !== id);
    saveRecipes();
    renderAdminTable();
    updateAdminStats();
  }
}

function saveRecipes() {
  localStorage.setItem('culinara_recipes', JSON.stringify(recipes));
  filteredRecipes = [...recipes]; // Update filtered list too
}

// Modal Logic
function openModal(recipe) {
  const isFav = favorites.includes(recipe.id);
  
  modalBody.innerHTML = `
    <div class="modal-hero">
      <img src="${recipe.image}" alt="${recipe.title}" />
      <button class="btn btn--icon" id="modalFavBtn" style="position: absolute; bottom: 1rem; right: 1rem; background: white; box-shadow: var(--shadow-md);">
        <i data-lucide="heart" style="${isFav ? 'fill: var(--primary); color: var(--primary);' : ''}"></i>
        <span>${isFav ? 'Saved' : 'Save Recipe'}</span>
      </button>
    </div>
    
    <div class="modal-body">
      <div class="modal-header">
        <div class="modal-tags">
          <span class="tag">${recipe.difficulty}</span>
          <span class="tag">${recipe.category}</span>
        </div>
        <h2 class="modal-title">${recipe.title}</h2>
        <p style="color: var(--text-muted);">By Chef ${recipe.chef}</p>
      </div>

      <div class="modal-grid">
        <div>
          <h3 class="section-title">
            <i data-lucide="utensils" style="width: 20px; height: 20px; color: var(--primary);"></i>
            Ingredients
          </h3>
          <ul class="ingredient-list">
            ${recipe.ingredients.map(ing => `
              <li>
                <i data-lucide="check" style="width: 16px; height: 16px; color: var(--secondary); margin-top: 4px;"></i>
                <span>${ing}</span>
              </li>
            `).join('')}
          </ul>
        </div>

        <div>
          <h3 class="section-title">
            <i data-lucide="chef-hat" style="width: 20px; height: 20px; color: var(--primary);"></i>
            Instructions
          </h3>
          <ol class="instruction-list">
            ${recipe.instructions.map(step => `<li>${step}</li>`).join('')}
          </ol>
        </div>
      </div>
    </div>
  `;

  // Setup Modal Favorite Button
  const modalFavBtn = document.getElementById('modalFavBtn');
  modalFavBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFavorite(recipe.id);
    const newIsFav = favorites.includes(recipe.id);
    
    const icon = modalFavBtn.querySelector('svg'); 
    const span = modalFavBtn.querySelector('span');
    
    if (newIsFav) {
      icon.style.fill = 'var(--primary)';
      icon.style.color = 'var(--primary)';
      span.textContent = 'Saved';
    } else {
      icon.style.fill = 'none';
      icon.style.color = 'currentColor';
      span.textContent = 'Save Recipe';
    }
  });

  createIcons({ icons });
  modal.classList.remove('hidden');
  document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function closeAllModals() {
  modal.classList.add('hidden');
  addRecipeModal.classList.add('hidden');
  document.body.style.overflow = '';
}

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(favId => favId !== id);
  } else {
    favorites.push(id);
  }
  localStorage.setItem('culinara_favorites', JSON.stringify(favorites));
}

// Start
init();
