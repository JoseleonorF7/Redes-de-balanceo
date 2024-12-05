import { Component, OnInit } from '@angular/core';
import { BalanceService } from '../../services/balance.service';

@Component({
  selector: 'app-algorithm-viewer',
  templateUrl: './algorithm-viewer.component.html',
  styleUrls: ['./algorithm-viewer.component.css']
})
export class AlgorithmViewerComponent implements OnInit {
  
  // Variables de resultado
  resultadoC: number | null = null;
  resultadoNT: number | null = null;
  resultadoEficiencia: number | null = null;
  eficienciaClasificacion: string = '';
  totalTaskTime : number | null = null;
  // Definimos los valores fijos de unidades por día y tiempo por día
  unitsPerDay: number| null = null;  // Unidades por día
  timePerDay: number| null = null;  // Tiempo por día en minutos

  tasks: { time: number }[] = [];

  constructor(private balanceService: BalanceService) {}

  ngOnInit() {
    // Obtenemos los valores del servicio
    this.balanceService.getUnitsPerDay().subscribe(value => {
      this.unitsPerDay = value;  // Asigna el valor recibido
    });

    this.balanceService.getTimePerDay().subscribe(value => {
      this.timePerDay = value;  // Asigna el valor recibido
    });

    this.balanceService.getTasksTransformed().subscribe(value => {
      console.log('Received tasks:', value); // Verifica si se reciben las tareas
      this.tasks = value;  // Actualiza la variable en tu componente
    });
    

    // Lógica para calcular los valores con datos dinámicos
    this.calcular();
  }

  calcular() {
    if (this.unitsPerDay != null && this.unitsPerDay > 0 && this.timePerDay != null && this.timePerDay > 0) {
      // Calcular C (convertir el tiempo de día a segundos)
      this.resultadoC = (this.timePerDay * 60) / this.unitsPerDay;
      console.log(`Resultado C: ${this.resultadoC} segundos por unidad`);


    // Enviar el valor de C al servicio
    this.balanceService.setCValue(this.resultadoC);
      // Verificar las tareas recibidas
      console.log('Tareas recibidas:', this.tasks);

      // Calcular Total Task Time (la suma de los tiempos de todas las tareas)
      const totalTaskTime = this.tasks.reduce((total, tasks) => {
        console.log(`Tarea: ${tasks.time}`);  // Verificar cada tarea
        return total + tasks.time;
      }, 0);

      console.log(`Total Task Time: ${totalTaskTime}`);  // Verificar el total de tiempos

      // Calcular NT (la suma de los tiempos de todas las tareas dividido por C)
      if (this.resultadoC > 0) {
        this.resultadoNT = Math.ceil(totalTaskTime / this.resultadoC);  // Redondear al siguiente número entero
      } else {
        this.resultadoNT = 0;
      }

      console.log(`Resultado NT (número de estaciones): ${this.resultadoNT}`);

      // Calcular eficiencia
      const totalAvailableTime = this.resultadoNT * this.resultadoC; // Tiempo total disponible en todas las estaciones
      this.resultadoEficiencia = (totalTaskTime / totalAvailableTime) * 100;  // Eficiencia en porcentaje

      // Clasificar la eficiencia
      if (this.resultadoEficiencia < 60) {
        this.eficienciaClasificacion = 'Insatisfactorio';
      } else if (this.resultadoEficiencia >= 60 && this.resultadoEficiencia < 90) {
        this.eficienciaClasificacion = 'Satisfactorio';
      } else {
        this.eficienciaClasificacion = 'Sobresaliente';
      }
    }
}



}
