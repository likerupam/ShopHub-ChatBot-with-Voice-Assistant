// Shopping products
const PRODUCTS = [
  { id: 1, name: "Wireless Headphones", price: 79.99, emoji: "🎧", description: "High-quality sound", rating: "★★★★★" },
  { id: 2, name: "USB-C Cable", price: 12.99, emoji: "🔌", description: "Fast charging", rating: "★★★★☆" },
  { id: 3, name: "Phone Stand", price: 15.99, emoji: "📱", description: "Adjustable height", rating: "★★★★★" },
  { id: 4, name: "Laptop Bag", price: 49.99, emoji: "💼", description: "Spacious storage", rating: "★★★★☆" },
  { id: 5, name: "Wireless Mouse", price: 29.99, emoji: "🖱️", description: "Precision control", rating: "★★★★★" },
  { id: 6, name: "Screen Protector", price: 9.99, emoji: "🛡️", description: "Tempered glass", rating: "★★★★☆" },
  { id: 7, name: "Power Bank", price: 39.99, emoji: "🔋", description: "20000mAh capacity", rating: "★★★★★" },
  { id: 8, name: "Keyboard", price: 89.99, emoji: "⌨️", description: "Mechanical switches", rating: "★★★★★" },
];

let cart = [];
let currentUser = null;

// Initialize Web Speech API variables
let recognition = null;
let isListening = false;
let speechSynthesis = window.speechSynthesis;

// Initialize speech recognition if available
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.continuous = true;  // Enable continuous listening for long sentences
  recognition.interimResults = true;  // Show interim results as user is speaking
  recognition.lang = 'en-US';
}

// Load user data on page load
document.addEventListener("DOMContentLoaded", () => {
  loadUserFromStorage();
  updateAuthUI();
  loadProducts();
  loadChatUI();
  setupAuthForms();
});

// Load user from localStorage
function loadUserFromStorage() {
  const user = localStorage.getItem("currentUser");
  if (user) {
    currentUser = JSON.parse(user);
  }
}

// Update authentication UI
function updateAuthUI() {
  const authButtons = document.getElementById("auth-buttons");
  const userProfile = document.getElementById("user-profile");
  
  if (currentUser) {
    authButtons.style.display = "none";
    userProfile.style.display = "flex";
    document.getElementById("user-name").textContent = `👋 ${currentUser.name}`;
  } else {
    authButtons.style.display = "flex";
    userProfile.style.display = "none";
  }
}

// Setup authentication forms
function setupAuthForms() {
  // Login form
  document.getElementById("login-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;
    
    // Get all registered users
    const allUsers = JSON.parse(localStorage.getItem("allUsers") || "[]");
    const user = allUsers.find(u => u.email === email && u.password === password);
    
    if (user) {
      currentUser = { name: user.name, email: user.email };
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
      alert("✅ Login successful! Welcome, " + user.name);
      closeLogin();
      updateAuthUI();
    } else {
      alert("❌ Invalid email or password");
    }
  });
  
  // Signup form
  document.getElementById("signup-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("signup-name").value;
    const email = document.getElementById("signup-email").value;
    const password = document.getElementById("signup-password").value;
    const confirm = document.getElementById("signup-confirm").value;
    
    // Validation
    if (password.length < 6) {
      alert("❌ Password must be at least 6 characters");
      return;
    }
    
    if (password !== confirm) {
      alert("❌ Passwords do not match");
      return;
    }
    
    // Check if email already exists
    const allUsers = JSON.parse(localStorage.getItem("allUsers") || "[]");
    if (allUsers.find(u => u.email === email)) {
      alert("❌ Email already registered");
      return;
    }
    
    // Add new user
    allUsers.push({ name, email, password });
    localStorage.setItem("allUsers", JSON.stringify(allUsers));
    
    // Auto login
    currentUser = { name, email };
    localStorage.setItem("currentUser", JSON.stringify(currentUser));
    
    alert("✅ Account created successfully! Welcome, " + name);
    closeSignup();
    updateAuthUI();
  });
  
  // Logout button
  document.getElementById("logout-btn").addEventListener("click", () => {
    currentUser = null;
    localStorage.removeItem("currentUser");
    updateAuthUI();
    alert("✅ Logged out successfully");
  });
  
  // Login and Signup buttons
  document.getElementById("login-btn").addEventListener("click", openLogin);
  document.getElementById("signup-btn").addEventListener("click", openSignup);
}

// Modal functions
function openLogin() {
  document.getElementById("login-modal").style.display = "block";
  document.getElementById("login-email").focus();
}

function closeLogin() {
  document.getElementById("login-modal").style.display = "none";
  document.getElementById("login-form").reset();
}

function openSignup() {
  document.getElementById("login-modal").style.display = "none";
  document.getElementById("signup-modal").style.display = "block";
  document.getElementById("signup-name").focus();
}

function closeSignup() {
  document.getElementById("signup-modal").style.display = "none";
  document.getElementById("signup-form").reset();
}

// Load and display products
function loadProducts() {
  const grid = document.getElementById("products-grid");
  grid.innerHTML = PRODUCTS.map(product => `
    <div class="product-card">
      <div class="product-image">${product.emoji}</div>
      <h3 class="product-name">${product.name}</h3>
      <p class="product-description">${product.description}</p>
      <p class="product-rating">${product.rating}</p>
      <p class="product-price">$${product.price}</p>
      <button class="btn-add-to-cart" onclick="addToCart(${product.id})">Add to Cart</button>
    </div>
  `).join("");
}

// Add to cart
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({ ...product, quantity: 1 });
  }
  
  updateCartCount();
}

// Update cart count badge
function updateCartCount() {
  const count = cart.reduce((total, item) => total + item.quantity, 0);
  document.getElementById("cart-count").textContent = count;
}

// Open cart modal
document.getElementById("cart-icon").addEventListener("click", () => {
  document.getElementById("cart-modal").style.display = "block";
  displayCart();
});

// Close cart modal
function closeCart() {
  document.getElementById("cart-modal").style.display = "none";
}

// Display cart items
function displayCart() {
  const cartItemsDiv = document.getElementById("cart-items");
  if (cart.length === 0) {
    cartItemsDiv.innerHTML = "<p style='text-align: center; color: #999;'>Your cart is empty</p>";
  } else {
    cartItemsDiv.innerHTML = cart.map((item, index) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.emoji} ${item.name}</div>
          <div class="cart-item-price">$${item.price}</div>
        </div>
        <div class="cart-item-qty">
          <button onclick="updateQty(${index}, -1)">-</button>
          <span>${item.quantity}</span>
          <button onclick="updateQty(${index}, 1)">+</button>
          <button class="btn-remove" onclick="removeFromCart(${index})">Remove</button>
        </div>
      </div>
    `).join("");
  }
  
  updateCartSummary();
}

// Update quantity
function updateQty(index, change) {
  cart[index].quantity += change;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }
  updateCartCount();
  displayCart();
}

// Remove from cart
function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartCount();
  displayCart();
}

// Update cart summary
function updateCartSummary() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;
  
  document.getElementById("subtotal").textContent = subtotal.toFixed(2);
  document.getElementById("tax").textContent = tax.toFixed(2);
  document.getElementById("total").textContent = total.toFixed(2);
}

// Checkout
function checkout() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }
  
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * 1.1;
  alert(`Order total: $${total.toFixed(2)}\n\nThank you for shopping with ShopHub!\nYour order has been placed.`);
  cart = [];
  updateCartCount();
  closeCart();
  loadProducts();
}

// Close modal when clicking outside
window.addEventListener("click", (e) => {
  const cartModal = document.getElementById("cart-modal");
  const loginModal = document.getElementById("login-modal");
  const signupModal = document.getElementById("signup-modal");
  
  if (e.target === cartModal) closeCart();
  if (e.target === loginModal) closeLogin();
  if (e.target === signupModal) closeSignup();
});

// Chat knowledge base for shopping
const SHOPPING_KB = {
  products: "We have 8 amazing products: Wireless Headphones, USB-C Cable, Phone Stand, Laptop Bag, Wireless Mouse, Screen Protector, Power Bank, and Keyboard. Click on any product to add it to your cart!",
  shipping: "We offer free shipping on orders over $50. Standard shipping takes 5-7 business days. Express shipping available for $9.99 (2-3 days).",
  payment: "We accept all major credit cards, debit cards, and PayPal. All payments are secure and encrypted.",
  returns: "We offer a 30-day money-back guarantee on all products. No questions asked!",
  account: "Create an account to track orders, save favorites, and get exclusive deals. Login from your profile menu.",
  deals: "Check our Deals section for weekly discounts and special offers on selected items.",
  tracking: "Track your order in real-time from your account dashboard after checkout.",
  warranty: "All products come with a 1-year manufacturer's warranty covering defects.",
  discount: "Use code WELCOME10 for 10% off your first order!",
  contact: "Contact us at support@shophub.com or call 1-800-SHOP-HUB (1-800-746-7482).",
};

// DOM elements
const launcher = document.getElementById("chat-launcher");
const chatWindow = document.getElementById("chat-window");
const chatBody = document.getElementById("chat-body");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatClose = document.getElementById("chat-close");

  // Load Chat UI and setup event listeners
function loadChatUI() {
  const quickButtons = document.querySelectorAll(".quick-btn");
  const voiceBtn = document.getElementById("voice-input-btn");
  
  // Debug: Check if speech recognition is available
  if (!recognition) {
    console.warn("Speech Recognition not available in this browser");
    if (voiceBtn) {
      voiceBtn.style.display = "none";
      voiceBtn.title = "Speech recognition not supported";
    }
  }
  
  // Open/close behavior
  launcher.addEventListener("click", () => {
    chatWindow.style.display = "flex";
    chatWindow.setAttribute("aria-modal", "true");
    chatInput.focus();
    if (!chatBody.dataset.welcomed) {
      addBotMessage("👋 Welcome to ShopHub! How can I help you today?\n\n💡 You can also click the 🎤 button to speak your question!");
      chatBody.dataset.welcomed = "true";
    }
  });

  chatClose.addEventListener("click", () => {
    chatWindow.style.display = "none";
    chatWindow.setAttribute("aria-modal", "false");
    launcher.focus();
  });

  // Submit handler with emotion-aware responses (no text-to-speech)
  chatForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;
    addUserMessage(text);
    chatInput.value = "";
    
    try {
      const response = await fetch(`http://localhost:3000/api/answer?q=${encodeURIComponent(text)}`);
      const data = await response.json();
      addBotMessage(data.answer, data.emotion);
      // Talkback disabled - no speech synthesis
    } catch (error) {
      const reply = findLocalAnswer(text);
      addBotMessage(reply);
      // Talkback disabled - no speech synthesis
    }
    
    chatBody.scrollTop = chatBody.scrollHeight;
  });

  // Voice input handler for long sentences
  if (voiceBtn && recognition) {
    voiceBtn.addEventListener("click", () => {
      if (!isListening) {
        // Test internet connection before starting
        fetch('https://www.google.com/favicon.ico', { mode: 'no-cors' })
          .catch(() => {
            console.warn("No internet connection detected!");
            addBotMessage(`⚠️ No internet connection. Speech recognition requires internet. Please check your connection or use text input.`);
            return;
          });
        
        chatInput.value = "";  // Clear input before starting
        try {
          recognition.start();
          isListening = true;
          voiceBtn.classList.add("listening");
          voiceBtn.title = "🎤 Listening... Click to stop & submit";
          console.log("Speech recognition started");
        } catch (e) {
          console.error("Failed to start recognition:", e);
          addBotMessage(`❌ Could not start speech recognition. Please use text input instead.`);
        }
      } else {
        recognition.stop();
        isListening = false;
        voiceBtn.classList.remove("listening");
        voiceBtn.title = "🎤 Click to speak";
        console.log("Speech recognition stopped");
      }
    });

    // Accumulate all spoken text without auto-submitting
    recognition.onresult = (event) => {
      let interimTranscript = "";
      let finalTranscript = "";
      
      // Process all results from the current session
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        
        if (event.results[i].isFinal) {
          finalTranscript += transcript + " ";  // Add space between sentences
        } else {
          interimTranscript += transcript;  // Show live speech
        }
      }
      
      // Update input with complete sentence (finals + interim)
      chatInput.value = (finalTranscript || interimTranscript).trim();
      
      // Visual feedback - show in chat body as user types
      console.log("Captured so far:", chatInput.value);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      
      // Only show critical errors - suppress common non-blocking errors
      if (event.error === "network") {
        console.error("NETWORK ERROR - Detailed Diagnosis:");
        console.error("1. Check if you have internet connection");
        console.error("2. Speech recognition requires access to Google's servers");
        console.error("3. Your network/firewall may be blocking Google APIs");
        console.error("4. Try: Restart router, disable VPN, or use text input instead");
        
        addBotMessage(`⚠️ Network Error: Speech recognition failed because Google's servers are unreachable. This could be due to:\n\n• No internet connection\n• Firewall/VPN blocking Google APIs\n• ISP restrictions\n\n✅ Workaround: Use text input to chat instead (just type and click Send)`);
        isListening = false;
        voiceBtn.classList.remove("listening");
        voiceBtn.title = "🎤 Network Error - Use text input";
      } else if (event.error === "not-allowed") {
        addBotMessage(`🔒 Microphone Blocked: Your browser or system is denying microphone access.\n\nFix:\n1. Check browser permissions (click lock 🔒 in address bar)\n2. Allow microphone for this site\n3. Restart browser\n4. Check Windows Sound Settings`);
        isListening = false;
        voiceBtn.classList.remove("listening");
        voiceBtn.title = "🎤 Microphone access denied";
      } else {
        // Suppress other errors - just keep listening
        console.log("Non-critical error, continuing to listen:", event.error);
      }
    };

    recognition.onend = () => {
      console.log("Recognition session ended");
      
      // Only show error if user explicitly clicked stop AND nothing was captured
      if (!isListening) {
        // User clicked the button to stop - normal end
        voiceBtn.title = "🎤 Click to speak";
      } else {
        // Recognition ended unexpectedly - auto-restart
        console.log("Recognition ended unexpectedly, restarting...");
        try {
          recognition.start();
        } catch (e) {
          console.log("Could not restart recognition:", e);
        }
      }
    };
  } else if (voiceBtn) {
    voiceBtn.style.display = "none";
  }

  // Quick actions
  quickButtons.forEach(btn => {
    btn.addEventListener("click", async () => {
      const key = btn.dataset.key;
      addUserMessage(key.charAt(0).toUpperCase() + key.slice(1));
      
      try {
        const response = await fetch(`http://localhost:3000/api/answer?q=${encodeURIComponent(key)}`);
        const data = await response.json();
        addBotMessage(data.answer, data.emotion);
        speakResponse(data.answer);
      } catch (error) {
        const reply = findLocalAnswer(key);
        addBotMessage(reply);
        speakResponse(reply);
      }
      
      chatBody.scrollTop = chatBody.scrollHeight;
    });
  });
}

// Text-to-Speech functionality
function speakResponse(text) {
  if (!speechSynthesis) return;
  
  // Stop any ongoing speech
  speechSynthesis.cancel();
  
  // Clean HTML tags from text for speech
  const cleanText = text.replace(/<[^>]*>/g, '').replace(/\n/g, ' ');
  
  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.rate = 0.95;
  utterance.pitch = 1;
  utterance.volume = 0.8;
  utterance.lang = 'en-US';
  
  speechSynthesis.speak(utterance);
}

// Find answer locally from shopping KB
function findLocalAnswer(input) {
  const term = input.toLowerCase().trim();
  
  for (const [key, answer] of Object.entries(SHOPPING_KB)) {
    if (term === key || term.includes(key) || key.includes(term)) {
      return answer;
    }
  }
  
  return "I'm not sure about that. Try asking about: products, shipping, payment, returns, account, deals, tracking, warranty, discount, or contact.";
}

// Message rendering with emotion indicator
function addUserMessage(text) {
  const el = document.createElement("div");
  el.className = "message user";
  el.textContent = text;
  chatBody.appendChild(el);
}

function addBotMessage(text, emotion = null) {
  const container = document.createElement("div");
  
  // Add emotion badge if emotion data is provided
  if (emotion) {
    const badge = document.createElement("div");
    badge.className = `emotion-badge ${emotion}`;
    badge.textContent = `Detected: ${emotion}`;
    container.appendChild(badge);
  }
  
  const el = document.createElement("div");
  el.className = "message bot";
  el.innerHTML = text.replace(/\n/g, "<br/>");
  container.appendChild(el);
  
  chatBody.appendChild(container);
}
