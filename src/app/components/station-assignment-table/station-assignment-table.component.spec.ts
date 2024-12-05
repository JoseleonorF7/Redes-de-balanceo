import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StationAssignmentTableComponent } from './station-assignment-table.component';

describe('StationAssignmentTableComponent', () => {
  let component: StationAssignmentTableComponent;
  let fixture: ComponentFixture<StationAssignmentTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [StationAssignmentTableComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StationAssignmentTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
