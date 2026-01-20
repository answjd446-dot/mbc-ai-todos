
export interface Todo {
  id: string;
  created_at: string;
  title: string;
  is_completed: boolean;
  priority: 'low' | 'medium' | 'high';
  due_date?: string;
}

export type TodoInsert = Omit<Todo, 'id' | 'created_at'>;
