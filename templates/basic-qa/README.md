# Basic Q&A Chatbot Template

This template provides a simple question and answer chatbot implementation using Dialogflow CX. Perfect for basic customer inquiries, general FAQ, and conversational assistance.

## Features

- **Simple Conversations**: Handle basic greetings and questions
- **FAQ Responses**: Predefined answers to common questions
- **Fallback Handling**: Graceful handling of unknown queries
- **Context Management**: Basic conversation context awareness

## Dialogflow CX Configuration

### Intents

1. **greeting**
   - Training phrases: "hello", "hi", "good morning", "hey"
   - Response: "Hello! How can I help you today?"

2. **faq.hours**
   - Training phrases: "what are your hours", "when are you open", "business hours"
   - Response: "We're open Monday to Friday from 9 AM to 6 PM."

3. **faq.location**
   - Training phrases: "where are you located", "your address", "location"
   - Response: "We're located at 123 Main Street, Downtown."

4. **faq.contact**
   - Training phrases: "contact information", "phone number", "email"
   - Response: "You can reach us at (555) 123-4567 or email@company.com"

5. **goodbye**
   - Training phrases: "bye", "goodbye", "see you later", "thanks"
   - Response: "Thank you for chatting! Have a great day!"

### Flows

#### Default Start Flow
- Entry condition: All incoming messages
- Intent routes:
  - greeting → Greeting page
  - faq.* → FAQ page
  - goodbye → Goodbye page
- Fallback: "I'm sorry, I didn't understand. Could you please rephrase?"

## Implementation Steps

### 1. Create Agent
```bash
# Using gcloud CLI
gcloud dialogflow cx agents create --display-name="Basic Q&A Bot" --location=global --default-language-code=en
```

### 2. Import Configuration
Use the provided configuration files:
- `basic-qa-agent.json` - Complete agent configuration
- `basic-qa-flows.json` - Flow definitions
- `basic-qa-intents.json` - Intent definitions

### 3. Test Configuration
```json
{
  "session": "projects/YOUR_PROJECT/locations/global/agents/YOUR_AGENT/environments/draft/sessions/test-session",
  "queryInput": {
    "text": {
      "text": "Hello"
    },
    "languageCode": "en"
  }
}
```

## Customization

### Adding New Intents
1. Define training phrases
2. Set appropriate response messages
3. Add to flow routing

### Modifying Responses
- Update response messages in Dialogflow Console
- Use parameter extraction for dynamic responses
- Implement fulfillment webhooks for complex logic

## Usage Examples

```typescript
// Frontend implementation
this.chatbotService.sendMessage("What are your business hours?").subscribe(response => {
  console.log(response.bot_response); // "We're open Monday to Friday from 9 AM to 6 PM."
});
```

```python
# Backend implementation
response = dialogflow_service.detect_intent(session_id, "Hello there!")
print(response['response_text'])  # "Hello! How can I help you today?"
```

## Best Practices

1. **Training Data**: Provide diverse training phrases
2. **Response Variety**: Use multiple response variations
3. **Context Handling**: Maintain conversation context
4. **Fallback Strategy**: Always provide helpful fallback responses
5. **Testing**: Test with various phrasings and edge cases