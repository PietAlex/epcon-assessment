import { Component } from '@angular/core';
import { MapBackgroundComponent } from './components/map-background/map-background.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MapBackgroundComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'epcon-acceptance-flow';
}