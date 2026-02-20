import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app/app.routes';
import { provideAnimations } from '@angular/platform-browser/animations';
import { importProvidersFrom } from '@angular/core';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ToastrModule } from 'ngx-toastr';
import { LocationStrategy, HashLocationStrategy } from '@angular/common';
import { errorInterceptor } from './app/core/Interceptors/error.interceptor';
import { authInterceptor } from './app/core/Interceptors/auth.interceptor';
async function main() {
  await bootstrapApplication(AppComponent, {
    providers: [
      // HASH LOCATION STRATEGY (refresh-safe)
      { provide: LocationStrategy, useClass: HashLocationStrategy },
      provideRouter(routes),
      provideAnimations(),
      provideHttpClient(
        withInterceptors([errorInterceptor, authInterceptor])
      ),
      importProvidersFrom(
        BrowserAnimationsModule,
        ToastrModule.forRoot({
          timeOut: 3000,
          closeButton: true,
          preventDuplicates: true,
          positionClass: 'toast-top-right',
          progressBar: true,
          progressAnimation: 'increasing',
        })
      ),
    ],
  });
}
main();
