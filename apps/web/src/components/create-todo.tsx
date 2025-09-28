import { Button } from "@repo/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useForm,
} from "@repo/ui/form";
import { Input } from "@repo/ui/input";
import { toast } from "@repo/ui/toast";
import { createTodoSchema } from "@repo/validators";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Loader2 } from "lucide-react";
import {
  createTodoMutationOptions,
  todosQueryOptions,
} from "../queries/todos.queries";

export const CreateTodo = () => {
  const form = useForm({
    schema: createTodoSchema,
    defaultValues: {
      title: "",
      description: "",
    },
  });

  const queryClient = useQueryClient();

  const createTodoMutation = useMutation(
    createTodoMutationOptions({
      onError: (error) => {
        if (error.message) {
          form.setError(error.forField, { message: error.message });
        } else {
          toast.error(error as unknown as string);
        }
      },
      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: todosQueryOptions().queryKey,
        });

        form.reset();
        toast.success("Todo created successfully");
      },
    })
  );

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="bg-zinc-900/50 backdrop-blur-sm border border-zinc-800 rounded-lg p-6 shadow-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-500/10 rounded-lg">
            <Plus className="w-5 h-5 text-blue-400" />
          </div>
          <h2 className="text-xl font-semibold text-white">Add New Todo</h2>
        </div>
        
        <Form {...form}>
          <form
            className="space-y-4"
            onSubmit={form.handleSubmit((data) => createTodoMutation.mutate(data))}
          >
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-zinc-200">Title</FormLabel>
                  <FormControl>
                    <Input
                      type="text"
                      placeholder="Enter todo title..."
                      {...field}
                      className="bg-zinc-800/50 border-zinc-700 text-white placeholder:text-zinc-400 focus:border-blue-500 focus:ring-blue-500/20"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-zinc-200">Description</FormLabel>
                  <FormControl>
                    <textarea
                      placeholder="Add a description (optional)..."
                      {...field}
                      className="flex min-h-[80px] w-full rounded-md border border-zinc-700 bg-zinc-800/50 px-3 py-2 text-sm text-white placeholder:text-zinc-400 focus:border-blue-500 focus:ring-blue-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/20 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              disabled={createTodoMutation.isPending}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
            >
              {createTodoMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Creating...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Create Todo
                </div>
              )}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
};