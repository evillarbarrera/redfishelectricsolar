import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-avalon',
  standalone: true,
  imports: [CommonModule, TranslateModule, RouterLink],
  templateUrl: './avalon.component.html',
  styleUrl: './avalon.component.scss'
})
export class AvalonComponent {

}
