import { TestBed } from '@angular/core/testing';
import { KanbanTemplate } from './kanban-template.service';

describe('KanbanTemplate', () => {
  let service: KanbanTemplate;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(KanbanTemplate);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
