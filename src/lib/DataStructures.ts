/**
 * Queue Data Structure Implementation (FIFO - First In, First Out)
 * Used for Study Task Scheduling.
 */
export class StudyQueue<T> {
  private items: T[] = [];

  constructor(initialItems: T[] = []) {
    this.items = [...initialItems];
  }

  // Enqueue: Add an item to the end of the queue
  enqueue(item: T): void {
    this.items.push(item);
  }

  // Dequeue: Remove and return the first item from the queue
  dequeue(): T | undefined {
    return this.items.shift();
  }

  // Peek: Look at the first item without removing it
  peek(): T | undefined {
    return this.items[0];
  }

  // Check if queue is empty
  isEmpty(): boolean {
    return this.items.length === 0;
  }

  // Get all items (for display)
  getItems(): T[] {
    return [...this.items];
  }

  // Get size
  size(): number {
    return this.items.length;
  }
}

/**
 * Stack Data Structure Implementation (LIFO - Last In, First Out)
 * Used for Revision History and Undo operations.
 */
export class RevisionStack<T> {
  private items: T[] = [];

  constructor(initialItems: T[] = []) {
    this.items = [...initialItems];
  }

  // Push: Add an item to the top of the stack
  push(item: T): void {
    this.items.push(item);
  }

  // Pop: Remove and return the top item from the stack
  pop(): T | undefined {
    return this.items.pop();
  }

  // Peek: Look at the top item without removing it
  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }

  // Check if stack is empty
  isEmpty(): boolean {
    return this.items.length === 0;
  }

  // Get all items in reverse order for LIFO display
  getItems(): T[] {
    return [...this.items].reverse();
  }

  // Get size
  size(): number {
    return this.items.length;
  }
}
