document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const chatDisplay = document.getElementById('chatDisplay');
    const userInput = document.getElementById('userInput');
    const sendBtn = document.getElementById('sendBtn');
    const settingsModal = document.getElementById('settingsModal');
    const openSettingsBtn = document.getElementById('openSettingsBtn');
    const closeSettingsBtn = document.getElementById('closeSettingsBtn');
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');
    const apiKeyInput = document.getElementById('apiKey');

    // Elements that might not exist in simple UI (safe select)
    const toggleSidebarBtn = document.getElementById('toggleSidebar');
    const sidebar = document.getElementById('sidebar');
    const newChatBtn = document.getElementById('newChatBtn');

    // State
    let apiKey = localStorage.getItem('gemini_api_key') || '';

    // Initialize
    if (apiKey) {
        apiKeyInput.value = apiKey;
    }

    // Markdown Configuration
    marked.setOptions({
        highlight: function (code, lang) {
            const language = hljs.getLanguage(lang) ? lang : 'plaintext';
            return hljs.highlight(code, { language }).value;
        },
        langPrefix: 'hljs language-'
    });

    // --- UI Functions ---

    function autoResizeInput() {
        userInput.style.height = 'auto';
        userInput.style.height = userInput.scrollHeight + 'px';
        if (userInput.value.trim() === "") {
            sendBtn.disabled = true;
        } else {
            sendBtn.disabled = false;
        }
    }

    function scrollToBottom() {
        chatDisplay.scrollTo({
            top: chatDisplay.scrollHeight,
            behavior: 'smooth'
        });
    }

    function addMessage(text, sender, modelName = null) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', sender === 'user' ? 'user-message' : 'bot-message');

        const contentDiv = document.createElement('div');
        contentDiv.classList.add('message-content');

        if (sender === 'bot') {
            // Render Markdown for bot
            contentDiv.innerHTML = marked.parse(text);

            // Add model info footer
            if (modelName) {
                const footer = document.createElement('div');
                footer.style.fontSize = '0.7rem';
                footer.style.opacity = '0.6';
                footer.style.marginTop = '8px';
                footer.style.textAlign = 'right';
                // Format the model name: 'gemini-1.5-pro' -> 'Gemini 1.5 Pro'
                const formattedModel = modelName.replace('gemini-', 'Gemini ').replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                footer.textContent = `✨ ${formattedModel}`;
                contentDiv.appendChild(footer);
            }
        } else {
            // Plain text for user (preserve whitespace)
            contentDiv.textContent = text;
        }

        messageDiv.appendChild(contentDiv);
        chatDisplay.appendChild(messageDiv);
        scrollToBottom();
    }

    function showTypingIndicator() {
        const id = 'typing-' + Date.now();
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', 'bot-message');
        messageDiv.id = id;
        messageDiv.innerHTML = '<div class="message-content">Thinking...</div>';
        chatDisplay.appendChild(messageDiv);
        scrollToBottom();
        return id;
    }

    function removeTypingIndicator(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }

    // --- API Interactions ---

    // List of models to try (User requested ONLY Gemini 3.0 Flash Preview)
    const MODELS = [
        'gemini-3-flash-preview', // Latest Preview
    ];

    async function generateResponse(prompt) {
        if (!apiKey) {
            return "Please set your Google Gemini API Key in Settings to chat. \n\n*Note: Your key is stored locally on this device.*";
        }

        let lastError = null;

        for (const model of MODELS) {
            const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

            try {
                console.log(`Trying model: ${model}...`);
                const response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: prompt }] }]
                    })
                });

                if (!response.ok) {
                    const errData = await response.json();
                    const status = response.status;
                    const errorMsg = errData.error?.message || `Status ${status}`;

                    console.warn(`Model ${model} failed: ${errorMsg}`);

                    // Specific handling for Quota (429) or Not Found (404) -> Continue to next model
                    if (status === 429 || status === 404) {
                        lastError = errorMsg;
                        continue; // Try next model
                    }

                    throw new Error(errorMsg); // Other errors (400, 500) stop immediately
                }

                const data = await response.json();
                const text = data.candidates[0].content.parts[0].text;
                return { text: text, model: model };

            } catch (error) {
                console.error(`Error with ${model}:`, error);
                lastError = error.message;
                // Continue to next model on network errors too?
            }
        }

        // If loop finishes without success
        return `**Error:** All models failed. \nLast error: ${lastError} \n\nPlease check your API Key or try again later.`;
    }

    let isGenerating = false;

    async function handleSendMessage() {
        if (isGenerating) return; // Prevent double submission

        const text = userInput.value.trim();
        if (!text) return;

        isGenerating = true;
        sendBtn.disabled = true; // Visual feedback

        // User Message
        addMessage(text, 'user');
        userInput.value = '';
        autoResizeInput();
        userInput.style.height = 'auto'; // Reset height

        // Bot Response
        const typingId = showTypingIndicator();

        try {
            console.log("Sending request to Gemini API...");
            const result = await generateResponse(text);
            removeTypingIndicator(typingId);

            if (typeof result === 'object') {
                addMessage(result.text, 'bot', result.model);
            } else {
                addMessage(result, 'bot'); // Fallback for error strings
            }
        } catch (e) {
            console.error("Handler Error:", e);
            removeTypingIndicator(typingId);
            addMessage("Sorry, something went wrong.", 'bot');
        } finally {
            isGenerating = false;
            sendBtn.disabled = false;
            userInput.focus();
        }
    }

    // --- Event Listeners ---

    // Settings
    const testApiBtn = document.getElementById('testApiBtn');

    if (openSettingsBtn) openSettingsBtn.addEventListener('click', () => settingsModal.style.display = 'flex');
    if (closeSettingsBtn) closeSettingsBtn.addEventListener('click', () => settingsModal.style.display = 'none');

    if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', () => {
            const key = apiKeyInput.value.trim();
            if (key) {
                localStorage.setItem('gemini_api_key', key);
                apiKey = key;
                settingsModal.style.display = 'none';
                alert('API Key saved!');
            } else {
                alert('Please enter a valid key.');
            }
        });
    }

    if (testApiBtn) {
        testApiBtn.addEventListener('click', async () => {
            const key = apiKeyInput.value.trim();
            if (!key) {
                alert('Please enter an API Key first.');
                return;
            }

            // Temporarily set key for testing
            const originalKey = apiKey;
            apiKey = key;

            testApiBtn.textContent = 'Testing...';
            testApiBtn.disabled = true;

            try {
                // Try a simple prompt
                const response = await generateResponse("Say 'Connection Successful' in one word.");
                const text = typeof response === 'object' ? response.text : response;

                if (text.includes("Error")) throw new Error(text);

                alert('✅ Connection Successful! The API is working.');
            } catch (error) {
                alert('❌ Connection Failed. Check your key or internet.');
            } finally {
                apiKey = originalKey || key; // Restore or keep new
                testApiBtn.textContent = 'Test Connection';
                testApiBtn.disabled = false;
            }
        });
    }

    window.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            settingsModal.style.display = 'none';
        }
    });

    // Input interaction
    if (userInput) {
        userInput.addEventListener('input', autoResizeInput);

        userInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
            }
        });
    }

    if (sendBtn) sendBtn.addEventListener('click', handleSendMessage);
});
