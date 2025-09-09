// DOM Elements
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const navLinks = document.querySelector('.nav-links');
const fileInput = document.getElementById('fileInput');
const uploadBtn = document.getElementById('uploadBtn');
const uploadContainer = document.getElementById('uploadContainer');
const imagePreview = document.getElementById('imagePreview');
const previewImage = document.getElementById('previewImage');
const generateBtn = document.getElementById('generateBtn');
const resultContainer = document.getElementById('resultContainer');
const resultImage = document.getElementById('resultImage');
const applyChangesBtn = document.getElementById('applyChangesBtn');
const downloadBtn = document.getElementById('downloadBtn');
const progressBar = document.getElementById('progressBar');
const progress = document.getElementById('progress');
const cookieConsent = document.getElementById('cookieConsent');
const acceptCookies = document.getElementById('acceptCookies');
const rejectCookies = document.getElementById('rejectCookies');
const apiStatus = document.getElementById('apiStatus');

// State management
let originalImage = null;
let generatedImage = null;

// Mobile Menu Toggle
mobileMenuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// File Upload Handling
uploadBtn.addEventListener('click', () => {
    fileInput.click();
});

uploadContainer.addEventListener('click', (e) => {
    if (e.target === uploadContainer) {
        fileInput.click();
    }
});

uploadContainer.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadContainer.style.borderColor = 'var(--accent)';
    uploadContainer.style.backgroundColor = 'rgba(138, 43, 226, 0.1)';
});

uploadContainer.addEventListener('dragleave', () => {
    uploadContainer.style.borderColor = 'var(--primary)';
    uploadContainer.style.backgroundColor = 'rgba(138, 43, 226, 0.05)';
});

uploadContainer.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadContainer.style.borderColor = 'var(--primary)';
    uploadContainer.style.backgroundColor = 'rgba(138, 43, 226, 0.05)';
    
    if (e.dataTransfer.files.length) {
        handleImageUpload(e.dataTransfer.files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length) {
        handleImageUpload(e.target.files[0]);
    }
});

function handleImageUpload(file) {
    if (!file.type.match('image.*')) {
        showNotification('Please select an image file (JPEG, PNG, etc.)', 'error');
        return;
    }
    
    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
        showNotification('Please select an image smaller than 10MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        previewImage.src = e.target.result;
        originalImage = e.target.result;
        imagePreview.style.display = 'block';
        
        // Reset result container if it was open
        resultContainer.style.display = 'none';
        
        // Scroll to the image preview
        imagePreview.scrollIntoView({ behavior: 'smooth', block: 'center' });
    };
    reader.readAsDataURL(file);
}

// Generate AI Potential
generateBtn.addEventListener('click', () => {
    const promptInput = document.getElementById('promptInput').value.trim();
    
    if (!previewImage.src || previewImage.src.includes('placeholder.jpg')) {
        showNotification('Please upload an image first', 'error');
        return;
    }
    
    if (!promptInput) {
        showNotification('Please describe what you want to do with the image', 'error');
        return;
    }
    
    // Use Stability AI API for real processing
    generateWithStabilityAI(promptInput);
});

// Apply Changes
applyChangesBtn.addEventListener('click', () => {
    const changesInput = document.getElementById('changesInput').value.trim();
    
    if (!changesInput) {
        showNotification('Please describe the changes you want to make', 'error');
        return;
    }
    
    // Use Stability AI API for real processing
    applyChangesWithStabilityAI(changesInput);
});

// Download Image
downloadBtn.addEventListener('click', () => {
    if (!resultImage.src || resultImage.src.includes('placeholder.jpg')) {
        showNotification('No generated image to download', 'error');
        return;
    }
    
    simulateDownload();
});

// Cookie Consent
setTimeout(() => {
    if (!localStorage.getItem('cookiesAccepted')) {
        cookieConsent.style.display = 'block';
    }
}, 2000);

acceptCookies.addEventListener('click', () => {
    localStorage.setItem('cookiesAccepted', 'true');
    cookieConsent.style.display = 'none';
});

rejectCookies.addEventListener('click', () => {
    localStorage.setItem('cookiesAccepted', 'false');
    cookieConsent.style.display = 'none';
});

// Real Stability AI API Functions
async function generateWithStabilityAI(prompt) {
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
    
    // Show a loading message
    const loadingMessages = [
        "Generating AI magic with Stability AI...",
        "Transforming your image...",
        "Applying neural network wizardry...",
        "Creating something amazing...",
        "Working with digital artistry..."
    ];
    const randomMessage = loadingMessages[Math.floor(Math.random() * loadingMessages.length)];
    
    // Create a temporary loading indicator
    const loadingIndicator = document.createElement('div');
    loadingIndicator.innerHTML = `
        <div style="text-align: center; margin: 20px 0;">
            <i class="fas fa-cog fa-spin" style="font-size: 2rem; color: var(--accent); margin-bottom: 10px;"></i>
            <p>${randomMessage}</p>
            <p><small>Using Stability AI - this may take 15-30 seconds</small></p>
        </div>
    `;
    resultContainer.prepend(loadingIndicator);
    
    try {
        // Use Stability AI API for real image transformation
        const result = await stabilityAPI.transformImage(previewImage, prompt, {
            width: previewImage.naturalWidth || 512,
            height: previewImage.naturalHeight || 512
        });
        
        resultImage.src = result;
        generatedImage = result;
        resultContainer.style.display = 'block';
        
        // Remove loading indicator
        loadingIndicator.remove();
        
        // Scroll to results
        resultContainer.scrollIntoView({ behavior: 'smooth' });
        
        showNotification('Image transformation complete using Stability AI!', 'success');
        
        // Update API status
        if (apiStatus) {
            apiStatus.innerHTML = 'API Status: <span style="color: var(--success)">Connected to Stability AI</span>';
        }
        
    } catch (error) {
        console.error('Generation error:', error);
        showNotification('Stability AI failed. Using simulation mode instead.', 'warning');
        
        // Fallback to simulation if API fails
        simulateAIGeneration(prompt);
        
        // Remove loading indicator
        loadingIndicator.remove();
        
        // Update API status
        if (apiStatus) {
            apiStatus.innerHTML = 'API Status: <span style="color: var(--warning)">Using Simulation Mode</span>';
        }
    } finally {
        generateBtn.disabled = false;
        generateBtn.innerHTML = '<i class="fas fa-wand-magic-sparkles"></i> Generate AI Potential';
    }
}

async function applyChangesWithStabilityAI(changesInput) {
    applyChangesBtn.disabled = true;
    applyChangesBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Applying Changes...';
    
    try {
        // Use Stability AI API for real changes
        const result = await stabilityAPI.transformImage(resultImage, changesInput, {
            width: resultImage.naturalWidth || 512,
            height: resultImage.naturalHeight || 512
        });
        
        resultImage.src = result;
        generatedImage = result;
        
        showNotification('Changes applied successfully using Stability AI!', 'success');
    } catch (error) {
        console.error('Apply changes error:', error);
        showNotification('Stability AI failed. Using simulation mode instead.', 'warning');
        
        // Fallback to simulation if API fails
        simulateApplyingChanges(changesInput);
    } finally {
        applyChangesBtn.disabled = false;
        applyChangesBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Apply Changes';
    }
}

// Simulation Functions (Fallback when API fails)
function simulateAIGeneration(prompt) {
    // For demo purposes, we'll apply filters based on the prompt
    resultImage.src = originalImage;
    
    // Remove any existing filters
    resultImage.style.filter = '';
    
    // Apply different filters based on prompt keywords
    if (prompt.toLowerCase().includes('sketch') || prompt.toLowerCase().includes('drawing')) {
        resultImage.style.filter = 'grayscale(1) contrast(1.5) brightness(0.95)';
        resultImage.style.transform = 'scale(1.02)';
    } else if (prompt.toLowerCase().includes('painting') || prompt.toLowerCase().includes('art')) {
        resultImage.style.filter = 'saturate(1.4) contrast(1.3) brightness(1.05)';
        addCanvasTexture();
    } else if (prompt.toLowerCase().includes('cyberpunk') || prompt.toLowerCase().includes('neon')) {
        resultImage.style.filter = 'hue-rotate(45deg) saturate(1.8) contrast(1.4) brightness(0.9)';
        addGlowEffect();
    } else if (prompt.toLowerCase().includes('vintage') || prompt.toLowerCase().includes('retro')) {
        resultImage.style.filter = 'sepia(0.6) contrast(1.2) brightness(0.95)';
        addNoiseEffect();
    } else if (prompt.toLowerCase().includes('dark') || prompt.toLowerCase().includes('goth')) {
        resultImage.style.filter = 'brightness(0.7) contrast(1.5) saturate(0.8)';
    } else if (prompt.toLowerCase().includes('warm') || prompt.toLowerCase().includes('sunset')) {
        resultImage.style.filter = 'sepia(0.3) saturate(1.4) brightness(1.1) hue-rotate(-10deg)';
    } else if (prompt.toLowerCase().includes('cool') || prompt.toLowerCase().includes('ice')) {
        resultImage.style.filter = 'hue-rotate(180deg) saturate(1.2) brightness(1.05) contrast(1.1)';
    } else {
        // Default enhancement
        resultImage.style.filter = 'saturate(1.3) contrast(1.2) brightness(1.07)';
    }
    
    generatedImage = resultImage.src;
    resultContainer.style.display = 'block';
    
    // Add a notice that we're in simulation mode
    const simulationNotice = document.createElement('div');
    simulationNotice.innerHTML = `
        <div class="free-tier-notice">
            <i class="fas fa-info-circle"></i> Showing simulation preview. API was unavailable.
        </div>
    `;
    resultContainer.appendChild(simulationNotice);
}

function simulateApplyingChanges(changesInput) {
    // For demo, apply different filters based on keywords
    if (changesInput.toLowerCase().includes('bright') || changesInput.toLowerCase().includes('light')) {
        resultImage.style.filter = 'brightness(1.3) saturate(1.2)';
    } else if (changesInput.toLowerCase().includes('contrast')) {
        resultImage.style.filter = 'contrast(1.5) saturate(1.1)';
    } else if (changesInput.toLowerCase().includes('warm')) {
        resultImage.style.filter = 'sepia(0.3) saturate(1.4) brightness(1.1)';
    } else if (changesInput.toLowerCase().includes('cool')) {
        resultImage.style.filter = 'hue-rotate(45deg) saturate(1.2) brightness(1.05)';
    } else if (changesInput.toLowerCase().includes('vibrant') || changesInput.toLowerCase().includes('color')) {
        resultImage.style.filter = 'saturate(1.8) contrast(1.2)';
    } else if (changesInput.toLowerCase().includes('black and white') || changesInput.toLowerCase().includes('b&w')) {
        resultImage.style.filter = 'grayscale(1) contrast(1.3)';
    } else {
        // Random transformation for demo
        const filters = [
            'hue-rotate(90deg) saturate(1.3)',
            'contrast(1.4) brightness(1.1)',
            'saturate(1.8)',
            'sepia(0.5) contrast(1.2)',
            'invert(0.1) brightness(1.05)'
        ];
        resultImage.style.filter = filters[Math.floor(Math.random() * filters.length)];
    }
}

function simulateDownload() {
    progressBar.style.display = 'block';
    downloadBtn.disabled = true;
    downloadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Preparing...';
    
    let progressValue = 0;
    const interval = setInterval(() => {
        progressValue += 5;
        progress.style.width = progressValue + '%';
        
        if (progressValue >= 100) {
            clearInterval(interval);
            
            // Create a download link
            const link = document.createElement('a');
            link.download = 'ai-enhanced-image.png';
            
            // Convert the image to a data URL
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = resultImage.naturalWidth;
            canvas.height = resultImage.naturalHeight;
            
            // Apply the same filters to the downloaded image
            ctx.filter = window.getComputedStyle(resultImage).filter;
            ctx.drawImage(resultImage, 0, 0);
            
            link.href = canvas.toDataURL('image/png');
            link.click();
            
            setTimeout(() => {
                progressBar.style.display = 'none';
                downloadBtn.disabled = false;
                downloadBtn.innerHTML = '<i class="fas fa-download"></i> Download Enhanced Image';
                
                // Show download complete message
                if (/Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)) {
                    showNotification('Image saved to your gallery!', 'success');
                } else {
                    showNotification('Image downloaded to your computer!', 'success');
                }
            }, 500);
        }
    }, 100);
}

// Helper functions for simulation effects
function addCanvasTexture() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = resultImage.naturalWidth;
    canvas.height = resultImage.naturalHeight;
    
    // Draw the image
    ctx.drawImage(resultImage, 0, 0);
    
    // Add canvas-like texture
    for (let i = 0; i < canvas.width; i += 4) {
        for (let j = 0; j < canvas.height; j += 4) {
            if (Math.random() > 0.7) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
                ctx.fillRect(i, j, 2, 2);
            }
        }
    }
    
    resultImage.src = canvas.toDataURL('image/png');
}

function addGlowEffect() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = resultImage.naturalWidth;
    canvas.height = resultImage.naturalHeight;
    
    // Draw the image
    ctx.drawImage(resultImage, 0, 0);
    
    // Add glow effect
    ctx.globalCompositeOperation = 'screen';
    ctx.filter = 'blur(10px) opacity(0.3)';
    ctx.drawImage(resultImage, 0, 0);
    
    resultImage.src = canvas.toDataURL('image/png');
}

function addNoiseEffect() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = resultImage.naturalWidth;
    canvas.height = resultImage.naturalHeight;
    
    // Draw the image
    ctx.drawImage(resultImage, 0, 0);
    
    // Add film grain noise
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
        const noise = Math.random() * 20;
        data[i] += noise;     // R
        data[i + 1] += noise; // G
        data[i + 2] += noise; // B
    }
    
    ctx.putImageData(imageData, 0, 0);
    resultImage.src = canvas.toDataURL('image/png');
}

// Notification function
function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.style.position = 'fixed';
    notification.style.top = '20px';
    notification.style.right = '20px';
    notification.style.padding = '15px 20px';
    notification.style.borderRadius = '8px';
    notification.style.color = 'white';
    notification.style.fontWeight = '500';
    notification.style.zIndex = '10000';
    notification.style.boxShadow = '0 5px 15px rgba(0, 0, 0, 0.2)';
    notification.style.transform = 'translateX(100%)';
    notification.style.transition = 'transform 0.3s ease';
    
    if (type === 'success') {
        notification.style.background = 'var(--success)';
    } else if (type === 'error') {
        notification.style.background = 'var(--danger)';
    } else if (type === 'warning') {
        notification.style.background = 'var(--warning)';
    } else {
        notification.style.background = 'var(--primary)';
    }
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    // Animate in
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 10);
    
    // Animate out after 3 seconds
    setTimeout(() => {
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Initialize when page loads
window.addEventListener('DOMContentLoaded', () => {
    // Check if we're on the main page with the generator
    if (window.location.hash === '#app') {
        document.getElementById('app').scrollIntoView();
    }
    
    // Test API connection
    testStabilityAIConnection();
});

// Test Stability AI connection
async function testStabilityAIConnection() {
    try {
        // Try to get available engines (simple API call to test connection)
        const engines = await stabilityAPI.getEngines();
        if (engines && engines.length > 0) {
            console.log('Stability AI connection successful. Available engines:', engines);
            if (apiStatus) {
                apiStatus.innerHTML = 'API Status: <span style="color: var(--success)">Connected to Stability AI</span>';
            }
            return true;
        }
    } catch (error) {
        console.warn('Stability AI connection test failed:', error);
        if (apiStatus) {
            apiStatus.innerHTML = 'API Status: <span style="color: var(--warning)">Connection Failed - Using Simulation</span>';
        }
        return false;
    }
} 
