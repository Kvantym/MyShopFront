import {
  Component,
  Inject,
  OnInit,
  PLATFORM_ID,
  NgZone,
  ChangeDetectorRef
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';

@Component({
  selector: 'app-showpageorderForCustomer',
  templateUrl: './ordersCustomerPage.html',
  styleUrls: ['./ordersCustomerPage.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule, RouterModule]
})
export class ShowOrderForUser implements OnInit {

  orders: any[] = [];
  isLoading = false;
  errorMessage = '';
  username: string = '';

  statusMap: { [key: number]: string } = {
    0: 'Очікує', 1: 'Не вдалося', 2: 'Завершено', 3: 'Скасовано',
    4: 'В процесі', 5: 'Повернено', 6: 'Відправлено', 7: 'Доставлено',
    8: 'Підтверджено', 9: 'Доставка'
  };

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object,
    private ngZone: NgZone,
    private cdRef: ChangeDetectorRef,
    private router: Router,
    private route: ActivatedRoute
  ) {}

 ngOnInit(): void {
  if (!isPlatformBrowser(this.platformId)) return;

  // username з маршруту
  this.username = this.route.snapshot.paramMap.get('username') || '';

  if (this.username) {
    // завантаження замовлень конкретного користувача
    this.loadOrdersforUser(this.username);
  }
}


  // Простий декодер JWT
  decodeJwt(token: string): any {
    try {
      const payload = token.split('.')[1];
      const decodedPayload = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(decodedPayload);
    } catch (err) {
      console.error('Не вдалося декодувати токен', err);
      return null;
    }
  }

statusKeys = Object.keys(this.statusMap).map(k => +k); // [0,1,2,...]

CancelOrderStatus(orderId: string) {
  const token = localStorage.getItem('authToken');
  if (!token) return;

  const headers = { Authorization: `Bearer ${token}` };

  this.http.put('https://localhost:7273/api/order',
    { orderId, status: 3},
    { headers }
  ).subscribe({
    next: () => {
      console.log('Статус оновлено на', this.statusMap[3]);
      const order = this.orders.find(o => o.orderId === orderId);
      if (order) order.status = 3;
      this.cdRef.markForCheck();
    },
    error: err => {
      console.error('Помилка при оновленні статусу', err);
    }
  });
}

  // Завантаження замовлень користувача
  loadOrdersforUser(buyerName: string) {
    const token = localStorage.getItem('authToken');
    if (!token) {
      this.errorMessage = 'Користувач не авторизований';
      return;
    }

    const headers = { Authorization: `Bearer ${token}` };

    this.http.get<any[]>(`https://localhost:7273/api/order/by-user`, {
      params: { buyerName },
      headers
    }).subscribe({
      next: orders => {
        this.ngZone.run(() => {
          this.orders = orders;
          console.log('Orders:', orders);
          this.isLoading = false;
          this.cdRef.markForCheck();
        });
      },
      error: err => {
        this.errorMessage = err.status === 401
          ? 'Неавторизований доступ'
          : 'Не вдалося завантажити замовлення';
        this.isLoading = false;
      }
    });
  }


}
