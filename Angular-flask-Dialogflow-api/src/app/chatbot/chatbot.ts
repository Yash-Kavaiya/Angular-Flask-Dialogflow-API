import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { MessageComponent } from '../message/message';
import { ChatbotService, ChatMessage } from '../services/chatbot';

@Component({
  selector: 'app-chatbot',
  imports: [CommonModule, FormsModule, HttpClientModule, MessageComponent],
  templateUrl: './chatbot.html',
  styleUrl: './chatbot.css'
})
export class ChatbotComponent implements OnInit, AfterViewChecked {
  @ViewChild('messagesContainer', { static: false }) 
  private messagesContainer!: ElementRef;

  private chatbotService = inject(ChatbotService);

  messages: ChatMessage[] = [];
  newMessage: string = '';
  isLoading: boolean = false;
  isConnected: boolean = false;

  ngOnInit() {
    // Subscribe to messages
    this.chatbotService.messages$.subscribe(messages => {
      this.messages = messages;
    });

    // Subscribe to loading state
    this.chatbotService.isLoading$.subscribe(loading => {
      this.isLoading = loading;
    });

    // Check backend health
    this.checkBackendHealth();

    // Add welcome message
    this.addWelcomeMessage();
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  sendMessage() {
    if (!this.newMessage.trim() || this.isLoading) {
      return;
    }

    const message = this.newMessage.trim();
    this.newMessage = '';

    this.chatbotService.sendMessage(message).subscribe({
      next: (response) => {
        console.log('Message sent successfully', response);
      },
      error: (error) => {
        console.error('Error sending message:', error);
      }
    });
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  startNewSession() {
    this.chatbotService.createNewSession().subscribe({
      next: (response) => {
        console.log('New session created:', response);
        this.addWelcomeMessage();
      },
      error: (error) => {
        console.error('Error creating new session:', error);
      }
    });
  }

  private checkBackendHealth() {
    this.chatbotService.checkHealth().subscribe({
      next: (response) => {
        this.isConnected = response.status === 'healthy';
        console.log('Backend health:', response);
      },
      error: (error) => {
        this.isConnected = false;
        console.error('Backend health check failed:', error);
      }
    });
  }

  private addWelcomeMessage() {
    // Small delay to ensure the component is ready
    setTimeout(() => {
      const welcomeMessage: ChatMessage = {
        id: 'welcome-' + Date.now(),
        text: 'Hello! I\'m your chatbot assistant. How can I help you today?',
        isUser: false,
        timestamp: new Date()
      };
      
      // Add welcome message if no messages exist
      if (this.messages.length === 0) {
        this.messages = [welcomeMessage];
      }
    }, 500);
  }

  private scrollToBottom(): void {
    try {
      if (this.messagesContainer) {
        this.messagesContainer.nativeElement.scrollTop = 
          this.messagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      // Ignore scrolling errors
    }
  }

  trackByMessageId(index: number, message: ChatMessage): string {
    return message.id;
  }
}
