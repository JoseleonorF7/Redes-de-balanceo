import { Component, OnInit } from '@angular/core';
import { StationDataService } from '../../services/station-data.service';
import { BalanceService } from '../../services/balance.service';
import { TaskDependencyService } from '../../services/task-dependency.service';
import { map } from 'rxjs';
import { switchMap } from 'rxjs';

interface Station {
  name: string;
  tasks: Task[];
  x: number;
  y: number;
  width: number;
  height: number;
}

interface Task {
  name: string;
  time: number;
  x: number;
  y: number;
  color?: string;
}

@Component({
  selector: 'app-network-diagram',
  templateUrl: './network-diagram.component.html',
  styleUrls: ['./network-diagram.component.css']
})
export class NetworkDiagramComponent implements OnInit {
  tasks: Task[] = [];
  dependencies: { [key: string]: string[] } = {};
  stations: Station[] = [];
  links: { from: Task, to: Task }[] = [];

  constructor(private stationDataService: StationDataService, private balanceService : BalanceService,
    private taskDependencyService: TaskDependencyService
  ) {}

  ngOnInit(): void {
    // Suscripción para obtener las tareas y estaciones de forma secuencial
    this.taskDependencyService.tasks$.pipe(
      map((tasks: any[]) => tasks.map(task => ({ ...task, x: 0, y: 0 }))), // Establecer coordenadas predeterminadas
      switchMap((tasks) => {
        this.tasks = tasks; // Asignar las tareas
        console.log(this.tasks, 'TAREAS EN NETWORK');
    
        // Procesar tareas antes de las estaciones
        this.positionTasks();
        this.createLinks();
      //  this.assignColorsToTasks();
    
        // Ahora obtener las estaciones
        return this.stationDataService.getStations();
      })
    ).subscribe((stations) => {
      this.assignTasksToStations(stations); // Asignar las tareas a las estaciones
      console.log('Estaciones y sus tareas:', this.stations);
    });
  
    // Suscripción para obtener las dependencias (independiente)
    this.taskDependencyService.dependencies$.subscribe((dependencies) => {
      this.dependencies = dependencies;
      console.log(this.dependencies, 'DEPENDENCIAS EN NETWORK');
    });
  }
  
  

  createLinks() {
    this.links = [];
    for (const fromTaskName in this.dependencies) {
      const fromTask = this.tasks.find(task => task.name === fromTaskName);
      if (fromTask) {
        const toTasks = this.dependencies[fromTaskName];
        toTasks.forEach(toTaskName => {
          const toTask = this.tasks.find(task => task.name === toTaskName);
          if (toTask) {
            this.links.push({ from: fromTask, to: toTask });
          }
        });
      }
    }
  }

  positionTasks() {
    const columnX = 100;
    let maxYOffset = 100;

    const tasksWithoutPredecessors = this.tasks.filter(task => {
      return !Object.values(this.dependencies).flat().includes(task.name);
    });

    tasksWithoutPredecessors.forEach((task, index) => {
      task.x = columnX;
      task.y = maxYOffset + index * 150;
    });

    this.tasks.forEach(task => {
      if (!tasksWithoutPredecessors.includes(task)) {
        const predecessors = Object.entries(this.dependencies)
          .filter(([_, successors]) => successors.includes(task.name))
          .map(([predecessor]) => this.tasks.find(t => t.name === predecessor));

        if (predecessors.length === 1) {
          const predecessor = predecessors[0];
          const successors = this.dependencies[predecessor!.name];
          const successorIndex = successors.indexOf(task.name);

          task.x = predecessor!.x + 200;
          task.y = predecessor!.y + (successorIndex * 100) - ((successors.length - 1) * 50);
        } else if (predecessors.length > 1) {
          const avgX = predecessors.reduce((sum, pred) => sum + pred!.x, 0) / predecessors.length;
          const maxY = Math.max(...predecessors.map(pred => pred!.y));

          task.x = avgX;
          task.y = maxY + 150;

          const siblingIndex = predecessors.findIndex(pred => this.dependencies[pred!.name]?.includes(task.name));
          task.y += siblingIndex % 2 === 0 ? -50 : 50;
        }
      }
    });
  }

  assignTasksToStations(stations: { [key: string]: string[] }) {
    const stationPadding = 50;
    let stationIndex = 0;
    let currentStationTasks: Task[] = [];

  // Función para obtener un color único para cada estación
  const getColorForTask = (task: Task, stationIndex: number): string => {
  // Lista de colores, puedes agregar más colores si es necesario
  const colors = [
    '#FF6347', '#4682B4', '#32CD32', '#FFD700', '#8A2BE2', '#FF4500',
    '#2E8B57', '#D2691E', '#9ACD32', '#8B008B'
  ];

  // Devuelve un color basado en el índice de la estación, y recicla colores si es necesario
  return colors[stationIndex % colors.length];
};


    for (const [stationName, taskNames] of Object.entries(stations)) {
      currentStationTasks = [];
      taskNames.forEach(taskName => {
        const task = this.tasks.find(t => t.name === taskName);
        if (task) {
          task.color = getColorForTask(task, stationIndex);
          currentStationTasks.push(task);
        }
      });

      if (currentStationTasks.length > 0) {
        const minX = Math.min(...currentStationTasks.map(t => t.x));
        const maxX = Math.max(...currentStationTasks.map(t => t.x));
        const minY = Math.min(...currentStationTasks.map(t => t.y));
        const maxY = Math.max(...currentStationTasks.map(t => t.y));

        const stationWidth = maxX - minX + stationPadding * 2;
        const stationHeight = maxY - minY + stationPadding * 2;

        this.stations.push({
          name: stationName,
          tasks: [...currentStationTasks],
          x: minX - stationPadding,
          y: minY - stationPadding,
          width: stationWidth,
          height: stationHeight
        });

        stationIndex++;
      }
    }
  }

  getArrowPoints(from: Task, to: Task) {
    const size = 10;

    if (from.x < to.x && from.y !== to.y) {
      const deltaY = to.y - from.y;
      const arrowY = deltaY > 0 ? to.y - size : to.y + size;
      return `${to.x - size},${arrowY} ${to.x},${to.y} ${to.x + size},${arrowY}`;
    } else {
      return `${to.x - size},${to.y - size} ${to.x},${to.y} ${to.x - size},${to.y + size}`;
    }
  }

  getStationColor(index: number): string {
    // Lista extendida de colores, para soportar más estaciones
    const colors = [
      '#FFE5B4', '#E0FFFF', '#F0FFF0', '#FFF0F5', '#FF6347', '#4682B4', 
      '#32CD32', '#FFD700', '#8A2BE2', '#FF4500', '#2E8B57', '#D2691E', 
      '#9ACD32', '#8B008B', '#F5FFFA', '#DA70D6', '#ADFF2F', '#7FFF00'
    ];
    return colors[index % colors.length];  // Utiliza un color basado en el índice de la estación
  }
  assignColorsToTasks() {
    this.stations.forEach((station, stationIndex) => {
      station.tasks.forEach(task => {
        task.color = this.getColorForStation(stationIndex);
      });
    });
  }

  getColorForStation(stationIndex: number): string {
    // Lista extendida de colores para las estaciones
    const colors = [
      '#FF6347', '#4682B4', '#32CD32', '#FFD700', '#8A2BE2', '#FF4500', 
      '#2E8B57', '#D2691E', '#9ACD32', '#8B008B', '#F5FFFA', '#DA70D6', 
      '#ADFF2F', '#7FFF00'
    ];
    return colors[stationIndex % colors.length];  // Usa un color dependiendo del índice de la estación
  }
}
