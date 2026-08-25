import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { AboutComponent } from './components/about/about.component';
import { ProductsComponent } from './components/products/products.component';
import { ContactComponent } from './components/contact/contact.component';
import { CaseStudiesComponent } from './components/case-studies/case-studies.component';
import { DiyKitsComponent } from './components/diy-kits/diy-kits.component';
import { ThankYouComponent } from './components/thank-you/thank-you.component';

export const routes: Routes = [
    { path: '', component: HomeComponent },
    { path: 'about', component: AboutComponent },
    { path: 'products', component: ProductsComponent },
    { path: 'case-studies', component: CaseStudiesComponent },
    { path: 'diy', component: DiyKitsComponent },
    { path: 'contact', component: ContactComponent },
    { path: 'thank-you', component: ThankYouComponent },
    { path: '**', redirectTo: '' }
];
