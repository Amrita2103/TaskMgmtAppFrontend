import { Component, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { ChangeDetectorRef } from '@angular/core';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  return control.get('password')?.value === control.get('confirmPassword')?.value ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-password-setup',
  standalone: false,
  templateUrl: './password-setup.component.html',
  styleUrls: ['./password-setup.component.scss'],
})
export class PasswordSetupComponent {
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly token = this.route.snapshot.queryParamMap.get('token') ?? '';
  private readonly cdr = inject(ChangeDetectorRef); 

  passwordForm = new FormGroup({
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(8), Validators.maxLength(128)] }),
    confirmPassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  }, { validators: passwordsMatch });

  isSubmitting = false;
  errorMessage = '';
  success = false;

  onSubmit(): void {
    if (!this.token) {
      this.errorMessage = 'The password setup link is missing its token. Please verify your email again.';
      return;
    }
    if (this.passwordForm.invalid || this.isSubmitting) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';
    this.authService.completePasswordSetup(this.token, this.passwordForm.controls.password.value)
      .pipe(finalize(() => (this.isSubmitting = false)))
      .subscribe({
        next: () => {
          this.isSubmitting = false; 
          this.cdr.detectChanges();
        },
        error: () => (this.errorMessage = 'Password setup link is invalid, expired, or already used. Please start again.'),
      });
  }

  goToLogin(): void {
    void this.router.navigateByUrl('/login');
  }
}
