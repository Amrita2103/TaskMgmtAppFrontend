import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectAddMemberComponent } from './project-add-member.component';

describe('ProjectAddMember', () => {
  let component: ProjectAddMemberComponent;
  let fixture: ComponentFixture<ProjectAddMemberComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProjectAddMemberComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectAddMemberComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
