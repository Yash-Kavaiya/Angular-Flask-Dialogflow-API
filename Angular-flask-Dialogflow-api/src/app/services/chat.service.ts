import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface Message {
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  intent?: string;
  confidence?: number;
}

export interface ChatResponse {
  response: string;
  intent: string;
  confidence: number;
  parameters: any;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiUrl = environment.apiUrl;
  private messagesSubject = new BehaviorSubject<Message[]>([]);
  public messages$ = this.messagesSubject.asObservable();
  private sessionId: string;

  constructor(private http: HttpClient) {
    this.sessionId = this.generateSessionId();
    // Add welcome message
    this.addMessage({
      text: 'Hello! I\'m your AI assistant. How can I help you today?',
      sender: 'bot',
      timestamp: new Date()
    });
  }

  private generateSessionId(): string {
    return 'session_' + Math.random().toString(36).substring(2, 15) +
           Math.random().toString(36).substring(2, 15);
  }

  private addMessage(message: Message): void {
    const currentMessages = this.messagesSubject.value;
    this.messagesSubject.next([...currentMessages, message]);
  }

  sendMessage(messageText: string): Observable<ChatResponse> {
    // Add user message immediately
    this.addMessage({
      text: messageText,
      sender: 'user',
      timestamp: new Date()
    });

    const payload = {
      message: messageText,
      session_id: this.sessionId,
      language_code: 'en'
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.post<ChatResponse>(`${this.apiUrl}/chat`, payload, { headers }).pipe(
      map((response: ChatResponse) => {
        // Add bot response
        this.addMessage({
          text: response.response,
          sender: 'bot',
          timestamp: new Date(),
          intent: response.intent,
          confidence: response.confidence
        });
        return response;
      }),
      catchError((error) => {
        // Add error message
        this.addMessage({
          text: 'Sorry, I encountered an error. Please try again.',
          sender: 'bot',
          timestamp: new Date()
        });
        throw error;
      })
    );
  }

  getIntents(): Observable<any> {
    return this.http.get(`${this.apiUrl}/intents`);
  }

  resetSession(): Observable<any> {
    this.sessionId = this.generateSessionId();
    this.messagesSubject.next([]);
    // Add welcome message
    this.addMessage({
      text: 'Session reset. How can I help you?',
      sender: 'bot',
      timestamp: new Date()
    });

    return this.http.post(`${this.apiUrl}/session/reset`, {
      session_id: this.sessionId
    });
  }

  checkHealth(): Observable<any> {
    return this.http.get(`${this.apiUrl}/health`);
  }

  getMessages(): Message[] {
    return this.messagesSubject.value;
  }
}
