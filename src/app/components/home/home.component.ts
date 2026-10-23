import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef, HostListener } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [TranslateModule, RouterLink, CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit, OnDestroy, AfterViewInit {

  // Video Intro Modal
  isVideoModalOpen = false;
  @ViewChild('introVideo') introVideoRef?: ElementRef<HTMLVideoElement>;
  private videoInitTimer: any;

  // New Hero Slider Data (Why Choose RedFish)
  currentHeroSlide = 0;
  heroSlides = [
    {
      key: 'OFFGRID',
      image: 'assets/images/home/offgrid-house-hero.jpg',
      tag: 'Off-Grid'
    },
    {
      key: 'CERTIFIED',
      image: 'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=1200&q=80',
      tag: 'Expertise'
    },
    {
      key: 'FORTRESS',
      image: 'https://www.fortresspower.com/wp-content/uploads/2025/03/Screenshot-2025-03-29-at-10.46.17%E2%80%AFAM.webp',
      tag: 'Quality'
    },
    {
      key: 'LICENSED',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTUqQJwpR22XzyM0lx_gW4_iwEn8T56CKY4o5CB7_zAtDGAww3bclEEEyhn&s=10',
      tag: 'Safety'
    },
    {
      key: 'LOCAL',
      image: 'https://www.ipsantotomas.cl/web/wp-content/uploads/sites/27/2023/10/TEC_ENERGIA_SOLAR.jpg',
      tag: 'Support'
    }
  ];

  heroInterval: any;

  // Circular Services Graphic Data
  services: any[] = [];
  
  activeServiceIndex = 0;
  serviceRotationInterval: any;
  isHoveringService = false;
  
  // Popup Logic
  isPopupOpen = false;
  selectedPopupIndex = 0;

  // Stats
  stats = [
    { value: 500, suffix: '+', key: 'PROJECTS', current: 0 },
    { value: 10, suffix: '+', key: 'YEARS', current: 0 },
    { value: 100, suffix: '%', key: 'SATISFACTION', current: 0 },
    { value: 100, suffix: '%', key: 'CERTIFIED', current: 0 }
  ];

  whyItems = [
    { key: 'CERTIFIED', image: 'https://images.unsplash.com/photo-1613665813446-82a78c468a1d?auto=format&fit=crop&w=600&q=80' },
    { key: 'FORTRESS', image: 'https://www.fortresspower.com/wp-content/uploads/2025/03/Screenshot-2025-03-29-at-10.46.17%E2%80%AFAM.webp' },
    { key: 'LICENSED', image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTUqQJwpR22XzyM0lx_gW4_iwEn8T56CKY4o5CB7_zAtDGAww3bclEEEyhn&s=10' },
    { key: 'LOCAL', image: 'https://www.ipsantotomas.cl/web/wp-content/uploads/sites/27/2023/10/TEC_ENERGIA_SOLAR.jpg' }
  ];

  private observer: IntersectionObserver | null = null;
  private statsAnimated = false;

  ngOnInit() {
    this.initServices();
    this.startHeroSlider();
    this.startServiceRotation();
    this.checkInitialVideoPrompt();
  }

  checkInitialVideoPrompt() {
    if (typeof window !== 'undefined' && window.sessionStorage) {
      const videoPromptSeen = sessionStorage.getItem('redfish_intro_video_seen');
      if (!videoPromptSeen) {
        this.videoInitTimer = setTimeout(() => {
          this.openVideoModal(true);
        }, 800);
      }
    }
  }

  openVideoModal(autoOpened = false) {
    this.isVideoModalOpen = true;
    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.setItem('redfish_intro_video_seen', 'true');
    }
    setTimeout(() => {
      if (this.introVideoRef?.nativeElement) {
        const video = this.introVideoRef.nativeElement;
        video.load();
        if (!autoOpened) {
          video.currentTime = 0;
          video.play().catch(() => {
            // Browser autoplay restrictions handled gracefully
          });
        }
      }
    }, 100);
  }

  closeVideoModal() {
    this.isVideoModalOpen = false;
    if (this.introVideoRef?.nativeElement) {
      this.introVideoRef.nativeElement.pause();
    }
  }

  @HostListener('document:keydown.escape')
  handleEscapeKey() {
    if (this.isVideoModalOpen) {
      this.closeVideoModal();
    }
    if (this.isPopupOpen) {
      this.closePopup();
    }
  }

  initServices() {
    const rawServices = [
      { key: 'BATTERY', icon: 'fas fa-battery-full', color: '#be1622' },
      { key: 'SOLAR', icon: 'fas fa-solar-panel', color: '#f39200' },
      { key: 'OFFGRID', icon: 'fas fa-home', color: '#47704c' },
      { key: 'EV', icon: 'fas fa-charging-station', color: '#1d71b8' },
      { key: 'MONITORING', icon: 'fas fa-chart-line', color: '#6c3fa0' },
      { key: 'COMMERCIAL', icon: 'fas fa-building', color: '#0f172a' }
    ];

    // Ellipse dimensions
    const radiusX = 420;
    const radiusY = 220;

    this.services = rawServices.map((service, index) => {
      // 6 items, start at -90deg (top) and go clockwise
      const angle = (index * (360 / rawServices.length) - 90) * (Math.PI / 180);
      const x = Math.cos(angle) * radiusX;
      const y = Math.sin(angle) * radiusY;

      // Line from node to center
      const lineLength = Math.sqrt(x * x + y * y);
      const lineAngle = Math.atan2(-y, -x) * (180 / Math.PI);

      return {
        ...service,
        x,
        y,
        lineLength,
        lineAngle
      };
    });
  }

  ngAfterViewInit() {
    this.setupScrollObserver();
  }

  ngOnDestroy() {
    if (this.videoInitTimer) clearTimeout(this.videoInitTimer);
    if (this.heroInterval) clearInterval(this.heroInterval);
    if (this.serviceRotationInterval) clearInterval(this.serviceRotationInterval);
    if (this.observer) this.observer.disconnect();
  }

  // Hero Logic
  startHeroSlider() {
    this.heroInterval = setInterval(() => {
      this.currentHeroSlide = (this.currentHeroSlide + 1) % this.heroSlides.length;
    }, 6000);
  }

  goToHeroSlide(index: number) {
    this.currentHeroSlide = index;
    clearInterval(this.heroInterval);
    this.startHeroSlider();
  }

  // Circular Services Logic
  startServiceRotation() {
    this.serviceRotationInterval = setInterval(() => {
      if (!this.isHoveringService) {
        this.activeServiceIndex = (this.activeServiceIndex + 1) % this.services.length;
      }
    }, 4000);
  }

  setActiveService(index: number) {
    this.activeServiceIndex = index;
    this.isHoveringService = true;
  }

  clearHoverState() {
    this.isHoveringService = false;
  }

  openPopup(index: number) {
    this.selectedPopupIndex = index;
    this.isPopupOpen = true;
    if (this.serviceRotationInterval) clearInterval(this.serviceRotationInterval);
  }

  closePopup() {
    this.isPopupOpen = false;
    this.startServiceRotation();
  }

  // Stats Logic
  private setupScrollObserver() {
    const statsSection = document.querySelector('.stats-section');
    if (!statsSection) return;

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !this.statsAnimated) {
          this.statsAnimated = true;
          this.animateCounters();
        }
      });
    }, { threshold: 0.3 });

    this.observer.observe(statsSection);
  }

  private animateCounters() {
    this.stats.forEach((stat, index) => {
      const duration = 2000;
      const steps = 60;
      const increment = stat.value / steps;
      let current = 0;
      const stepTime = duration / steps;

      const timer = setInterval(() => {
        current += increment;
        if (current >= stat.value) {
          current = stat.value;
          clearInterval(timer);
        }
        this.stats[index].current = Math.floor(current);
      }, stepTime);
    });
  }
}
