import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DiyKitsComponent } from './diy-kits.component';

describe('DiyKitsComponent', () => {
  let component: DiyKitsComponent;
  let fixture: ComponentFixture<DiyKitsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DiyKitsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DiyKitsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
