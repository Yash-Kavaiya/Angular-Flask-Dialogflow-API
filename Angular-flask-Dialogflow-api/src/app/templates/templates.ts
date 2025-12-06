import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { ChatbotService, ChatbotTemplate } from '../services/chatbot';

@Component({
  selector: 'app-templates',
  imports: [CommonModule, HttpClientModule],
  templateUrl: './templates.html',
  styleUrl: './templates.css'
})
export class TemplatesComponent implements OnInit {
  private chatbotService = inject(ChatbotService);
  private router = inject(Router);

  templates: ChatbotTemplate[] = [];
  isLoading: boolean = true;
  error: string | null = null;

  ngOnInit() {
    this.loadTemplates();
  }

  loadTemplates() {
    this.isLoading = true;
    this.error = null;

    this.chatbotService.getTemplates().subscribe({
      next: (response) => {
        this.templates = response.templates;
        this.isLoading = false;
      },
      error: (error) => {
        this.error = 'Failed to load templates. Please ensure the backend is running.';
        this.isLoading = false;
        console.error('Error loading templates:', error);
      }
    });
  }

  selectTemplate(template: ChatbotTemplate) {
    console.log('Selected template:', template);
    // Navigate to chatbot with template parameter
    this.router.navigate(['/chatbot'], { queryParams: { template: template.id } });
  }

  goToChatbot() {
    this.router.navigate(['/chatbot']);
  }
}
