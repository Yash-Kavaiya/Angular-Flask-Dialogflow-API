# Flask Backend for Dialogflow CX API

This Flask backend provides REST API endpoints for integrating with Google's Dialogflow CX API.

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and update the values:

```bash
cp .env.example .env
```

Update the following variables in `.env`:
- `GOOGLE_CLOUD_PROJECT`: Your Google Cloud project ID
- `DIALOGFLOW_AGENT_ID`: Your Dialogflow CX agent ID
- `DIALOGFLOW_LOCATION`: Agent location (e.g., 'global', 'us-central1')
- `GOOGLE_APPLICATION_CREDENTIALS`: Path to your service account key file

### 3. Google Cloud Authentication

1. Create a service account in Google Cloud Console
2. Download the service account key JSON file
3. Set the `GOOGLE_APPLICATION_CREDENTIALS` environment variable to point to this file

### 4. Run the Server

```bash
python app.py
```

The server will start on `http://localhost:5000`

## API Endpoints

### Health Check
- **GET** `/api/health`
- Returns server status and Dialogflow connection status

### Chat
- **POST** `/api/chat`
- Send messages to the chatbot
- Body: `{"message": "Hello", "session_id": "optional-session-id"}`

### New Session
- **POST** `/api/session/new`
- Create a new chat session
- Returns a new session ID

### Templates
- **GET** `/api/templates`
- Get available chatbot templates

### Configuration
- **GET** `/api/config`
- Get current Dialogflow configuration

## Features

- Dialogflow CX API integration
- Session management
- Error handling and logging
- CORS support for Angular frontend
- Multiple chatbot templates
- Health monitoring

## Template Types

1. **Basic Q&A Bot**: Simple question and answer functionality
2. **Customer Service Bot**: Support tickets and escalation
3. **FAQ Bot**: Frequently asked questions with search
4. **Multi-language Bot**: Support for multiple languages