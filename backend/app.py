from flask import Flask, request, jsonify
from flask_cors import CORS
from dialogflow_service import DialogflowService
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)  # Enable CORS for Angular frontend

# Initialize Dialogflow service
dialogflow_service = DialogflowService(
    project_id=os.getenv('DIALOGFLOW_PROJECT_ID'),
    session_id=os.getenv('DIALOGFLOW_SESSION_ID', 'default-session')
)

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Flask backend is running'
    }), 200

@app.route('/api/chat', methods=['POST'])
def chat():
    """
    Handle chat messages and return Dialogflow responses
    """
    try:
        data = request.get_json()

        if not data or 'message' not in data:
            return jsonify({
                'error': 'Message is required'
            }), 400

        user_message = data['message']
        session_id = data.get('session_id', 'default-session')
        language_code = data.get('language_code', 'en')

        # Get response from Dialogflow
        response = dialogflow_service.detect_intent(
            text=user_message,
            session_id=session_id,
            language_code=language_code
        )

        return jsonify({
            'response': response['fulfillment_text'],
            'intent': response['intent'],
            'confidence': response['confidence'],
            'parameters': response['parameters']
        }), 200

    except Exception as e:
        return jsonify({
            'error': str(e),
            'message': 'An error occurred while processing your request'
        }), 500

@app.route('/api/intents', methods=['GET'])
def get_intents():
    """
    Get all available intents from Dialogflow
    """
    try:
        intents = dialogflow_service.list_intents()
        return jsonify({
            'intents': intents
        }), 200
    except Exception as e:
        return jsonify({
            'error': str(e),
            'message': 'Failed to fetch intents'
        }), 500

@app.route('/api/session/reset', methods=['POST'])
def reset_session():
    """
    Reset the current session
    """
    try:
        data = request.get_json()
        session_id = data.get('session_id', 'default-session')

        # You can implement session reset logic here
        return jsonify({
            'message': f'Session {session_id} has been reset',
            'session_id': session_id
        }), 200
    except Exception as e:
        return jsonify({
            'error': str(e),
            'message': 'Failed to reset session'
        }), 500

@app.route('/api/context', methods=['POST'])
def set_context():
    """
    Set context for Dialogflow conversation
    """
    try:
        data = request.get_json()
        session_id = data.get('session_id', 'default-session')
        context_name = data.get('context_name')
        parameters = data.get('parameters', {})
        lifespan = data.get('lifespan', 5)

        if not context_name:
            return jsonify({
                'error': 'Context name is required'
            }), 400

        result = dialogflow_service.set_context(
            session_id=session_id,
            context_name=context_name,
            parameters=parameters,
            lifespan=lifespan
        )

        return jsonify({
            'message': 'Context set successfully',
            'context': result
        }), 200

    except Exception as e:
        return jsonify({
            'error': str(e),
            'message': 'Failed to set context'
        }), 500

if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_ENV') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)
