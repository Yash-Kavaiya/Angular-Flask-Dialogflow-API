# Customer Service Chatbot Template

A comprehensive customer service chatbot template with ticket creation, escalation workflows, and customer data lookup capabilities.

## Features

- **Ticket Creation**: Automatically create support tickets
- **Issue Classification**: Categorize customer issues
- **Escalation Workflows**: Route complex issues to human agents
- **Customer Data Lookup**: Access customer account information
- **Status Updates**: Provide ticket status updates
- **Knowledge Base Integration**: Search internal documentation

## Dialogflow CX Configuration

### Intents

1. **ticket.create**
   - Training phrases: "I have a problem", "need help", "create ticket", "report issue"
   - Parameters: issue_type, description, priority
   - Response: "I'll help you create a support ticket. What type of issue are you experiencing?"

2. **customer.lookup**
   - Training phrases: "check my account", "account status", "my information"
   - Parameters: email, account_id, phone
   - Response: "Let me look up your account. Please provide your email or account ID."

3. **escalate.human**
   - Training phrases: "speak to agent", "human representative", "escalate"
   - Response: "I'll connect you with a human agent. Please hold while I transfer you."

4. **ticket.status**
   - Training phrases: "ticket status", "my ticket", "check status"
   - Parameters: ticket_id
   - Response: "Please provide your ticket number to check the status."

### Entities

1. **issue_type**
   - Values: technical, billing, account, general, urgent
   - Synonyms: bug/technical, payment/billing, login/account

2. **priority**
   - Values: low, medium, high, urgent
   - Synonyms: minor/low, normal/medium, important/high

### Flows

#### Customer Service Flow
1. **Issue Identification**
   - Collect issue type and description
   - Determine priority level
   - Check for immediate solutions

2. **Ticket Creation**
   - Generate unique ticket ID
   - Store customer information
   - Send confirmation

3. **Escalation Decision**
   - Route based on issue complexity
   - Assign to appropriate team
   - Set SLA timers

## Implementation

### Webhook Configuration

```python
# Flask webhook endpoint
@app.route('/webhook', methods=['POST'])
def webhook():
    req = request.get_json()
    intent_name = req.get('intentInfo', {}).get('displayName')
    
    if intent_name == 'ticket.create':
        return create_ticket(req)
    elif intent_name == 'customer.lookup':
        return lookup_customer(req)
    elif intent_name == 'ticket.status':
        return check_ticket_status(req)
    
    return {'fulfillmentResponse': {'messages': []}}

def create_ticket(req):
    # Extract parameters
    parameters = req.get('intentInfo', {}).get('parameters', {})
    issue_type = parameters.get('issue_type', {}).get('value')
    description = parameters.get('description', {}).get('value')
    
    # Create ticket in your system
    ticket_id = generate_ticket_id()
    
    response_text = f"I've created ticket #{ticket_id} for your {issue_type} issue. You'll receive updates via email."
    
    return {
        'fulfillmentResponse': {
            'messages': [{
                'text': {'text': [response_text]}
            }]
        }
    }
```

### Customer Data Integration

```python
def lookup_customer(req):
    parameters = req.get('intentInfo', {}).get('parameters', {})
    email = parameters.get('email', {}).get('value')
    
    # Query customer database
    customer = get_customer_by_email(email)
    
    if customer:
        response_text = f"Found your account: {customer.name}. Account status: {customer.status}"
    else:
        response_text = "I couldn't find an account with that email. Please check and try again."
    
    return {
        'fulfillmentResponse': {
            'messages': [{
                'text': {'text': [response_text]}
            }]
        }
    }
```

## Advanced Features

### 1. Sentiment Analysis
```python
def analyze_sentiment(text):
    # Use Google Cloud Natural Language API
    from google.cloud import language_v1
    
    client = language_v1.LanguageServiceClient()
    document = language_v1.Document(content=text, type_=language_v1.Document.Type.PLAIN_TEXT)
    
    sentiment = client.analyze_sentiment(request={'document': document}).document_sentiment
    
    if sentiment.score < -0.3:
        return "negative"
    elif sentiment.score > 0.3:
        return "positive"
    else:
        return "neutral"
```

### 2. Auto-Escalation Rules
```python
def should_escalate(issue_type, priority, customer_tier):
    escalation_rules = {
        'urgent': True,
        'billing': customer_tier == 'premium',
        'technical': priority in ['high', 'urgent']
    }
    
    return escalation_rules.get(issue_type, False)
```

### 3. Knowledge Base Search
```python
def search_knowledge_base(query):
    # Search internal documentation
    results = knowledge_base.search(query, limit=3)
    
    if results:
        return f"I found some relevant information: {results[0].summary}"
    else:
        return "Let me connect you with a specialist who can help."
```

## Usage Examples

### Creating a Support Ticket
```
User: "I can't log into my account"
Bot: "I'll help you with that login issue. Let me create a support ticket. Can you describe what happens when you try to log in?"
User: "It says invalid password but I'm sure it's correct"
Bot: "I've created ticket #CS-2024-001 for your login issue. Our technical team will investigate and contact you within 2 hours."
```

### Customer Account Lookup
```
User: "Can you check my account status?"
Bot: "I'll look up your account. Please provide your email address."
User: "john.doe@email.com"
Bot: "Found your account: John Doe. Account status: Active. Current plan: Premium. Last login: Today at 9:30 AM."
```

## Best Practices

1. **Data Privacy**: Ensure customer data is handled securely
2. **Response Time**: Set clear expectations for response times
3. **Escalation Paths**: Define clear escalation criteria
4. **Knowledge Updates**: Keep knowledge base current
5. **Training**: Regularly update training phrases
6. **Analytics**: Track common issues and resolutions