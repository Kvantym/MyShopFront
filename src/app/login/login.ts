import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClientModule } from '@angular/common/http';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterModule,HttpClientModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',

})
export class Login {
 username = '';
  password = '';
  errorMessage = '';

  constructor(private http: HttpClient, private router: Router,private cd: ChangeDetectorRef,) {}
registerCustomer() {
  this.router.navigate(['/register/customer']);
}

registerSeller() {
  this.router.navigate(['/register/seller']);
}

 login() {
  console.log('login() викликаний');
  const loginData = { username: this.username, password: this.password };
  console.log('Дані для логіну:', loginData);

  this.http.post<any>('https://localhost:7273/api/auth/login', loginData)
    .subscribe({
      next: (response) => {
        console.log('Відповідь від сервера:', response);
        if (response.token) {
          localStorage.setItem('authToken', response.token);
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMessage = 'Невірні дані';
           this.cd.markForCheck();
    this.cd.detectChanges();
        }
      },
      error: (err) => {
        console.error('Помилка авторизації невірний логін чи пароль:', err);
        this.errorMessage = 'Помилка авторизації невірний логін чи пароль';
           this.cd.markForCheck();
    this.cd.detectChanges();
      }
    });
}

}
