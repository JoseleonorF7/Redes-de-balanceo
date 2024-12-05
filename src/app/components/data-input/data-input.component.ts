import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { BalanceService } from '../../services/balance.service';
import { TaskDependencyService } from '../../services/task-dependency.service';

interface TaskDetail {
  id: string;
  time: number;
  predecessors: string[];
  successors: string[];
}

@Component({
  selector: 'app-data-input',
  templateUrl: './data-input.component.html',
  styleUrls: ['./data-input.component.css']
})
export class DataInputComponent {
  dataForm: FormGroup;

  constructor(private fb: FormBuilder, private balanceService: BalanceService,private taskDependencyService: TaskDependencyService) {
    this.dataForm = this.fb.group({
      tasks: this.fb.array([]),
      unitsPerDay: [null, Validators.required],
      timePerDay: [null, Validators.required]
    });

    // Agregar la primera tarea al iniciar
    this.addTask();
  }

  get tasks(): FormArray {
    return this.dataForm.get('tasks') as FormArray;
  }

  addTask(): void {
    const taskForm = this.fb.group({
      name: ['', Validators.required],
      time: [null, [Validators.required, Validators.min(1)]],
      predecessors: ['']
    });

    this.tasks.push(taskForm);
  }

  removeTask(index: number): void {
    this.tasks.removeAt(index);
  }

  onSubmit(): void {
    if (this.dataForm.valid) {
      // Extraer las tareas y sus dependencias del formulario
      const rawTasks = this.tasks.value.map((task: any, index: number) => ({
        name: task.name,
        time: task.time,
        x: index,
        y: 0,
        predecessors: task.predecessors ? task.predecessors.split(',').map((p: string) => p.trim()) : [], // Procesar predecesores
        successors: [] // Puedes añadir lógica para determinar los sucesores
      }));
  
      // Guardar las tareas en localStorage
      localStorage.setItem('tasks', JSON.stringify(rawTasks));
  
      const taskDetails: TaskDetail[] = rawTasks.map((task: any) => {
        // Validar que 'task' tenga las propiedades necesarias
        if (!task || typeof task.name !== 'string' || typeof task.time !== 'number') {
          console.error('Datos inválidos encontrados en la tarea:', task);
          throw new Error('Formato de tarea inválido');
        }
      
        // Asegurarse de que 'predecessors' sea una cadena y luego dividirla
        const predecessors = Array.isArray(task.predecessors)
          ? task.predecessors
          : (typeof task.predecessors === 'string'
              ? task.predecessors.split(',').filter(Boolean)
              : []);
      
        // Obtener los sucesores buscando tareas que tengan la tarea actual como predecesora
        const successors = rawTasks
          .filter((otherTask: any) => Array.isArray(otherTask.predecessors)
            ? otherTask.predecessors.includes(task.name)
            : (typeof otherTask.predecessors === 'string'
                ? otherTask.predecessors.split(',').includes(task.name)
                : false))
          .map((otherTask: any) => otherTask.name);
      
        return {
          id: task.name,
          time: task.time,
          predecessors,
          successors
        };
      });
      
  
      // Actualizar el servicio con las tareas transformadas y sus detalles
      this.taskDependencyService.setTasksAndDependencies(taskDetails);

      this.balanceService.setRawTasks(rawTasks);
      this.balanceService.setTasksTransformed(rawTasks);
      this.balanceService.setTaskDetails(taskDetails);
  
      this.balanceService.setUnitsPerDay(this.dataForm.value.unitsPerDay);
      this.balanceService.setTimePerDay(this.dataForm.value.timePerDay);
  
      console.log('Formulario enviado y datos enviados al servicio:', this.dataForm.value);
    } else {
      console.log('Formulario inválido');
    }
  }
  
  
 // Recuperar los datos al cargar el componente
ngOnInit(): void {
  const storedTasks = localStorage.getItem('tasks');

  if (storedTasks) {
    const tasks = JSON.parse(storedTasks);

    // Actualizar el servicio con las tareas recuperadas
    this.balanceService.setRawTasks(tasks);
    this.balanceService.setTasksTransformed(tasks);

    // Llenar el FormArray con las tareas recuperadas
    this.tasks.clear(); // Limpiar el FormArray antes de agregar nuevas tareas

    // Reconstruct the form array with predecesores data
    tasks.forEach((task: any) => {
      this.addTask(); // Agrega una nueva tarea al FormArray
      this.tasks.at(this.tasks.length - 1).patchValue({
        name: task.name,
        time: task.time,
        predecessors: task.predecessors.join(',') // Mostrar los predecesores como una cadena separada por comas
      });
    });
  }
}

  
  
}
