import { Task } from './types';

export class TaskQueue {
  private queue: Task[] = [];

  enqueue(task: Task): void {
    this.queue.push(task);
  }

  dequeue(): Task | undefined {
    return this.queue.shift();
  }

  getTasks(): Task[] {
    return this.queue;
  }

  getTaskById(id: string): Task | undefined {
    return this.queue.find(t => t.id === id);
  }

  getTasksByStatus(status: Task['status']): Task[] {
    return this.queue.filter(t => t.status === status);
  }
}
