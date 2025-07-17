import { Routes } from '@angular/router';
import { ChatbotComponent } from './chatbot/chatbot';
import { TemplatesComponent } from './templates/templates';

export const routes: Routes = [
  { path: '', redirectTo: '/templates', pathMatch: 'full' },
  { path: 'templates', component: TemplatesComponent },
  { path: 'chatbot', component: ChatbotComponent },
  { path: '**', redirectTo: '/templates' }
];
