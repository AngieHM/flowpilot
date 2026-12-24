import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Auth } from '@app/core/services/auth';

export const authGuard: CanActivateFn = async () => {
  const auth = inject(Auth);
  const router = inject(Router);

  const user = await auth.getCurrentUser();

  if (!user) {
    return router.createUrlTree(['/login']);
  }

  return true;
};