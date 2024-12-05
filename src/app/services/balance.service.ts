import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Observable } from 'rxjs';


// Solo con la propiedad 'time'
interface Task {
  time: number;
}

interface TaskDetail {
  id: string;
  time: number;
  predecessors: string[];
  successors: string[];
}

@Injectable({
  providedIn: 'root'
})
export class BalanceService {

  // Para manejar las tareas
 
  private tasksSubject = new BehaviorSubject<Task[]>([]); // Para tareas transformadas
  tasks$ = this.tasksSubject.asObservable();

  private rawTasksSubject = new BehaviorSubject<{ name: string, time: number, x: number, y: number }[]>([]); // Para tareas originales
  rawTasks$ = this.rawTasksSubject.asObservable(); // Exponemos las tareas tal como llegaron

  private dependenciesSubject = new BehaviorSubject<{ [key: string]: string[] }>({});
  dependencies$ = this.dependenciesSubject.asObservable();


  constructor() { }

  private unitsPerDaySubject = new BehaviorSubject<number>(0);
  private timePerDaySubject = new BehaviorSubject<number>(0);

  unitsPerDay$ = this.unitsPerDaySubject.asObservable();
  timePerDay$ = this.timePerDaySubject.asObservable();

  // Método para convertir las tareas al formato esperado (solo extrae 'time')
  transformTasks(tasks: { name: string, time: number, x: number, y: number }[]): Task[] {
    return tasks.map(task => ({ time: task.time }));
  }

  // Método setTasks para aplicar la transformación (formato esperado)
  setTasksTransformed(tasks: { name: string, time: number, x: number, y: number }[]): void {
    const transformedTasks = this.transformTasks(tasks); // Convertimos las tareas
    console.log('setTasks called with transformed tasks:', transformedTasks); // Verificamos las tareas transformadas
    this.tasksSubject.next(transformedTasks); // Enviamos las tareas transformadas
  }
   // Método getTasks para obtener las tareas transformadas
   getTasksTransformed(): Observable<Task[]> {
    console.log('getTasks called, current transformed tasks:', this.tasksSubject.value);
    return this.tasksSubject.asObservable(); // Devuelve el observable
  }
  


  // Método para almacenar las tareas tal y como llegaron (sin transformar)
  setRawTasks(tasks: { name: string, time: number, x: number, y: number }[]): void {
    console.log('setRawTasks called with raw tasks:', tasks); // Verificamos las tareas originales
    this.rawTasksSubject.next(tasks); // Enviamos las tareas tal como llegaron
  }

 
  // Método getRawTasks para obtener las tareas tal como llegaron
  getRawTasks(): { name: string, time: number, x: number, y: number }[] {
    console.log('getRawTasks called, current raw tasks:', this.rawTasksSubject.value); // Verificamos las tareas originales
    return this.rawTasksSubject.value; // Devolvemos el valor actual de las tareas originales
  }

    // Método para obtener las dependencias
getDependencies() {
  console.log("get dependencie",this.dependencies$)
  return this.dependencies$; // Devuelve el Observable directamente
}


  setDependencies(dependencies: { [key: string]: string[] }): void {
    console.log('setDependencies called with:', dependencies);
    this.dependenciesSubject.next(dependencies); // Aquí usas un BehaviorSubject para manejar las dependencias si lo necesitas
  }  



  // Otros métodos
  getUnitsPerDay() {
    return this.unitsPerDaySubject.asObservable(); // Devuelve el valor actual como un Observable
  }

  getTimePerDay() {
    return this.timePerDaySubject.asObservable(); // Devuelve el valor actual como un Observable
  }

  setUnitsPerDay(value: number) {
    console.log('setUnitsPerDay called with:', value); // Verificamos el valor de unidades por día
    this.unitsPerDaySubject.next(value); // Establecemos el valor
  }

  setTimePerDay(value: number) {
    console.log('setTimePerDay called with:', value); // Verificamos el valor de tiempo por día
    this.timePerDaySubject.next(value); // Establecemos el valor
  }
  
  private taskDetailsSubject = new BehaviorSubject<TaskDetail[]>([]);
  taskDetails$ = this.taskDetailsSubject.asObservable();




// Método para actualizar los detalles de las tareas
setTaskDetails(taskDetails: TaskDetail[]): void {
  console.log('Updating task details:', taskDetails);
  this.taskDetailsSubject.next(taskDetails);
}

  addTaskDetail(task: TaskDetail): void {
    const currentTasks = this.taskDetailsSubject.value;
    this.taskDetailsSubject.next([...currentTasks, task]);
  }

  updateTaskDetail(taskId: string, updatedTask: Partial<TaskDetail>): void {
    const currentTasks = this.taskDetailsSubject.value;
    const updatedTasks = currentTasks.map(task => 
      task.id === taskId ? { ...task, ...updatedTask } : task
    );
    this.taskDetailsSubject.next(updatedTasks);
  }


  private cSubject: BehaviorSubject<number> = new BehaviorSubject<number>(0);


 

  // Método para obtener los detalles de las tareas como un observable
  getTaskDetails(): Observable<TaskDetail[]> {
    return this.taskDetailsSubject.asObservable();
  }

   // Método para obtener el valor de C como un observable
   getCValue(): Observable<number> {
    return this.cSubject.asObservable();
  }
  // Método para establecer el valor de C
  setCValue(c: number): void {
    console.log('C Value set:', c);
    this.cSubject.next(c);
  }
}
