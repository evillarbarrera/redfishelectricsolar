import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService, CartItem } from '../../services/cart.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router, RouterLink } from '@angular/router';
import { Observable } from 'rxjs';

export interface Product {
  id: string;
  nameKey: string;
  descriptionKey: string;
  image: string;
  category: string;
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, TranslateModule, RouterLink],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit {
  products: Product[] = [
    // Residenciales
    {
      id: 'eforce',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.eforce.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.eforce.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/05/600x400_eforce.avif',
      category: 'residential'
    },
    {
      id: 'eboost',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.eboost.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.eboost.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/08/600x400_eboost2.avif',
      category: 'residential'
    },
    {
      id: 'eflex-max',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.eflex-max.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.eflex-max.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/05/600x400_eflex2.avif',
      category: 'residential'
    },
    {
      id: 'evault-max',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.evault-max.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.evault-max.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/05/600x400_evault.avif',
      category: 'residential'
    },
    
    // Inverters
    {
      id: 'envy-12k',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.envy-12k.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.envy-12k.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/05/600x400_envytrue12.avif',
      category: 'inverters'
    },
    {
      id: 'envy-8-10k',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.envy-8-10k.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.envy-8-10k.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/06/600x400_envy8-10.avif',
      category: 'inverters'
    },
    {
      id: 'envy-duo-21',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.envy-duo-21.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.envy-duo-21.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/08/600x400_envyduo21.avif',
      category: 'inverters'
    },
    {
      id: 'solo-6-5',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.solo-6-5.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.solo-6-5.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/08/600x400_solo65.avif',
      category: 'inverters'
    },
    {
      id: 'edgeon-duo',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.edgeon-duo.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.edgeon-duo.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/08/800x600_edgeon.avif',
      category: 'inverters'
    },

    // C&I
    {
      id: 'espire-mini',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.espire-mini.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.espire-mini.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/05/600x400_espiremini.avif',
      category: 'commercial'
    },
    {
      id: 'espire-306',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.espire-306.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.espire-306.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/05/600x400_espire280.avif',
      category: 'commercial'
    },
    {
      id: 'espire-nano',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.espire-nano.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.espire-nano.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2026/02/600x400_nano.avif',
      category: 'commercial'
    },

    // Accessories
    {
      id: 'keystone-ems',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.keystone-ems.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.keystone-ems.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/05/600x400_keystone.avif',
      category: 'accessories'
    },
    {
      id: 'guardian',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.guardian.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.guardian.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2026/05/600x400_guardian2.avif',
      category: 'accessories'
    },
    {
      id: 'durarack',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.durarack.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.durarack.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/05/600x400_durarack.avif',
      category: 'accessories'
    },
    {
      id: 'flextower',
      nameKey: 'PRODUCTS.CATALOG.ITEMS.flextower.NAME',
      descriptionKey: 'PRODUCTS.CATALOG.ITEMS.flextower.DESC',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/05/600x400_flextower.avif',
      category: 'accessories'
    }
  ];

  filteredProducts: Product[] = [];
  activeCategory: string = 'all';

  categories = [
    { id: 'all', labelKey: 'PRODUCTS.CATALOG.FILTERS.ALL' },
    { id: 'residential', labelKey: 'PRODUCTS.CATALOG.FILTERS.RESIDENTIAL' },
    { id: 'commercial', labelKey: 'PRODUCTS.CATALOG.FILTERS.COMMERCIAL' },
    { id: 'inverters', labelKey: 'PRODUCTS.CATALOG.FILTERS.INVERTERS' },
    { id: 'accessories', labelKey: 'PRODUCTS.CATALOG.FILTERS.ACCESSORIES' }
  ];

  isCartModalOpen = false;
  cartItems$!: Observable<CartItem[]>;
  totalItems = 0;

  constructor(private cartService: CartService, private translate: TranslateService, private router: Router) {
    this.cartItems$ = this.cartService.items$;
  }

  ngOnInit() {
    this.filteredProducts = [...this.products];
    this.cartService.items$.subscribe(items => {
      this.totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
    });
  }

  setCategory(categoryId: string) {
    this.activeCategory = categoryId;
    if (categoryId === 'all') {
      this.filteredProducts = [...this.products];
    } else {
      this.filteredProducts = this.products.filter(p => p.category === categoryId);
    }
  }

  addToQuote(product: Product) {
    this.cartService.addToCart({
      ...product,
      name: this.translate.instant(product.nameKey)
    }, 1);
  }

  openCart() {
    this.isCartModalOpen = true;
  }

  closeCart() {
    this.isCartModalOpen = false;
  }

  updateQuantity(id: string, currentQty: number, change: number) {
    this.cartService.updateQuantity(id, currentQty + change);
  }

  removeItem(id: string) {
    this.cartService.removeFromCart(id);
  }

  submitQuote(name: string, phone: string, email: string) {
    if (!name || !phone) return;
    
    const items = this.cartService.getCartSnapshot();
    if (items.length === 0) return;

    let text = `*${this.translate.instant('PRODUCTS.CATALOG.WHATSAPP.HEADER')}*%0A%0A`;
    text += `*${this.translate.instant('PRODUCTS.CATALOG.WHATSAPP.NAME_LABEL')}:* ${name}%0A`;
    text += `*${this.translate.instant('PRODUCTS.CATALOG.WHATSAPP.PHONE_LABEL')}:* ${phone}%0A`;
    if (email) text += `*${this.translate.instant('PRODUCTS.CATALOG.WHATSAPP.EMAIL_LABEL')}:* ${email}%0A`;
    text += `%0A*${this.translate.instant('PRODUCTS.CATALOG.WHATSAPP.ITEMS_LABEL')}:*%0A`;
    
    items.forEach(item => {
      text += `- ${item.quantity}x ${item.name}%0A`;
    });

    text += `%0A_${this.translate.instant('PRODUCTS.CATALOG.WHATSAPP.FOOTER')}_`;

    const whatsappUrl = `https://wa.me/11234567890?text=${text}`;
    window.open(whatsappUrl, '_blank');

    this.cartService.clearCart();
    this.closeCart();
    this.router.navigate(['/thank-you'], { queryParams: { source: 'quote' } });
  }
}
