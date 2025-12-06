import os
from google.cloud import dialogflow_v2 as dialogflow
from google.api_core.exceptions import GoogleAPIError


class DialogflowService:
    """
    Service class for interacting with Google Dialogflow API
    """

    def __init__(self, project_id, session_id='default-session'):
        """
        Initialize Dialogflow service

        Args:
            project_id (str): Google Cloud project ID
            session_id (str): Default session ID for conversations
        """
        self.project_id = project_id
        self.session_id = session_id
        self.session_client = dialogflow.SessionsClient()
        self.intents_client = dialogflow.IntentsClient()
        self.contexts_client = dialogflow.ContextsClient()

    def get_session_path(self, session_id=None):
        """Get the session path for Dialogflow"""
        sid = session_id or self.session_id
        return self.session_client.session_path(self.project_id, sid)

    def detect_intent(self, text, session_id=None, language_code='en'):
        """
        Detect intent from user text input

        Args:
            text (str): User input text
            session_id (str): Session ID for conversation context
            language_code (str): Language code (default: 'en')

        Returns:
            dict: Response containing fulfillment text, intent, and parameters
        """
        try:
            session_path = self.get_session_path(session_id)

            text_input = dialogflow.TextInput(
                text=text,
                language_code=language_code
            )
            query_input = dialogflow.QueryInput(text=text_input)

            response = self.session_client.detect_intent(
                request={
                    'session': session_path,
                    'query_input': query_input
                }
            )

            query_result = response.query_result

            return {
                'fulfillment_text': query_result.fulfillment_text,
                'intent': query_result.intent.display_name,
                'confidence': query_result.intent_detection_confidence,
                'parameters': dict(query_result.parameters),
                'query_text': query_result.query_text,
                'language_code': query_result.language_code
            }

        except GoogleAPIError as e:
            raise Exception(f"Dialogflow API error: {str(e)}")
        except Exception as e:
            raise Exception(f"Error detecting intent: {str(e)}")

    def list_intents(self):
        """
        List all intents in the Dialogflow agent

        Returns:
            list: List of intent names
        """
        try:
            parent = self.intents_client.agent_path(self.project_id)
            intents = self.intents_client.list_intents(
                request={'parent': parent}
            )

            intent_list = []
            for intent in intents:
                intent_list.append({
                    'name': intent.display_name,
                    'training_phrases_count': len(intent.training_phrases)
                })

            return intent_list

        except GoogleAPIError as e:
            raise Exception(f"Dialogflow API error: {str(e)}")
        except Exception as e:
            raise Exception(f"Error listing intents: {str(e)}")

    def set_context(self, session_id, context_name, parameters=None, lifespan=5):
        """
        Set context for a conversation session

        Args:
            session_id (str): Session ID
            context_name (str): Name of the context
            parameters (dict): Context parameters
            lifespan (int): Context lifespan (number of queries)

        Returns:
            dict: Created context information
        """
        try:
            session_path = self.get_session_path(session_id)
            context_path = self.contexts_client.context_path(
                self.project_id,
                session_id,
                context_name
            )

            context = dialogflow.Context(
                name=context_path,
                lifespan_count=lifespan,
                parameters=parameters or {}
            )

            response = self.contexts_client.create_context(
                request={
                    'parent': session_path,
                    'context': context
                }
            )

            return {
                'name': response.name,
                'lifespan_count': response.lifespan_count,
                'parameters': dict(response.parameters)
            }

        except GoogleAPIError as e:
            raise Exception(f"Dialogflow API error: {str(e)}")
        except Exception as e:
            raise Exception(f"Error setting context: {str(e)}")

    def delete_all_contexts(self, session_id):
        """
        Delete all contexts for a session

        Args:
            session_id (str): Session ID
        """
        try:
            session_path = self.get_session_path(session_id)
            self.contexts_client.delete_all_contexts(
                request={'parent': session_path}
            )
        except Exception as e:
            raise Exception(f"Error deleting contexts: {str(e)}")
