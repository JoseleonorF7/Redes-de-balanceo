import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs'; 

interface Task {
  name: string;
  time: number;
  x: number;
  y: number;
}

interface TaskDetail {
  id: string;
  time: number;
  predecessors: string[];
  successors: string[];
}

@Injectable({
  providedIn: 'root',
})
export class TaskDependencyService {
  private taskDetails: TaskDetail[] = [];
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  private dependenciesSubject = new BehaviorSubject<{ [key: string]: string[] }>({});

  // Observables para las tareas y dependencias
  tasks$ = this.tasksSubject.asObservable();
  dependencies$ = this.dependenciesSubject.asObservable();

  // Configura las tareas en formato TaskDetail
  setTasksAndDependencies(taskDetails: TaskDetail[]): void {
    this.taskDetails = taskDetails;

    // Convertir TaskDetail a Task
    const tasks: Task[] = taskDetails.map(taskDetail => ({
      name: taskDetail.id,
      time: taskDetail.time,
      x: 0,  // Inicializar x en 0
      y: 0   // Inicializar y en 0
    }));

    // Generar las dependencias
    const dependencies: { [key: string]: string[] } = {};
    taskDetails.forEach((taskDetail) => {
      dependencies[taskDetail.id] = taskDetail.successors;
    });

    // Emitir los datos a través de los Subjects
    this.tasksSubject.next(tasks);
    this.dependenciesSubject.next(dependencies);
  }

  // Método para obtener los detalles de las tareas si es necesario
  getTaskDetails(): TaskDetail[] {
    return this.taskDetails;
  }
}