import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';
import { Login } from '../login/login';

@Component({
  selector: 'app-register-customer',
  standalone: true,
  imports: [FormsModule, HttpClientModule, RouterModule],
  templateUrl: './register-customer.html',
  styleUrls: ['./register-customer.scss'],
})
export class RegisterCustomer {
  user = { username: '', email: '', password: '' };

  constructor(private http: HttpClient, private router: Router) {}

registerCustomer() {
  const url = 'https://localhost:7273/api/auth/register-customer';
  const urlLogin = 'https://localhost:7273/api/auth/login';

  this.http.post(url, this.user, { responseType: 'text' }).subscribe({
  next: (response) => {
    console.log('Реєстрація пройшла успішно', response);

    // Після успішної реєстрації — логін (тут уже можна припустити, що це JSON)
    this.http.post<any>(urlLogin, {
      username: this.user.username,
      password: this.user.password
    }).subscribe({
      next: (loginResponse) => {
        if (loginResponse.token) {
          localStorage.setItem('authToken', loginResponse.token);
          this.router.navigate(['/dashboard']);
        } else {
          this.router.navigate(['/login']);
        }
      },
      error: (loginError) => {
        console.error('Помилка авторизації після реєстрації', loginError);
        this.router.navigate(['/login']);
      }
    });
  },
  error: (error) => {
    console.error('Помилка реєстрації', error);
  }
});

}
}
