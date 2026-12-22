import { Component, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { ApiProblem } from '../../models/auth-models';
import { AuthService } from '../../services/auth.service';
import { NgZone } from '@angular/core';
import { ChangeDetectorRef } from '@angular/core';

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
  private readonly ngZone = inject(NgZone);
  private readonly cdr = inject(ChangeDetectorRef);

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

  isSubmitting = false;
  isResending = false;
  errorMessage = '';
  resendMessage = '';
  verificationDialogOpen = false;

  onSubmit(): void {
    if (this.signupForm.invalid || this.isSubmitting) {
      this.signupForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    const { name, email } = this.signupForm.getRawValue();

    this.authService
      .signup({ name: name.trim(), email: email.trim() })
      .pipe(finalize(() => {
        this.isSubmitting = false}))
        .subscribe({
          next: () => {
            this.verificationDialogOpen = true
            this.cdr.detectChanges();
          },
          error: (error: HttpErrorResponse) => {
          if (error.status === 409) {
            this.errorMessage = 'An account with this email already exists.';
          } else if (error.status === 400) {
            const problem = error.error as ApiProblem | null;
            for (const [field, messages] of Object.entries(problem?.errors ?? {})) {
              const control = this.signupForm.get(field.charAt(0).toLowerCase() + field.slice(1));
              if (control && messages.length) {
                control.setErrors({ server: messages[0] });
                control.markAsTouched();
              }
            }
            this.errorMessage = problem?.title ?? 'Please check your details and try again.';
          } else if (error.status === 0) {
            this.errorMessage = 'Unable to connect to the server.';
          } else {
            this.errorMessage = 'Sign up failed. Please try again.';
          }
        },
      });
  }

  resendVerification(): void {
    const email = this.signupForm.controls.email.value.trim();
    if (this.isResending || !email) return;

    this.isResending = true;
    this.resendMessage = '';
    this.authService
      .resendVerification(email)
      .pipe(finalize(() => (this.isResending = false)))
      .subscribe({
        next: () => (this.resendMessage = 'If this address has a pending account, a new verification email is on its way.'),
        error: () => (this.resendMessage = 'Unable to resend the email right now. Please try again.'),
      });
  }

  goToLogin(): void {
    this.verificationDialogOpen = false;
    void this.router.navigateByUrl('/login');
  }
}
