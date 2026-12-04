import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProjectTrashComponent} from './project-trash.component';

describe('ProjectTrash', () => {
  let component: ProjectTrashComponent;
  let fixture: ComponentFixture<ProjectTrashComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProjectTrashComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectTrashComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
