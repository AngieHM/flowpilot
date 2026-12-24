import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkspaceSelection } from './workspace-selection';

describe('WorkspaceSelection', () => {
  let component: WorkspaceSelection;
  let fixture: ComponentFixture<WorkspaceSelection>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkspaceSelection]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WorkspaceSelection);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
