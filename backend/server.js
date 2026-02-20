// server.js
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import Sentiment from "sentiment";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// Initialize sentiment analyzer
const sentiment = new Sentiment();

// Serve static files from parent directory
app.use(express.static(path.join(__dirname, "..")));

// Comprehensive shopping knowledge base
const KNOWLEDGE_BASE = {
  products: {
    headphones: "Wireless Headphones ($79.99) - High-quality sound with noise cancellation. ★★★★★",
    cable: "USB-C Cable ($12.99) - Fast charging compatible with all modern devices. ★★★★☆",
    stand: "Phone Stand ($15.99) - Adjustable height for comfortable viewing. ★★★★★",
    bag: "Laptop Bag ($49.99) - Spacious storage for laptops up to 15 inches. ★★★★☆",
    mouse: "Wireless Mouse ($29.99) - Precision control with 2.4GHz wireless. ★★★★★",
    protector: "Screen Protector ($9.99) - Tempered glass for durability. ★★★★☆",
    powerbank: "Power Bank ($39.99) - 20000mAh capacity, charges 2 devices simultaneously. ★★★★★",
    keyboard: "Mechanical Keyboard ($89.99) - Tactile switches, RGB lighting. ★★★★★"
  },
  shipping: {
    standard: "Standard shipping: Free on orders over $50, 5-7 business days.",
    express: "Express shipping: $9.99 for 2-3 business days delivery.",
    international: "International shipping available to 100+ countries."
  },
  payment: {
    methods: "We accept Visa, Mastercard, American Express, Discover, and PayPal.",
    security: "All payments are encrypted with SSL security."
  },
  returns: "30-day money-back guarantee on all products. Free returns!",
  account: {
    login: "Click the 'Login' button in the top right. Enter your registered email and password. If you don't have an account yet, click 'Sign Up'.",
    signup: "Click the 'Sign Up' button in the top right. Enter your full name, email, and a password (minimum 6 characters). Confirm your password and click 'Sign Up'. Your account will be created instantly!",
    password: "Use a strong password with at least 6 characters. Make sure to confirm it matches during signup. You can use letters, numbers, and special characters for better security.",
    profile: "After logging in, your name will appear in the top right corner. Click the 'Logout' button to sign out of your account.",
    "forgot-password": "We don't have a password recovery option yet, but you can create a new account with a different password. Contact support if you need help.",
    benefits: "Create an account to: save your shopping history, track orders, get exclusive member discounts, and manage your preferences easily."
  },
  deals: "Check our weekly deals and special offers. Use code WELCOME10 for 10% off first order!",
  warranty: "All products come with 1-year manufacturer warranty covering defects.",
  tracking: "Track your order in real-time from your account dashboard.",
  security: {
    safe: "Your data is protected with military-grade SSL encryption. We never share your information with third parties.",
    privacy: "Read our Privacy Policy for details on how we collect and use your data.",
    "two-factor": "Consider using a strong, unique password for your account to keep it secure."
  },
  contact: "Email: support@shophub.com | Phone: 1-800-746-7482 (Mon-Fri, 9AM-5PM EST)"
};

// Emotion Detection and Classification
function detectEmotion(text) {
  const result = sentiment.analyze(text);
  const score = result.score;
  
  // Classify emotion based on sentiment score and keywords
  let emotion = "neutral";
  let intensity = "mild";
  
  // Check for specific emotional keywords
  const text_lower = text.toLowerCase();
  
  // Strong positive emotions
  if (text_lower.includes("love") || text_lower.includes("amazing") || 
      text_lower.includes("excellent") || text_lower.includes("fantastic")) {
    emotion = "happy";
    intensity = "strong";
  }
  // Angry/Frustrated emotions (check BEFORE confused to avoid misclassification with question marks)
  else if (text_lower.includes("hate") || text_lower.includes("terrible") || 
           text_lower.includes("awful") || text_lower.includes("worst") ||
           text_lower.includes("not happy") || text_lower.includes("unhappy") ||
           text_lower.includes("annoyed") || text_lower.includes("frustrated") ||
           text_lower.includes("delayed") || text_lower.includes("waiting") ||
           text_lower.includes("disappointed")) {
    emotion = "angry";
    intensity = "strong";
  }
  // Sad emotions
  else if (text_lower.includes("sad") || text_lower.includes("upset")) {
    emotion = "sad";
    intensity = "strong";
  }
  // Confused/Frustrated (only if no other emotions detected)
  else if (text_lower.includes("confused") || text_lower.includes("lost") || 
           text_lower.includes("help")) {
    emotion = "confused";
    intensity = "mild";
  }
  // Score-based classification
  else if (score > 2) {
    emotion = "happy";
    intensity = "strong";
  } else if (score > 0) {
    emotion = "happy";
    intensity = "mild";
  } else if (score < -2) {
    emotion = "angry";
    intensity = "strong";
  } else if (score < 0) {
    emotion = "sad";
    intensity = "mild";
  }
  
  return { emotion, intensity, score };
}

// Generate empathetic response based on emotion
function getEmpatheticPrefix(emotion, intensity) {
  const empathyMap = {
    happy: {
      strong: "That's wonderful to hear! 😊 I'm so glad you're excited!",
      mild: "I'm happy to help! 😊"
    },
    sad: {
      strong: "I'm sorry you're feeling down. 😔 Let me help make things better.",
      mild: "I understand your concern. Let me assist you."
    },
    angry: {
      strong: "I completely understand your frustration. 😟 Let me resolve this for you right away.",
      mild: "I hear your concern. Let me help fix this."
    },
    confused: {
      strong: "No worries! I know it can be confusing. 🤔 Let me clarify everything for you.",
      mild: "I'm here to help clarify! 😊"
    },
    neutral: {
      strong: "Got it! Here's what you need to know:",
      mild: "Sure, I can help with that!"
    }
  };
  
  return empathyMap[emotion]?.[intensity] || empathyMap.neutral.mild;
}

// Smart response generator based on emotion and intent
function generateSmartResponse(question, emotion, intensity) {
  const q_lower = question.toLowerCase();
  
  // Detect negative sentiment + product mention = dissatisfied customer
  const isSadOrAngry = emotion === "angry" || emotion === "sad";
  
  const mentionsShipping = q_lower.includes("shipping") || q_lower.includes("delayed") ||
                           q_lower.includes("delivery") || q_lower.includes("waiting") ||
                           q_lower.includes("track");
  
  const mentionsProduct = q_lower.includes("headphones") || q_lower.includes("cable") || 
                          q_lower.includes("phone") || q_lower.includes("stand") ||
                          q_lower.includes("bag") || q_lower.includes("mouse") ||
                          q_lower.includes("keyboard") || q_lower.includes("protector") ||
                          q_lower.includes("powerbank") || q_lower.includes("bought") ||
                          q_lower.includes("purchase");
  
  const mentionsComplaint = q_lower.includes("complaint") || q_lower.includes("issue") ||
                            q_lower.includes("problem") || q_lower.includes("return") ||
                            q_lower.includes("refund") || q_lower.includes("broken") ||
                            q_lower.includes("defective") || q_lower.includes("damaged") ||
                            q_lower.includes("not happy") || q_lower.includes("not satisfied");
  
  // Special handling for shipping delays
  if (isSadOrAngry && mentionsShipping) {
    return {
      answer: `I sincerely apologize for the shipping delay! 📦\n\n` +
              `I understand how frustrating it is to wait for your order. Here's what I can help:\n\n` +
              `🔍 SHIPPING SUPPORT:\n` +
              `• Track your order status in real-time from your account dashboard\n` +
              `• Standard shipping: Free on orders over $50, takes 5-7 business days\n` +
              `• Express shipping: $9.99 for 2-3 business days\n\n` +
              `⚡ NEXT STEPS:\n` +
              `1. Check your order status using your tracking number\n` +
              `2. If still delayed, we can investigate immediately\n` +
              `3. You may be eligible for a partial refund or discount on future orders\n\n` +
              `📞 PRIORITY SUPPORT:\n` +
              `Email: support@shophub.com | Phone: 1-800-746-7482\n` +
              `Mon-Fri, 9AM-5PM EST\n\n` +
              `We truly appreciate your patience and will make this right! 💙`,
      isComplaint: true
    };
  }
  
  // If user is unhappy about a product
  if ((isSadOrAngry && mentionsProduct) || mentionsComplaint) {
    return {
      answer: `I'm very sorry to hear that! 😔 We're committed to making this right.\n\n` +
              `🛠️ YOUR OPTIONS:\n` +
              `1. 🔄 Return/Refund - Our 30-day money-back guarantee covers all products\n` +
              `2. 🔀 Exchange - Browse similar or alternative products\n` +
              `3. 📝 File a Complaint - Tell us what went wrong so we improve\n` +
              `4. 👥 Speak to Support - Our team will investigate immediately\n\n` +
              `📞 PRIORITY SUPPORT:\n` +
              `Email: support@shophub.com | Phone: 1-800-746-7482\n` +
              `Mon-Fri, 9AM-5PM EST\n\n` +
              `Which option works best for you?`,
      isComplaint: true
    };
  }
  
  return null;  // Return null if no special handling needed
}

// Search function with improved matching
function findAnswer(q) {
  const term = q.toLowerCase().trim();
  
  // Search through all categories and subcategories
  for (const [category, items] of Object.entries(KNOWLEDGE_BASE)) {
    if (typeof items === "object") {
      // Check if category matches
      if (term.includes(category) || category.includes(term)) {
        if (typeof items === "string") return items;
        // If subcategories, list them
        return `${category.toUpperCase()}:\n` + 
          Object.entries(items).map(([key, val]) => `• ${key}: ${val}`).join("\n");
      }
      
      // Check subcategories
      for (const [key, answer] of Object.entries(items)) {
        if (typeof answer === "string") {
          if (term === key || term.includes(key) || key.includes(term)) {
            return answer;
          }
        }
      }
    }
  }
  
  // If no match, suggest topics
  return "Try asking about: products, shipping, payment, returns, login, signup, account, deals, warranty, tracking, security, or contact us.";
}

// API endpoint for emotion-aware responses
app.get("/api/answer", (req, res) => {
  const q = req.query.q || "";
  
  // Detect emotion from user input
  const emotionData = detectEmotion(q);
  
  // Check for special handling (complaints, dissatisfaction, etc)
  const smartResponse = generateSmartResponse(q, emotionData.emotion, emotionData.intensity);
  
  let fullResponse;
  if (smartResponse) {
    // Use smart response for special cases
    fullResponse = smartResponse.answer;
  } else {
    // Get empathetic prefix
    const empathicPrefix = getEmpatheticPrefix(emotionData.emotion, emotionData.intensity);
    
    // Get the answer from knowledge base
    const answer = findAnswer(q);
    
    // Combine empathetic prefix with answer
    fullResponse = `${empathicPrefix}\n\n${answer}`;
  }
  
  res.json({ 
    answer: fullResponse,
    emotion: emotionData.emotion,
    intensity: emotionData.intensity,
    sentimentScore: emotionData.score
  });
});

// API endpoint for emotion detection and voice processing
app.post("/api/emotion", (req, res) => {
  const { text } = req.body;
  
  if (!text) {
    return res.status(400).json({ error: "Text is required" });
  }
  
  const emotionData = detectEmotion(text);
  
  res.json({
    emotion: emotionData.emotion,
    intensity: emotionData.intensity,
    sentimentScore: emotionData.score
  });
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Chat backend running on http://localhost:${PORT}`);
  console.log("Features: Emotion Detection, Empathetic Responses, Voice Support");
});
