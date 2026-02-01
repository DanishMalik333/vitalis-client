import { Component, OnInit, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { environment } from '../../environment/environment';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Dashboard implements OnInit {
  private http = inject(HttpClient);

  // Convert to signals for OnPush change detection
  healthData = signal<any>(null);
  aiInsight = signal<string>('');
  isAuthenticated = signal(false);
  isLoading = signal(false);
  isAnalyzing = signal(false);

  ngOnInit() {
    this.checkAuthStatus();
  }

  connectFitbit() {
    // request redirect-url from backend (recommended) or build from environment
    const authUrl = `${environment.apiBaseUrl}/api/auth/login-fitbit`;
    window.location.href = authUrl;
  }

  checkAuthStatus() {
    this.http.get<{ isAuthenticated: boolean }>('/api/auth/status').subscribe({
      next: (res) => {
        this.isAuthenticated.set(res.isAuthenticated);
        if (res.isAuthenticated) {
          this.loadDashboard();
        }
      },
      error: () => {
        this.isAuthenticated.set(false);
      },
    });
  }

  calculateBMI(): string {
    const weight = this.healthData()?.user?.weight;
    const heightCm = this.healthData()?.user?.height;

    if (!weight || !heightCm) return 'N/A';

    const heightM = heightCm / 100;
    const bmi = weight / (heightM * heightM);
    return bmi.toFixed(1);
  }

  loadDashboard() {
    this.isLoading.set(true);

    this.http.get('/api/health/dashboard-data').subscribe({
      next: (data) => {
        this.healthData.set(data);
        this.isLoading.set(false);
      },
      error: (err) => {
        this.isLoading.set(false);
        console.error(err);
      },
    });
  }

  getAISuggestion() {
    this.isAnalyzing.set(true);

    this.http.post('/api/ai/analyze-health', this.healthData()).subscribe({
      next: (res: any) => {
        this.aiInsight.set(res.suggestion);
        this.isAnalyzing.set(false);
      },
      error: (err) => {
        this.isAnalyzing.set(false);
        if (err.status === 429) {
          this.aiInsight.set(
            'The AI is thinking hard for others right now. Try refreshing in 60 seconds.',
          );
        } else {
          this.aiInsight.set('Unable to reach the AI coach.');
        }
      },
    });
  }
}
