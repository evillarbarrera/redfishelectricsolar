import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-diy-kits',
  standalone: true,
  imports: [CommonModule, TranslateModule, RouterLink],
  templateUrl: './diy-kits.component.html',
  styleUrl: './diy-kits.component.scss'
})
export class DiyKitsComponent {
  
  kits = [
    {
      id: 'essential',
      key: 'ESSENTIAL',
      battery: 'eFlex 5.4 kWh',
      inverter: 'Envy 8kW',
      icon: 'fas fa-battery-half',
      featured: false
    },
    {
      id: 'advanced',
      key: 'ADVANCED',
      battery: 'eVault Max 18.5 kWh',
      inverter: 'Envy 12kW',
      icon: 'fas fa-battery-full',
      featured: true
    },
    {
      id: 'offgrid',
      key: 'OFFGRID',
      battery: 'Avalon High Voltage System',
      inverter: 'Avalon Smart Energy Panel',
      icon: 'fas fa-home',
      featured: false
    }
  ];

  steps = [
    {
      number: '01',
      key: 'S1'
    },
    {
      number: '02',
      key: 'S2'
    },
    {
      number: '03',
      key: 'S3'
    }
  ];

}
