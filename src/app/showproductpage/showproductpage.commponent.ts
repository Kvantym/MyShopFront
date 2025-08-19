import { Component, OnInit, Inject, PLATFORM_ID, ChangeDetectorRef, NgZone } from "@angular/core";
import { HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { isPlatformBrowser, CommonModule } from "@angular/common";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { HttpClientModule } from "@angular/common/http";
import { ReactiveFormsModule } from "@angular/forms";

@Component({
  selector: 'app-showproductpage',
  templateUrl: './showproductpage.commponent.html',
  styleUrls: ['./showproductpage.commponent.scss'],
  standalone: true,
 imports: [CommonModule, ReactiveFormsModule, HttpClientModule, RouterModule]

})
export class ShowProductComponent implements OnInit {
  urlProductForId = 'https://localhost:7273/api/product';
  urlCart = 'https://localhost:7273/api/cart';
  urlReview = 'https://localhost:7273/api/review';

  successMessage = '';
  errorMessage = '';
  productId: string | null = null;
  product: any = null;
  cart: { items: any[] } = { items: [] };
  addingToCart = false;
  reviews: any[] = [];
  currentUserName: string = '';
  review: any = null;


  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    private cd: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

ngOnInit(): void {

  if (!isPlatformBrowser(this.platformId)) {
    this.errorMessage = 'Цей компонент підтримує тільки браузер';
    return;
  }

  this.productId = this.route.snapshot.paramMap.get('id');
  if (this.productId) {
    this.getProductById(this.productId);
  } else {
    this.errorMessage = 'productId не передано у URL';
  }

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('authToken');
    if (token) {
      try {
        const payloadBase64 = token.split('.')[1];
        const payloadJson = atob(payloadBase64);
        const payload = JSON.parse(payloadJson);
        this.currentUserName = payload.unique_name || 'Guest';
           this.cd.markForCheck();
      } catch (e) {
        console.error('Помилка при розборі токена', e);
        this.currentUserName = 'Guest';
      }
    } else {
      this.currentUserName = 'Guest';
    }
  }

  console.log(this.currentUserName);
this.cd.markForCheck();
  // тепер вже можна викликати інші методи, які залежать від currentUserName
  this.loadCart();
  this.loadReviewForProducts();

}

goToUpdateReview(reviewId: string) {
  this.router.navigate(['/update-review', reviewId, this.productId]);
}

deleteReview(reviewId: string, productId: string) {
   const confirmDelete = window.confirm('Ви впевнені, що хочете видалити відгук?');
  if (!confirmDelete) return; // якщо користувач натиснув "Скасувати", вихід
  if (!reviewId || !productId) return;

  const token = localStorage.getItem('authToken');
  if (!token) return;

  const headers = new HttpHeaders({
    Authorization: `Bearer ${token}`
  });

  this.http.delete(`${this.urlReview}/${reviewId}`, { headers })
    .subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.reviews = this.reviews.filter(r => r.id !== reviewId);
          console.log('Відгук видалено');
          this.cd.markForCheck();
        });
      },
      error: (err) => console.error('Помилка при видаленні відгуку', err)
    });
}




  goToAddReview(){
this.router.navigate(['/addreview', this.productId]);
  }


  getProductById(productId: string) {
    const token = localStorage.getItem('authToken') ?? '';
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

    this.http.get(`${this.urlProductForId}/${productId}`, { headers }).subscribe({
      next: (data) => {
        this.ngZone.run(() => {
          this.product = data;
          console.log('Product loaded:', this.product);
          this.successMessage = 'Продукт завантажено';
          this.cd.markForCheck();
        });
      },
      error: (err) => {
        this.ngZone.run(() => {
          this.errorMessage = 'Помилка при завантаженні продукту';
          console.error(err);
        });
      }
    });
  }

  GoToDashboard() {
    this.router.navigate(['/dashboard']);
  }

  AddReview(productId: string){

  }

  AddToCart(productId: string) {
    if (!productId) {
      console.warn('productId is empty or undefined');
      return;
    }

    if (this.cart.items.find(item => item.productId === productId)) {
      console.log('Товар вже додано до корзини');
      return;
    }

    const token = localStorage.getItem('authToken') ?? '';
    if (!token) {
      console.warn('authToken is missing in localStorage');
      return;
    }

    this.addingToCart = true;
    const headers = {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    };

    const cartItemAdd = { productId, quantity: 1 };

    this.http.post(this.urlCart, cartItemAdd, { headers }).subscribe({
      next: () => {
        console.log('Товар успішно додано у корзину');
        this.loadCart(); // оновлюємо корзину після додавання
        this.addingToCart = false;
      },
      error: (err) => {
        console.error('Помилка додавання в корзину:', err);
        this.addingToCart = false;
      }
    });
  }

  loadCart() {
    const token = localStorage.getItem('authToken');
    if (!token) {
      console.warn('authToken is missing');
      return;
    }

    const headers = { 'Authorization': `Bearer ${token}` };

    this.http.get(this.urlCart, { headers }).subscribe({
      next: (cartData: any) => {
        this.cart = cartData || { items: [] };
      },
      error: (err) => {
        console.error('Помилка завантаження корзини:', err);
      }
    });
  }

  loadReviewForProducts(){
if(!this.productId) return;
const params = new HttpParams().set('productId', this.productId);

this.http.get<any[]>(`${this.urlReview}/reviews`, { params }).subscribe({
  next:(data)=> {
    this.ngZone.run(() => {
      console.log('Reviews loaded:', data);
      // Наприклад, зберігаємо у змінну
      this.reviews = data;
       this.cd.markForCheck();
    });
  },
    error: (err) => {
this.ngZone.run(() => {
      console.error('Error loading reviews:', err);
       });
    },
  });

  }
}
