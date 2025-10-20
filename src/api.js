const Api = {
    apiUrl: 'https://promptflow.me/api',
};

// API Base Configuration - Dynamic based on environment
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// Helper function to get auth headers
const getAuthHeaders = async () => {
    let token;

    // Check if we are in a Chrome Extension context
    if (typeof chrome !== 'undefined' && chrome.storage) {
        try {
            // Attempt to get the token from Chrome storage (async) - check both token names
            token = await new Promise((resolve, reject) => {
                chrome.storage.local.get(['authmate_access_token', 'accessToken'], (result) => {
                    if (chrome.runtime.lastError) {
                        reject(chrome.runtime.lastError);
                    } else {
                        resolve(result.authmate_access_token || result.accessToken || null);
                    }
                });
            });
            console.log('Token from Chrome storage:', token ? 'Found' : 'Not found');
        } catch (error) {
            console.warn('Chrome storage error:', error);
            // Fall through to localStorage
        }
    }

    // Fallback to localStorage if not in Chrome extension context or if no token found in Chrome storage
    if (!token) {
        token = localStorage.getItem('accessToken') || localStorage.getItem('accessToken');
        console.log('Token from localStorage:', token ? 'Found' : 'Not found');
    }

    // Return the headers with the token
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : '' // Ensure token exists
    };
};

// N8N Credentials API Functions
const credentialsAPI = {
    // GET /api/n8n-credentials/ - List all n8n credentials for authenticated user
    list: async () => {
        const response = await fetch(`${API_BASE_URL}/n8n-credentials/`, {
            method: 'GET',
            headers: await getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    },

    // GET /api/n8n-credentials/{id}/ - Get specific n8n credential
    get: async (credentialId) => {
        const response = await fetch(`${API_BASE_URL}/n8n-credentials/${credentialId}/`, {
            method: 'GET',
            headers: await getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    },

    // POST /api/n8n-credentials/ - Create new n8n credentials
    create: async (n8nUrl, n8nApiKey, credentialName = "Default") => {
        const response = await fetch(`${API_BASE_URL}/n8n-credentials/`, {
            method: 'POST',
            headers: await getAuthHeaders(),
            body: JSON.stringify({ 
                n8n_url: n8nUrl,
                n8n_api_key: n8nApiKey,
                name: credentialName
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        return await response.json();
    },

    // PATCH /api/n8n-credentials/{id}/ - Update n8n credentials
    update: async (credentialId, n8nUrl, n8nApiKey, credentialName) => {
        const payload = {};
        if (n8nUrl) payload.n8n_url = n8nUrl;
        if (n8nApiKey) payload.n8n_api_key = n8nApiKey;
        if (credentialName) payload.credential_name = credentialName;

        const response = await fetch(`${API_BASE_URL}/n8n-credentials/${credentialId}/`, {
            method: 'PATCH',
            headers: await getAuthHeaders(),
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        return await response.json();
    },

    // DELETE /api/n8n-credentials/{id}/ - Delete n8n credentials
    delete: async (credentialId) => {
        const response = await fetch(`${API_BASE_URL}/n8n-credentials/${credentialId}/`, {
            method: 'DELETE',
            headers: await getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return true;
    }
};

// Chat API Functions
const chatAPI = {
    // GET /api/chats/ - List all chats for authenticated user
    list: async () => {
        const response = await fetch(`${API_BASE_URL}/chats/`, {
            method: 'GET',
            headers: await getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    },

    // POST /api/chats/ - Create new chat
    create: async (title = "New Chat") => {
        const response = await fetch(`${API_BASE_URL}/chats/`, {
            method: 'POST',
            headers: await getAuthHeaders(),
            body: JSON.stringify({ title })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        return await response.json();
    },

    // GET /api/chats/{id}/ - Get specific chat
    get: async (chatId) => {
        const response = await fetch(`${API_BASE_URL}/chats/${chatId}/`, {
            method: 'GET',
            headers: await getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    },

    // PATCH /api/chats/{id}/ - Update chat
    update: async (chatId, title) => {
        const response = await fetch(`${API_BASE_URL}/chats/${chatId}/`, {
            method: 'PATCH',
            headers: await getAuthHeaders(),
            body: JSON.stringify({ title })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        return await response.json();
    },

    // DELETE /api/chats/{id}/ - Delete chat
    delete: async (chatId) => {
        const response = await fetch(`${API_BASE_URL}/chats/${chatId}/`, {
            method: 'DELETE',
            headers: await getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return true;
    }
};

// Workflow API Functions
const workflowAPI = {
    // GET /api/workflows/ - List all workflows for authenticated user
    list: async () => {
        const response = await fetch(`${API_BASE_URL}/workflows/`, {
            method: 'GET',
            headers: await getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    },

    // POST /api/workflows/ - Create new workflow (with AI generation)
    create: async (prompt, chatId = null) => {
        const payload = { prompt };
        if (chatId) {
            payload.chat_id = String(chatId);
        }

        const response = await fetch(`${API_BASE_URL}/workflows/`, {
            method: 'POST',
            headers: await getAuthHeaders(),
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        return await response.json();
    },

    // GET /api/workflows/{id}/ - Get specific workflow
    get: async (workflowId) => {
        const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}/`, {
            method: 'GET',
            headers: await getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return await response.json();
    },

    // PATCH /api/workflows/{id}/ - Update workflow (only prompt field is writable)
    update: async (workflowId, prompt) => {
        const response = await fetch(`${API_BASE_URL}/workflows/`, {
            method: 'PATCH',
            headers: await getAuthHeaders(),
            body: JSON.stringify({ prompt,workflowId })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
        }

        return await response.json();
    },

    // DELETE /api/workflows/{id}/ - Delete workflow
    delete: async (workflowId) => {
        const response = await fetch(`${API_BASE_URL}/workflows/${workflowId}/`, {
            method: 'DELETE',
            headers: await getAuthHeaders()
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return true;
    }
};

// Export for use in your React component
export { chatAPI, workflowAPI, credentialsAPI };

export default Api;