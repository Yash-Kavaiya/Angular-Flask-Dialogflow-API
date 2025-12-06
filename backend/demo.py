"""
Demo/Mock mode for testing without actual Dialogflow CX setup.
This allows developers to test the frontend and basic functionality
without configuring Google Cloud services.
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import uuid
import random
import time

app = Flask(__name__)
CORS(app)

# Mock responses for different scenarios
MOCK_RESPONSES = {
    'greeting': [
        "Hello! I'm a demo chatbot. How can I help you today?",
        "Hi there! This is a demo mode. Ask me anything!",
        "Welcome! I'm running in demo mode to show you how the chatbot works."
    ],
    'faq': [
        "That's a great question! In demo mode, I can help with basic inquiries.",
        "I'd be happy to help with that. This is just a demonstration of the chatbot.",
        "Here's some sample information for your question."
    ],
    'goodbye': [
        "Thank you for trying the demo! Have a great day!",
        "Goodbye! Hope you enjoyed testing the chatbot interface.",
        "See you later! This was just a demo - imagine the possibilities with real Dialogflow CX!"
    ],
    'default': [
        "I understand you're asking about that. This is demo mode, so I'm giving sample responses.",
        "That's interesting! In a real setup, I'd be powered by Dialogflow CX for much smarter responses.",
        "I hear you! This demo shows the interface - real responses would come from your trained AI."
    ]
}

def get_mock_response(message):
    """Generate a mock response based on the input message."""
    message_lower = message.lower()
    
    # Simple keyword matching for demo
    if any(word in message_lower for word in ['hello', 'hi', 'hey', 'good morning']):
        response_type = 'greeting'
        intent = 'greeting'
    elif any(word in message_lower for word in ['bye', 'goodbye', 'see you', 'thanks']):
        response_type = 'goodbye'
        intent = 'goodbye'
    elif any(word in message_lower for word in ['help', 'question', 'how', 'what', 'when', 'where']):
        response_type = 'faq'
        intent = 'faq.general'
    else:
        response_type = 'default'
        intent = 'default.fallback'
    
    response_text = random.choice(MOCK_RESPONSES[response_type])
    confidence = random.uniform(0.7, 0.95)
    
    return response_text, intent, confidence

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint for demo mode."""
    return jsonify({
        'status': 'healthy',
        'message': 'Flask backend is running in DEMO mode',
        'dialogflow_initialized': True,  # Simulate connected state
        'demo_mode': True
    })

@app.route('/api/chat', methods=['POST'])
def chat():
    """Demo chat endpoint with mock responses."""
    try:
        data = request.get_json()
        
        if not data or 'message' not in data:
            return jsonify({'error': 'Message is required'}), 400
        
        message = data.get('message', '').strip()
        session_id = data.get('session_id', str(uuid.uuid4()))
        
        if not message:
            return jsonify({'error': 'Message cannot be empty'}), 400
        
        # Simulate processing delay
        time.sleep(random.uniform(0.5, 1.5))
        
        # Generate mock response
        response_text, intent, confidence = get_mock_response(message)
        
        return jsonify({
            'user_message': message,
            'bot_response': response_text,
            'session_id': session_id,
            'intent': intent,
            'confidence': confidence,
            'demo_mode': True
        })
        
    except Exception as e:
        return jsonify({
            'error': 'Internal server error',
            'bot_response': 'Sorry, I encountered an error in demo mode.',
            'demo_mode': True
        }), 500

@app.route('/api/session/new', methods=['POST'])
def new_session():
    """Create a new demo chat session."""
    session_id = str(uuid.uuid4())
    return jsonify({
        'session_id': session_id,
        'message': 'New demo chat session created',
        'demo_mode': True
    })

@app.route('/api/templates', methods=['GET'])
def get_templates():
    """Get available chatbot templates (same as main app)."""
    templates = [
        {
            'id': 'basic',
            'name': 'Basic Q&A Bot (Demo)',
            'description': 'Simple question and answer chatbot for general inquiries - Demo Mode',
            'features': ['Basic conversations', 'FAQ handling', 'Simple responses', 'Demo responses']
        },
        {
            'id': 'customer_service',
            'name': 'Customer Service Bot (Demo)',
            'description': 'Customer support chatbot with ticket creation and escalation - Demo Mode',
            'features': ['Ticket creation', 'Issue escalation', 'Customer data lookup', 'Demo workflows']
        },
        {
            'id': 'faq',
            'name': 'FAQ Bot (Demo)',
            'description': 'Frequently asked questions chatbot - Demo Mode',
            'features': ['Predefined Q&A', 'Category browsing', 'Search functionality', 'Demo content']
        },
        {
            'id': 'multilingual',
            'name': 'Multi-language Bot (Demo)',
            'description': 'Chatbot supporting multiple languages - Demo Mode',
            'features': ['Language detection', 'Multi-language responses', 'Cultural adaptation', 'Demo translations']
        }
    ]
    
    return jsonify({'templates': templates, 'demo_mode': True})

@app.route('/api/config', methods=['GET'])
def get_config():
    """Get demo configuration."""
    return jsonify({
        'project_id': 'demo-project-id',
        'location': 'global',
        'agent_id': 'demo-agent-id',
        'language_code': 'en',
        'status': 'demo_mode',
        'demo_mode': True
    })

@app.route('/api/demo/info', methods=['GET'])
def demo_info():
    """Get information about demo mode."""
    return jsonify({
        'demo_mode': True,
        'message': 'This is a demonstration mode that simulates Dialogflow CX responses.',
        'features': [
            'Mock responses to test the UI',
            'Simulated conversation flows',
            'No Google Cloud setup required',
            'Perfect for development and testing'
        ],
        'note': 'Replace with actual Dialogflow CX integration for production use.'
    })

if __name__ == '__main__':
    print("🚀 Starting Dialogflow CX Chatbot Templates - DEMO MODE")
    print("=" * 60)
    print("This is a demonstration mode with mock responses.")
    print("No Google Cloud or Dialogflow CX setup required.")
    print("Perfect for testing the interface and basic functionality.")
    print("=" * 60)
    print("Server starting on http://localhost:5000")
    
    app.run(host='0.0.0.0', port=5000, debug=True)