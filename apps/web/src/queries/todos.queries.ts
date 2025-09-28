import { queryOptions } from "@tanstack/react-query";
import { todosApi } from "../utils/api";

// Todo type definition - exported for use in components
export interface TodoType {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
  creatorName: string;
  creatorEmail: string;
  isOwner: boolean;
}

// Stats type definition
export interface TodoStats {
  total: number;
  completed: number;
  active: number;
}

// Query options for fetching todos
export const todosQueryOptions = () =>
  queryOptions({
    queryKey: ["todos"],
    queryFn: async (): Promise<TodoType[]> => {
      return await todosApi.getAll();
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
    refetchOnWindowFocus: true,
  });

// Query options for todo stats
export const todoStatsQueryOptions = () =>
  queryOptions({
    queryKey: ["todos", "stats"],
    queryFn: async (): Promise<TodoStats> => {
      return await todosApi.getStats();
    },
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

// Mutation options for creating todos
export const createTodoMutationOptions = (options?: {
  onSuccess?: () => void;
  onError?: (error: any) => void;
}) => ({
  mutationFn: async (data: { title: string; description?: string }): Promise<TodoType> => {
    return await todosApi.create(data);
  },
  ...options,
});

// Mutation options for updating todos
export const updateTodoMutationOptions = (options?: {
  onSuccess?: () => void;
  onError?: (error: any) => void;
}) => ({
  mutationFn: async (data: { id: string; title: string; description?: string }): Promise<TodoType> => {
    return await todosApi.update(data.id, {
      title: data.title,
      description: data.description,
    });
  },
  ...options,
});

// Mutation options for toggling todo completion
export const toggleTodoMutationOptions = (options?: {
  onSuccess?: () => void;
  onError?: (error: any) => void;
}) => ({
  mutationFn: async (todoId: string): Promise<TodoType> => {
    return await todosApi.toggle(todoId);
  },
  ...options,
});

// Mutation options for deleting todos
export const deleteTodoMutationOptions = (options?: {
  onSuccess?: () => void;
  onError?: (error: any) => void;
}) => ({
  mutationFn: async (todoId: string): Promise<{ message: string }> => {
    return await todosApi.delete(todoId);
  },
  ...options,
});

// Optimistic update helpers
export const optimisticTodoUpdate = (todos: TodoType[], todoId: string, updates: Partial<TodoType>) => {
  return todos.map(todo => 
    todo.id === todoId ? { ...todo, ...updates } : todo
  );
};

export const optimisticTodoAdd = (todos: TodoType[], newTodo: TodoType) => {
  return [newTodo, ...todos];
};

export const optimisticTodoRemove = (todos: TodoType[], todoId: string) => {
  return todos.filter(todo => todo.id !== todoId);
};