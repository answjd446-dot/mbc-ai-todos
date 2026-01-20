
import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabaseClient';
import { Todo } from './types';
import { PlusIcon, CheckCircleIcon, CircleIcon, TrashIcon, CalendarIcon, FlagIcon, ClockIcon } from './components/Icons';

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoTitle, setNewTodoTitle] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTodos = useCallback(async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTodos(data || []);
    } catch (err: any) {
      setError(err.message);
      console.error('Error fetching todos:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoTitle.trim()) return;

    try {
      const { data, error } = await supabase
        .from('todos')
        .insert([{ 
          title: newTodoTitle, 
          is_completed: false, 
          priority 
        }])
        .select();

      if (error) throw error;
      if (data) {
        setTodos([data[0], ...todos]);
        setNewTodoTitle('');
      }
    } catch (err: any) {
      alert('할 일을 추가하는 중 오류가 발생했습니다.');
      console.error(err);
    }
  };

  const toggleTodo = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('todos')
        .update({ is_completed: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      setTodos(todos.map(t => t.id === id ? { ...t, is_completed: !currentStatus } : t));
    } catch (err: any) {
      console.error(err);
    }
  };

  const deleteTodo = async (id: string) => {
    if (!confirm('정말 삭제하시겠습니까?')) return;
    try {
      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setTodos(todos.filter(t => t.id !== id));
    } catch (err: any) {
      console.error(err);
    }
  };

  const completedCount = todos.filter(t => t.is_completed).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 px-4 py-8 md:py-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <header className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-800">나의 할 일</h1>
            <p className="text-slate-500 mt-1">오늘 할 일을 멋지게 해결해 보세요.</p>
          </div>
          <div className="bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100 text-center">
            <span className="text-2xl font-bold text-indigo-600">{completedCount}</span>
            <span className="text-slate-400 text-sm ml-1">/ {todos.length}</span>
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">Progress</div>
          </div>
        </header>

        {/* Input Form */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8">
          <form onSubmit={addTodo} className="space-y-4">
            <div className="relative">
              <input
                type="text"
                placeholder="어떤 일을 완료해야 하나요?"
                className="w-full pl-4 pr-12 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                value={newTodoTitle}
                onChange={(e) => setNewTodoTitle(e.target.value)}
              />
              <button
                type="submit"
                className="absolute right-2 top-2 p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <PlusIcon className="w-6 h-6" />
              </button>
            </div>
            
            <div className="flex items-center gap-4 text-sm">
              <span className="text-slate-500 font-medium">우선순위:</span>
              <div className="flex gap-2">
                {(['low', 'medium', 'high'] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={`px-3 py-1 rounded-full border transition-all ${
                      priority === p 
                        ? 'bg-indigo-50 border-indigo-200 text-indigo-600 ring-1 ring-indigo-200' 
                        : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'
                    }`}
                  >
                    {p === 'low' ? '낮음' : p === 'medium' ? '보통' : '높음'}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </section>

        {/* Todo List */}
        <section className="space-y-3">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
              <p>할 일을 불러오고 있습니다...</p>
            </div>
          ) : todos.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-200">
              <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <PlusIcon className="w-8 h-8 text-slate-300" />
              </div>
              <h3 className="text-slate-600 font-medium">등록된 할 일이 없습니다.</h3>
              <p className="text-slate-400 text-sm">새로운 할 일을 추가해서 하루를 관리해 보세요.</p>
            </div>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className={`group flex items-center gap-4 p-4 bg-white rounded-2xl border transition-all hover:shadow-md ${
                  todo.is_completed ? 'border-slate-100 opacity-60' : 'border-slate-100'
                }`}
              >
                <button
                  onClick={() => toggleTodo(todo.id, todo.is_completed)}
                  className={`flex-shrink-0 transition-colors ${
                    todo.is_completed ? 'text-green-500' : 'text-slate-300 hover:text-indigo-400'
                  }`}
                >
                  {todo.is_completed ? (
                    <CheckCircleIcon className="w-7 h-7" />
                  ) : (
                    <CircleIcon className="w-7 h-7" />
                  )}
                </button>

                <div className="flex-grow min-w-0">
                  <h3 className={`font-medium truncate ${todo.is_completed ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                    {todo.title}
                  </h3>
                  <div className="flex items-center gap-3 mt-1 text-[11px] font-bold uppercase tracking-widest">
                    <span className={`flex items-center gap-1 ${
                      todo.priority === 'high' ? 'text-rose-500' : 
                      todo.priority === 'medium' ? 'text-amber-500' : 'text-blue-500'
                    }`}>
                      <FlagIcon className="w-3 h-3" />
                      {todo.priority}
                    </span>
                    <span className="flex items-center gap-1 text-slate-400">
                      <ClockIcon className="w-3 h-3" />
                      {new Date(todo.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all opacity-0 group-hover:opacity-100"
                >
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            ))
          )}
        </section>

        {error && (
          <div className="mt-8 p-4 bg-rose-50 text-rose-600 rounded-xl text-sm border border-rose-100">
            <strong>에러:</strong> {error}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
