import {
  Card,
  CardContent,
  CardHeader,
} from "@repo/ui/card";
import { Button } from "@repo/ui/button";
import { Input } from "@repo/ui/input";
import { Check, Clock, Trash2, User, Calendar, Edit3, X, Save } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@repo/ui/toast";
import { useState } from "react";
import { 
  toggleTodoMutationOptions, 
  deleteTodoMutationOptions,
  updateTodoMutationOptions,
  todosQueryOptions,
  type TodoType
} from "../queries/todos.queries";

interface TodoListProps {
  todos: TodoType[];
}

export const TodoList = ({ todos }: TodoListProps) => {
  const [editingTodo, setEditingTodo] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  const queryClient = useQueryClient();

  const toggleTodoMutation = useMutation(
    toggleTodoMutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: todosQueryOptions().queryKey,
        });
        toast.success("Todo updated successfully");
      },
      onError: (error) => {
        toast.error(error as unknown as string);
      },
    })
  );

  const deleteTodoMutation = useMutation(
    deleteTodoMutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: todosQueryOptions().queryKey,
        });
        toast.success("Todo deleted successfully");
      },
      onError: (error) => {
        toast.error(error as unknown as string);
      },
    })
  );

  const updateTodoMutation = useMutation(
    updateTodoMutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: todosQueryOptions().queryKey,
        });
        setEditingTodo(null);
        toast.success("Todo updated successfully");
      },
      onError: (error) => {
        toast.error(error as unknown as string);
      },
    })
  );

  const startEditing = (todoItem: TodoType) => {
    setEditingTodo(todoItem.id);
    setEditTitle(todoItem.title);
    setEditDescription(todoItem.description || "");
  };

  const saveEdit = (todoId: string) => {
    if (!editTitle.trim()) {
      toast.error("Title cannot be empty");
      return;
    }
    
    updateTodoMutation.mutate({
      id: todoId,
      title: editTitle.trim(),
      description: editDescription.trim(),
    });
  };

  const cancelEdit = () => {
    setEditingTodo(null);
    setEditTitle("");
    setEditDescription("");
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const filteredTodos = todos.filter(todoItem => {
    if (filter === 'active') return !todoItem.completed;
    if (filter === 'completed') return todoItem.completed;
    return true;
  });

  const stats = {
    total: todos.length,
    completed: todos.filter(t => t.completed).length,
    active: todos.filter(t => !t.completed).length,
  };

  if (todos.length === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto">
        <div className="text-center py-12">
          <div className="p-4 bg-white/5 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
            <Clock className="w-8 h-8 text-zinc-400" />
          </div>
          <h3 className="text-xl font-semibold text-zinc-300 mb-2">No todos yet</h3>
          <p className="text-zinc-500">Create your first todo to get started!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Stats and Filter */}
      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">{stats.total}</div>
              <div className="text-xs text-zinc-400">Total</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-400">{stats.active}</div>
              <div className="text-xs text-zinc-400">Active</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-400">{stats.completed}</div>
              <div className="text-xs text-zinc-400">Done</div>
            </div>
          </div>
          
          <div className="flex bg-white/5 rounded-lg p-1">
            {(['all', 'active', 'completed'] as const).map((filterType) => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType)}
                className={`px-3 py-1 rounded text-sm transition-colors ${
                  filter === filterType
                    ? 'bg-blue-500 text-white'
                    : 'text-zinc-400 hover:text-white hover:bg-white/10'
                }`}
              >
                {filterType.charAt(0).toUpperCase() + filterType.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Todo List */}
      <div className="space-y-3">
        {filteredTodos.map((todoItem) => (
          <Card
            key={todoItem.id}
            className={`bg-white/5 backdrop-blur-sm border-white/10 shadow-lg hover:shadow-xl transition-all duration-200 hover:border-white/20 ${
              todoItem.completed ? 'opacity-75' : ''
            }`}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleTodoMutation.mutate(todoItem.id)}
                    disabled={!todoItem.isOwner || toggleTodoMutation.isPending}
                    className={`mt-0.5 p-1 h-6 w-6 rounded-full border-2 transition-all ${
                      todoItem.completed
                        ? 'bg-green-500 border-green-500 text-white hover:bg-green-600'
                        : 'border-zinc-600 hover:border-green-400 hover:bg-green-400/10'
                    }`}
                  >
                    {todoItem.completed && <Check className="w-3 h-3" />}
                  </Button>
                  
                  <div className="flex-1 min-w-0">
                    {editingTodo === todoItem.id ? (
                      <div className="space-y-3">
                        <Input
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="bg-white/10 border-white/20 text-white"
                          placeholder="Todo title"
                        />
                        <textarea
                          value={editDescription}
                          onChange={(e) => setEditDescription(e.target.value)}
                          className="flex min-h-[60px] w-full rounded-md border border-white/20 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-zinc-400 focus:border-blue-400 focus-visible:outline-none resize-none"
                          placeholder="Description (optional)"
                          rows={2}
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => saveEdit(todoItem.id)}
                            disabled={updateTodoMutation.isPending || !editTitle.trim()}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            <Save className="w-3 h-3 mr-1" />
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={cancelEdit}
                            className="text-zinc-400 hover:text-white hover:bg-white/10"
                          >
                            <X className="w-3 h-3 mr-1" />
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <h3 className={`text-lg font-semibold leading-tight ${
                          todoItem.completed 
                            ? 'text-zinc-400 line-through' 
                            : 'text-white'
                        }`}>
                          {todoItem.title}
                        </h3>
                        
                        {todoItem.description && (
                          <p className={`mt-2 text-sm leading-relaxed ${
                            todoItem.completed 
                              ? 'text-zinc-500 line-through' 
                              : 'text-zinc-300'
                          }`}>
                            {todoItem.description}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {todoItem.isOwner && editingTodo !== todoItem.id && (
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => startEditing(todoItem)}
                      className="text-zinc-400 hover:text-blue-400 hover:bg-blue-400/10 p-2"
                    >
                      <Edit3 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteTodoMutation.mutate(todoItem.id)}
                      disabled={deleteTodoMutation.isPending}
                      className="text-zinc-400 hover:text-red-400 hover:bg-red-400/10 p-2"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            
            <CardContent className="pt-0">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <User className="w-3 h-3" />
                    <span>{todoItem.creatorName}</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(todoItem.createdAt)}</span>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {todoItem.completed && (
                    <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded">
                      Completed
                    </span>
                  )}
                  
                  {todoItem.isOwner && (
                    <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded">
                      Owner
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};