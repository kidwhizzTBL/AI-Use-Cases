// Global data store
let appData = null;
let currentRoute = '';
let currentTheme = 'light';

// Initialize app
document.addEventListener('DOMContentLoaded', async () => {
    // Load data
    await loadData();
    
    // Initialize theme
    initializeTheme();
    
    // Initialize router
    initializeRouter();
    
    // Hide loading screen
    document.querySelector('.loading-screen').classList.add('hidden');
    
    // Handle initial route
    handleRoute();
});

// Load JSON data
async function loadData() {
    try {
        const response = await fetch('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/cd9a8a8c88ab83dec364bac6b70715d9/f21d4a17-0e66-4c33-ae91-8c7faba2b9f7/5a4d8a30.json');
        appData = await response.json();
    } catch (error) {
        console.error('Error loading data:', error);
        // Fallback data structure
        appData = {
            title: "Enterprise AI Agent Use Cases",
            subtitle: "Comprehensive collection of AI agent implementations for enterprise environments",
            author: "Aamir Khan - Head of Enterprise and Data Architecture",
            total_use_cases: 0,
            categories: {}
        };
    }
}

// Theme management
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
}

function setTheme(theme) {
    currentTheme = theme;
    document.documentElement.setAttribute('data-color-scheme', theme);
    localStorage.setItem('theme', theme);
}

function toggleTheme() {
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    
    // Update all theme toggle buttons
    const toggleButtons = document.querySelectorAll('.theme-toggle');
    toggleButtons.forEach(button => {
        button.innerHTML = `${newTheme === 'light' ? '🌙' : '☀️'} ${newTheme === 'light' ? 'Dark' : 'Light'}`;
    });
}

// Router
function initializeRouter() {
    window.addEventListener('hashchange', handleRoute);
    window.addEventListener('popstate', handleRoute);
}

function handleRoute() {
    const hash = window.location.hash || '#/';
    const [, path, param] = hash.split('/');
    
    currentRoute = path || '';
    
    switch (currentRoute) {
        case '':
            renderHome();
            break;
        case 'category':
            renderCategory(param);
            break;
        case 'usecase':
            renderUseCase(param);
            break;
        default:
            renderHome();
    }
    
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigate(path) {
    window.location.hash = path;
}

// Render functions
function renderHome() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        <header class="header">
            <div class="header-content">
                <div class="header-title">
                    <span>🤖</span>
                    Enterprise AI Agents
                </div>
                <button class="theme-toggle" onclick="toggleTheme()">
                    ${currentTheme === 'light' ? '🌙' : '☀️'} ${currentTheme === 'light' ? 'Dark' : 'Light'}
                </button>
            </div>
        </header>
        
        <main>
            <section class="hero">
                <div class="hero-content">
                    <h1>${appData.title}</h1>
                    <p>${appData.subtitle}</p>
                    <div class="hero-author">By ${appData.author}</div>
                    <div class="use-case-count">
                        ${appData.total_use_cases}+ AI Use Cases
                    </div>
                </div>
            </section>
            
            <section class="category-grid">
                ${renderCategoryGrid()}
            </section>
        </main>
    `;
}

function renderCategoryGrid() {
    if (!appData.categories) return '';
    
    return Object.entries(appData.categories).map(([key, category]) => `
        <div class="category-card" onclick="navigate('#/category/${key}')">
            <div class="category-icon">${category.icon}</div>
            <div class="category-name">${category.name || key}</div>
            <div class="category-count">${category.count} use cases</div>
            <div class="category-description">${category.description || ''}</div>
        </div>
    `).join('');
}

function renderCategory(categoryKey) {
    const category = appData.categories[categoryKey];
    if (!category) {
        renderHome();
        return;
    }
    
    const app = document.getElementById('app');
    
    app.innerHTML = `
        <header class="header">
            <div class="header-content">
                <button class="back-button" onclick="navigate('#/')">
                    ← Back to Home
                </button>
                <div class="header-title">
                    <span>${category.icon}</span>
                    ${category.name || categoryKey} (${category.count})
                </div>
                <button class="theme-toggle" onclick="toggleTheme()">
                    ${currentTheme === 'light' ? '🌙' : '☀️'} ${currentTheme === 'light' ? 'Dark' : 'Light'}
                </button>
            </div>
        </header>
        
        <main>
            <div class="search-container">
                <input 
                    type="text" 
                    class="search-input" 
                    placeholder="Search use cases..." 
                    oninput="filterUseCases(this.value, '${categoryKey}')"
                    id="searchInput"
                >
            </div>
            
            <div class="use-case-grid" id="useCaseGrid">
                ${renderUseCaseGrid(category.use_cases)}
            </div>
        </main>
    `;
}

function renderUseCaseGrid(useCases) {
    if (!useCases || useCases.length === 0) {
        return '<p style="text-align: center; color: var(--apple-text-secondary); padding: 40px;">No use cases found.</p>';
    }
    
    return useCases.map(useCase => `
        <div class="use-case-card" onclick="navigate('#/usecase/${useCase.id}')">
            <div class="use-case-title">${useCase.name}</div>
            <div class="use-case-description">${truncateText(useCase.description, 120)}</div>
            <div class="use-case-tags">
                <span class="tag tag--difficulty">${useCase.difficulty_level}</span>
                ${useCase.enterprise_ready ? '<span class="tag tag--enterprise">Enterprise Ready</span>' : ''}
                <span class="tag">${useCase.category}</span>
            </div>
        </div>
    `).join('');
}

function renderUseCase(useCaseId) {
    const useCase = findUseCaseById(useCaseId);
    if (!useCase) {
        renderHome();
        return;
    }
    
    const category = appData.categories[useCase.category];
    const categoryUseCases = category.use_cases;
    const currentIndex = categoryUseCases.findIndex(uc => uc.id === useCaseId);
    const prevUseCase = currentIndex > 0 ? categoryUseCases[currentIndex - 1] : null;
    const nextUseCase = currentIndex < categoryUseCases.length - 1 ? categoryUseCases[currentIndex + 1] : null;
    
    const app = document.getElementById('app');
    
    app.innerHTML = `
        <header class="header">
            <div class="header-content">
                <button class="back-button" onclick="navigate('#/category/${useCase.category}')">
                    ← Back to ${category.name || useCase.category}
                </button>
                <div class="header-title">
                    Use Case Detail
                </div>
                <button class="theme-toggle" onclick="toggleTheme()">
                    ${currentTheme === 'light' ? '🌙' : '☀️'} ${currentTheme === 'light' ? 'Dark' : 'Light'}
                </button>
            </div>
        </header>
        
        <main class="use-case-detail">
            <div class="breadcrumb">
                <span onclick="navigate('#/')" style="cursor: pointer; color: var(--apple-primary);">Home</span>
                <span>›</span>
                <span onclick="navigate('#/category/${useCase.category}')" style="cursor: pointer; color: var(--apple-primary);">${category.name || useCase.category}</span>
                <span>›</span>
                <span>${useCase.name}</span>
            </div>
            
            <div class="use-case-header">
                <h1>${useCase.name}</h1>
                <div class="use-case-badges">
                    <div class="badge badge--category">
                        <span>${category.icon}</span>
                        ${category.name || useCase.category}
                    </div>
                    <div class="badge badge--difficulty">${useCase.difficulty_level}</div>
                    ${useCase.enterprise_ready ? '<div class="badge badge--enterprise">Enterprise Ready</div>' : ''}
                </div>
            </div>
            
            <div class="use-case-content">
                <div class="overview-section">
                    <h2>Overview</h2>
                    <div class="overview-description">${useCase.description}</div>
                    <div class="overview-stats">
                        <div class="stat">
                            <div class="stat-value">${useCase.estimated_roi}</div>
                            <div class="stat-label">Estimated ROI</div>
                        </div>
                        <div class="stat">
                            <div class="stat-value">${useCase.deployment_time}</div>
                            <div class="stat-label">Deployment Time</div>
                        </div>
                    </div>
                </div>
                
                <div class="details-section">
                    <div class="accordion">
                        <div class="accordion-item">
                            <button class="accordion-header" onclick="toggleAccordion(this)">
                                Benefits
                                <span class="accordion-icon">+</span>
                            </button>
                            <div class="accordion-content" style="display: none;">
                                <ul>
                                    ${useCase.benefits.map(benefit => `<li>${benefit}</li>`).join('')}
                                </ul>
                            </div>
                        </div>
                        
                        <div class="accordion-item">
                            <button class="accordion-header" onclick="toggleAccordion(this)">
                                Key Features
                                <span class="accordion-icon">+</span>
                            </button>
                            <div class="accordion-content" style="display: none;">
                                <ul>
                                    ${useCase.key_features.map(feature => `<li>${feature}</li>`).join('')}
                                </ul>
                            </div>
                        </div>
                        
                        <div class="accordion-item">
                            <button class="accordion-header" onclick="toggleAccordion(this)">
                                Implementation Steps
                                <span class="accordion-icon">+</span>
                            </button>
                            <div class="accordion-content" style="display: none;">
                                <ul>
                                    ${useCase.implementation_details.map(detail => `<li>${detail}</li>`).join('')}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="navigation-buttons">
                ${prevUseCase ? `<button class="nav-button" onclick="navigate('#/usecase/${prevUseCase.id}')">← Previous: ${truncateText(prevUseCase.name, 20)}</button>` : '<div></div>'}
                ${nextUseCase ? `<button class="nav-button" onclick="navigate('#/usecase/${nextUseCase.id}')">Next: ${truncateText(nextUseCase.name, 20)} →</button>` : '<div></div>'}
            </div>
            
            <div class="cta-section">
                <h3>Ready to Implement?</h3>
                <p>This AI agent use case can transform your enterprise operations. Contact our team to get started.</p>
                <button class="cta-button" onclick="navigate('#/')">Explore More Use Cases</button>
            </div>
        </main>
    `;
}

// Utility functions
function findUseCaseById(id) {
    for (const categoryKey in appData.categories) {
        const category = appData.categories[categoryKey];
        const useCase = category.use_cases.find(uc => uc.id === id);
        if (useCase) return useCase;
    }
    return null;
}

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Search functionality
function filterUseCases(query, categoryKey) {
    const category = appData.categories[categoryKey];
    if (!category) return;
    
    const filteredUseCases = category.use_cases.filter(useCase => 
        useCase.name.toLowerCase().includes(query.toLowerCase()) ||
        useCase.description.toLowerCase().includes(query.toLowerCase()) ||
        useCase.category.toLowerCase().includes(query.toLowerCase())
    );
    
    const grid = document.getElementById('useCaseGrid');
    if (grid) {
        grid.innerHTML = renderUseCaseGrid(filteredUseCases);
    }
}

// Accordion functionality
function toggleAccordion(button) {
    const content = button.nextElementSibling;
    const icon = button.querySelector('.accordion-icon');
    const isOpen = content.style.display === 'block';
    
    if (isOpen) {
        content.style.display = 'none';
        icon.textContent = '+';
    } else {
        content.style.display = 'block';
        icon.textContent = '−';
    }
}

// Animation helpers
function fadeIn(element) {
    element.style.opacity = '0';
    element.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        element.style.transition = 'all 0.3s ease';
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
    }, 10);
}

function fadeOut(element, callback) {
    element.style.transition = 'all 0.3s ease';
    element.style.opacity = '0';
    element.style.transform = 'translateY(-20px)';
    
    setTimeout(() => {
        if (callback) callback();
    }, 300);
}

// Error handling
window.addEventListener('error', (event) => {
    console.error('Application error:', event.error);
});

// Keyboard navigation
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        // Go back on escape
        if (currentRoute === 'usecase') {
            window.history.back();
        } else if (currentRoute === 'category') {
            navigate('#/');
        }
    }
});

// Mobile optimizations
let touchStartX = 0;
let touchStartY = 0;

document.addEventListener('touchstart', (event) => {
    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
});

document.addEventListener('touchend', (event) => {
    const touchEndX = event.changedTouches[0].clientX;
    const touchEndY = event.changedTouches[0].clientY;
    
    const deltaX = touchEndX - touchStartX;
    const deltaY = touchEndY - touchStartY;
    
    // Swipe right to go back
    if (Math.abs(deltaX) > Math.abs(deltaY) && deltaX > 50) {
        if (currentRoute === 'usecase' || currentRoute === 'category') {
            window.history.back();
        }
    }
});

// Performance optimizations
function preloadImages() {
    // Preload any images that might be needed
    const images = document.querySelectorAll('img[data-src]');
    const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.removeAttribute('data-src');
                imageObserver.unobserve(img);
            }
        });
    });
    
    images.forEach(img => imageObserver.observe(img));
}

// Initialize performance optimizations
document.addEventListener('DOMContentLoaded', () => {
    preloadImages();
});

// Service Worker registration (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Service worker would go here for offline functionality
    });
}

// Analytics tracking (placeholder)
function trackPageView(page) {
    console.log('Page view:', page);
    // Analytics implementation would go here
}

// Track route changes
window.addEventListener('hashchange', () => {
    trackPageView(window.location.hash);
});

// Export functions for testing
window.appFunctions = {
    loadData,
    setTheme,
    navigate,
    findUseCaseById,
    filterUseCases,
    toggleAccordion,
    toggleTheme
};