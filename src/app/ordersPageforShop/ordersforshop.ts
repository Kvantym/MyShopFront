import {
  Component,
  Inject,
  OnInit,
  PLATFORM_ID,
  AfterViewInit,
  NgZone,
  ViewChild,
  ElementRef,
  ChangeDetectorRef
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router,ActivatedRoute,RouterModule  } from '@angular/router';
import { Route } from '@angular/router';

@Component({
  selector: 'app-ordersPageforShop',
  templateUrl: './ordersforshop.html',
  styleUrls: ['./ordersforshop.scss'],
  standalone: true,
  imports: [FormsModule, CommonModule,RouterModule ]
})
export class ShowOrderForShop implements OnInit {


  userRoles: string[] = [];
  shopId: string | null = null;
  orders: any[] = [];

  isLoading = false;
  successMessage = '';
  errorMessage = '';
statusMap: { [key: number]: string } = {
  0: 'Очікує',           // Pending
  1: 'Не вдалося',       // Failed
  2: 'Завершено',        // Completed
  3: 'Скасовано',        // Cancelled
  4: 'В процесі',        // InProgress
  5: 'Повернено',        // Refunded
  6: 'Відправлено',      // Shipped
  7: 'Доставлено',       // Delivered
  8: 'Підтверджено',     // Confirmed
  9: 'Доставка',         // Shipping
};




  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object,
    private ngZone: NgZone,
    private cdRef: ChangeDetectorRef,private router: Router,  private route: ActivatedRoute
  ) {}

 ngOnInit(): void {
  if (!isPlatformBrowser(this.platformId)) return; // <-- спочатку перевірка

  this.shopId = this.route.snapshot.paramMap.get('shopId')!;
  console.log('Shop ID:', this.shopId);

  this.loadOrdersforShop();
}



statusKeys = Object.keys(this.statusMap).map(k => +k); // [0,1,2,...]

updateOrderStatus(orderId: string, newStatus: any) {
  const token = localStorage.getItem('authToken');
  if (!token) return;

  const headers = { Authorization: `Bearer ${token}` };

  this.http.put('https://localhost:7273/api/order',
    { orderId, status: Number(newStatus) },
    { headers }
  ).subscribe({
    next: () => {
      console.log('Статус оновлено на', this.statusMap[Number(newStatus)]);
    },
    error: err => {
      console.error('Помилка при оновленні статусу', err);
    }
  });
}



  loadOrdersforShop() {
  if (!isPlatformBrowser(this.platformId)) return;

  const token = localStorage.getItem('authToken'); // переконайся, що токен там є
  if (!token) {
    this.errorMessage = 'Користувач не авторизований';
    return;
  }

  const headers = { Authorization: `Bearer ${token}` };

  this.http.get<any[]>(`https://localhost:7273/api/order/orders-by-shop`, {
    params: { shopId: this.shopId! },
    headers
  }).subscribe({
    next: orders => {
      this.ngZone.run(()=>{
      this.orders = orders;
      console.log('Orders:', orders);
      this.isLoading = false;
       this.cdRef.markForCheck();
      })

    },
    error: err => {
      this.errorMessage = err.status === 401 ? 'Неавторизований доступ' : 'Не вдалося завантажити замовлення';
      this.isLoading = false;
    }
  });
}


}
