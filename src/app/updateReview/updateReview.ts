import { Component, OnInit, Inject, PLATFORM_ID, NgZone } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-updateReview',
  templateUrl: './updateReview.html',
  styleUrls: ['./updateReview.scss'],
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule, RouterModule],
})
export class UpdateReviewComponent implements OnInit {
  reviewForm: FormGroup;
  reviewId!: string;
  productId!: string;
  errorMessage: string = '';
  dataLoaded: boolean = false;

  private urlReview = 'https://localhost:7273/api/review';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
    private ngZone: NgZone,
    private cd: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.reviewForm = this.fb.group({
      reviewText: ['', Validators.required],
      rating: [1, [Validators.required, Validators.min(1), Validators.max(5)]],
    });
  }

  ngOnInit(): void {
    this.reviewId = this.route.snapshot.paramMap.get('id')!;
    this.productId = this.route.snapshot.paramMap.get('productId')!;

    if (isPlatformBrowser(this.platformId)) {
      this.loadReview();
    }
  }

  loadReview(): void {
    const token = localStorage.getItem('authToken') ?? '';
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });

    this.http
      .get<any>(`${this.urlReview}/review`, { headers, params: { reviewId: this.reviewId } })
      .subscribe({
        next: (review) => {
          this.ngZone.run(() => {
            console.log('Отриманий review:', review);
            this.reviewForm.patchValue({
              reviewText: review.content,
              rating: review.rating,
            });
            this.dataLoaded = true;
            this.cd.markForCheck();
          });
        },
        error: (err) => {
          console.error('Помилка завантаження відгуку:', err);
          this.errorMessage = 'Не вдалося завантажити відгук';
        },
      });
  }

  setRating(star: number) {
    this.reviewForm.patchValue({ rating: star });
  }

  updateReview() {
    if (!this.reviewForm.valid) return;

    const token = localStorage.getItem('authToken') ?? '';
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    });

    const body = {
      reviewId: this.reviewId,
      content: this.reviewForm.value.reviewText,
      rating: this.reviewForm.value.rating,
    };

    this.http.put(this.urlReview, body, { headers }).subscribe({
      next: () => this.router.navigate(['/product', this.productId]),
      error: (err) => {
        console.error('Помилка оновлення відгуку:', err);
        this.errorMessage = 'Не вдалося оновити відгук';
      },
    });
  }

  cancel(){
    this.router.navigate(['/product', this.productId]);
  }
}
