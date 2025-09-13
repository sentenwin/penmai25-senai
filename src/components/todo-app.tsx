'use client';

import { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import {
  ref,
  push,
  onValue,
  update,
  remove,
  serverTimestamp,
  query,
  orderByChild,
} from 'firebase/database';
import { Plus, Trash2 } from 'lucide-react';

import { db } from '@/lib/firebase';
import type { Task } from '@/types';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { AiSuggestions } from '@/components/ai-suggestions';

export function TodoApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const tasksRef = ref(db, 'tasks');
    const q = query(tasksRef, orderByChild('createdAt'));

    const unsubscribe = onValue(q, (snapshot) => {
      const tasksData = snapshot.val();
      const tasksArr: Task[] = [];
      if (tasksData) {
        Object.keys(tasksData).forEach((key) => {
          tasksArr.push({ ...tasksData[key], id: key });
        });
      }
      // Realtime Database sorts ascending, so we reverse for descending order
      setTasks(tasksArr.reverse());
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAddTask = async (text: string) => {
    if (text.trim() === '') return;
    try {
      const tasksRef = ref(db, 'tasks');
      await push(tasksRef, {
        text: text,
        completed: false,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error adding task: ', error);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleAddTask(newTaskText);
    setNewTaskText('');
  };

  const toggleTaskCompletion = async (id: string) => {
    const task = tasks.find((task) => task.id === id);
    if (task) {
      const taskRef = ref(db, `tasks/${id}`);
      await update(taskRef, {
        completed: !task.completed,
      });
    }
  };

  const deleteTask = async (id: string) => {
    const taskRef = ref(db, `tasks/${id}`);
    await remove(taskRef);
  };

  const incompleteTasksCount = tasks.filter((task) => !task.completed).length;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="font-headline text-center text-3xl font-bold text-primary">
          Penmai ToDo
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
          <Input
            type="text"
            placeholder="Add a new task..."
            value={newTaskText}
            onChange={(e) => setNewTaskText(e.target.value)}
            className="flex-grow"
          />
          <Button type="submit" size="icon" aria-label="Add task">
            <Plus className="h-4 w-4" />
          </Button>
        </form>

        <AiSuggestions
          tasks={tasks.map((t) => t.text)}
          onAddTask={handleAddTask}
        />

        <Separator className="my-4" />

        <div className="space-y-2">
          {loading ? (
            <p className="py-4 text-center text-muted-foreground">
              Loading tasks...
            </p>
          ) : tasks.length > 0 ? (
            tasks.map((task) => (
              <div
                key={task.id}
                className="flex items-center rounded-md p-2 transition-colors hover:bg-muted/50"
              >
                <Checkbox
                  id={`task-${task.id}`}
                  checked={task.completed}
                  onCheckedChange={() => toggleTaskCompletion(task.id)}
                  className="mr-3"
                  aria-label={`Mark task as ${
                    task.completed ? 'incomplete' : 'complete'
                  }`}
                />
                <label
                  htmlFor={`task-${task.id}`}
                  className={`flex-grow cursor-pointer transition-colors ${
                    task.completed ? 'text-muted-foreground line-through' : ''
                  }`}
                >
                  {task.text}
                </label>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteTask(task.id)}
                  className="ml-2 h-8 w-8 text-muted-foreground hover:text-destructive"
                  aria-label={`Delete task: ${task.text}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))
          ) : (
            <p className="py-4 text-center text-muted-foreground">
              Your to-do list is empty.
            </p>
          )}
        </div>
      </CardContent>
      {tasks.length > 0 && (
        <CardFooter>
          <p className="w-full text-center text-sm text-muted-foreground">
            {incompleteTasksCount}{' '}
            {incompleteTasksCount === 1 ? 'task' : 'tasks'} left
          </p>
        </CardFooter>
      )}
    </Card>
  );
}
