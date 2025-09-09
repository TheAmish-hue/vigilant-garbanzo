// Stability AI API Integration
class StabilityAIAPI {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.baseURL = 'https://api.stability.ai';
        this.engineId = 'stable-diffusion-xl-1024-v1-0'; // You can change this to other engines
    }

    // Text to image generation
    async generateFromText(prompt, options = {}) {
        try {
            console.log("Calling Stability AI API with prompt:", prompt);
            
            const response = await fetch(
                `${this.baseURL}/v1/generation/${this.engineId}/text-to-image`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        text_prompts: [
                            {
                                text: prompt,
                                weight: 1.0
                            }
                        ],
                        cfg_scale: options.cfg_scale || 7,
                        height: options.height || 512,
                        width: options.width || 512,
                        steps: options.steps || 30,
                        samples: 1,
                    }),
                }
            );
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Stability AI API error: ${response.status} - ${errorData.message || response.statusText}`);
            }
            
            const data = await response.json();
            
            if (data.artifacts && data.artifacts.length > 0) {
                const base64Image = data.artifacts[0].base64;
                return `data:image/png;base64,${base64Image}`;
            }
            
            throw new Error('No image generated in response');
            
        } catch (error) {
            console.error('Stability AI API error:', error);
            throw error;
        }
    }

    // Image to image transformation (if supported by your plan)
    async transformImage(imageElement, prompt, options = {}) {
        try {
            // First convert image to base64
            const base64Image = await this.getBase64Image(imageElement);
            const base64Data = base64Image.split(',')[1]; // Remove the data:image/... prefix
            
            const response = await fetch(
                `${this.baseURL}/v1/generation/${this.engineId}/image-to-image`,
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        text_prompts: [
                            {
                                text: prompt,
                                weight: 1.0
                            }
                        ],
                        init_image: base64Data,
                        image_strength: options.image_strength || 0.35,
                        cfg_scale: options.cfg_scale || 7,
                        steps: options.steps || 30,
                        samples: 1,
                    }),
                }
            );
            
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(`Stability AI API error: ${response.status} - ${errorData.message || response.statusText}`);
            }
            
            const data = await response.json();
            
            if (data.artifacts && data.artifacts.length > 0) {
                const base64Image = data.artifacts[0].base64;
                return `data:image/png;base64,${base64Image}`;
            }
            
            throw new Error('No image generated in response');
            
        } catch (error) {
            console.error('Stability AI image-to-image error:', error);
            // Fallback to text-to-image if image-to-image fails
            return this.generateFromText(prompt, options);
        }
    }

    // Helper function to convert image to base64
    async getBase64Image(img) {
        return new Promise((resolve) => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            ctx.drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/png'));
        });
    }

    // Get available engines
    async getEngines() {
        try {
            const response = await fetch(
                `${this.baseURL}/v1/engines/list`,
                {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Accept': 'application/json'
                    }
                }
            );
            
            if (!response.ok) {
                throw new Error(`Failed to fetch engines: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error fetching engines:', error);
            return [];
        }
    }

    // Set engine ID
    setEngine(engineId) {
        this.engineId = engineId;
    }
}

// Initialize Stability AI API with your key
// REPLACE "YOUR_STABILITY_AI_API_KEY" WITH YOUR ACTUAL API KEY
const stabilityAPI = new StabilityAIAPI("sk-AUnAGg2apWp4VpHEwflN2LR3TlFozQkv8YuzFFDqAKaqGZpQ"); 