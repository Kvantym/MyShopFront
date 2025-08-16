import { Component, OnInit, Inject, PLATFORM_ID, ChangeDetectorRef, NgZone } from "@angular/core";
import { HttpClient, HttpHeaders } from "@angular/common/http";
import { isPlatformBrowser, CommonModule } from "@angular/common";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { HttpClientModule } from "@angular/common/http";
import { error } from "console";
import { text } from "stream/consumers";
import { FormsModule } from "@angular/forms";

@Component({
  selector: 'app-review',
  templateUrl: './review.component.html',
  styleUrls: ['./review.component.scss'],
  standalone: true,
  imports: [CommonModule, RouterModule, HttpClientModule,FormsModule]
})
export class ReviewComponent implements OnInit {
  urlProductForId = 'https://localhost:7273/api/product';
  urlReview = 'https://localhost:7273/api/review';

  successMessage = '';
  errorMessage = '';
  productId: string | null = null;
  product: any = null;
  reviewText: string = '';
  rating: number = 0;


  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private http: HttpClient,
    private route: ActivatedRoute,
    private router: Router,
    private cd: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

 ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.productId = this.route.snapshot.paramMap.get('id');
      console.log('load productId:', this.productId)
      if (this.productId) {
        this.loadProduct(this.productId);

      }

    }
  }

  loadProduct(productId: string) {
    if (isPlatformBrowser(this.platformId)) {
      this.http.get(`${this.urlProductForId}/${productId}`).subscribe({
        next: (data) => {
          console.log('Product loaded:', data);
          this.product = data;
          this.cd.markForCheck();
        },
        error: (err) => console.log(err)
      });
    }
  }

  addReview() {
    if (!isPlatformBrowser(this.platformId)) return;

    if (!this.reviewText.trim() || this.rating === 0) {
      this.errorMessage = 'Введіть текст відгуку і рейтинг';
      return;
    }

    const token = localStorage.getItem('authToken') ?? '';
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    });

   const reviewData = {
  productId: this.product?.id,
  content: this.reviewText,
  rating: this.rating,
  userName: localStorage.getItem('userName') || 'Guest'
};
    this.http.post(this.urlReview, reviewData, { headers }).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.successMessage = 'Відгук успішно додано!';
          this.reviewText = '';
          this.rating = 0;
          this.cd.markForCheck();
        });
          setTimeout(() => {
        this.ngZone.run(() => {
          this.successMessage = '';
          this.cd.markForCheck();
        });
      }, 3000);
      },
      error: (err) => {
        this.ngZone.run(() => {
          console.error(err);
          this.errorMessage = 'Помилка при додаванні відгуку.';
          this.cd.markForCheck();
        });
        setTimeout(() => {
        this.ngZone.run(() => {
          this.errorMessage = '';
          this.cd.markForCheck();
        });
      }, 3000);
      }
    });
  }


}
