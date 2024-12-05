import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HeaderComponent } from './components/header/header.component';
import { NetworkDiagramComponent } from './components/network-diagram/network-diagram.component';
import { StationAssignmentTableComponent } from './components/station-assignment-table/station-assignment-table.component';
import { WorkstationVisualizationComponent } from './components/workstation-visualization/workstation-visualization.component';
import { DataInputComponent } from './components/data-input/data-input.component';
import { AlgorithmViewerComponent } from './components/algorithm-viewer/algorithm-viewer.component';

const routes: Routes = [
  {
    path: 'header', 
    component: HeaderComponent, 
    children: [
      { path: 'networkDiagram', component: NetworkDiagramComponent }, // Ruta para el diagrama de red
      { path: 'algorithmViewer', component: AlgorithmViewerComponent }, // Ruta para el visor del algoritmo
      { path: 'stationTable', component: StationAssignmentTableComponent }, // Ruta para la tabla de estaciones
      { path: 'workstationVisualization', component: WorkstationVisualizationComponent }, // Ruta para la visualización de estaciones
      { path: 'data-input', component: DataInputComponent }, // Agrega la ruta para DataInput
      { path: '', redirectTo: 'data-input', pathMatch: 'full' }
    ]
  },
  { path: '', redirectTo: '/header', pathMatch: 'full' } // Redirige al componente 'header' por defecto
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
