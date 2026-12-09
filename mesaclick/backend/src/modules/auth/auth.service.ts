export class AuthService {
  getStatus() {
    return { module: 'auth', ready: true };
  }
}
