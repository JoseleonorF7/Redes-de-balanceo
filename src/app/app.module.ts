import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { NetworkDiagramComponent } from './components/network-diagram/network-diagram.component';
import { StationAssignmentTableComponent } from './components/station-assignment-table/station-assignment-table.component';
import { WorkstationVisualizationComponent } from './components/workstation-visualization/workstation-visualization.component';
import { HeaderComponent } from './components/header/header.component';
import { DataInputComponent } from './components/data-input/data-input.component';
import { HttpClient } from '@angular/common/http'; 
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { AlgorithmViewerComponent } from './components/algorithm-viewer/algorithm-viewer.component';

@NgModule({
  declarations: [
    AppComponent,
    NetworkDiagramComponent,
    StationAssignmentTableComponent,
    WorkstationVisualizationComponent,
    AlgorithmViewerComponent,
    HeaderComponent,
    DataInputComponent,
    AlgorithmViewerComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    CommonModule,
    ReactiveFormsModule,
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
