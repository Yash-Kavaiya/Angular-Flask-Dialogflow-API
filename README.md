# Angular Flask Dialogflow API

A full-stack AI-powered chatbot application built with Angular, Flask, and Google Dialogflow. This application provides an interactive chat interface that leverages Google's Dialogflow natural language understanding to create intelligent conversational experiences.

## Features

- **Modern Angular Frontend**: Built with Angular 20 with server-side rendering support
- **Flask RESTful API**: Python-based backend with clean API endpoints
- **Dialogflow Integration**: Powered by Google Dialogflow for natural language processing
- **Real-time Chat Interface**: Beautiful, responsive chatbot UI with typing indicators
- **Session Management**: Maintains conversation context across messages
- **Intent Recognition**: Displays detected intents and confidence scores
- **Health Monitoring**: Backend connectivity status indicator
- **Conversation Reset**: Ability to reset chat sessions

## Project Structure

```
Angular-Flask-Dialogflow-API/
├── backend/                        # Flask backend
│   ├── app.py                     # Main Flask application
│   ├── dialogflow_service.py      # Dialogflow integration service
│   ├── requirements.txt           # Python dependencies
│   └── .env.example              # Environment variables template
│
└── Angular-flask-Dialogflow-api/  # Angular frontend
    ├── src/
    │   ├── app/
    │   │   ├── components/
    │   │   │   └── chatbot/      # Chatbot component
    │   │   ├── services/
    │   │   │   └── chat.service.ts  # Chat API service
    │   │   └── ...
    │   └── environments/          # Environment configurations
    └── ...
```

## Prerequisites

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **Python** (v3.8 or higher)
- **pip** (Python package manager)
- **Google Cloud Platform Account** with Dialogflow API enabled
- **Dialogflow Agent** set up in Google Cloud

## Setup Instructions

### 1. Google Dialogflow Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the Dialogflow API for your project
4. Create a Dialogflow agent:
   - Go to [Dialogflow Console](https://dialogflow.cloud.google.com/)
   - Create a new agent
   - Set up intents, entities, and training phrases
5. Create a service account:
   - Go to IAM & Admin > Service Accounts
   - Create a new service account with Dialogflow API Admin role
   - Download the JSON key file

### 2. Backend Setup (Flask)

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv

   # Activate on Windows
   venv\Scripts\activate

   # Activate on macOS/Linux
   source venv/bin/activate
   ```

3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create a `.env` file from the example:
   ```bash
   cp .env.example .env
   ```

5. Configure the `.env` file:
   ```env
   FLASK_ENV=development
   PORT=5000
   DIALOGFLOW_PROJECT_ID=your-project-id
   DIALOGFLOW_SESSION_ID=default-session
   GOOGLE_APPLICATION_CREDENTIALS=/path/to/your/service-account-key.json
   ```

6. Start the Flask server:
   ```bash
   python app.py
   ```

   The backend will run on `http://localhost:5000`

### 3. Frontend Setup (Angular)

1. Navigate to the Angular directory:
   ```bash
   cd Angular-flask-Dialogflow-api
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Update environment configuration:
   - Edit `src/environments/environment.ts` if needed
   - The default API URL is `http://localhost:5000/api`

4. Start the development server:
   ```bash
   npm start
   ```

   The frontend will run on `http://localhost:4200`

### 4. Verify Installation

1. Open your browser and navigate to `http://localhost:4200`
2. You should see the Angular application with the chatbot toggle button in the bottom-right corner
3. Click the chat button to open the chatbot interface
4. Check that the status shows "Online" (green dot)
5. Send a test message to verify the integration

## API Endpoints

### Backend API (http://localhost:5000/api)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/health` | GET | Health check endpoint |
| `/chat` | POST | Send message and get bot response |
| `/intents` | GET | List all available intents |
| `/session/reset` | POST | Reset conversation session |
| `/context` | POST | Set context for conversation |

### Example API Requests

**Send a chat message:**
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Hello",
    "session_id": "user-123",
    "language_code": "en"
  }'
```

**Check health:**
```bash
curl http://localhost:5000/api/health
```

## Environment Variables

### Backend (.env)

| Variable | Description | Required |
|----------|-------------|----------|
| `FLASK_ENV` | Flask environment (development/production) | Yes |
| `PORT` | Port for Flask server | Yes |
| `DIALOGFLOW_PROJECT_ID` | Google Cloud project ID | Yes |
| `DIALOGFLOW_SESSION_ID` | Default session ID | No |
| `GOOGLE_APPLICATION_CREDENTIALS` | Path to service account JSON | Yes |

### Frontend (environment.ts)

| Variable | Description |
|----------|-------------|
| `production` | Production flag |
| `apiUrl` | Backend API URL |

## Building for Production

### Frontend

```bash
cd Angular-flask-Dialogflow-api
npm run build
```

The build artifacts will be stored in the `dist/` directory.

### Backend

For production deployment, use a WSGI server like Gunicorn:

```bash
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## Development

### Running Tests

**Angular tests:**
```bash
cd Angular-flask-Dialogflow-api
npm test
```

**Python tests:**
```bash
cd backend
pytest
```

### Code Formatting

The project includes Prettier configuration for Angular:
```bash
npm run format
```

## Troubleshooting

### Backend Issues

1. **Dialogflow Authentication Error**
   - Verify `GOOGLE_APPLICATION_CREDENTIALS` path is correct
   - Ensure service account has proper permissions
   - Check that Dialogflow API is enabled

2. **CORS Errors**
   - Verify Flask-CORS is installed
   - Check that frontend URL is allowed in CORS configuration

3. **Import Errors**
   - Ensure all requirements are installed: `pip install -r requirements.txt`
   - Verify virtual environment is activated

### Frontend Issues

1. **API Connection Failed**
   - Check that backend is running on port 5000
   - Verify `apiUrl` in environment configuration
   - Check browser console for CORS errors

2. **Component Not Found**
   - Run `npm install` to ensure all dependencies are installed
   - Clear cache: `rm -rf node_modules package-lock.json && npm install`

## Technologies Used

### Frontend
- **Angular 20**: Web framework
- **RxJS**: Reactive programming
- **TypeScript**: Programming language
- **HTML/CSS**: UI styling

### Backend
- **Flask 3.1**: Web framework
- **Google Cloud Dialogflow**: NLU service
- **Python 3.8+**: Programming language
- **Flask-CORS**: Cross-origin resource sharing

## Features in Detail

### Chat Interface
- Fixed position chatbot toggle button
- Slide-up animation for chat window
- Message history with timestamps
- Typing indicator while processing
- Auto-scroll to latest messages
- Mobile responsive design

### Intent Detection
- Real-time intent recognition
- Confidence score display
- Parameter extraction
- Context management

### Session Management
- Unique session IDs per user
- Conversation context preservation
- Manual session reset option

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit your changes: `git commit -am 'Add feature'`
4. Push to the branch: `git push origin feature-name`
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review Dialogflow documentation: https://cloud.google.com/dialogflow/docs

## Acknowledgments

- Angular team for the amazing framework
- Google Cloud for Dialogflow API
- Flask community for the excellent web framework

---

**Built with ❤️ using Angular, Flask, and Dialogflow**
