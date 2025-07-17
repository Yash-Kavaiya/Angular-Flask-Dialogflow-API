"""
Flask backend for Dialogflow CX API integration with Angular frontend.
Provides REST API endpoints for chatbot interactions.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import os
import logging
from google.cloud import dialogflowcx
from google.cloud.dialogflowcx import types
import uuid

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)  # Enable CORS for Angular frontend

# Configuration
PROJECT_ID = os.getenv('GOOGLE_CLOUD_PROJECT', 'your-project-id')
LOCATION = os.getenv('DIALOGFLOW_LOCATION', 'global')
AGENT_ID = os.getenv('DIALOGFLOW_AGENT_ID', 'your-agent-id')
LANGUAGE_CODE = os.getenv('DIALOGFLOW_LANGUAGE_CODE', 'en')

class DialogflowCXService:
    """Service class for handling Dialogflow CX API interactions."""
    
    def __init__(self, project_id, location, agent_id, language_code='en'):
        self.project_id = project_id
        self.location = location
        self.agent_id = agent_id
        self.language_code = language_code
        self.session_client = None
        self._initialize_client()
    
    def _initialize_client(self):
        """Initialize the Dialogflow CX session client."""
        try:
            self.session_client = dialogflowcx.SessionsClient()
            logger.info("Dialogflow CX client initialized successfully")
        except Exception as e:
            logger.error(f"Failed to initialize Dialogflow CX client: {e}")
            self.session_client = None
    
    def detect_intent(self, session_id, text_input):
        """Send text input to Dialogflow CX and get response."""
        if not self.session_client:
            return {
                'error': 'Dialogflow CX client not initialized',
                'response_text': 'Sorry, the chatbot service is currently unavailable.'
            }
        
        try:
            # Create session path
            session_path = self.session_client.session_path(
                project=self.project_id,
                location=self.location,
                agent=self.agent_id,
                session=session_id
            )
            
            # Create text input
            text_input = types.TextInput(text=text_input)
            query_input = types.QueryInput(text=text_input, language_code=self.language_code)
            
            # Create request
            request = types.DetectIntentRequest(
                session=session_path,
                query_input=query_input
            )
            
            # Make the request
            response = self.session_client.detect_intent(request=request)
            
            # Extract response text
            response_text = ""
            if response.query_result.response_messages:
                for message in response.query_result.response_messages:
                    if hasattr(message, 'text') and message.text.text:
                        response_text += " ".join(message.text.text)
            
            return {
                'response_text': response_text or 'I apologize, but I didn\'t understand that.',
                'intent': response.query_result.intent.display_name if response.query_result.intent else None,
                'confidence': response.query_result.intent_detection_confidence,
                'session_id': session_id
            }
            
        except Exception as e:
            logger.error(f"Error in detect_intent: {e}")
            return {
                'error': str(e),
                'response_text': 'Sorry, I encountered an error while processing your request.'
            }

# Initialize Dialogflow service
dialogflow_service = DialogflowCXService(PROJECT_ID, LOCATION, AGENT_ID, LANGUAGE_CODE)

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'message': 'Flask backend is running',
        'dialogflow_initialized': dialogflow_service.session_client is not None
    })

@app.route('/api/chat', methods=['POST'])
def chat():
    """Main chat endpoint for sending messages to Dialogflow CX."""
    try:
        data = request.get_json()
        
        if not data or 'message' not in data:
            return jsonify({'error': 'Message is required'}), 400
        
        message = data.get('message', '').strip()
        session_id = data.get('session_id', str(uuid.uuid4()))
        
        if not message:
            return jsonify({'error': 'Message cannot be empty'}), 400
        
        # Send message to Dialogflow CX
        result = dialogflow_service.detect_intent(session_id, message)
        
        return jsonify({
            'user_message': message,
            'bot_response': result.get('response_text', ''),
            'session_id': session_id,
            'intent': result.get('intent'),
            'confidence': result.get('confidence'),
            'error': result.get('error')
        })
        
    except Exception as e:
        logger.error(f"Error in chat endpoint: {e}")
        return jsonify({
            'error': 'Internal server error',
            'bot_response': 'Sorry, I encountered an error. Please try again later.'
        }), 500

@app.route('/api/session/new', methods=['POST'])
def new_session():
    """Create a new chat session."""
    session_id = str(uuid.uuid4())
    return jsonify({
        'session_id': session_id,
        'message': 'New chat session created'
    })

@app.route('/api/templates', methods=['GET'])
def get_templates():
    """Get available chatbot templates."""
    templates = [
        {
            'id': 'basic',
            'name': 'Basic Q&A Bot',
            'description': 'Simple question and answer chatbot for general inquiries',
            'features': ['Basic conversations', 'FAQ handling', 'Simple responses']
        },
        {
            'id': 'customer_service',
            'name': 'Customer Service Bot',
            'description': 'Customer support chatbot with ticket creation and escalation',
            'features': ['Ticket creation', 'Issue escalation', 'Customer data lookup']
        },
        {
            'id': 'faq',
            'name': 'FAQ Bot',
            'description': 'Frequently asked questions chatbot',
            'features': ['Predefined Q&A', 'Category browsing', 'Search functionality']
        },
        {
            'id': 'multilingual',
            'name': 'Multi-language Bot',
            'description': 'Chatbot supporting multiple languages',
            'features': ['Language detection', 'Multi-language responses', 'Cultural adaptation']
        }
    ]
    
    return jsonify({'templates': templates})

@app.route('/api/config', methods=['GET'])
def get_config():
    """Get current Dialogflow configuration."""
    return jsonify({
        'project_id': PROJECT_ID,
        'location': LOCATION,
        'agent_id': AGENT_ID,
        'language_code': LANGUAGE_CODE,
        'status': 'configured' if dialogflow_service.session_client else 'not_configured'
    })

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('DEBUG', 'False').lower() == 'true'
    
    logger.info(f"Starting Flask server on port {port}")
    app.run(host='0.0.0.0', port=port, debug=debug)