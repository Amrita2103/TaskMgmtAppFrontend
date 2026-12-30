import { HttpClient } from '@angular/common/http';
import { computed, Injectable, signal } from '@angular/core';
import { Observable, finalize, firstValueFrom, shareReplay, tap } from 'rxjs';
import { SignUpRequest, SignUpResponse, VerifyEmailResponse } from '../models/auth-models';
import { AuthResponse,LoginRequest,UserProfile } from '../models/auth-models';
import { environment } from '../../environments/environment';
import { ExternalNonceResponse,ExternalLoginRequest} from '../models/auth-models';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl = `${environment.apiUrl}/auth`;

  // Access token lives in memory only. The refresh token is an HttpOnly cookie.
  private accessToken: string | null = null;
  private expiresAtUtc: number | null = null;

  // Shared by all callers so concurrent 401s trigger ONE refresh.
  // Required because the backend rotates refresh tokens: a second parallel
  // refresh would present an already-used token and fail.
  private refreshInFlight$: Observable<AuthResponse> | null = null;

  readonly user = signal<AuthResponse | null>(null);
  readonly isLoggedIn = computed(() => this.user() !== null);

  constructor(private readonly http: HttpClient) { }

  login(credentials: LoginRequest): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/login`, credentials)
      .pipe(tap((response) => this.storeSession(response)));
  }

  generateGoogleNonce(): Observable<ExternalNonceResponse> {
  return this.http.post<ExternalNonceResponse>(
    `${this.apiUrl}/google/nonce`,
    null
  );
}

googleLogin(request: ExternalLoginRequest): Observable<AuthResponse> {
  return this.http
    .post<AuthResponse>(
      `${this.apiUrl}/google/login`,
      request
    )
    .pipe(
      tap((response) => this.storeSession(response))
    );
}

  // Starts account registration; the backend sends an email verification link.
  signup(request: SignUpRequest): Observable<SignUpResponse> {
    return this.http.post<SignUpResponse>(`${this.apiUrl}/signup`, request);
  }

  resendVerification(email: string): Observable<SignUpResponse> {
    return this.http.post<SignUpResponse>(`${this.apiUrl}/resend-verification`, { email });
  }

  verifyEmail(token: string): Observable<VerifyEmailResponse> {
    return this.http.post<VerifyEmailResponse>(`${this.apiUrl}/verify-email`, { token });
  }

  completePasswordSetup(token: string, password: string): Observable<SignUpResponse> {
    return this.http.post<SignUpResponse>(`${this.apiUrl}/complete-password-setup`, { token, password });
  }

  getMe(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.apiUrl}/me`);
  }

  getAccessToken(): string | null {
    if(!this.accessToken || !this.expiresAtUtc) {
      return null;
    }

    if(Date.now() >= this.expiresAtUtc){
      return null;
    }

    return this.accessToken;
  } 

  isAuthenticated(): boolean {
    return this.getAccessToken() !== null;
  }

  // Uses the refresh cookie to get a new access token.
  refresh(): Observable<AuthResponse> {
    if (!this.refreshInFlight$) {
      this.refreshInFlight$ = this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, null)
        .pipe(
          tap((response) => this.storeSession(response)),
          finalize(() => (this.refreshInFlight$ = null)),
          shareReplay({ bufferSize: 1, refCount: false }),
        );
    }
    return this.refreshInFlight$;
  }

  // Runs once at app startup: restores the session after a page reload.
  async initialize(): Promise<void> {
    try {
      await firstValueFrom(this.refresh());
    } catch {
      // No valid refresh cookie: user simply isn't logged in.
      this.clearSession();
    }
  }

  // Tells the server to revoke the session, then clears local state either way.
  logout(): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/logout`, null)
                    .pipe(finalize(() => this.clearSession()));
  }

  logoutAll(): Observable<unknown>{
    return this.http
      .post(`${this.apiUrl}/logout-all`, null)
      .pipe(finalize(() => this.clearSession()));
  }

  // Local only (no server call).
  clearSession(): void {
    this.accessToken = null;
    this.expiresAtUtc = null;
    this.user.set(null);
  }

  private storeSession(response: AuthResponse): void {
    const expiration = Date.parse(response.expiresAtUtc);

    if (!response.accessToken || !Number.isFinite(expiration) || expiration <= Date.now()) {
      throw new Error('Invalid authentication response');
    }

    this.accessToken = response.accessToken;
    this.expiresAtUtc = expiration;
    this.user.set({ userId: response.userId, 
                    name: response.name, 
                    email: response.email,
                    accessToken: response.accessToken,
                    expiresAtUtc: response.expiresAtUtc
                  });
  }
}
