import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface CartItem {
  id: string;
  name: string;
  image: string;
  quantity: number;
  category: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private itemsSubject = new BehaviorSubject<CartItem[]>([]);
  items$ = this.itemsSubject.asObservable();

  constructor() { }

  addToCart(product: any, quantity: number = 1) {
    const items = this.itemsSubject.value;
    const existing = items.find(i => i.id === product.id);

    if (existing) {
      existing.quantity += quantity;
      this.itemsSubject.next([...items]);
    } else {
      this.itemsSubject.next([...items, { 
        id: product.id, 
        name: product.name, 
        image: product.image,
        category: product.category,
        quantity 
      }]);
    }
  }

  removeFromCart(id: string) {
    const items = this.itemsSubject.value.filter(i => i.id !== id);
    this.itemsSubject.next(items);
  }

  updateQuantity(id: string, quantity: number) {
    const items = this.itemsSubject.value;
    const item = items.find(i => i.id === id);
    if (item && quantity > 0) {
      item.quantity = quantity;
      this.itemsSubject.next([...items]);
    } else if (quantity === 0) {
      this.removeFromCart(id);
    }
  }

  clearCart() {
    this.itemsSubject.next([]);
  }

  getTotalItems(): number {
    return this.itemsSubject.value.reduce((total, item) => total + item.quantity, 0);
  }

  getCartSnapshot(): CartItem[] {
    return this.itemsSubject.value;
  }
}
