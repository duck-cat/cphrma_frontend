import { Routes } from '@angular/router';
import { requireSession } from './shared/auth/auth.guard';
//import {SupplierComponent} from "./pages/supplier/supplier.component";
export const routes: Routes = [
  {
    path: 'home',
    canActivate: [requireSession],
    canActivateChild: [requireSession],
    loadComponent: () =>
      import('./pages/home-page/home-page.component').then(
        (m) => m.HomePageComponent,
      ),
    // Use primary child routes for URLs such as /home/inventory.
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent,
          ),
      },
      {
        path: 'supplier',
        loadComponent: () =>
          import('./pages/supplier/supplier.component').then(
            (m) => m.SupplierComponent,
          ),
      },
        {
        path: 'order',
        loadComponent: () =>
          import('./pages/order/order.component').then(
            (m) => m.OrderComponent,
          ),
      },{
           path: 'inventory',
        loadComponent: () =>
          import('./pages/inventory/inventory.component').then(
            (m) => m.InventoryComponent,
          ),
      },
      {
           path: 'customer',
        loadComponent: () =>
          import('./pages/customer/customer.component').then(
            (m) => m.CustomerComponent,
          ),
      },
      {
           path: 'location',
        loadComponent: () =>
          import('./pages/location/location.component').then(
            (m) => m.LocationComponent,
          ),
      },
      {
           path: 'billing',
        loadComponent: () =>
          import('./pages/bill/bill.component').then(
            (m) => m.BillComponent,
          ),
      },
      {
           path: 'approvals',
        loadComponent: () =>
          import('./pages/approvals/approvals.component').then(
            (m) => m.ApprovalsComponent,
          ),
      },{
         path:"*",
         redirectTo:"dashboard"
      }
    ],
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login-page/login-page.component').then(
        (m) => m.LoginPageComponent,
      ),
  },
  {
    path: 'signup',
    loadComponent: () =>
      import('./pages/signup-page/signup-page.component').then((m) => m.SignupPageComponent),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'home/dashboard'
  }
];
