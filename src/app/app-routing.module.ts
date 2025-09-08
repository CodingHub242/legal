import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { ServicesListComponent } from './services-list/services-list.component';
import { FormPreviewComponent } from './form-preview/form-preview.component';
import { SettingsComponent } from './settings/settings.component';
import { LoginComponent } from './login/login.component';
import { ProfileComponent } from './profile/profile.component';
import { AdminServicesComponent } from './admin-services/admin-services.component';
import { AdminSubmissionsComponent } from './admin-services/admin-submissions.component';
import { ServiceFormComponent } from './service-form/service-form.component';
import { AdminLoginComponent } from './admin-login/admin-login.component';
import { RegisterComponent } from './register/register.component';
import { AdminRegisterComponent } from './admin-register/admin-register.component';
import { AdminFilesComponent } from './admin-files/admin-files.component';
import { UserFilesComponent } from './user-files/user-files.component';
import { OtpVerificationComponent } from './otp-verification/otp-verification.component';
import { AuthGuard } from './guards/auth.guard';
import { AdminAuthGuard } from './guards/admin-auth.guard';
import { SplashComponent } from './splash/splash.component';
import { LandingComponent } from './landing/landing.component';
import { AdminDashboardComponent } from './admin-services/admin-dashboard.component';

const routes: Routes = [
  {
    path: '',
    component: SplashComponent
  },
  {
    path: 'landing',
    component: LandingComponent
  },
  {
    path: 'home',
    loadChildren: () => import('./home/home.module').then( m => m.HomePageModule)
  },
  {
    path: 'services',
    component: ServicesListComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'service-form/:id',
    component: ServiceFormComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'form-preview',
    component: FormPreviewComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'settings',
    component: SettingsComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'user-files',
    component: UserFilesComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'login',
    component: LoginComponent
  },
  {
    path: 'register',
    component: RegisterComponent
  },
  {
    path: 'otp-verification',
    component: OtpVerificationComponent
  },
  {
    path: 'admin-login',
    component: AdminLoginComponent
  },
  {
    path: 'admin-register',
    component: AdminRegisterComponent
  },
  {
    path: 'profile',
    component: ProfileComponent,
    canActivate: [AuthGuard]
  },
  {
    path: 'admin-dashboard',
    component: AdminDashboardComponent,
    canActivate: [AdminAuthGuard]
  },
  {
    path: 'admin-services',
    component: AdminServicesComponent,
    canActivate: [AdminAuthGuard]
  },
  {
    path: 'admin-submissions',
    component: AdminSubmissionsComponent,
    canActivate: [AdminAuthGuard]
  },
  {
    path: 'admin-files',
    component: AdminFilesComponent,
    canActivate: [AdminAuthGuard]
  }
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
