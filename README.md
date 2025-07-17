# Dialogflow CX Chatbot Templates

A comprehensive full-stack solution for building chatbots using Angular frontend, Flask backend, and Google Dialogflow CX API. This project provides multiple ready-to-use chatbot templates and a complete integration framework.

![Chatbot Templates](https://img.shields.io/badge/Angular-20.1.0-red)
![Flask](https://img.shields.io/badge/Flask-3.0.0-green)
![Dialogflow CX](https://img.shields.io/badge/Dialogflow%20CX-API-blue)

## 🚀 Features

- **Angular Frontend**: Modern, responsive chatbot UI with multiple themes
- **Flask Backend**: RESTful API for Dialogflow CX integration
- **Multiple Templates**: Pre-configured chatbot templates for different use cases
- **Real-time Chat**: Live messaging with typing indicators
- **Session Management**: Persistent chat sessions across interactions
- **Health Monitoring**: Backend connectivity and status monitoring
- **Responsive Design**: Mobile-friendly interface
- **Template Switching**: Easy switching between different chatbot types

## 📋 Prerequisites

- Node.js (v18 or higher)
- Python (v3.8 or higher)
- Google Cloud Project with Dialogflow CX enabled
- Google Cloud Service Account with Dialogflow CX permissions

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Yash-Kavaiya/Angular-Flask-Dialogflow-API.git
cd Angular-Flask-Dialogflow-API
```

### 2. Backend Setup (Flask)

```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
# Edit .env with your Google Cloud and Dialogflow settings

# Run the Flask server
python app.py
```

### 3. Frontend Setup (Angular)

```bash
# Navigate to Angular directory
cd Angular-flask-Dialogflow-api

# Install Node.js dependencies
npm install

# Build the application
npm run build

# Serve the application
npm start
```

### 4. Google Cloud Configuration

1. **Create a Google Cloud Project**
2. **Enable Dialogflow CX API**
3. **Create a Service Account**
   - Go to IAM & Admin > Service Accounts
   - Create a new service account
   - Download the JSON key file
4. **Set up Dialogflow CX Agent**
   - Create a new agent in Dialogflow CX Console
   - Note the Project ID, Location, and Agent ID
5. **Update Environment Variables**
   ```env
   GOOGLE_CLOUD_PROJECT=your-project-id
   DIALOGFLOW_LOCATION=global
   DIALOGFLOW_AGENT_ID=your-agent-id
   GOOGLE_APPLICATION_CREDENTIALS=path/to/service-account-key.json
   ```

## 🎯 Available Templates

### 1. Basic Q&A Bot
- Simple question and answer functionality
- General conversation handling
- Basic FAQ responses
- Perfect for getting started

### 2. Customer Service Bot
- Support ticket creation
- Issue escalation workflows
- Customer data lookup
- Professional support interface

### 3. FAQ Bot
- Predefined question categories
- Search functionality
- Structured knowledge base
- Easy content management

### 4. Multi-language Bot
- Language detection
- Multi-language responses
- Cultural adaptation
- Global support capabilities

## 🏗️ Architecture

```
┌─────────────────┐    HTTP/REST    ┌─────────────────┐    gRPC     ┌─────────────────┐
│                 │    Requests     │                 │   Calls     │                 │
│  Angular        │◄──────────────► │  Flask          │◄──────────► │  Dialogflow CX  │
│  Frontend       │                 │  Backend        │             │  API            │
│                 │                 │                 │             │                 │
└─────────────────┘                 └─────────────────┘             └─────────────────┘
       │                                     │                              │
       │                                     │                              │
       ▼                                     ▼                              ▼
┌─────────────────┐                 ┌─────────────────┐             ┌─────────────────┐
│                 │                 │                 │             │                 │
│  - Components   │                 │  - REST APIs    │             │  - NLP Engine   │
│  - Services     │                 │  - Session Mgmt │             │  - Intent Recog │
│  - Routing      │                 │  - Error Handle │             │  - Entity Extact│
│  - State Mgmt   │                 │  - CORS Config  │             │  - Fulfillment  │
│                 │                 │                 │             │                 │
└─────────────────┘                 └─────────────────┘             └─────────────────┘
```

## 🔧 API Endpoints

### Backend Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check backend health and Dialogflow connection |
| POST | `/api/chat` | Send message to chatbot |
| POST | `/api/session/new` | Create new chat session |
| GET | `/api/templates` | Get available chatbot templates |
| GET | `/api/config` | Get current Dialogflow configuration |

### Request/Response Examples

#### Send Message
```bash
POST /api/chat
Content-Type: application/json

{
  "message": "Hello, how can you help me?",
  "session_id": "optional-session-id"
}
```

Response:
```json
{
  "user_message": "Hello, how can you help me?",
  "bot_response": "Hi! I'm here to help you with any questions you have.",
  "session_id": "generated-session-id",
  "intent": "greeting",
  "confidence": 0.95
}
```

## 🎨 Frontend Components

### ChatbotComponent
Main chatbot interface with:
- Message display area
- Input field with send button
- Typing indicators
- Connection status
- Session management

### TemplatesComponent
Template selection interface:
- Template cards with descriptions
- Feature lists
- Quick access to chatbot
- Template switching

### MessageComponent
Individual message display:
- User/bot message styling
- Timestamp display
- Intent and confidence info
- Responsive design

## 🚀 Deployment

### Development
```bash
# Terminal 1: Start Flask backend
cd backend
python app.py

# Terminal 2: Start Angular frontend
cd Angular-flask-Dialogflow-api
npm start
```

### Production

#### Docker Deployment
```dockerfile
# Backend Dockerfile
FROM python:3.9-slim
COPY backend/ /app
WORKDIR /app
RUN pip install -r requirements.txt
CMD ["gunicorn", "--bind", "0.0.0.0:5000", "app:app"]

# Frontend Dockerfile
FROM node:18-alpine
COPY Angular-flask-Dialogflow-api/ /app
WORKDIR /app
RUN npm install && npm run build
FROM nginx:alpine
COPY --from=0 /app/dist/Angular-flask-Dialogflow-api /usr/share/nginx/html
```

#### Cloud Deployment
- **Google App Engine**: Deploy Flask backend
- **Firebase Hosting**: Deploy Angular frontend
- **Google Cloud Run**: Containerized deployment

## 🔒 Security Considerations

- **API Keys**: Never expose Google Cloud credentials in frontend
- **CORS**: Configure appropriate CORS policies
- **Authentication**: Implement user authentication for production
- **Rate Limiting**: Add rate limiting to prevent abuse
- **Input Validation**: Sanitize all user inputs
- **HTTPS**: Use HTTPS in production

## 🧪 Testing

### Backend Tests
```bash
cd backend
python -m pytest tests/
```

### Frontend Tests
```bash
cd Angular-flask-Dialogflow-api
npm test
```

### End-to-End Tests
```bash
cd Angular-flask-Dialogflow-api
npm run e2e
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the `/docs` folder for detailed guides
- **Issues**: Report bugs and request features via GitHub Issues
- **Discussions**: Join community discussions in GitHub Discussions

## 🔗 Useful Links

- [Dialogflow CX Documentation](https://cloud.google.com/dialogflow/cx/docs)
- [Angular Documentation](https://angular.dev)
- [Flask Documentation](https://flask.palletsprojects.com/)
- [Google Cloud Console](https://console.cloud.google.com/)

## 🏆 Acknowledgments

- Google Cloud Dialogflow CX team
- Angular and Flask communities
- Contributors and beta testers

---

**Built with ❤️ for developers who want to build amazing chatbots**