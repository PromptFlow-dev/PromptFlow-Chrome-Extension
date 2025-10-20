# PromptFlow 🚀

> Generate n8n workflows in just one prompt with PromptFlow

PromptFlow is a powerful Chrome extension and web application that revolutionizes workflow automation by allowing users to create complex n8n workflows using simple natural language prompts. No more manual node configuration - just describe what you want, and let AI build it for you.

## ✨ Features

### 🎯 **Core Functionality**
- **AI-Powered Workflow Generation**: Create n8n workflows from natural language descriptions
- **Browser Extension**: Seamless integration with n8n through Chrome extension
- **Real-time Injection**: Directly inject generated workflows into your n8n instance
- **Workflow Updates**: Intelligently updates existing workflows when on n8n workflow pages
- **Chat-based Interface**: Maintain conversation context for iterative workflow building
- **Clipboard Fallback**: Automatically copies workflow JSON if n8n credentials not configured

### 🔧 **Technical Features**
- **Dual Environment Support**: Works as both web app and Chrome extension
- **Shadow DOM Isolation**: Extension styles don't interfere with host page styling
- **Draggable Overlay**: Move the AI assistant anywhere on your screen
- **Responsive Design**: Optimized for both popup and full-screen experiences
- **Authentication System**: Secure user authentication with AuthMate integration
- **Modern UI/UX**: Beautiful gradient design with smooth animations and glassmorphism effects

### 🛡️ **Security & Performance**
- **Token-based Authentication**: Secure JWT token management
- **Chrome Storage Integration**: Persistent storage across browser sessions
- **Context-aware Operations**: Detects n8n pages and adapts functionality accordingly
- **Error Handling**: Comprehensive error handling and user feedback
- **Inline Styles**: Optimized for Shadow DOM with guaranteed visual rendering

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- Chrome Browser
- n8n instance (for workflow injection)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/promptflow.git
   cd promptflow
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Configure your AuthMate API key and backend URL
   ```

4. **Build the extension**
   ```bash
   npm run build
   ```

5. **Load the extension in Chrome**
   
   **Step-by-step guide:**
   
   a. Open Chrome and navigate to `chrome://extensions/`
   
   b. Enable **Developer mode** by toggling the switch in the top-right corner
   
   c. Click the **"Load unpacked"** button in the top-left
   
   d. Navigate to your project directory and select the **`dist`** folder
   
   e. The PromptFlow extension should now appear in your extensions list
   
   f. **Pin the extension** to your toolbar by clicking the puzzle icon and pinning PromptFlow
   
   **Troubleshooting:**
   - If you see errors, make sure you selected the `dist` folder (not the root project folder)
   - After making code changes, rebuild with `npm run build` and click the refresh icon on the extension card
   - Check the extension's service worker for any runtime errors

## 🏗️ Project Structure

```
promptflow/
├── src/
│   ├── components/          # React components
│   │   ├── dashboard/       # Dashboard components
│   │   ├── login/          # Authentication components
│   │   └── ...
│   ├── content/            # Chrome extension content scripts
│   ├── pages/              # Application pages
│   ├── api/                # API integration layer
│   └── assets/             # Static assets
├── public/                 # Public assets
├── manifest.json          # Chrome extension manifest
└── vite.config.js         # Vite configuration
```

## 🎮 Usage

### As Chrome Extension

1. **Install the extension** following the installation steps above

2. **Configure n8n credentials** (First time only)
   - Click the PromptFlow extension icon in your Chrome toolbar
   - Navigate to the Settings/Credentials page
   - Add your n8n instance URL and API key
   - Save the credentials

3. **Navigate to your n8n instance** (e.g., `https://your-n8n.instance.com`)

4. **Open a workflow** or create a new one in n8n

5. **Activate the AI Assistant**
   - The PromptFlow AI Assistant will appear as a draggable overlay in the top-left corner
   - You can drag it anywhere on the screen by clicking and holding the header

6. **Generate workflows**
   - Enter your prompt (e.g., "Send email when new row is added to Google Sheet")
   - Click "Create Workflow" or press Enter
   - The generated workflow will automatically inject into your n8n canvas

7. **Update existing workflows**
   - When on a workflow page, PromptFlow will update the current workflow instead of creating new
   - Perfect for iterative improvements and modifications

### As Web Application

1. **Start the development server**
   ```bash
   npm run dev
   ```
2. **Open browser** and navigate to `http://localhost:5173`
3. **Login** with your credentials
4. **Create workflows** using the dashboard interface
5. **Copy generated JSON** and import into n8n manually

### As Web Application

1. **Start the development server**
   ```bash
   npm run dev
   ```
2. **Open browser** and navigate to `http://localhost:5173`
3. **Login** with your credentials
4. **Create workflows** using the dashboard interface
5. **Copy generated JSON** and import into n8n manually

## 🔧 Development

### Available Scripts

```bash
# Development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Type checking
npm run type-check
```

### Environment Variables

```bash
VITE_AUTHMATE_API_KEY=your_authmate_api_key
VITE_API_BASE_URL=http://localhost:8000/api
```

## 🎨 Tech Stack

### Frontend
- **React 18** - Modern React with hooks
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Smooth animations and transitions
- **Lucide React** - Beautiful icons

### Backend Integration
- **AuthMate** - Authentication service
- **REST APIs** - RESTful API communication
- **Chrome APIs** - Extension integration

### Browser Extension
- **Manifest V3** - Modern Chrome extension format
- **Content Scripts** - n8n page injection
- **Background Scripts** - Service worker functionality
- **Chrome Storage** - Persistent data storage

## 🤝 API Integration

### Workflow API
```javascript
// Create workflow
const workflow = await workflowAPI.create(prompt, chatId);

// List workflows
const workflows = await workflowAPI.list();

// Get specific workflow
const workflow = await workflowAPI.get(workflowId);
```

### Chat API
```javascript
// Create chat
const chat = await chatAPI.create("Workflow Chat");

// List chats
const chats = await chatAPI.list();
```

## 🎯 Key Components

### ContentPage (`src/content/ContentPage.jsx`)
- Draggable AI assistant overlay that appears on n8n pages
- Features inline styles for Shadow DOM compatibility
- Handles workflow generation, injection, and clipboard operations
- Smart context detection for create vs update operations
- Collapsible UI with smooth animations

### Content Script (`src/content.jsx`)
- Sets up Shadow DOM for style isolation
- Manages extension visibility state
- Injects page context script for n8n communication
- Handles Chrome storage synchronization

### Injection Script (`public/injection.js`)
- Runs in page context to access n8n's Vuex store
- Handles workflow injection via `store.commit` or canvas paste
- Communicates with content script via `postMessage`

### WorkflowDashboard
- Main dashboard for managing workflows and chats in the web application
- Lists all created workflows with filtering options
- Displays chat history and conversation context

### ProtectedRoute
- Custom authentication wrapper for securing dashboard routes
- Validates tokens and redirects unauthorized users

## 🔒 Authentication Flow

1. **User logs in** through the login page
2. **Tokens are stored** in both localStorage and Chrome storage
3. **API requests** include authentication headers
4. **Protected routes** verify authentication before access
5. **Logout** clears all stored tokens

## 🚧 Development Roadmap

### Completed ✅
- [x] **Shadow DOM Isolation** - Prevents CSS conflicts with host pages
- [x] **Draggable UI** - Move assistant anywhere on screen
- [x] **Smart Workflow Updates** - Detects and updates existing workflows
- [x] **Clipboard Fallback** - Works without n8n credentials configured
- [x] **Inline Styles** - Guaranteed rendering in all contexts

### In Progress 🚀
- [ ] **Advanced Workflow Templates** - Pre-built workflow templates
- [ ] **Team Collaboration** - Share workflows with team members
- [ ] **Workflow Analytics** - Usage statistics and performance metrics
- [ ] **Custom Node Support** - Support for custom n8n nodes
- [ ] **Workflow Versioning** - Version control for workflows
- [ ] **Export/Import** - Workflow backup and sharing
- [ ] **Multi-browser Support** - Firefox and Edge extensions

## 🤝 Contributing

1. **Fork the repository**
2. **Create feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit changes** (`git commit -m 'Add amazing feature'`)
4. **Push to branch** (`git push origin feature/amazing-feature`)
5. **Open Pull Request**

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **n8n Team** - For creating an amazing workflow automation platform
- **React Team** - For the excellent frontend framework
- **Chrome Extension Team** - For the powerful extension APIs
- **AuthMate** - For authentication service integration

## 📞 Support

- **Documentation**: [docs.promptflow.me](https://docs.promptflow.me)
- **Issues**: [GitHub Issues](https://github.com/your-username/promptflow/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-username/promptflow/discussions)

---

**Made with ❤️ by the PromptFlow Team**