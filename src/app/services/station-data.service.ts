import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Observable } from 'rxjs';

interface Task {
  id: string;
  time: number;
  predecessors: string[];
  successors: string[];
}

interface Station {
  id: number;
  tasks: string[];
  remainingTime: number;
  totalTime: number;
  feasibleTasks: string[];
  unassignedTasks: string[];
  largestTask?: string;
}

@Injectable({
  providedIn: 'root',
})
export class StationDataService {
  // Cambiar el tipo de BehaviorSubject para emitir el objeto de tareas por estación
  private stationsSubject = new BehaviorSubject<{ [key: string]: string[] }>({});
  stations$ = this.stationsSubject.asObservable();


  updateStations(stations: Station[]) {
    const tasksForStations: { [key: string]: string[] } = {};

    stations.forEach((station, index) => {
      const stationName = `Estación ${index + 1}`;
      tasksForStations[stationName] = station.tasks;
    });

    console.log(tasksForStations, "Tareas por estación");
    this.stationsSubject.next(tasksForStations);
  }

  // Método para obtener todas las estaciones y sus tareas
  getStations(): Observable<{ [key: string]: string[] }> {
    return this.stationsSubject.asObservable();
  }
}
