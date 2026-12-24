import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkspaceOnboarding } from './workspace-onboarding';

describe('WorkspaceOnboarding', () => {
  let component: WorkspaceOnboarding;
  let fixture: ComponentFixture<WorkspaceOnboarding>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkspaceOnboarding]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkspaceOnboarding);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
