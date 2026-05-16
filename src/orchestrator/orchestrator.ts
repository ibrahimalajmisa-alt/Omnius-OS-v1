import { TaskQueue } from './taskQueue';
import { AgentRegistry } from './registry';
import { Router } from './router';
import { Task, TaskStatus } from './types';

type EventCallback = (data: any) => void;

class EventEmitter {
  private listeners: Map<string, EventCallback[]> = new Map();

  on(event: string, callback: EventCallback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  emit(event: string, data: any) {
    const callbacks = this.listeners.get(event);
    if (callbacks) {
      callbacks.forEach(cb => cb(data));
    }
  }
}

export class Orchestrator {
  public queue: TaskQueue;
  public registry: AgentRegistry;
  public router: Router;
  public events: EventEmitter;

  constructor() {
    this.queue = new TaskQueue();
    this.registry = new AgentRegistry();
    this.router = new Router(this.registry);
    this.events = new EventEmitter();
  }

  createTask(type: string, payload: any): Task {
    const task: Task = {
      id: crypto.randomUUID(),
      type,
      payload,
      status: 'pending'
    };
    
    this.queue.enqueue(task);
    this.events.emit('task_created', task);
    
    return task;
  }

  assignTask(taskId: string): boolean {
    const task = this.queue.getTaskById(taskId);
    if (!task || task.status !== 'pending') return false;

    const agent = this.router.route(task);
    if (agent) {
      task.assignedAgent = agent.id;
      task.status = 'assigned';
      this.events.emit('task_assigned', { task, agent });
      return true;
    }
    
    this.events.emit('task_assignment_failed', task);
    return false;
  }

  executeTask(taskId: string): void {
    const task = this.queue.getTaskById(taskId);
    if (task && task.status === 'assigned') {
      task.status = 'in_progress';
      this.events.emit('task_started', task);
    }
  }

  completeTask(taskId: string, result?: any): void {
    const task = this.queue.getTaskById(taskId);
    if (task && task.status === 'in_progress') {
      task.status = 'completed';
      this.events.emit('task_completed', { task, result });
    }
  }

  failTask(taskId: string, error?: any): void {
    const task = this.queue.getTaskById(taskId);
    if (task && (task.status === 'in_progress' || task.status === 'assigned')) {
      task.status = 'failed';
      this.events.emit('task_failed', { task, error });
    }
  }
}
