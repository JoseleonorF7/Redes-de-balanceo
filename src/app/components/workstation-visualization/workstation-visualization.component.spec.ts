import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkstationVisualizationComponent } from './workstation-visualization.component';

describe('WorkstationVisualizationComponent', () => {
  let component: WorkstationVisualizationComponent;
  let fixture: ComponentFixture<WorkstationVisualizationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [WorkstationVisualizationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkstationVisualizationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
