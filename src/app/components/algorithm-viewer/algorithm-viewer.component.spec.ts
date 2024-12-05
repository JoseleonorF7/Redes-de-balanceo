import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlgorithmViewerComponent } from './algorithm-viewer.component';

describe('AlgorithmViewerComponent', () => {
  let component: AlgorithmViewerComponent;
  let fixture: ComponentFixture<AlgorithmViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AlgorithmViewerComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlgorithmViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
