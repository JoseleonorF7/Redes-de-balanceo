import { Component } from '@angular/core';
import { StationDataService } from '../../services/station-data.service';
import { BalanceService } from '../../services/balance.service';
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

@Component({
  selector: 'app-station-assignment-table',
  templateUrl: './station-assignment-table.component.html',
  styleUrls: ['./station-assignment-table.component.css']
})
export class StationAssignmentTableComponent {
  tasks: Task[] = [
  ];

  cycleTime = 0;
  stations: Station[] = [];
  unassignedTasks: string[] = [];
  
  constructor(private stationDataService: StationDataService, private balanceService:BalanceService) {}


  ngOnInit() {

    this.balanceService.getTaskDetails().subscribe((tasks) => {
      this.tasks = tasks;
      console.log('Tasks updated:', tasks);
    });

    // Suscribirnos a los cambios en cycleTime
    this.balanceService.getCValue().subscribe((cycleTime) => {
      this.cycleTime = cycleTime;
      console.log('CycleTime updated:', cycleTime);
    });

    this.performLineBalancing();
   
  }
   
  

  performLineBalancing() {
    const unscheduledTasks = new Set(this.tasks.map(task => task.id));
  
    while (unscheduledTasks.size > 0) {
      const currentStation = this.createNewStation(unscheduledTasks);
  
      if (currentStation) {
        this.stations.push(currentStation);
      } else {
        // Guardar tareas no asignadas
        this.unassignedTasks = Array.from(unscheduledTasks);
        break;
      }
    }
    this.stationDataService.updateStations(this.stations);
    this.printStationAllocation();
  }

  createNewStation(unscheduledTasks: Set<string>): Station | null {
    const station = this.initializeStation(unscheduledTasks);
  
    while (station.remainingTime > 0) {
      const feasibleTasks = this.updateFeasibleTasks(station, unscheduledTasks);
  
      if (feasibleTasks.length === 0) break;
  
      const bestTask = this.selectBestTask(feasibleTasks, station.remainingTime);
  
      if (!bestTask) break;
  
      this.assignTaskToStation(station, bestTask, bestTask.id, unscheduledTasks);
    }
  
    console.log(
      `Estación ${station.id} finalizada: tareas = ${station.tasks}, tiempo total = ${station.totalTime}, tiempo restante = ${station.remainingTime}`
    );
  
    return station.tasks.length > 0 ? station : null;
  }
  
  private initializeStation(unscheduledTasks: Set<string>): Station {
    const station = {
      id: this.stations.length + 1,
      tasks: [],
      remainingTime: this.cycleTime,
      totalTime: 0,
      feasibleTasks: [],
      unassignedTasks: Array.from(unscheduledTasks),
      largestTask: undefined
    };
    console.log(`Inicializando estación ${station.id} con remainingTime = ${station.remainingTime}`);
    return station;
  }

  private updateFeasibleTasks(station: Station, unscheduledTasks: Set<string>): Task[] {
    const feasibleTasks = this.findFeasibleTasks(unscheduledTasks).filter(
      task => task.time <= station.remainingTime
    );
  
    station.feasibleTasks = feasibleTasks.map(t => t.id);
  
    console.log(
      `Tareas compatibles con el tiempo restante (${station.remainingTime}):`,
      station.feasibleTasks
    );
  
    return feasibleTasks;
  }
  
  private assignTaskToStation(
    station: Station,
    task: Task,
    selectedTaskId: string,
    unscheduledTasks: Set<string>
  ): void {
    // Asignar tarea
    station.tasks.push(selectedTaskId);
    unscheduledTasks.delete(selectedTaskId);
    station.unassignedTasks = Array.from(unscheduledTasks);
  
    // Calcular tiempo restante basado en tareas asignadas
    station.totalTime += task.time;
    console.log(
      `Asignada tarea ${task.id} (tiempo: ${task.time}). Tiempo total acumulado: ${station.totalTime}`
    );
  
    // Actualizar el tiempo restante después de cada tarea asignada
    station.remainingTime = this.cycleTime - station.totalTime;
    console.log(`Tiempo restante en estación ${station.id}: ${station.remainingTime}`);
  
    // Actualizar la tarea más grande
    if (
      !station.largestTask ||
      task.time > this.getTaskTime(station.largestTask)
    ) {
      station.largestTask = selectedTaskId;
    }
  }

  findFeasibleTasks(unscheduledTasks: Set<string>): Task[] {
    const feasibleTasks = this.tasks.filter(task => 
      unscheduledTasks.has(task.id) && 
      task.predecessors.every(pred => !unscheduledTasks.has(pred))
    );
  
    console.log('Tareas factibles encontradas:', feasibleTasks); // Muestra las tareas factibles encontradas
    return feasibleTasks;
  }

  selectBestTask(feasibleTasks: Task[], remainingTime: number): Task | null {
    const compatibleTasks = feasibleTasks.filter(task => task.time <= remainingTime);
  
    console.log('Tareas compatibles con el tiempo restante:', compatibleTasks); // Muestra las tareas compatibles
  
    if (compatibleTasks.length === 0) return null;
  
    const bestTask = compatibleTasks.reduce((best, current) => 
      current.time > best.time ? current : best
    );
  
    console.log('Mejor tarea seleccionada:', bestTask); // Muestra la mejor tarea seleccionada
    return bestTask;
  }

  printStationAllocation() {
    console.log('Estaciones generadas:', this.stations);
    console.log('Tareas no asignadas:', this.unassignedTasks);
  }

  getTaskTime(taskId: string): number {
    const task = this.tasks.find(t => t.id === taskId);
    return task ? task.time : 0;
  }

  getStationEfficiency(station: Station): number {
    const efficiency = (station.totalTime / this.cycleTime) * 100;
    console.log(`Eficiencia de la estación ${station.id}:`, efficiency); // Muestra la eficiencia de la estación
    return efficiency;
  }

  getLargestTaskInStation(station: Station): string {
    const largestTask = station.largestTask || 'N/A';
    console.log(`Tarea más grande en la estación ${station.id}:`, largestTask); // Muestra la tarea más grande
    return largestTask;
  }
}
