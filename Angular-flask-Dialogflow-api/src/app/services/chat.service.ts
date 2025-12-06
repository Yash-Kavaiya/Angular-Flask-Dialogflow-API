import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface MediaAttachment {
  type: 'image' | 'voice' | 'file';
  url: string;
  name: string;
  size?: number;
  mimeType?: string;
  data?: string; // Base64 data for uploads
}

export interface Message {
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  intent?: string;
  confidence?: number;
  attachments?: MediaAttachment[];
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

  sendMessageWithMedia(messageText: string, attachments: MediaAttachment[]): Observable<ChatResponse> {
    // Add user message with attachments immediately
    this.addMessage({
      text: messageText,
      sender: 'user',
      timestamp: new Date(),
      attachments: attachments
    });

    // Create FormData for multipart request
    const formData = new FormData();
    formData.append('message', messageText);
    formData.append('session_id', this.sessionId);
    formData.append('language_code', 'en');

    // Add attachments
    attachments.forEach((attachment, index) => {
      if (attachment.data) {
        // Convert base64 to blob
        const blob = this.base64ToBlob(attachment.data, attachment.mimeType || 'application/octet-stream');
        formData.append(`attachment_${index}`, blob, attachment.name);
        formData.append(`attachment_${index}_type`, attachment.type);
      }
    });

    return this.http.post<ChatResponse>(`${this.apiUrl}/chat/media`, formData).pipe(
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
          text: 'Sorry, I encountered an error processing your media. Please try again.',
          sender: 'bot',
          timestamp: new Date()
        });
        throw error;
      })
    );
  }

  private base64ToBlob(base64: string, mimeType: string): Blob {
    const byteString = atob(base64.split(',')[1] || base64);
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeType });
  }
}
