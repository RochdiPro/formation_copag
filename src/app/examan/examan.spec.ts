import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Examan } from './examan';

describe('Examan', () => {
  let component: Examan;
  let fixture: ComponentFixture<Examan>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Examan]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Examan);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
