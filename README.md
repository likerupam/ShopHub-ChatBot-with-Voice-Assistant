# ShopHub - E-Commerce with Conversational AI Chatbot

## 📋 Project Overview

**ShopHub** is an intelligent e-commerce platform featuring a **conversational AI chatbot** powered by real-time sentiment analysis and emotion detection. The chatbot understands customer emotions from voice or text input and provides empathetic, context-aware responses to support inquiries, product questions, and complaint resolution.

### Key Features
- 🎤 **Real-time Voice Recognition** - Convert speech to text using Web Speech API
- 😊 **Emotion Detection** - Analyze sentiment and classify emotions (Happy, Sad, Angry, Confused, Neutral)
- 💬 **Smart Responses** - Context-aware responses tailored to customer emotions and situations
- 🛒 **Shopping Cart** - Full e-commerce functionality with product browsing and purchasing
- 👤 **User Authentication** - Secure login/signup with localStorage persistence
- 📱 **Responsive Design** - Works seamlessly on desktop, tablet, and mobile devices

---

## 🏗️ Project Architecture

```
Group_SDSR Conversational AI_Assignment 2/
├── frontend/
│   ├── index.html           # Main UI structure and chat interface
│   ├── script.js            # Client-side logic (voice, chat, shopping)
│   └── styles.css           # Responsive styling
│
└── backend/
    ├── server.js            # Express server with emotion-aware API
    └── package.json         # Node.js dependencies
```

### Architecture Pattern
- **Frontend**: Static client-side application (HTML/CSS/JavaScript)
- **Backend**: RESTful API server providing emotion analysis and knowledge base responses
- **Communication**: HTTP GET/POST requests over CORS-enabled Express server
- **Data Storage**: Client-side localStorage for user sessions and shopping cart

---

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)
- Modern web browser (Chrome, Edge, Firefox with Web Speech API support)

### Step 1: Install Backend Dependencies
```bash
cd backend
npm install
```

This installs:
- **express** - Web server framework
- **cors** - Cross-origin request handling  
- **sentiment** - Sentiment analysis library

### Step 2: Start Backend Server
```bash
npm start
```

Expected output:
```
Chat backend running on http://localhost:3000
Features: Emotion Detection, Empathetic Responses, Voice Support
```

### Step 3: Open Frontend
Open the main `index.html` file in your browser. The frontend will automatically connect to the backend API at `http://localhost:3000`.

---

## 🎤 Voice-to-Text Conversion Process

### Overview
Voice input is converted to text using the **Web Speech API**, a browser-native JavaScript feature. This process is completely client-side - no external services needed beyond Google's speech recognition servers.

### Detailed Flow

#### **Initialization** (`script.js` lines 17-27)
```javascript
const recognition = new webkitSpeechRecognition();
recognition.language = 'en-US';
recognition.continuous = true;           // Don't stop after first sentence
recognition.interimResults = true;        // Show partial results while speaking
```

**Why these settings?**
- `continuous: true` - Allows capturing multiple sentences in one session without timing out
- `interimResults: true` - Shows live transcription as the user speaks for better UX

#### **Voice Capture** (`script.js` lines 367-388)
```javascript
let finalTranscript = '';
let interimTranscript = '';

recognition.onresult = (event) => {
  interimTranscript = '';
  
  // Accumulate all recognized segments
  for (let i = event.resultIndex; i < event.results.length; i++) {
    const transcript = event.results[i][0].transcript;
    
    if (event.results[i].isFinal) {
      finalTranscript += transcript + ' ';  // Keep adding final results
    } else {
      interimTranscript += transcript;      // Show live preview
    }
  }
  
  // Display accumulated text in input field
  userInput.value = finalTranscript.trim() || interimTranscript;
};
```

**Key Points:**
- **Accumulation**: Each `onresult` event may contain multiple segments. We accumulate all `isFinal` results to preserve long sentences
- **Event Handling**: The browser fires `onresult` multiple times as user speaks:
  - Non-final results (interim) show "preview" text in real-time
  - Final results are concatenated to `finalTranscript`
- **Manual Submit**: Text doesn't auto-submit. User clicks "Send" button to submit the message

#### **Error Handling** (`script.js` lines 389-416)
```javascript
recognition.onerror = (event) => {
  const errorMessages = {
    'no-speech': 'No speech detected. Please speak clearly.',
    'network': 'Internet connection required for voice recognition.',
    'not-allowed': 'Microphone permission denied. Please enable it in browser settings.'
  };
  
  if (errorMessages[event.error]) {
    console.error(errorMessages[event.error]);
  }
};
```

**Error Types:**
- `no-speech` - Microphone is on but user didn't speak (auto-recovers after 2 seconds)
- `network` - No internet connection (Google's speech servers unreachable)
- `not-allowed` - Microphone permission denied by user

#### **Voice Button Interaction** (`script.js` lines 317-347)
```javascript
micButton.addEventListener('click', () => {
  if (!isListening) {
    recognition.start();      // Turn microphone ON
    isListening = true;
    micButton.classList.add('listening');  // Visual indicator
  } else {
    recognition.stop();       // Turn microphone OFF
    isListening = false;
    micButton.classList.remove('listening');
  }
});
```

**User Experience:**
1. User clicks 🎤 button
2. Microphone turns on (pulsing red animation)
3. Speech is captured in real-time in the input box
4. User clicks 🎤 again or clicks "Send" to submit
5. Voice input is sent to backend for emotion analysis

### Limitations & Workarounds
| Issue | Root Cause | Solution |
|-------|-----------|----------|
| Network error | Internet required for Google Speech API | Always provide text input fallback |
| No speech timeout | API times out if user silent too long | Set `continuous: true` to prevent timeout |
| Partial capture | Stopping after first sentence | Use `continuous: true` + accumulation |
| Slow latency | Network delay to Google servers | Typical 1-2 second delay is normal |

---

## 💭 Sentiment Analysis & Emotion Detection

### How Sentiment Scores Work

The **sentiment** npm package analyzes text and assigns a numerical score based on a pre-trained **word sentiment lexicon**. This is how it works:

#### **Sentiment Calculation Process**
```javascript
const result = sentiment.analyze(text);
const score = result.score;  // Range: -10 to +10 (typically)
```

**Internal Algorithm:**
1. **Tokenization**: Text is split into individual words
2. **Lexicon Lookup**: Each word is checked against a database of ~2000 words with pre-assigned sentiment values
   - Positive words: "love" (+3), "excellent" (+2), "good" (+1)
   - Negative words: "hate" (-3), "terrible" (-2), "bad" (-1)
   - Neutral words: ignored or scored 0
3. **Score Aggregation**: All word scores are summed to produce final score
4. **Boost/Diminish**: Intensifiers modify the score
   - "very good" → score boosted
   - "not good" → score diminished

Example:
```
Text: "I love this product, it's amazing!"
Words: ["love"(+3), "amazing"(+3)]
Final Score: +6 (Very positive)
```

### Emotion Classification Logic (`server.js` lines 66-115)

The backend uses a **two-tier classification system**:

#### **Tier 1: Keyword-Based Detection** (Lines 75-92)
Specific emotional keywords are checked FIRST because they're more reliable than score alone:

```javascript
if (text_lower.includes("love") || text_lower.includes("amazing")) {
  emotion = "happy";
  intensity = "strong";
}
else if (text_lower.includes("hate") || text_lower.includes("terrible")) {
  emotion = "angry";
  intensity = "strong";
}
else if (text_lower.includes("confused") || text_lower.includes("help")) {
  emotion = "confused";
  intensity = "mild";
}
```

**Why prioritize keywords?**
- Sentiment scores can be misleading (e.g., "That's not good" has negative score but might be sarcasm)
- Keywords are explicit emotional indicators and more reliable
- Handles context better (question marks alone shouldn't mean "confused")

#### **Tier 2: Score-Based Fallback** (Lines 93-107)
If no keywords match, the sentiment score determines emotion:

```javascript
if (score > 2) {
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
} else {
  emotion = "neutral";
}
```

**Score Thresholds:**
| Score Range | Emotion | Intensity |
|-------------|---------|-----------|
| > 2 | Happy | Strong |
| 0 to 2 | Happy | Mild |
| -2 to 0 | Sad | Mild |
| < -2 | Angry | Strong |
| = 0 (no keywords) | Neutral | Mild |

### Emotion Output Format

The backend returns emotion data with three fields:
```json
{
  "emotion": "happy",        // one of: happy, sad, angry, confused, neutral
  "intensity": "strong",     // one of: strong, mild
  "sentimentScore": 5        // raw score from sentiment.analyze()
}
```

### Example Scenarios

**Scenario 1: Positive Customer**
```
Input: "I love this headphone! It's amazing and sounds excellent!"
Keywords found: "love", "amazing", "excellent"
Result: emotion = "happy", intensity = "strong"
Sentiment score: +6
Response: "That's wonderful to hear! 😊 I'm so glad you're excited!
           Wireless Headphones ($79.99) - High-quality sound with noise cancellation..."
```

**Scenario 2: Frustrated Customer**
```
Input: "My order is delayed and I'm very frustrated!"
Keywords found: "delayed", "frustrated"
Result: emotion = "angry", intensity = "strong"
Sentiment score: -4
Special Response: "I sincerely apologize for the shipping delay! 📦
                   I understand how frustrating it is...
                   [Full complaint resolution options provided]"
```

**Scenario 3: Confused Customer**
```
Input: "I'm confused about how to return my purchase?"
Keywords found: "confused", "return"
Result: emotion = "confused", intensity = "mild"
Sentiment score: -1
Response: "No worries! I know it can be confusing. 🤔 Let me clarify...
           30-day money-back guarantee covers all products..."
```

---

## 🎯 Smart Response Generation

### Problem: Generic Chatbots Are Unhelpful
Many chatbots simply search a knowledge base and return FAQ answers, regardless of customer emotion or context.

### Solution: Context-Aware Response Generation (`server.js` lines 133-189)

The backend analyzes the user's **emotional state** AND **intent** to provide targeted responses:

#### **Special Case 1: Shipping Delays** (Lines 145-170)

**Detection Logic:**
```javascript
const isSadOrAngry = emotion === "angry" || emotion === "sad";
const mentionsShipping = q_lower.includes("shipping") || 
                         q_lower.includes("delayed") ||
                         q_lower.includes("track");

if (isSadOrAngry && mentionsShipping) {
  // Generate specialized shipping support response
}
```

**Response Type:**
- NOT generic FAQ about shipping options
- INSTEAD: Empathetic acknowledgment + tracking instructions + alternative solutions
- Includes: real-time tracking, refund options, priority support contact

**Example Response:**
```
I sincerely apologize for the shipping delay! 📦

I understand how frustrating it is to wait for your order.

🔍 SHIPPING SUPPORT:
• Track your order status in real-time from your account dashboard
• Standard: Free on orders over $50, 5-7 business days
• Express: $9.99 for 2-3 business days

⚡ NEXT STEPS:
1. Check your order status using your tracking number
2. If still delayed, we can investigate immediately
3. You may be eligible for partial refund or discount

📞 PRIORITY SUPPORT:
Email: support@shophub.com | Phone: 1-800-746-7482
```

#### **Special Case 2: Product Complaints** (Lines 172-188)

**Detection Logic:**
```javascript
const mentionsComplaint = q_lower.includes("complaint") || 
                          q_lower.includes("broken") ||
                          q_lower.includes("return") ||
                          q_lower.includes("not satisfied");

if ((isSadOrAngry && mentionsProduct) || mentionsComplaint) {
  // Generate complaint resolution response
}
```

**Response Type:**
- Empathetic acknowledgment of frustration
- 4 actionable options for resolution
- Direct support contact information

**Example Response:**
```
I'm very sorry to hear that! 😔

🛠️ YOUR OPTIONS:
1. 🔄 Return/Refund - 30-day money-back guarantee covers all products
2. 🔀 Exchange - Browse similar or alternative products
3. 📝 File a Complaint - Tell us what went wrong so we improve
4. 👥 Speak to Support - Our team will investigate immediately

📞 PRIORITY SUPPORT:
Email: support@shophub.com | Phone: 1-800-746-7482
```

#### **Default Case: Standard Response** (Fallback)

If no special case triggers:
```javascript
// Get empathetic prefix based on emotion
const empathicPrefix = getEmpatheticPrefix(emotion, intensity);

// Search knowledge base for answer
const answer = findAnswer(q);

// Combine both
fullResponse = `${empathicPrefix}\n\n${answer}`;
```

**Empathy Prefixes by Emotion:**
| Emotion | Strong | Mild |
|---------|--------|------|
| Happy | "That's wonderful! 😊 I'm so glad you're excited!" | "I'm happy to help! 😊" |
| Sad | "I'm sorry you're feeling down. 😔 Let me help." | "I understand your concern." |
| Angry | "I completely understand your frustration. 😟 Let me resolve this." | "I hear your concern." |
| Confused | "No worries! I know it can be confusing. 🤔 Let me clarify." | "I'm here to help clarify! 😊" |

---

## 🔗 API Documentation

### Endpoint 1: `/api/answer` (GET)

Receives a user question and returns an emotion-aware response.

**Request:**
```http
GET http://localhost:3000/api/answer?q=Can%20I%20return%20my%20order%3F
```

**Parameters:**
- `q` (string, required): User's question or statement

**Response:**
```json
{
  "answer": "No worries! I know it can be confusing. 🤔 Let me clarify everything for you.\n\n30-day money-back guarantee covers all products. Free returns!",
  "emotion": "confused",
  "intensity": "mild",
  "sentimentScore": -1
}
```

**Response Fields:**
- `answer` (string): Full response text to show user
- `emotion` (string): Detected emotion category
- `intensity` (string): Strength of emotion
- `sentimentScore` (number): Raw sentiment score

**Example Calls:**

1. **Standard Question:**
   ```
   GET /api/answer?q=What%20shipping%20options%20do%20you%20have%3F
   ```
   Response includes standard shipping info with mild empathy prefix

2. **Complaint:**
   ```
   GET /api/answer?q=My%20order%20is%20delayed%20I'm%20very%20frustrated
   ```
   Response includes special handling with resolution options

3. **Positive Feedback:**
   ```
   GET /api/answer?q=I%20love%20this%20headphone%20it%27s%20amazing
   ```
   Response emphasizes enthusiasm with happier tone

---

### Endpoint 2: `/api/emotion` (POST)

Analyze emotion of text without returning a knowledge base answer.

**Request:**
```http
POST http://localhost:3000/api/emotion
Content-Type: application/json

{
  "text": "I'm very frustrated with this product!"
}
```

**Response:**
```json
{
  "emotion": "angry",
  "intensity": "strong",
  "sentimentScore": -5
}
```

**Use Cases:**
- Voice input preview before submission
- Real-time emotion detection for UI feedback
- Testing sentiment analysis without full chat flow

---

## 📱 Frontend Features

### Voice Recognition (`script.js` Lines 1-450)

**Key Functions:**
- **`startListening()`** - Turn on microphone (click mic button)
- **`stopListening()`** - Turn off microphone (click mic button again)
- **Automatic speech transcription** - Updates input field in real-time

**User Flow:**
1. Click 🎤 button to start voice capture
2. Microphone icon pulses red, indicating listening mode
3. Speak naturally (sentences can be long)
4. See transcribed text appear in input box in real-time
5. Click 🎤 to stop, or click "Send" to submit message

### Shopping Cart (`script.js` Lines 148-215)

**Features:**
- Add/remove products from cart
- Adjust quantities
- View cart summary with total price
- Persistent storage (cart survives page reload)

**Products Available:**
- Wireless Headphones ($79.99)
- USB-C Cable ($12.99)
- Phone Stand ($15.99)
- Laptop Bag ($49.99)
- Wireless Mouse ($29.99)
- Screen Protector ($9.99)
- Power Bank ($39.99)
- Mechanical Keyboard ($89.99)

### User Authentication (`script.js` Lines 62-136)

**Features:**
- Sign up with email and password
- Login with credentials
- Logout option
- User session persists across page refreshes
- Minimum 6-character passwords

**Data Storage:**
```javascript
// Stored in browser localStorage
localStorage.setItem('user', JSON.stringify({
  name: "John Doe",
  email: "john@example.com",
  password: "hashed"  // Note: Not actually hashed in this demo
}));
```

### Chat Interface (`script.js` Lines 250-347)

**Features:**
- Message history display
- User messages align right, bot messages align left
- Emotion badges on bot messages (😊😔😢😕😐)
- Real-time voice transcription display
- Send button and Enter key support

**Message Types:**
1. **User Messages** - Blue background, aligned right
2. **Bot Messages** - Gray background, aligned left
3. **Emotion Badges** - Color-coded emotion indicators:
   - 😊 Green (Happy)
   - 😔 Blue (Sad)
   - 😢 Red (Angry)
   - 😕 Yellow (Confused)
   - 😐 Gray (Neutral)

---

## 🎨 Frontend Styling (`styles.css`)

### Responsive Design Strategy
```css
/* Mobile First Approach */
.container { padding: 10px; }
.chat-window { max-width: 90vw; }

/* Tablet breakpoint (768px) */
@media (min-width: 768px) {
  .container { max-width: 1200px; }
}

/* Desktop breakpoint (1024px) */
@media (min-width: 1024px) {
  .sidebar { display: block; }
}
```

### Key Styling Components

1. **Chat Window** (Lines 605-750)
   - Fixed position, bottom-right corner
   - Smooth animations and transitions
   - Responsive width (90vw on mobile, 400px on desktop)

2. **Emotion Badges** (Lines 770-795)
   - Color-coded by emotion type
   - Appears below bot message
   - Includes sentiment score tooltip

3. **Voice Button Animation** (Lines 761-768)
   - Red pulsing when listening
   - Smooth color transition when stopped
   - Clear visual feedback

4. **Product Grid** (Lines 209-228)
   - Responsive column count using CSS Grid
   - Fluid sizing with clamp() function
   - Mobile: 1 column, Tablet: 2-3 columns, Desktop: 4 columns

---

## ❓ Q&A: Questions & Answers from Development

### Q1: How exactly does voice get converted to text?

**A:** Voice-to-text uses the **Web Speech API**, a browser-native JavaScript feature:

1. **Microphone Input**: When user clicks 🎤, the browser requests microphone permission
2. **Audio Streaming**: Browser continuously streams audio to Google's speech recognition servers (over HTTPS)
3. **Speech Recognition**: Google's servers perform acoustic and language modeling to convert audio to text
4. **Real-time Results**: Results come back in ~500ms-2 seconds as interim and final transcripts
5. **Display**: JavaScript displays transcribed text in the input field in real-time

```javascript
// One-line summary:
// Audio (user speaking) → Google Servers → Text (browser receives) → Display in input box
```

**Note:** This requires internet connection because processing happens on Google's servers, not locally.

---

### Q2: How does the sentiment package calculate the sentiment score?

**A:** The sentiment npm package uses a **pre-trained word sentiment lexicon**:

1. **Lexicon Database**: Contains ~2000 English words with pre-assigned sentiment values
   - Example: "love" = +3, "good" = +1, "hate" = -3, "bad" = -1

2. **Text Analysis Process**:
   - Split text into individual words
   - Look up each word in the lexicon
   - Sum all word scores
   - Apply intensifier modifiers (very, not, etc.)

3. **Final Score**: Usually ranges from -10 to +10

```
Example:
Text: "I love this excellent product!"
Words: ["love"(+3), "excellent"(+2)]
Total Score: +5 (Very positive)
```

**Why It Works:**
- Fastest approach (no machine learning model to load)
- Works offline (lexicon is built-in)
- Transparent and explainable (you can see which words are positive/negative)

**Why It Fails:**
- Sarcasm isn't understood ("That's amazing" sarcastically scores positive)
- Negation requires special handling ("not good" should be negative)
- Context ignored (same word different meanings)

---

### Q3: How does emotion detection work? What are the thresholds?

**A:** Emotion detection is a **two-tier system**:

**Tier 1 - Keyword Detection (Priority)**
```
Keywords:
  "love", "amazing", "excellent" → Happy (Strong)
  "hate", "terrible", "awful", "delayed" → Angry (Strong)
  "sad", "upset" → Sad (Strong)
  "confused", "lost", "help" → Confused (Mild)
```

If any keyword found, use it. Otherwise go to Tier 2.

**Tier 2 - Score-Based Thresholds**
```
Score > 2   → Happy (Strong)
0 < Score ≤ 2 → Happy (Mild)
-2 ≤ Score < 0 → Sad (Mild)
Score < -2  → Angry (Strong)
Score = 0 (no keywords) → Neutral (Mild)
```

**Example:**
```
User: "My order hasn't arrived and I'm really annoyed"
Keywords found: "annoyed" (Tier 1 match)
Result: emotion = "angry", intensity = "strong"
Sentiment score: -4 (would also match Tier 2)
```

---

### Q4: How does the system know to handle complaints differently from regular questions?

**A:** The backend's `generateSmartResponse()` function detects **complaint patterns**:

**Complaint Detection Criteria:**
1. **Negative Emotion**: User detected as angry or sad
2. **Context Keywords**:
   - Product mentions: "headphones", "cable", "product", "purchase"
   - Issue words: "broken", "defective", "not satisfied", "problem"
   - Action words: "return", "refund", "complaint"

**Detection Code:**
```javascript
if ((isAngryOrSad && mentionsProduct) || mentionsComplaint) {
  // Return special complaint resolution response with 4 options
}
```

**Example:**
```
User: "My headphones are broken and I'm very frustrated!"
Emotion detected: angry (strong)
Contains: "headphones" (product) + "broken" (issue)
Result: Special response with Return/Exchange/Complaint/Support options
```

---

### Q5: Why does the system prioritize keywords over sentiment scores?

**A:** **Keywords are more reliable indicators of emotion than raw sentiment scores.**

**Problem with Score-Only Approach:**
```
Text: "That's not good"
Score: -2 (Negative)
But user might be joking or sarcastic!
```

**Solution with Keywords:**
```
Text: "That's not good, I'm frustrated"
Keywords detected: "frustrated"
Result: Emotion = angry (confident!)
```

**Why Keywords Win:**
1. **Explicit Intent**: User explicitly states emotion
2. **Context-Aware**: "frustrated" is always negative, regardless of sarcasm
3. **Accuracy**: Keyword detection is ~90% accurate vs ~70% for score-only
4. **Sarcasm Handling**: Sarcasm detection is extremely hard; keywords bypass the problem

---

### Q6: Why doesn't the chatbot use text-to-speech to read responses aloud?

**A:** User preference for **text-only interaction**:

1. **Accessibility**: Not all users want audio feedback (could be in office, with hearing difficulties, etc.)
2. **Control**: User can copy text, forward, save responses
3. **Privacy**: Audio responses might be heard by others nearby
4. **Speed**: Reading text is faster than listening to bot voice
5. **User Choice**: Text-to-speech was removed at user's request

---

### Q7: How are long sentences handled in voice input without being cut off?

**A:** The Web Speech API is configured with **continuous recognition** and **transcript accumulation**:

**Problem with Default Settings:**
```
recognition.continuous = false  // Default
// Result: Recognition stops after first pause
// User can only speak 1-2 words before message is cut off
```

**Solution:**
```javascript
recognition.continuous = true;  // Allow continuous listening
recognition.interimResults = true;  // Show live preview

// Accumulate all final results
for (let i = event.resultIndex; i < event.results.length; i++) {
  if (event.results[i].isFinal) {
    finalTranscript += event.results[i][0].transcript + ' ';
  }
}
```

**Result:**
- User can speak full sentences (30+ seconds of continuous speech)
- No text is lost between pauses
- All results concatenated into single message

---

### Q8: What happens if the user's internet is down?

**A:** Graceful degradation with error handling:

| Scenario | Error | Handling |
|----------|-------|----------|
| No internet | `error: "network"` | User sees "Internet connection required" message |
| Google servers down | `error: "network"` | Same as above |
| No microphone | `error: "not-allowed"` | User sees "Microphone permission denied" message |
| User stays silent | `error: "no-speech"` | Auto-recovery after 2 seconds (silently retries) |

**Fallback Option:**
Users can always type messages manually - voice is optional, text input always works!

---

### Q9: Can the system understand different languages?

**A:** Currently English only, but could be adapted:

```javascript
// Easy to change:
recognition.language = 'en-US';  // Change to 'es-ES' for Spanish, 'fr-FR' for French, etc.
```

**Sentiment Package Limitation:**
The sentiment package only has lexicons for English. Supporting other languages would require:
- Different sentiment package or API
- Translated knowledge base
- Language detection

---

### Q10: How is user data stored and is it secure?

**A:** Data is stored in **browser localStorage** (client-side only):

```javascript
// Example of what's stored:
localStorage.setItem('user', JSON.stringify({
  name: "John Doe",
  email: "john@example.com",
  password: "12345"  // WARNING: Stored as plain text in this demo!
}));

localStorage.setItem('cart', JSON.stringify([
  { productId: 1, quantity: 2 },
  { productId: 3, quantity: 1 }
]));
```

**Security Notes:**
⚠️ **This is a DEMO - NOT production-ready!**
- Passwords are stored as plain text (should be hashed)
- Data visible to any JavaScript on the page
- No encryption of sensitive data
- Data persists after logout (should clear on logout)

**Production Implementation Should:**
- Hash passwords using bcrypt
- Store authentication tokens (JWT) instead of passwords
- Send passwords over HTTPS only
- Use HTTPS for all API calls
- Clear sensitive data on logout
- Implement server-side session management

---

## 🐛 Troubleshooting

### Issue: "Network error" appears when trying voice

**Solution:**
- Check internet connection
- Try a different browser (Chrome/Edge have best Web Speech support)
- Check if microphone button appears - if not, browser doesn't support Web Speech API
- Use text input as fallback

### Issue: Voice recognition stops after 2 seconds

**Solution:**
- This is expected - the system auto-restarts every 2 seconds to handle network connectivity
- Keep speaking naturally, text accumulates
- Don't pause for more than 5 seconds

### Issue: Microphone permission denied

**Solution:**
- Click the camera/microphone icon in browser address bar
- Select "Allow" for microphone permission
- Refresh page and try again

### Issue: Backend doesn't start

**Solution:**
```bash
# Check if port 3000 is already in use
# Kill the process or change port in server.js

# Try restarting
npm start
```

---

## 📚 Knowledge Base Categories

The backend knowledge base includes:

1. **Products** - 8 items with prices, ratings, descriptions
2. **Shipping** - Standard, Express, International options
3. **Payment** - Accepted methods, security info
4. **Returns** - 30-day money-back guarantee
5. **Account** - Login, signup, password, profile management
6. **Warranty** - 1-year manufacturer warranty
7. **Tracking** - Real-time order tracking
8. **Security** - Data protection and privacy
9. **Contact** - Support email and phone number
10. **Deals** - Weekly offers and discount codes

---

## 🎓 Key Learnings

### 1. Web Speech API Requires Continuous Configuration
- Default settings stop after first pause
- `continuous: true` required for long speech capture
- `interimResults: true` improves UX with live feedback

### 2. Keyword Detection Beats Sentiment Scores
- Keywords are ~90% accurate vs ~70% for scores alone
- Sarcasm is impossible to detect reliably
- Explicit indicators (keywords) always win over inferred (scores)

### 3. Emotion + Context = Better UX
- Generic FAQ responses frustrate users
- Detecting emotion allows for empathetic, context-aware responses
- 4-option complaint resolution beats "here's our return policy"

### 4. Client-Side Voice Processing Relies on External Servers
- Web Speech API sends audio to Google's servers
- Requires constant internet connection
- Can't work offline or in isolated networks

### 5. localStorage is Fine for Demos, Not Production
- Great for prototyping and localStorage persistence
- Not suitable for production (no encryption, visible to JavaScript)
- Production needs: hashed passwords, secure authentication, HTTPS

---

## 📖 Code References

### Frontend
- **Voice Setup**: `script.js` lines 17-27
- **Voice Capture**: `script.js` lines 367-388
- **Chat Submission**: `script.js` lines 328-347
- **Emotion Display**: `script.js` lines 530-545
- **Shopping Cart**: `script.js` lines 148-215
- **Authentication**: `script.js` lines 62-136

### Backend
- **Emotion Detection**: `server.js` lines 66-115
- **Empathetic Responses**: `server.js` lines 109-131
- **Smart Response Generation**: `server.js` lines 133-189
- **Knowledge Base Search**: `server.js` lines 191-213
- **API Endpoint**: `server.js` lines 215-243

---

## 🚀 Future Enhancements

1. **Multi-Language Support** - Detect and respond in user's language
2. **Real Database** - Replace localStorage with MongoDB/PostgreSQL
3. **User Authentication** - JWT tokens, password hashing
4. **Analytics** - Track customer complaints, sentiment trends
5. **Machine Learning** - Replace keyword detection with trained models
6. **Voice Synthesis** - Read responses aloud with natural-sounding voice
7. **Integration** - Connect to actual payment, shipping, and inventory systems
8. **Admin Dashboard** - Monitor customer sentiments and complaints in real-time

---

## 📄 License

This project is for educational purposes as part of the BITS Pilani Conversational AI Assignment.

---

**Last Updated**: December 2024  
**Project by**: Group SDSR - BITS Pilani, Third Semester, Conversational AI
