import { Component, inject, signal } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-resend-verification',
  standalone: false,
  template: `
    <details>
      <summary>Resend verification email</summary>
      <label for="resend-email">Email address</label>
      <input id="resend-email" type="email" autocomplete="email" [formControl]="email" (keydown.enter)="send()" />
      <button type="button" class="secondary-button" [disabled]="email.invalid || isSending()" (click)="send()">
        {{ isSending() ? 'Sending...' : 'Send new link' }}
      </button>
      @if (message()) { <p role="status">{{ message() }}</p> }
    </details>
  `,
  styles: `
    details { margin-top: 16px; }
    summary { cursor: pointer; }
    label { display: block; margin: 12px 0 6px; }
    input { display: block; box-sizing: border-box; width: 100%; margin-bottom: 8px; }
  `,
})
export class ResendVerificationComponent {
  private readonly auth = inject(AuthService);

  readonly email = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  readonly isSending = signal(false);
  readonly message = signal('');

  send(): void {
    if (this.email.invalid || this.isSending()) return;

    this.isSending.set(true);
    this.message.set('');

    this.auth.resendVerification(this.email.value.trim())
      .pipe(finalize(() => this.isSending.set(false)))
      .subscribe({
        next: () => this.message.set('If that account still needs setup, a new link has been sent.'),
        error: () => this.message.set('Could not send the email. Please try again.'),
      });
  }
}