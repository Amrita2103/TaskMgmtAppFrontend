import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TaskTrashComponent} from './task-trash.component';

describe('TaskTrash', () => {
  let component: TaskTrashComponent;
  let fixture: ComponentFixture<TaskTrashComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TaskTrashComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TaskTrashComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
