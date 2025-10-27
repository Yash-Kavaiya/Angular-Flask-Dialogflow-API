import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, Message } from '../../services/chat.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements OnInit, AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;

  messages: Message[] = [];
  userMessage: string = '';
  isLoading: boolean = false;
  isChatOpen: boolean = false;
  isConnected: boolean = false;

  constructor(private chatService: ChatService) {}

  ngOnInit(): void {
    // Subscribe to messages
    this.chatService.messages$.subscribe(messages => {
      this.messages = messages;
    });

    // Check backend health
    this.checkConnection();
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  checkConnection(): void {
    this.chatService.checkHealth().subscribe({
      next: (response) => {
        this.isConnected = response.status === 'healthy';
      },
      error: () => {
        this.isConnected = false;
      }
    });
  }

  toggleChat(): void {
    this.isChatOpen = !this.isChatOpen;
  }

  sendMessage(): void {
    if (!this.userMessage.trim() || this.isLoading) {
      return;
    }

    this.isLoading = true;
    const message = this.userMessage;
    this.userMessage = '';

    this.chatService.sendMessage(message).subscribe({
      next: () => {
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error sending message:', error);
        this.isLoading = false;
      }
    });
  }

  resetChat(): void {
    if (confirm('Are you sure you want to reset the conversation?')) {
      this.chatService.resetSession().subscribe({
        next: () => {
          console.log('Session reset successfully');
        },
        error: (error) => {
          console.error('Error resetting session:', error);
        }
      });
    }
  }

  onKeyPress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  private scrollToBottom(): void {
    try {
      if (this.scrollContainer) {
        this.scrollContainer.nativeElement.scrollTop =
          this.scrollContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      console.error('Error scrolling to bottom:', err);
    }
  }

  formatTime(date: Date): string {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
