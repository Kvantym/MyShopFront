import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClientModule, HttpClient } from '@angular/common/http';
import { Router, RouterModule } from '@angular/router';


@Component({
  selector: 'app-register-seller',
  standalone: true,
  imports: [FormsModule, HttpClientModule, RouterModule],
  templateUrl: './register-seller.html',
  styleUrls: ['./register-seller.scss'],

})
export class RegisterSeller {
  user = { username: '', email: '', password: '' };
constructor(private http: HttpClient, private router: Router) {}
  registerSeller() {
    // Припустимо, що твій бекенд очікує POST-запит на цей URL
  const url = 'https://localhost:7273/api/auth/register-seller';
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
