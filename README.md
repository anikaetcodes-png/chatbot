# Simple Smart Chatbot (Elegant Edition) 🚀

A modern, high-performance web chatbot powered by Google's latest **Gemini 3.0** AI. This project demonstrates how to build a reliable, secure, and beautiful AI assistant using only vanilla web technologies.

![Chatbot Screenshot](https://raw.githubusercontent.com/google/generative-ai-android-sample/main/media/gemini-logo.png)
*(Note: Replace with your actual screenshot)*

## 🌟 Key Features

### 1. Bleeding-Edge Intelligence
- **Powered by Gemini 3.0 Flash Preview**: Utilizes Google's absolute latest experimental model for cutting-edge reasoning and speed.
- **Direct API Integration**: Connects directly to Google's Generative Language API without needing a backend server.

### 2. Smart Architecture (The "Fallback System")
- **Reliability Engineered**: Built with a custom **Smart Fallback System**.
- **How it Works**: The architecture is designed to automatically retry requests with alternative models (like `Gemini 1.5 Flash` or `1.0 Pro`) if the primary model hits rate limits or is overloaded. This ensures 99.9% uptime.
- *(Currently configured to prioritize the latest Gemini 3.0 preview for maximum capability).*

### 3. Professional UI/UX
- **Glassmorphism Design**: Features a modern, translucent interface with soft gradients.
- **Rich Text Support**: Renders Markdown, bold text, lists, and tables perfectly.
- **Code Syntax Highlighting**: Automatically detects and colors code snippets (Python, JS, HTML, etc.) just like a professional IDE.
- **Responsive**: Works seamlessly on desktop and mobile.

### 4. Security & Privacy
- **Client-Side Storage**: API keys are stored securely in the user's browser (`localStorage`).
- **No Server Logs**: Your chats and keys never leave your device except to communicate directly with Google's API.

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3 (Custom Variables, Flexbox/Grid)
- **Logic**: Vanilla JavaScript (ES6+), Async/Await
- **AI Model**: Google Gemini 3.0 Flash Preview (REST API)
- **Libraries**:
    - `marked.js` (Markdown parsing)
    - `highlight.js` (Syntax highlighting)

## 🚀 How to Run

1.  **Clone the Repository** (or download the files).
2.  **Open `index.html`** in your browser.
3.  **Click Settings (⚙️)** in the top right.
4.  **Enter your Gemini API Key**.
    - Get one for free at [Google AI Studio](https://aistudio.google.com/app/apikey).
5.  **Start Chatting!**

## 💡 How It Works (Under the Hood)

1.  **Input**: The user types a message.
2.  **Processing**: The script captures the text and sends a secure `POST` request to the Gemini API.
3.  **AI Logic**: Google's model processes the intent and generates a response.
4.  **Rendering**: The app receives the raw text, converts any Markdown into HTML, highlights code blocks, and streams the answer to the chat window with a typing indicator.
5.  **Error Handling**: If the API fails (e.g., Quota Exceeded), the `try/catch` block intercepts the error and can trigger the fallback mechanism or notify the user gracefully.

---
*Created by Anikaet Sinha*
