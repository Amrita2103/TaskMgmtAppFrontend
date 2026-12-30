/// <reference types="google.accounts" />
import { AfterViewInit, Component,ElementRef,NgZone,OnDestroy,ViewChild, signal} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';

import {
  FormControl,
  FormGroup,
  Validators
} from '@angular/forms';

import { finalize, firstValueFrom } from 'rxjs';

import { AuthService } from '../../services/auth.service';
import { environment } from '../../../environments/environment';
import { ApiProblem } from '../../models/auth-models';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements AfterViewInit, OnDestroy {

  loginForm = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    })
  });

  readonly isSubmitting = signal(false);

  readonly errorMessage = signal('');
  readonly successMessage = signal('');
  @ViewChild('googleButton')
  private googleButton!: ElementRef<HTMLDivElement>;

  readonly isGoogleLoading = signal(false);
  readonly isGoogleReady = signal(false);
  readonly requiresGooglePassword = signal(false);
  readonly googleErrorMessage = signal('');

  readonly googlePassword = new FormControl('', {
  nonNullable: true,
  validators: [Validators.required]
});

private googleNonceExpiresAt = 0;
private googleExpiryTimer: ReturnType<typeof setTimeout> | null = null;
private destroyed = false;

  constructor(
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private ngZone: NgZone
  ) { }
 ngAfterViewInit(): void {
  setTimeout(() => {
    if (!this.destroyed) {
      void this.initializeGoogleSignIn();
    }
  }, 0);
}

 ngOnDestroy(): void {
  this.destroyed = true;
  this.clearGoogleExpiryTimer();
  this.googlePassword.reset();
}

  onSubmit(): void {

    if (this.loginForm.invalid || this.isSubmitting() || this.isGoogleLoading()) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);

    this.errorMessage.set('');
    this.successMessage.set('');

    const credentials = this.loginForm.getRawValue();

    this.authService.login(credentials)
      .pipe(
        finalize(() => {
          this.isSubmitting.set(false);
        })
      )
      .subscribe({
        next: (response) => {
          if (!response.accessToken) {
            this.errorMessage.set('Unexpected server response.');
            return;
          }
          this.loginForm.controls.password.reset();
          this.router.navigateByUrl(this.getSafeReturnUrl());
        },

        error: (error: HttpErrorResponse) => {
          if (error.status === 429) {
            this.errorMessage.set('Too many attempts. Please wait a few minutes and try again.');
          }
          else if (error.status === 401) {
            this.errorMessage.set('Invalid email or password.');
          }
          else if (error.status === 0) {
            this.errorMessage.set('Unable to connect to the server.');
          }
          else {
            this.errorMessage.set('Login failed. Please try again.');
          }
        }
      });
  }

  // Only allow in-app paths, so ?returnUrl=https://evil.com can't redirect away.
  private getSafeReturnUrl(): string {
    const url = this.route.snapshot.queryParamMap.get('returnUrl');
    return url && url.startsWith('/') && !url.startsWith('//') ? url : '/home';
  }
  private async waitForGoogleSdk(): Promise<void> {
  for (let attempt = 0; attempt < 50; attempt++) {

    if (this.destroyed) {
      return;
    }

    if (
      typeof google !== 'undefined' &&
      google.accounts?.id
    ) {
      return;
    }

    await new Promise<void>(resolve =>
      setTimeout(resolve, 200)
    );
  }

  throw new Error('Google Identity Services failed to load.');
}
private clearGoogleExpiryTimer(): void {
  if (this.googleExpiryTimer !== null) {
    clearTimeout(this.googleExpiryTimer);
    this.googleExpiryTimer = null;
  }
}

private invalidateGoogleButton(): void {
  this.clearGoogleExpiryTimer();

  this.isGoogleReady.set(false);
  this.googleNonceExpiresAt = 0;

  this.googleButton.nativeElement.replaceChildren();
}
async initializeGoogleSignIn(): Promise<void> {

  if (
    this.destroyed ||
    this.isGoogleLoading() ||
    this.isSubmitting()
  ) {
    return;
  }

  if (
    this.requiresGooglePassword() &&
    this.googlePassword.invalid
  ) {
    this.googlePassword.markAsTouched();
    return;
  }

  this.isGoogleLoading.set(true);
  this.googleErrorMessage.set('');
  this.invalidateGoogleButton();

  try {

    await this.waitForGoogleSdk();

    if (this.destroyed) {
      return;
    }

    const response = await firstValueFrom(
      this.authService.generateGoogleNonce()
    );

    if (this.destroyed) {
      return;
    }

    const expiresAt = Date.parse(response.expiresAtUtc);

    if (
      !response.nonce ||
      !Number.isFinite(expiresAt) ||
      expiresAt <= Date.now()
    ) {
      throw new Error('Invalid nonce response.');
    }

    this.googleNonceExpiresAt = expiresAt;

    google.accounts.id.initialize({
      client_id: environment.googleClientId,
      nonce: response.nonce,
      auto_select: false,

      callback: (
        credentialResponse: google.accounts.id.CredentialResponse
      ) => {

        this.ngZone.run(() => {

          if (!this.destroyed) {
            this.handleGoogleCredential(credentialResponse);
          }

        });
      }
    });

    google.accounts.id.renderButton(
      this.googleButton.nativeElement,
      {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
        shape: 'rectangular',
        logo_alignment: 'left'
      }
    );

    this.isGoogleReady.set(true);

    this.googleExpiryTimer = setTimeout(() => {

      if (!this.destroyed) {
        this.invalidateGoogleButton();

        this.googleErrorMessage.set(
          'Google sign-in has expired. Please try again.'
        );
      }

    }, Math.max(0, expiresAt - Date.now()));

  } catch {

    if (!this.destroyed) {
      this.invalidateGoogleButton();

      this.googleErrorMessage.set(
        'Unable to initialize Google sign-in. Please try again.'
      );
    }

  } finally {

    if (!this.destroyed) {
      this.isGoogleLoading.set(false);
    }

  }
}
private handleGoogleCredential(
  response: google.accounts.id.CredentialResponse
): void {

  if (
    this.destroyed ||
    this.isGoogleLoading() ||
    this.isSubmitting() ||
    !this.isGoogleReady()
  ) {
    return;
  }

  if (
    !response.credential ||
    Date.now() >= this.googleNonceExpiresAt
  ) {
    this.invalidateGoogleButton();

    this.googleErrorMessage.set(
      'Google sign-in has expired. Please try again.'
    );

    return;
  }

  const password = this.requiresGooglePassword()
    ? this.googlePassword.value
    : undefined;

  if (
    this.requiresGooglePassword() &&
    this.googlePassword.invalid
  ) {
    this.invalidateGoogleButton();
    this.googlePassword.markAsTouched();

    return;
  }

  this.isGoogleLoading.set(true);
  this.googleErrorMessage.set('');
  this.errorMessage.set('');
  this.successMessage.set('');

  this.invalidateGoogleButton();
  this.googlePassword.reset()
  this.authService.googleLogin({
    credential: response.credential,
    password: password
  })
  .pipe(
    finalize(() => {

      if (!this.destroyed) {
        this.isGoogleLoading.set(false);
      }

    })
  )
  .subscribe({

    next: () => {

      if (this.destroyed) {
        return;
      }

      this.googlePassword.reset();
      this.loginForm.controls.password.reset();
      this.requiresGooglePassword.set(false);

      this.router.navigateByUrl(
        this.getSafeReturnUrl()
      );
    },

    error: (error: HttpErrorResponse) => {

      if (!this.destroyed) {
        this.handleGoogleLoginError(error);
      }

    }

  });
}
private handleGoogleLoginError(
  error: HttpErrorResponse
): void {
  if (error.status === 429) {
  this.googlePassword.reset();

  this.googleErrorMessage.set(
    'Too many attempts. Please wait a few minutes and try again.'
  );

  return;
}
  const problem = error.error as ApiProblem | null;

  switch (problem?.code) {

    case 'PasswordRequired':

      this.requiresGooglePassword.set(true);
      this.googlePassword.reset();

      this.googleErrorMessage.set(
        'Enter your TaskFlow password to link your Google account.'
      );

      break;

    case 'InvalidPassword':

      this.requiresGooglePassword.set(true);
      this.googlePassword.reset();

      this.googleErrorMessage.set(
        'Incorrect password. Please try again.'
      );

      break;

    case 'AccountNotFound':

      this.googlePassword.reset();
      this.requiresGooglePassword.set(false);

      this.router.navigate(['/signup']);

      break;

    case 'AccountInactive':

      this.googleErrorMessage.set(
        'Your account is inactive.'
      );

      break;

    case 'InvalidNonce':

      this.googleErrorMessage.set(
        'Google sign-in has expired. Please try again.'
      );

      break;

    case 'InvalidCredential':

      this.googleErrorMessage.set(
        'Google credential verification failed. Please try again.'
      );

      break;

    case 'AccountLinkConflict':

      this.googleErrorMessage.set(
        'A conflicting Google account link already exists.'
      );

      break;

    case 'EmailNotVerified':

      this.googleErrorMessage.set(
        'Your Google email address must be verified.'
      );

      break;

    default:

      this.googleErrorMessage.set(
        error.status === 0
          ? 'Unable to connect to the server.'
          : 'Google sign-in failed. Please try again.'
      );

      break;
  }
}
cancelGoogleLinking(): void {

  if (this.isGoogleLoading() || this.isSubmitting()) {
  return;
} 

  this.googlePassword.reset();
  this.requiresGooglePassword.set(false);
  this.googleErrorMessage.set('');

  this.invalidateGoogleButton();

  void this.initializeGoogleSignIn();
}

}
