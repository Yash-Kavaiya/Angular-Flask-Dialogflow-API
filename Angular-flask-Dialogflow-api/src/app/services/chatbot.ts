import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  intent?: string;
  confidence?: number;
}

export interface ChatResponse {
  user_message: string;
  bot_response: string;
  session_id: string;
  intent?: string;
  confidence?: number;
  error?: string;
}

export interface ChatbotTemplate {
  id: string;
  name: string;
  description: string;
  features: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ChatbotService {
  private http = inject(HttpClient);
  
  private readonly API_BASE_URL = environment.apiUrl || 'http://localhost:5000/api';
  
  private messagesSubject = new BehaviorSubject<ChatMessage[]>([]);
  public messages$ = this.messagesSubject.asObservable();
  
  private sessionId: string | null = null;
  private isLoadingSubject = new BehaviorSubject<boolean>(false);
  public isLoading$ = this.isLoadingSubject.asObservable();

  constructor() {
    this.createNewSession();
  }

  /**
   * Send a message to the chatbot
   */
  sendMessage(message: string): Observable<ChatResponse> {
    const userMessage: ChatMessage = {
      id: this.generateId(),
      text: message,
      isUser: true,
      timestamp: new Date()
    };

    // Add user message to the conversation
    this.addMessage(userMessage);
    this.isLoadingSubject.next(true);

    const requestBody = {
      message: message,
      session_id: this.sessionId
    };

    return new Observable(observer => {
      this.http.post<ChatResponse>(`${this.API_BASE_URL}/chat`, requestBody)
        .subscribe({
          next: (response) => {
            // Add bot response to the conversation
            const botMessage: ChatMessage = {
              id: this.generateId(),
              text: response.bot_response,
              isUser: false,
              timestamp: new Date(),
              intent: response.intent,
              confidence: response.confidence
            };
            
            this.addMessage(botMessage);
            this.sessionId = response.session_id;
            this.isLoadingSubject.next(false);
            
            observer.next(response);
            observer.complete();
          },
          error: (error) => {
            // Add error message
            const errorMessage: ChatMessage = {
              id: this.generateId(),
              text: 'Sorry, I encountered an error. Please try again.',
              isUser: false,
              timestamp: new Date()
            };
            
            this.addMessage(errorMessage);
            this.isLoadingSubject.next(false);
            
            observer.error(error);
          }
        });
    });
  }

  /**
   * Get available chatbot templates
   */
  getTemplates(): Observable<{templates: ChatbotTemplate[]}> {
    return this.http.get<{templates: ChatbotTemplate[]}>(`${this.API_BASE_URL}/templates`);
  }

  /**
   * Create a new chat session
   */
  createNewSession(): Observable<{session_id: string; message: string}> {
    return new Observable(observer => {
      this.http.post<{session_id: string; message: string}>(`${this.API_BASE_URL}/session/new`, {})
        .subscribe({
          next: (response) => {
            this.sessionId = response.session_id;
            this.clearMessages();
            observer.next(response);
            observer.complete();
          },
          error: (error) => {
            observer.error(error);
          }
        });
    });
  }

  /**
   * Check backend health
   */
  checkHealth(): Observable<any> {
    return this.http.get(`${this.API_BASE_URL}/health`);
  }

  /**
   * Get current configuration
   */
  getConfig(): Observable<any> {
    return this.http.get(`${this.API_BASE_URL}/config`);
  }

  /**
   * Clear all messages
   */
  clearMessages(): void {
    this.messagesSubject.next([]);
  }

  /**
   * Get current session ID
   */
  getSessionId(): string | null {
    return this.sessionId;
  }

  /**
   * Add a message to the conversation
   */
  private addMessage(message: ChatMessage): void {
    const currentMessages = this.messagesSubject.value;
    this.messagesSubject.next([...currentMessages, message]);
  }

  /**
   * Generate a unique ID for messages
   */
  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }
}
