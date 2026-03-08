import { Component, AfterViewInit, OnDestroy } from '@angular/core';
import * as L from 'leaflet';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

const defaultIcon = L.icon({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = defaultIcon;

@Component({
  selector: 'app-map-background',
  standalone: true,
  templateUrl: './map-background.component.html',
  styleUrl: './map-background.component.scss',
})
export class MapBackgroundComponent implements AfterViewInit, OnDestroy {
  private map: L.Map | null = null; 

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  private initMap(): void {
    this.map = L.map('map', {
      center: [14.885, 120.99],
      zoom: 9,
      zoomControl: false,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(this.map);

    // Move zoom controls to the right side to match Figma layout
    L.control.zoom({ position: 'topright' }).addTo(this.map);
  }
}