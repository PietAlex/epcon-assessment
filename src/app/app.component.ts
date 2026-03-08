import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MapBackgroundComponent } from './components/map-background/map-background.component';
import { LocationPanelComponent } from './components/location-panel/location-panel.component';
import { BottomSheetComponent } from './components/bottom-sheet/bottom-sheet.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    MapBackgroundComponent,
    LocationPanelComponent,
    BottomSheetComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent { }