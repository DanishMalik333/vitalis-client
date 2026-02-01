import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`,
  styleUrl: './app.css',
})
export class App {
  healthData: any;
  constructor(private http: HttpClient) {}

  // 1. Initial Connect (Full Page Redirect)
  connectFitbit() {
    window.location.href = 'https://localhost:7002/api/auth/login-fitbit';
  }

  // 2. Fetch Data (After coming back from login)
  loadDashboard() {
    this.http.get('/api/health/today-summary').subscribe((data) => {
      this.healthData = data;
      console.log('Your Health Data:', data);
    });
  }
}
