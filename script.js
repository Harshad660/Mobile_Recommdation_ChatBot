document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const chatContainer = document.getElementById('chat-container');
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const themeToggle = document.getElementById('theme-toggle');
    const clearChatBtn = document.getElementById('clear-chat');
    const typingContainer = document.getElementById('typing-container');
    const quickRepliesContainer = document.getElementById('quick-replies-container');

    // Dataset
    const phones = [
        { name: "Samsung Galaxy S24 Ultra", brand: "Samsung", price: 129999, RAM: "12GB", storage: "256GB", battery: "5000mAh", camera: "200MP", usage: ["camera", "gaming", "normal"] },
        { name: "iPhone 15 Pro Max", brand: "Apple", price: 159900, RAM: "8GB", storage: "256GB", battery: "4422mAh", camera: "48MP", usage: ["camera", "gaming"] },
        { name: "OnePlus 12", brand: "OnePlus", price: 64999, RAM: "12GB", storage: "256GB", battery: "5400mAh", camera: "50MP", usage: ["gaming", "battery", "normal"] },
        { name: "Samsung Galaxy A54", brand: "Samsung", price: 38999, RAM: "8GB", storage: "128GB", battery: "5000mAh", camera: "50MP", usage: ["normal", "camera"] },
        { name: "Poco X6 Pro", brand: "Poco", price: 26999, RAM: "8GB", storage: "256GB", battery: "5000mAh", camera: "64MP", usage: ["gaming", "normal"] },
        { name: "Moto G84", brand: "Motorola", price: 18999, RAM: "8GB", storage: "256GB", battery: "5000mAh", camera: "50MP", usage: ["normal", "battery"] },
        { name: "Redmi 12 5G", brand: "Xiaomi", price: 11999, RAM: "4GB", storage: "128GB", battery: "5000mAh", camera: "50MP", usage: ["normal"] },
        { name: "Realme Narzo 60x", brand: "Realme", price: 12999, RAM: "4GB", storage: "128GB", battery: "5000mAh", camera: "50MP", usage: ["normal", "battery"] },
        { name: "iQOO Neo 9 Pro", brand: "iQOO", price: 35999, RAM: "8GB", storage: "256GB", battery: "5160mAh", camera: "50MP", usage: ["gaming", "camera"] },
        { name: "Nothing Phone (2a)", brand: "Nothing", price: 23999, RAM: "8GB", storage: "128GB", battery: "5000mAh", camera: "50MP", usage: ["normal", "camera", "battery"] },
        { name: "iPhone 13", brand: "Apple", price: 52999, RAM: "4GB", storage: "128GB", battery: "3240mAh", camera: "12MP", usage: ["normal", "camera"] },
        { name: "Samsung Galaxy S23 FE", brand: "Samsung", price: 49999, RAM: "8GB", storage: "128GB", battery: "4500mAh", camera: "50MP", usage: ["camera", "normal"] }
    ];

    // State Variables
    let conversationState = 'START';
    let userPreferences = { budget: null, brand: null, usage: null };
    let chatHistory = [];

    // Theme Toggle Initialization
    if (localStorage.getItem('theme') === 'dark') {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    themeToggle.addEventListener('click', () => {
        if (document.body.getAttribute('data-theme') === 'dark') {
            document.body.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
        } else {
            document.body.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
        }
    });

    // Clear Chat History
    clearChatBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to clear the chat history?")) {
            localStorage.removeItem('chatHistory');
            chatHistory = [];
            chatContainer.innerHTML = '';
            resetConversation(false);
        }
    });

    // Load Chat History
    function loadHistory() {
        const history = localStorage.getItem('chatHistory');
        if (history) {
            chatHistory = JSON.parse(history);
            chatHistory.forEach(msg => {
                renderMessage(msg.sender, msg.text, msg.html, msg.time, false);
            });
            scrollToBottom();
            // Assuming if history exists, we might be in the middle or end. We just reset state for simplicity.
            conversationState = 'IDLE';
            showQuickReplies(["Start Over", "Help"]);
        } else {
            resetConversation(false);
        }
    }

    function saveHistory() {
        localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
    }

    // Scroll to bottom
    function scrollToBottom() {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    // Rendering Messages
    function renderMessage(sender, text, html = '', time = null, save = true) {
        if (!time) {
            const now = new Date();
            time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }

        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender}`;
        
        let content = '';
        if (text) {
            content += `<div class="message-content">${text}</div>`;
        }
        if (html) {
            content += html;
        }
        content += `<div class="msg-time">${time}</div>`;
        
        msgDiv.innerHTML = content;
        chatContainer.appendChild(msgDiv);
        scrollToBottom();

        if (save) {
            chatHistory.push({ sender, text, html, time });
            saveHistory();
        }
    }

    // Send Bot Message with Typing Animation
    function sendBotMessage(text, quickReplies = [], html = '') {
        quickRepliesContainer.classList.add('hidden');
        typingContainer.classList.remove('hidden');
        scrollToBottom();

        // Simulate network delay for realistic bot feeling
        setTimeout(() => {
            typingContainer.classList.add('hidden');
            renderMessage('bot', text, html);
            
            if (quickReplies.length > 0) {
                showQuickReplies(quickReplies);
            }
        }, 1000 + Math.random() * 500); // 1-1.5s delay
    }

    // Show Quick Replies
    function showQuickReplies(replies) {
        quickRepliesContainer.innerHTML = '';
        if (replies.length === 0) {
            quickRepliesContainer.classList.add('hidden');
            return;
        }

        replies.forEach(reply => {
            const btn = document.createElement('button');
            btn.className = 'quick-reply-btn';
            btn.innerText = reply;
            btn.addEventListener('click', () => {
                handleUserSend(reply);
            });
            quickRepliesContainer.appendChild(btn);
        });
        quickRepliesContainer.classList.remove('hidden');
    }

    // Handle User Submission
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = userInput.value.trim();
        if (text) {
            handleUserSend(text);
            userInput.value = '';
        }
    });

    function handleUserSend(text) {
        renderMessage('user', text);
        quickRepliesContainer.classList.add('hidden');
        processUserInput(text);
    }

    // Core Chatbot Logic
    function resetConversation(showGreeting = true) {
        userPreferences = { budget: null, brand: null, usage: null };
        conversationState = 'ASK_BUDGET';
        if (showGreeting) {
            sendBotMessage("Let's start over! What is your maximum budget?", ["Under ₹15,000", "Under ₹30,000", "Under ₹50,000", "Premium (>₹50,000)"]);
        } else {
            sendBotMessage("Hi there! 👋 I am your AI Mobile Recommendation Assistant. I can help you find the perfect smartphone based on your needs.", [], "");
            setTimeout(() => {
                sendBotMessage("To get started, what is your maximum budget?", ["Under ₹15,000", "Under ₹30,000", "Under ₹50,000", "Premium (>₹50,000)"]);
            }, 1000);
        }
    }

    function extractBudget(text) {
        const lower = text.toLowerCase();
        if (lower.includes('15') || lower.includes('15000') || lower.includes('15k')) return 15000;
        if (lower.includes('30') || lower.includes('30000') || lower.includes('30k')) return 30000;
        if (lower.includes('50') || lower.includes('50000') || lower.includes('50k')) return 50000;
        if (lower.includes('premium') || lower.includes('high') || lower.includes('>50')) return 1000000;
        
        const match = lower.match(/\d+(?:,\d+)*(?:k)?/i);
        if (match) {
            let num = match[0].replace(/,/g, '');
            if (num.includes('k')) {
                num = parseInt(num) * 1000;
            } else {
                num = parseInt(num);
            }
            // Add some sanity bounds, if user types 50, maybe they mean 50k
            if (num < 100) num = num * 1000; 
            return num;
        }
        return null;
    }

    function extractBrand(text) {
        const lower = text.toLowerCase();
        const brands = ["samsung", "apple", "iphone", "oneplus", "poco", "motorola", "moto", "xiaomi", "redmi", "realme", "iqoo", "nothing"];
        for (let b of brands) {
            if (lower.includes(b)) {
                if (b === 'iphone') return 'apple';
                if (b === 'moto') return 'motorola';
                if (b === 'redmi') return 'xiaomi';
                return b;
            }
        }
        if (lower.includes('any') || lower.includes('no pref') || lower.includes('doesn\'t matter')) return 'any';
        return 'any'; // default
    }

    function extractUsage(text) {
        const lower = text.toLowerCase();
        if (lower.includes('game') || lower.includes('gaming') || lower.includes('performance')) return 'gaming';
        if (lower.includes('camera') || lower.includes('photo') || lower.includes('video') || lower.includes('vlog')) return 'camera';
        if (lower.includes('battery') || lower.includes('power') || lower.includes('long lasting')) return 'battery';
        if (lower.includes('normal') || lower.includes('regular') || lower.includes('daily') || lower.includes('basic')) return 'normal';
        return null;
    }

    function processUserInput(text) {
        const lower = text.toLowerCase();

        // Global commands
        if (lower === 'start over' || lower === 'reset' || lower === 'restart') {
            resetConversation(true);
            return;
        }

        switch (conversationState) {
            case 'ASK_BUDGET':
                let budget = extractBudget(text);
                if (budget) {
                    userPreferences.budget = budget;
                    conversationState = 'ASK_BRAND';
                    sendBotMessage("Got it! Do you have any preferred brand?", ["Samsung", "Apple", "OnePlus", "Any Brand"]);
                } else {
                    sendBotMessage("I didn't quite catch that. Could you select a budget range from below or type an amount like '30000'?", ["Under ₹15,000", "Under ₹30,000", "Under ₹50,000", "Premium"]);
                }
                break;

            case 'ASK_BRAND':
                userPreferences.brand = extractBrand(text);
                conversationState = 'ASK_USAGE';
                sendBotMessage("Great! What will be your primary usage for this phone?", ["Gaming", "Camera", "Battery Life", "Normal Use"]);
                break;

            case 'ASK_USAGE':
                let usage = extractUsage(text);
                if (usage) {
                    userPreferences.usage = usage;
                    conversationState = 'RECOMMEND';
                    provideRecommendations();
                } else {
                    sendBotMessage("Could you specify your main usage? For example: Gaming, Camera, or Normal use.", ["Gaming", "Camera", "Battery Life", "Normal Use"]);
                }
                break;
            
            case 'RECOMMEND':
            case 'IDLE':
            default:
                // Fallback for continuous conversation
                if (lower.includes('hi') || lower.includes('hello')) {
                    sendBotMessage("Hello again! How can I help you today?", ["Start Over"]);
                } else if (lower.includes('thank')) {
                    sendBotMessage("You're very welcome! Let me know if you need any other recommendations.", ["Start Over"]);
                } else {
                    sendBotMessage("I'm a simple recommendation bot for now, but I'm getting smarter! Do you want to find another phone?", ["Start Over"]);
                }
                break;
        }
    }

    function provideRecommendations() {
        let filtered = phones.filter(p => {
            // Budget check
            if (userPreferences.budget === 15000 && p.price > 18000) return false;
            if (userPreferences.budget === 30000 && (p.price > 35000 || p.price < 15000)) return false;
            if (userPreferences.budget === 50000 && (p.price > 55000 || p.price < 30000)) return false;
            if (userPreferences.budget >= 1000000 && p.price < 50000) return false;
            
            // Brand check
            if (userPreferences.brand !== 'any' && p.brand.toLowerCase() !== userPreferences.brand.toLowerCase()) return false;
            
            // Usage check
            if (!p.usage.includes(userPreferences.usage)) return false;
            
            return true;
        });

        // Fallback: If too strict, relax brand, then usage
        if (filtered.length === 0) {
            filtered = phones.filter(p => {
                if (userPreferences.budget === 15000 && p.price > 20000) return false;
                if (userPreferences.budget === 30000 && (p.price > 38000 || p.price < 10000)) return false;
                if (userPreferences.budget === 50000 && (p.price > 60000 || p.price < 25000)) return false;
                if (userPreferences.budget >= 1000000 && p.price < 40000) return false;
                if (!p.usage.includes(userPreferences.usage)) return false;
                return true;
            });
            
            if (filtered.length > 0) {
                sendBotMessage(`I couldn't find an exact ${capitalize(userPreferences.brand)} phone for that, but here are some great alternatives near your budget:`);
            }
        } else {
            sendBotMessage(`Here are my top recommendations for a ${userPreferences.brand !== 'any' ? capitalize(userPreferences.brand) : ''} phone under ₹${userPreferences.budget === 1000000 ? 'No Limit' : userPreferences.budget.toLocaleString()} optimized for ${userPreferences.usage}:`);
        }

        // Deep fallback
        if (filtered.length === 0) {
            filtered = phones.filter(p => p.price <= (userPreferences.budget === 15000 ? 25000 : userPreferences.budget + 10000));
            sendBotMessage("It was hard to find an exact match for all your criteria. Here are some options close to your budget:");
        }

        // Limit to top 3
        filtered = filtered.slice(0, 3);
        
        let cardsHtml = '<div class="cards-wrapper">';
        filtered.forEach(p => {
            let iconClass = 'fas fa-mobile-screen';
            if (p.brand === 'Apple') iconClass = 'fab fa-apple';
            else if (['Samsung', 'OnePlus', 'Motorola', 'Xiaomi', 'Realme', 'iQOO', 'Poco'].includes(p.brand)) iconClass = 'fab fa-android';

            cardsHtml += `
                <div class="phone-card">
                    <div class="phone-icon"><i class="${iconClass}"></i></div>
                    <div class="phone-details">
                        <div class="phone-name">${p.name}</div>
                        <div class="phone-price">₹${p.price.toLocaleString()}</div>
                        <div class="phone-specs">
                            <span class="spec-badge"><i class="fas fa-microchip"></i> ${p.RAM}</span>
                            <span class="spec-badge"><i class="fas fa-hdd"></i> ${p.storage}</span>
                            <span class="spec-badge"><i class="fas fa-battery-full"></i> ${p.battery}</span>
                            <span class="spec-badge"><i class="fas fa-camera"></i> ${p.camera}</span>
                        </div>
                    </div>
                </div>
            `;
        });
        cardsHtml += '</div>';

        setTimeout(() => {
            sendBotMessage("", [], cardsHtml);
            
            setTimeout(() => {
                conversationState = 'IDLE';
                sendBotMessage("Would you like to start a new search?", ["Start Over"]);
            }, 1000);
        }, 1500); // Wait for the first message to finish
    }

    function capitalize(str) {
        if (!str) return '';
        return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    }

    // Initialize
    loadHistory();
});
