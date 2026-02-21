// DOM Elements
const elements = {
    // Inputs
    mainPrompt: document.getElementById('main-prompt'),
    imageUpload: document.getElementById('image-upload'),
    fileNameDisplay: document.getElementById('file-name'),
    startEditBtn: document.getElementById('start-edit-btn'),

    // Editor Sections
    editorSection: document.getElementById('editor'),

    // Sidebar Controls
    editTitle: document.getElementById('edit-title'),
    editSubtitle: document.getElementById('edit-subtitle'),
    editBody: document.getElementById('edit-body'),
    themeBtns: document.querySelectorAll('.theme-btn'),
    layoutBtns: document.querySelectorAll('.layout-btn'),
    downloadBtn: document.getElementById('download-btn'),

    // Poster Canvas Components
    posterCanvas: document.getElementById('poster-canvas'),
    posterBgImg: document.getElementById('poster-bg-image'),
    posterPlaceholder: document.getElementById('poster-placeholder'),
    posterTitle: document.getElementById('poster-title'),
    posterSubtitle: document.getElementById('poster-subtitle'),
    // Gallery
    galleryGrid: document.getElementById('gallery-grid'),
    clearGalleryBtn: document.getElementById('clear-gallery-btn')
};

// Application State
let posterState = {
    imageUrl: null,
    theme: 'cyberpunk', // default
    layout: 'split',    // default
    gallery: []         // saved history
};

// Initialize
function init() {
    loadGallery();
    setupScrollAnimations();
    setupEventListeners();
}

// 1. SCROLL ANIMATIONS USING INTERSECTION OBSERVER
function setupScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Add class to trigger CSS transition
                // Since hero is essentially visible on load, trigger it.
                // For nested elements (like fade-in-up inside hero), we trigger them if parent intersects
                const childAnimates = entry.target.querySelectorAll('.fade-in-up, .fade-in-left, .fade-in-right');

                if (entry.target.classList.contains('scroll-animate')) {
                    entry.target.classList.add('is-visible');
                }

                childAnimates.forEach(el => el.classList.add('is-visible'));

                // Stop observing once animated
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const targetElements = document.querySelectorAll('.scroll-animate');
    targetElements.forEach(el => observer.observe(el));

    // Force immediate trigger for hero on load to avoid bugs if API is slow
    setTimeout(() => {
        document.querySelector('.hero').classList.add('is-visible');
        document.querySelector('.hero-content').classList.add('is-visible');
    }, 100);
}

// 2. EVENT LISTENERS SETUP
function setupEventListeners() {
    // File Upload Handler
    elements.imageUpload.addEventListener('change', handleImageUpload);

    // Generate & Edit Button
    elements.startEditBtn.addEventListener('click', startEditorMode);

    // Live Text Editing
    elements.editTitle.addEventListener('input', (e) => syncText(e.target.value, elements.posterTitle));
    elements.editSubtitle.addEventListener('input', (e) => syncText(e.target.value, elements.posterSubtitle));
    elements.editBody.addEventListener('input', (e) => syncText(e.target.value, elements.posterBody));

    // Theme Switchers
    elements.themeBtns.forEach(btn => {
        btn.addEventListener('click', (e) => changeTheme(e.target.dataset.theme));
    });

    // Layout Switchers
    elements.layoutBtns.forEach(btn => {
        btn.addEventListener('click', (e) => changeLayout(e.target.dataset.layout));
    });

    // Download Logic
    elements.downloadBtn.addEventListener('click', downloadPoster);

    // Gallery Logic
    if (elements.clearGalleryBtn) {
        elements.clearGalleryBtn.addEventListener('click', clearGallery);
    }
}

// 3. GALLERY LOGIC
function loadGallery() {
    const saved = localStorage.getItem('lumina_gallery');
    if (saved) {
        try {
            posterState.gallery = JSON.parse(saved);
        } catch (e) {
            console.error("Failed to parse gallery history", e);
            posterState.gallery = [];
        }
    }
    renderGallery();
}

function saveToGallery(base64Image) {
    // Save new item at the beginning
    const newItem = {
        id: Date.now().toString(),
        image: base64Image
    };
    posterState.gallery.unshift(newItem);

    // Cap at 10 to prevent exceeding localStorage memory (usually 5MB max, base64 dataUrls are large)
    if (posterState.gallery.length > 8) {
        posterState.gallery.pop();
    }

    localStorage.setItem('lumina_gallery', JSON.stringify(posterState.gallery));
    renderGallery();
}

function renderGallery() {
    if (!elements.galleryGrid) return;

    elements.galleryGrid.innerHTML = '';

    if (posterState.gallery.length === 0) {
        elements.galleryGrid.innerHTML = '<div class="gallery-empty"><i class="fa-solid fa-image fa-2x mb-2"></i><p>Your generated posters will appear here.</p></div>';
        return;
    }

    posterState.gallery.forEach(item => {
        const div = document.createElement('div');
        div.className = 'gallery-item';

        const img = document.createElement('img');
        img.src = item.image;
        img.alt = "Saved Poster";

        // Click to view full
        div.addEventListener('click', () => {
            const newTab = window.open();
            newTab.document.body.innerHTML = `<img src="${item.image}" style="max-width: 100%; display: block; margin: 0 auto; background: #111;">`;
        });

        div.appendChild(img);
        elements.galleryGrid.appendChild(div);
    });
}

function clearGallery() {
    if (confirm("Are you sure you want to clear your gallery? This will remove all previously saved poster images from local storage.")) {
        posterState.gallery = [];
        localStorage.removeItem('lumina_gallery');
        renderGallery();
    }
}

// 4. IMAGE UPLOAD LOGIC


function handleImageUpload(e) {
    const file = e.target.files[0];
    if (file) {
        elements.fileNameDisplay.textContent = file.name;
        elements.fileNameDisplay.classList.remove('hidden');

        // Read file as Data URL to display in poster
        const reader = new FileReader();
        reader.onload = (event) => {
            posterState.imageUrl = event.target.result;
            updateCanvasImage();
        };
        reader.readAsDataURL(file);
    }
}

function updateCanvasImage() {
    if (posterState.imageUrl) {
        elements.posterBgImg.src = posterState.imageUrl;
        elements.posterBgImg.style.display = 'block';
        elements.posterPlaceholder.style.display = 'none';

        // Auto-switch to overlay layout if image uploaded for better effect
        if (posterState.layout === 'split') {
            changeLayout('overlay');
        }
    }
}

// 4. EDITOR INITIALIZATION
function startEditorMode() {
    const promptText = elements.mainPrompt.value.trim();

    // If user provided a prompt, auto-generate title/body (Mock logic)
    if (promptText) {
        // Very rudimentary mock extraction
        const words = promptText.split(' ');
        elements.editTitle.value = words.slice(0, 3).join(' ').toUpperCase();
        elements.editSubtitle.value = "AI GENERATED CONCEPT";
        elements.editBody.value = promptText;

        // Sync to canvas naturally
        syncText(elements.editTitle.value, elements.posterTitle);
        syncText(elements.editSubtitle.value, elements.posterSubtitle);
        syncText(elements.editBody.value, elements.posterBody);
    }

    // Reveal Editor
    elements.editorSection.classList.remove('hidden');

    // Scroll smoothly to editor
    elements.editorSection.scrollIntoView({ behavior: 'smooth' });
}

// 5. LIVE SYNC LOGIC
function syncText(value, targetElement) {
    targetElement.textContent = value || ' '; // Keep space so layout doesn't collapse
}

function changeTheme(themeName) {
    // Update State
    posterState.theme = themeName;

    // Update Canvas Classes
    elements.posterCanvas.classList.remove('theme-cyberpunk', 'theme-minimalist', 'theme-bauhaus', 'theme-elegant');
    elements.posterCanvas.classList.add(`theme-${themeName}`);

    // Update Button UI
    elements.themeBtns.forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.theme-btn[data-theme="${themeName}"]`).classList.add('active');
}

function changeLayout(layoutName) {
    // Update State
    posterState.layout = layoutName;

    // Update Canvas Classes
    elements.posterCanvas.classList.remove('layout-split', 'layout-overlay', 'layout-framed');
    elements.posterCanvas.classList.add(`layout-${layoutName}`);

    // Update Button UI
    elements.layoutBtns.forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.layout-btn[data-layout="${layoutName}"]`).classList.add('active');
}

// 6. DOWNLOAD POSTER VIA HTML2CANVAS
function downloadPoster() {
    // Provide visual feedback
    const originalText = elements.downloadBtn.innerHTML;
    elements.downloadBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
    elements.downloadBtn.disabled = true;

    // Use html2canvas to render the specific DOM element
    html2canvas(elements.posterCanvas, {
        scale: 2, // High resolution
        useCORS: true, // Attempt to load cross-origin images natively
        backgroundColor: null // Inherit from CSS
    }).then(canvas => {
        // Convert to data string
        const image = canvas.toDataURL("image/png", 1.0);

        saveToGallery(image);

        // Create an invisible link to trigger download
        const link = document.createElement("a");
        link.download = `Lumina_Poster_${Date.now()}.png`;
        link.href = image;
        link.click();

        // Restore button state
        elements.downloadBtn.innerHTML = '<i class="fa-solid fa-check"></i> Success!';
        setTimeout(() => {
            elements.downloadBtn.innerHTML = originalText;
            elements.downloadBtn.disabled = false;
        }, 2000);
    }).catch(err => {
        console.error("Error generating image: ", err);
        elements.downloadBtn.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i> Error';
        elements.downloadBtn.disabled = false;
        alert("Failed to generate the image. Please try again.");
    });
}

// Run initializer
document.addEventListener('DOMContentLoaded', init);
