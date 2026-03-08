import { Component } from '@angular/core';
import { MapBackgroundComponent } from './components/map-background/map-background.component';
import { LocationPanelComponent } from './components/location-panel/location-panel.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [MapBackgroundComponent, LocationPanelComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {}