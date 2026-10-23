import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AnalyticsService } from '../../services/analytics.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss'
})
export class ContactComponent implements OnInit {
  private readonly contactApiUrl = this.resolveContactApiUrl();
  contactForm: FormGroup;
  isSubmitted = false;
  isSending = false;
  submitSuccess = false;
  submitError = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    private analyticsService: AnalyticsService
  ) {
    this.contactForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      service: [''],
      message: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const serviceQuery = params['service'];
      const kitQuery = params['kit'];
      
      if (serviceQuery) {
        this.contactForm.patchValue({ service: serviceQuery });
      }
      
      if (kitQuery) {
        this.contactForm.patchValue({ 
          message: `I am interested in the ${kitQuery} DIY kit. Please provide more information.` 
        });
      }
    });
  }

  onSubmit() {
    this.isSubmitted = true;
    this.submitError = '';
    this.submitSuccess = false;

    if (this.contactForm.valid) {
      const { name, email, phone, service, message } = this.contactForm.value;
      this.isSending = true;
      const fields = {
        name: name ?? '',
        email: email ?? '',
        phone: phone ?? '',
        service: service ?? '',
        message: message ?? ''
      };
      const body = new URLSearchParams(fields).toString();

      console.log('🚀 [Contact Form] Iniciando envío de formulario...');
      console.log('📍 [Contact Form] Destino API:', this.contactApiUrl);
      console.log('📦 [Contact Form] Datos enviados:', fields);

      this.http.post<{ ok: boolean; error?: string; message?: string; recipients?: string[]; to?: string }>(this.contactApiUrl, body, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'
        }
      }).subscribe({
        next: (response) => {
          console.log('📥 [Contact Form] Respuesta recibida del servidor:', response);

          if (!response?.ok) {
            console.error('❌ [Contact Form] El servidor devolvió un error:', response?.error);
            this.submitError = response?.error || 'Unable to send your message right now. Please try again.';
            this.isSending = false;
            return;
          }

          console.log('✅ [Contact Form] Mensaje procesado con éxito por el servidor.');
          this.submitSuccess = true;
          // Trigger Google Ads conversion event & GA4 Lead event
          this.analyticsService.trackAdsConversion('AW-18114871595/-ojKCMnwlacdEKuC7L1D');
          this.analyticsService.trackEvent('generate_lead', { service: service || 'General Contact' });
          this.contactForm.reset();
          this.isSubmitted = false;
          this.isSending = false;
          this.router.navigate(['/thank-you'], { queryParams: { source: 'contact' } });
        },
        error: (err) => {
          console.error('❌ [Contact Form] Error de conexión HTTP / API:', err);
          if (err?.status === 0 || err?.status === 404) {
            this.submitError = 'Contact API server is not running. Please start the backend server with "npm run start:api" or "npm run start:full" and try again.';
          } else {
            this.submitError = err?.error?.error || 'Unable to send your message right now. Please try again.';
          }
          this.isSending = false;
        }
      });
    } else {
      console.warn('⚠️ [Contact Form] Formulario inválido:', this.contactForm.errors, this.contactForm.value);
    }
  }

  private resolveContactApiUrl(): string {
    if (typeof window !== 'undefined' && window.location && window.location.origin) {
      return `${window.location.origin}/api/contact/`;
    }
    return 'https://www.redfishelectricsolar.com/api/contact/';
  }
}
