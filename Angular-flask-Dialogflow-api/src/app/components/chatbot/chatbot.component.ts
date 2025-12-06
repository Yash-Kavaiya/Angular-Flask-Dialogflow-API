import { Component, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, Message, MediaAttachment } from '../../services/chat.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbot.component.html',
  styleUrls: ['./chatbot.component.css']
})
export class ChatbotComponent implements OnInit, AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;
  @ViewChild('imageInput') imageInput!: ElementRef<HTMLInputElement>;
  @ViewChild('cameraVideo') cameraVideo!: ElementRef<HTMLVideoElement>;

  messages: Message[] = [];
  userMessage: string = '';
  isLoading: boolean = false;
  isChatOpen: boolean = false;
  isConnected: boolean = false;

  // Media handling properties
  attachments: MediaAttachment[] = [];
  isRecording: boolean = false;
  isRecordingAudio: boolean = false;
  isCameraOpen: boolean = false;
  mediaRecorder: MediaRecorder | null = null;
  audioChunks: Blob[] = [];
  cameraStream: MediaStream | null = null;
  recordingTime: number = 0;
  recordingInterval: any = null;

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
    if ((!this.userMessage.trim() && this.attachments.length === 0) || this.isLoading) {
      return;
    }

    this.isLoading = true;
    const message = this.userMessage || 'Sent attachments';
    this.userMessage = '';

    if (this.attachments.length > 0) {
      this.chatService.sendMessageWithMedia(message, this.attachments).subscribe({
        next: () => {
          this.isLoading = false;
          this.attachments = [];
        },
        error: (error) => {
          console.error('Error sending message with media:', error);
          this.isLoading = false;
        }
      });
    } else {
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
  }

  resetChat(): void {
    if (confirm('Are you sure you want to reset the conversation?')) {
      this.chatService.resetSession().subscribe({
        next: () => {
          console.log('Session reset successfully');
          this.attachments = [];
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

  // Image handling
  triggerImageUpload(): void {
    this.imageInput.nativeElement.click();
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      Array.from(input.files).forEach(file => {
        if (file.type.startsWith('image/')) {
          this.processImageFile(file);
        }
      });
    }
  }

  private processImageFile(file: File): void {
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      const base64Data = e.target?.result as string;
      this.attachments.push({
        type: 'image',
        url: base64Data,
        name: file.name,
        size: file.size,
        mimeType: file.type,
        data: base64Data
      });
    };
    reader.readAsDataURL(file);
  }

  // Camera handling
  async openCamera(): Promise<void> {
    try {
      this.isCameraOpen = true;
      this.cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false
      });

      // Wait for view to update
      setTimeout(() => {
        if (this.cameraVideo && this.cameraStream) {
          this.cameraVideo.nativeElement.srcObject = this.cameraStream;
        }
      }, 100);
    } catch (error) {
      console.error('Error accessing camera:', error);
      alert('Could not access camera. Please check permissions.');
      this.isCameraOpen = false;
    }
  }

  capturePhoto(): void {
    if (!this.cameraVideo || !this.cameraStream) return;

    const video = this.cameraVideo.nativeElement;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0);
      const imageData = canvas.toDataURL('image/jpeg', 0.9);

      this.attachments.push({
        type: 'image',
        url: imageData,
        name: `camera_${Date.now()}.jpg`,
        mimeType: 'image/jpeg',
        data: imageData
      });
    }

    this.closeCamera();
  }

  closeCamera(): void {
    if (this.cameraStream) {
      this.cameraStream.getTracks().forEach(track => track.stop());
      this.cameraStream = null;
    }
    this.isCameraOpen = false;
  }

  // Voice recording
  async startVoiceRecording(): Promise<void> {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaRecorder = new MediaRecorder(stream);
      this.audioChunks = [];
      this.isRecordingAudio = true;
      this.recordingTime = 0;

      this.mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          this.audioChunks.push(event.data);
        }
      };

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });
        this.processAudioBlob(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      this.mediaRecorder.start();

      // Start timer
      this.recordingInterval = setInterval(() => {
        this.recordingTime++;
      }, 1000);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  }

  stopVoiceRecording(): void {
    if (this.mediaRecorder && this.isRecordingAudio) {
      this.mediaRecorder.stop();
      this.isRecordingAudio = false;
      if (this.recordingInterval) {
        clearInterval(this.recordingInterval);
        this.recordingInterval = null;
      }
    }
  }

  private processAudioBlob(blob: Blob): void {
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      const base64Data = e.target?.result as string;
      this.attachments.push({
        type: 'voice',
        url: URL.createObjectURL(blob),
        name: `voice_${Date.now()}.webm`,
        size: blob.size,
        mimeType: blob.type,
        data: base64Data
      });
    };
    reader.readAsDataURL(blob);
  }

  // File handling
  triggerFileUpload(): void {
    this.fileInput.nativeElement.click();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      Array.from(input.files).forEach(file => {
        this.processFile(file);
      });
    }
  }

  private processFile(file: File): void {
    const reader = new FileReader();
    reader.onload = (e: ProgressEvent<FileReader>) => {
      const base64Data = e.target?.result as string;
      this.attachments.push({
        type: 'file',
        url: base64Data,
        name: file.name,
        size: file.size,
        mimeType: file.type,
        data: base64Data
      });
    };
    reader.readAsDataURL(file);
  }

  // Attachment management
  removeAttachment(index: number): void {
    this.attachments.splice(index, 1);
  }

  formatFileSize(bytes: number | undefined): string {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  formatRecordingTime(): string {
    const minutes = Math.floor(this.recordingTime / 60);
    const seconds = this.recordingTime % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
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
