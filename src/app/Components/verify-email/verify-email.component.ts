import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: false,
  templateUrl: './verify-email.component.html',
  styleUrls: ['./verify-email.component.scss'],
})
export class VerifyEmailComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly isVerifying = signal(true);
  readonly errorMessage = signal('');

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.isVerifying.set(false);
      this.errorMessage.set('This verification link is missing its token. Request a new email and try again.');
      return;
    }

    this.authService.verifyEmail(token)
      .pipe(finalize(() => this.isVerifying.set(false)))
      .subscribe({
        next: response => void this.router.navigate(['/password-setup'], {
          queryParams: { token: response.passwordSetupToken },
        }),
        error: () => this.errorMessage.set('This verification link is invalid or has expired. Please request a new verification email.'),
      });
  }
}
