import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiProblem } from '../../models/auth-models';
import { AuthService } from '../../services/auth.service';

function notBlank(control: AbstractControl): ValidationErrors | null {
  return typeof control.value === 'string' && !control.value.trim() ? { blank: true } : null;
}

@Component({
  selector: 'app-signup',
  standalone: false,
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.scss'],
})
export class SignupComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  signupForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, notBlank, Validators.maxLength(256)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email, Validators.maxLength(256)],
    }),
  });

  readonly isSubmitting = signal(false);
  readonly isResending = signal(false);
  readonly errorMessage = signal('');
  readonly resendMessage = signal('');
  readonly verificationDialogOpen = signal(false);

  onSubmit(): void {
    if (this.signupForm.invalid || this.isSubmitting()) {
      this.signupForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.errorMessage.set('');
    const { name, email } = this.signupForm.getRawValue();

    this.authService
      .signup({ name: name.trim(), email: email.trim() })
      .pipe(finalize(() => {
        this.isSubmitting.set(false)}))
        .subscribe({
          next: () => {
            this.verificationDialogOpen.set(true)
          },
          error: (error: HttpErrorResponse) => {
          if (error.status === 409) {
            this.errorMessage.set('An account with this email already exists.');
          } 
          else if (error.status === 429) {
            this.errorMessage.set('Too many attempts. Please wait a few minutes and try again.');
          }
          else if (error.status === 400) {
            const problem = error.error as ApiProblem | null;
            for (const [field, messages] of Object.entries(problem?.errors ?? {})) {
              const control = this.signupForm.get(field.charAt(0).toLowerCase() + field.slice(1));
              if (control && messages.length) {
                control.setErrors({ server: messages[0] });
                control.markAsTouched();
              }
            }
            this.errorMessage.set(problem?.title ?? 'Please check your details and try again.');
          } 
          else if (error.status === 0) {
            this.errorMessage.set('Unable to connect to the server.');
          } 
          else {
            this.errorMessage.set('Sign up failed. Please try again.');
          }
        },
      });
  }

  resendVerification(): void {
    const email = this.signupForm.controls.email.value.trim();
    if (this.isResending() || !email) return;

    this.isResending.set(true);
    this.resendMessage.set('');
    this.authService
      .resendVerification(email)
      .pipe(finalize(() => this.isResending.set(false)))
      .subscribe({
        next: () => this.resendMessage.set('If this address has a pending account, a new verification email is on its way.'),
        error: () => this.resendMessage.set('Unable to resend the email right now. Please try again.'),
      });
  }

  goToLogin(): void {
    this.verificationDialogOpen.set(false);
    void this.router.navigateByUrl('/login');
  }
}
