
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Rocket, 
  Target, 
  Wrench, 
  Search, 
  Bell, 
  Settings, 
  LayoutGrid, 
  BarChart3, 
  MessageSquare, 
  Sparkles, 
  Figma, 
  Palette, 
  Clock, 
  Copy, 
  CheckCircle2, 
  Circle,
  Plus,
  Video,
  Calendar,
  Check,
  X,
  Upload,
  Pencil,
  ChevronRight,
  Trash2,
  Filter
} from 'lucide-react';
import { Task, DashboardCategory, DashboardItem, CountdownEvent, TaskPriority } from './types';

// MetaIcon component
const MetaIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
    <path d="M16.14 8.78c-1.07 0-2.09.49-2.77 1.35-.68-.86-1.7-1.35-2.77-1.35-1.92 0-3.48 1.56-3.48 3.48s1.56 3.48 3.48 3.48c1.07 0 2.09-.49 2.77-1.35.68.86 1.7 1.35 2.77 1.35 1.92 0 3.48-1.56 3.48-3.48s-1.56-3.48-3.48-3.48zm-5.54 5.54c-1.13 0-2.05-.92-2.05-2.05s.92-2.05 2.05-2.05c.57 0 1.09.23 1.46.61l-3.51 3.49zm5.54 0c-.37 0-.89-.23-1.46-.61l3.51-3.49c.37.38.6 1.01.6 1.47 0 1.13-.93 2.05-2.05 2.05z" fill="#0668E1"/>
  </svg>
);

const App: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [notes, setNotes] = useState(() => localStorage.getItem('dash_notes') || '');
  
  // TO-DO LIST State
  const [todoTitle, setTodoTitle] = useState(() => localStorage.getItem('dash_todo_title') || 'TO-DO LIST');
  const [isEditingTodoTitle, setIsEditingTodoTitle] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('dash_tasks');
    return saved ? JSON.parse(saved) : [
      { id: '1', text: 'Hoàn tất Báo cáo Hiệu suất Quý 3', completed: false, priority: 'urgent-important', deadline: '2025-06-30' },
      { id: '2', text: 'Email Khách hàng về việc Ra mắt', completed: false, priority: 'not-urgent-important', deadline: '2025-07-05' }
    ];
  });

  // Filters
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'active'>('all');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');

  const [categories, setCategories] = useState<DashboardCategory[]>(() => {
    const saved = localStorage.getItem('dash_categories');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: '1',
        name: 'Quảng cáo & Phân tích',
        items: [
          { id: '1-1', label: 'Quản Lý QC', url: 'https://facebook.com/ads/manager', logo: 'meta' },
          { id: '1-2', label: 'BM', url: 'https://business.facebook.com/latest/settings/business_users/?nav_ref=bm_settings_redirect_migration&bm_redirect_migration=true&business_id=2244823365778007', logo: 'barchart' },
        ]
      },
      {
        id: '2',
        name: 'Nội dung & AI',
        items: [
          { id: '2-1', label: 'ChatGPT', url: 'https://chat.openai.com', logo: 'chatgpt' },
          { id: '2-2', label: 'Jasper', url: 'https://jasper.ai', logo: 'sparkles' },
        ]
      },
      {
        id: '3',
        name: 'Thiết kế',
        items: [
          { id: '3-1', label: 'Figma', url: 'https://figma.com', logo: 'figma' },
          { id: '3-2', label: 'Canva', url: 'https://canva.com', logo: 'palette' },
        ]
      }
    ];
  });

  const [expandedCatIds, setExpandedCatIds] = useState<Set<string>>(new Set(['1', '2', '3']));

  // Countdown state
  const [countdownEvent, setCountdownEvent] = useState<CountdownEvent>(() => {
    const saved = localStorage.getItem('dash_countdown');
    if (saved) return JSON.parse(saved);
    const future = new Date();
    future.setMonth(future.getMonth() + 1);
    return { name: 'Ra mắt sản phẩm V2.0', targetDate: future.toISOString() };
  });

  // Modal states
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  
  const [targetCatId, setTargetCatId] = useState<string | null>(null);
  const [isEditingItem, setIsEditingItem] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  
  const [isEditingTask, setIsEditingTask] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);

  // Form states
  const [newCatName, setNewCatName] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [newItemUrl, setNewItemUrl] = useState('');
  const [newItemLogo, setNewItemLogo] = useState('');
  const [tempEventName, setTempEventName] = useState(countdownEvent.name);
  const [tempEventDate, setTempEventDate] = useState(countdownEvent.targetDate.split('T')[0]);
  const [tempEventTime, setTempEventTime] = useState(countdownEvent.targetDate.split('T')[1].substring(0, 5));

  // Task Form states
  const [taskText, setTaskText] = useState('');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('urgent-important');
  const [taskDeadline, setTaskDeadline] = useState('');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('dash_notes', notes);
    localStorage.setItem('dash_todo_title', todoTitle);
  }, [notes, todoTitle]);

  useEffect(() => {
    localStorage.setItem('dash_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('dash_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('dash_countdown', JSON.stringify(countdownEvent));
  }, [countdownEvent]);

  // Filtering Logic
  const filteredTasks = useMemo(() => {
    return tasks.filter(t => {
      const statusMatch = 
        statusFilter === 'all' ? true :
        statusFilter === 'completed' ? t.completed : !t.completed;
      
      const priorityMatch = 
        priorityFilter === 'all' ? true : t.priority === priorityFilter;
      
      return statusMatch && priorityMatch;
    });
  }, [tasks, statusFilter, priorityFilter]);

  const toggleCategory = (id: string) => {
    setExpandedCatIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleAddCategory = () => {
    if (!newCatName) return;
    const newId = Date.now().toString();
    const newCat: DashboardCategory = {
      id: newId,
      name: newCatName,
      items: []
    };
    setCategories([...categories, newCat]);
    setExpandedCatIds(prev => new Set(prev).add(newId));
    setNewCatName('');
    setIsCatModalOpen(false);
  };

  const handleDeleteCategory = (catId: string) => {
    setCategories(categories.filter(c => c.id !== catId));
  };

  const openEditItemModal = (catId: string, item: DashboardItem) => {
    setTargetCatId(catId);
    setEditingItemId(item.id);
    setNewItemName(item.label);
    setNewItemUrl(item.url);
    setNewItemLogo(item.logo);
    setIsEditingItem(true);
    setIsItemModalOpen(true);
  };

  const handleAddItem = () => {
    if (!newItemName || !newItemUrl || !targetCatId) return;
    
    if (isEditingItem && editingItemId) {
      setCategories(categories.map(cat => ({
        ...cat,
        items: cat.items.map(item => 
          item.id === editingItemId 
            ? { ...item, label: newItemName, url: newItemUrl, logo: newItemLogo || 'layoutgrid' }
            : item
        )
      })));
    } else {
      const newItem: DashboardItem = {
        id: Date.now().toString(),
        label: newItemName,
        url: newItemUrl,
        logo: newItemLogo || 'layoutgrid'
      };
      setCategories(categories.map(cat => 
        cat.id === targetCatId ? { ...cat, items: [...cat.items, newItem] } : cat
      ));
    }

    closeItemModal();
  };

  const handleDeleteItem = (catId: string, itemId: string) => {
    setCategories(categories.map(cat => {
      if (cat.id === catId) {
        return { ...cat, items: cat.items.filter(i => i.id !== itemId) };
      }
      return cat;
    }));
  };

  const closeItemModal = () => {
    setNewItemName('');
    setNewItemUrl('');
    setNewItemLogo('');
    setIsItemModalOpen(false);
    setTargetCatId(null);
    setIsEditingItem(false);
    setEditingItemId(null);
  };

  const handleSaveEvent = () => {
    const newTarget = new Date(`${tempEventDate}T${tempEventTime}:00`);
    setCountdownEvent({
      name: tempEventName,
      targetDate: newTarget.toISOString()
    });
    setIsEventModalOpen(false);
  };

  const openAddTaskModal = () => {
    setTaskText('');
    setTaskPriority('urgent-important');
    setTaskDeadline('');
    setIsEditingTask(false);
    setIsTaskModalOpen(true);
  };

  const openEditTaskModal = (task: Task) => {
    setTaskText(task.text);
    setTaskPriority(task.priority);
    setTaskDeadline(task.deadline || '');
    setEditingTaskId(task.id);
    setIsEditingTask(true);
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = () => {
    if (!taskText) return;

    if (isEditingTask && editingTaskId) {
      setTasks(tasks.map(t => 
        t.id === editingTaskId 
          ? { ...t, text: taskText, priority: taskPriority, deadline: taskDeadline } 
          : t
      ));
    } else {
      const newTask: Task = {
        id: Date.now().toString(),
        text: taskText,
        completed: false,
        priority: taskPriority,
        deadline: taskDeadline
      };
      setTasks([...tasks, newTask]);
    }
    setIsTaskModalOpen(false);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewItemLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    alert(`Đã sao chép: ${label}`);
  };

  const getPriorityLabel = (p: TaskPriority) => {
    switch (p) {
      case 'urgent-important': return 'Gấp, Quan trọng';
      case 'urgent-not-important': return 'Gấp, Không quan trọng';
      case 'not-urgent-important': return 'Không gấp, Quan trọng';
      case 'not-urgent-not-important': return 'Không gấp, Không quan trọng';
    }
  };

  const getPriorityColor = (p: TaskPriority) => {
    switch (p) {
      case 'urgent-important': return 'bg-rose-500';
      case 'urgent-not-important': return 'bg-yellow-400';
      case 'not-urgent-important': return 'bg-amber-500';
      case 'not-urgent-not-important': return 'bg-slate-500';
    }
  };

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'meta': return <MetaIcon className="w-7 h-7" />;
      case 'barchart': return <BarChart3 className="w-5 h-5 text-orange-400" />;
      case 'chatgpt': return <MessageSquare className="w-5 h-5 text-emerald-400" />;
      case 'sparkles': return <Sparkles className="w-5 h-5 text-purple-400" />;
      case 'figma': return <Figma className="w-5 h-5 text-pink-400" />;
      case 'palette': return <Palette className="w-5 h-5 text-cyan-400" />;
      case 'layoutgrid': return <LayoutGrid className="w-5 h-5 text-blue-400" />;
      default: return iconName.startsWith('data:image') ? <img src={iconName} className="w-full h-full object-contain rounded" alt="logo" /> : <LayoutGrid className="w-5 h-5 text-blue-400" />;
    }
  };

  const timeLeft = useMemo(() => {
    const target = new Date(countdownEvent.targetDate).getTime();
    const now = currentTime.getTime();
    const diff = target - now;

    if (diff <= 0) return { months: 0, days: 0, hours: 0, mins: 0, secs: 0 };

    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);

    return {
      months: months,
      days: days % 30,
      hours: hours % 24,
      mins: minutes % 60,
      secs: seconds % 60
    };
  }, [countdownEvent, currentTime]);

  return (
    <div className="min-h-screen p-6 bg-[#0a0f14] flex flex-col gap-6 overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <LayoutGrid className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">Bảng Điều Khiển</h1>
        </div>

        <div className="flex-1 max-w-md mx-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input 
              type="text" 
              placeholder="Tìm kiếm..." 
              className="w-full bg-[#121920] border border-[#1e262f] rounded-xl pl-10 pr-4 py-2 text-sm text-gray-300 focus:outline-none focus:border-blue-500/50"
            />
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right">
            <div className="text-sm font-medium text-gray-200">
              {currentTime.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'short' })}
            </div>
            <div className="text-xs text-gray-500">{currentTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 text-gray-400 hover:text-white transition-colors"><Bell className="w-5 h-5" /></button>
            <button className="p-2 text-gray-400 hover:text-white transition-colors"><Settings className="w-5 h-5" /></button>
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-orange-400 to-rose-400 border-2 border-[#1e262f] overflow-hidden">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Profile" />
            </div>
          </div>
        </div>
      </header>

      <main className="dashboard-grid">
        {/* Column 1: Bệ phóng (Launchpad) */}
        <section className="flex flex-col gap-4 overflow-y-auto pr-1">
          <div className="flex items-center justify-between px-1 mb-2">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-200">Bệ phóng</h2>
              <Rocket className="w-4 h-4 text-gray-500" />
            </div>
            <button 
              onClick={() => setIsCatModalOpen(true)}
              className="p-1.5 hover:bg-[#121920] rounded-lg text-gray-500 hover:text-blue-400 transition-all"
              title="Thêm mục lớn"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {categories.map(category => {
              const isExpanded = expandedCatIds.has(category.id);
              return (
                <div key={category.id} className="group/cat">
                  <div 
                    onClick={() => toggleCategory(category.id)}
                    className={`flex items-center justify-between p-2.5 -mx-1 rounded-xl cursor-pointer transition-all ${isExpanded ? 'bg-blue-600/5' : 'hover:bg-[#121920]'}`}
                  >
                    <div className="flex items-center gap-2">
                      <ChevronRight className={`w-3.5 h-3.5 text-gray-500 transition-transform duration-300 ${isExpanded ? 'rotate-90 text-blue-400' : ''}`} />
                      <span className={`text-[10px] font-bold uppercase tracking-widest block transition-colors ${isExpanded ? 'text-gray-200' : 'text-gray-500 group-hover/cat:text-gray-400'}`}>
                        {category.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover/cat:opacity-100 transition-all">
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          setTargetCatId(category.id); 
                          setIsItemModalOpen(true); 
                        }}
                        className="p-1 hover:bg-[#1e262f] rounded text-emerald-400 transition-all"
                        title="Thêm nhóm con"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteCategory(category.id);
                        }}
                        className="p-1 hover:bg-rose-500/20 rounded text-rose-500 transition-all"
                        title="Xóa mục lớn"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  
                  {isExpanded && (
                    <div className="grid grid-cols-2 gap-3 mt-3 animate-in fade-in slide-in-from-top-1 duration-200 px-1 pb-4">
                      {category.items.map(item => (
                        <LaunchItem 
                          key={item.id}
                          icon={getIcon(item.logo)}
                          label={item.label}
                          href={item.url}
                          onEdit={() => openEditItemModal(category.id, item)}
                          onDelete={() => handleDeleteItem(category.id, item.id)}
                        />
                      ))}
                      {category.items.length === 0 && (
                        <div className="col-span-2 text-center py-4 border border-dashed border-[#1e262f] rounded-xl text-gray-600 text-[9px] uppercase tracking-tighter">
                          Chưa có nhóm con
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Column 2: Tâm điểm (Focus Zone) */}
        <section className="flex flex-col gap-6">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-200">Tâm điểm</h2>
              <Target className="w-4 h-4 text-gray-500" />
            </div>
          </div>

          <div className="glass-card flex-1 flex flex-col p-6 overflow-hidden">
            <div className="flex items-center justify-between mb-6 gap-4">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="shrink-0">
                  {isEditingTodoTitle ? (
                    <input 
                      autoFocus
                      value={todoTitle}
                      onChange={(e) => setTodoTitle(e.target.value)}
                      onBlur={() => setIsEditingTodoTitle(false)}
                      onKeyDown={(e) => e.key === 'Enter' && setIsEditingTodoTitle(false)}
                      className="bg-[#0a0f14] border border-blue-500/50 rounded px-2 py-1 text-md font-bold text-white outline-none"
                    />
                  ) : (
                    <h3 
                      onClick={() => setIsEditingTodoTitle(true)}
                      className="text-md font-bold text-white cursor-pointer hover:text-blue-400 transition-colors whitespace-nowrap"
                    >
                      {todoTitle}
                    </h3>
                  )}
                </div>

                {/* Filters UI - Right of Title */}
                <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide no-scrollbar">
                  <div className="flex bg-[#121920] rounded-lg p-0.5 border border-[#1e262f] shrink-0">
                    <button 
                      onClick={() => setStatusFilter('all')}
                      className={`px-2.5 py-1 text-[9px] font-bold rounded-md transition-all ${statusFilter === 'all' ? 'bg-blue-600 text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      Tất cả
                    </button>
                    <button 
                      onClick={() => setStatusFilter('active')}
                      className={`px-2.5 py-1 text-[9px] font-bold rounded-md transition-all ${statusFilter === 'active' ? 'bg-amber-600/20 text-amber-400' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      Đang làm
                    </button>
                    <button 
                      onClick={() => setStatusFilter('completed')}
                      className={`px-2.5 py-1 text-[9px] font-bold rounded-md transition-all ${statusFilter === 'completed' ? 'bg-emerald-600/20 text-emerald-400' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      Đã xong
                    </button>
                  </div>
                  
                  <div className="relative group shrink-0">
                    <select 
                      value={priorityFilter}
                      onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'all')}
                      className="bg-[#121920] border border-[#1e262f] rounded-lg px-2 py-1 text-[9px] font-bold text-gray-400 focus:outline-none focus:border-blue-500 appearance-none pr-5"
                    >
                      <option value="all">Mọi ưu tiên</option>
                      <option value="urgent-important">🔥 Gấp, Quan trọng</option>
                      <option value="urgent-not-important">⚡ Gấp, KQT</option>
                      <option value="not-urgent-important">⭐ Không gấp, QT</option>
                      <option value="not-urgent-not-important">☕ Không gấp, KQT</option>
                    </select>
                    <ChevronRight className="absolute right-1.5 top-1/2 -translate-y-1/2 w-2.5 h-2.5 text-gray-600 rotate-90 pointer-events-none" />
                  </div>
                </div>
              </div>
              
              <button 
                onClick={openAddTaskModal}
                className="p-1.5 bg-blue-600/20 text-blue-400 rounded-lg hover:bg-blue-600/30 transition-all shrink-0"
              >
                <Plus className="w-5 h-5"/>
              </button>
            </div>

            {/* Tasks Container - Max 4 items roughly, scrollable */}
            <div className="space-y-3 overflow-y-auto pr-2 flex-1 max-h-[360px] custom-scrollbar">
              {filteredTasks.map(task => (
                <div 
                  key={task.id} 
                  className={`group/task relative flex items-start gap-4 p-4 rounded-xl border border-transparent transition-all ${task.completed ? 'opacity-50' : 'hover:border-[#1e262f] hover:bg-[#161d25]'}`}
                >
                  <div 
                    onClick={() => toggleTask(task.id)}
                    className={`mt-1 cursor-pointer transition-colors ${task.completed ? 'text-blue-500' : 'text-gray-600 hover:text-gray-400'}`}
                  >
                    {task.completed ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                  </div>
                  <div className="flex-1 min-w-0" onClick={() => toggleTask(task.id)}>
                    <p className={`text-sm font-medium leading-tight ${task.completed ? 'line-through text-gray-600' : 'text-gray-200'}`}>
                      {task.text}
                    </p>
                    <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${getPriorityColor(task.priority)}`} />
                        <span className="text-[10px] text-gray-500 font-bold uppercase">{getPriorityLabel(task.priority)}</span>
                      </div>
                      {task.deadline && (
                        <div className="flex items-center gap-1.5 text-gray-600">
                          <Clock className="w-3 h-3" />
                          <span className="text-[10px] font-medium">{new Date(task.deadline).toLocaleDateString('vi-VN')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 opacity-0 group-hover/task:opacity-100 transition-all shrink-0">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditTaskModal(task);
                      }}
                      className="p-1.5 bg-[#1e262f] text-gray-500 hover:text-blue-400 rounded-lg transition-all"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTask(task.id);
                      }}
                      className="p-1.5 bg-[#1e262f] text-gray-500 hover:text-rose-500 rounded-lg transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {filteredTasks.length === 0 && (
                <div className="text-center py-12 flex flex-col items-center gap-3">
                  <Filter className="w-10 h-10 text-gray-700" />
                  <p className="text-gray-600 italic text-sm">Không tìm thấy công việc phù hợp.</p>
                </div>
              )}
            </div>

            <div className="mt-auto pt-8">
              <div className="glass-card p-6 border-blue-500/20 bg-gradient-to-b from-blue-500/10 to-transparent group relative">
                <button 
                  onClick={() => setIsEventModalOpen(true)}
                  className="absolute top-4 right-4 p-2 bg-blue-600/20 hover:bg-blue-600/30 rounded-full text-blue-300 opacity-0 group-hover:opacity-100 transition-all shadow-lg border border-blue-500/30"
                  title="Chỉnh sửa sự kiện"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                
                <div className="flex flex-col mb-6">
                  <h4 className="text-2xl font-black text-white tracking-tight text-center uppercase mb-1">{countdownEvent.name}</h4>
                  <div className="w-12 h-1 bg-blue-500 rounded-full mx-auto" />
                </div>

                <div className="grid grid-cols-5 gap-3">
                  <TimerBox value={timeLeft.months.toString().padStart(2, '0')} label="THÁNG" />
                  <TimerBox value={timeLeft.days.toString().padStart(2, '0')} label="NGÀY" />
                  <TimerBox value={timeLeft.hours.toString().padStart(2, '0')} label="GIỜ" />
                  <TimerBox value={timeLeft.mins.toString().padStart(2, '0')} label="PHÚT" />
                  <TimerBox value={timeLeft.secs.toString().padStart(2, '0')} label="GIÂY" isSeconds />
                </div>

                <div className="relative h-2.5 w-full bg-[#1e262f] rounded-full overflow-hidden mt-8 shadow-inner">
                  <div className="absolute inset-0 h-full bg-blue-500 progress-glow w-[85%] transition-all duration-1000 ease-out" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Column 3: Tiện ích (Utility) */}
        <section className="flex flex-col gap-6">
          <div className="flex items-center gap-2 px-1">
            <h2 className="text-lg font-bold text-gray-200">Tiện ích nhanh</h2>
            <Wrench className="w-4 h-4 text-gray-500" />
          </div>

          <div className="glass-card flex-[0.4] flex flex-col p-5 overflow-hidden">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Ghi chú nhanh</span>
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                <div className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
              </div>
            </div>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="// Nhập ý tưởng..."
              className="flex-1 bg-transparent text-sm text-gray-400 font-mono resize-none focus:outline-none scrollbar-hide"
            />
          </div>

          <div className="flex-1 flex flex-col gap-4 overflow-hidden">
             <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-1">Kho sao chép</span>
             <div className="space-y-3 overflow-y-auto pr-1">
                <CopyCard 
                  icon={<Video className="w-5 h-5 text-indigo-400" />} 
                  label="ID Zoom Cá Nhân" 
                  value="392 102 9934" 
                  onCopy={() => copyToClipboard("392 102 9934", "ID Zoom")}
                />
                <CopyCard 
                  icon={<Calendar className="w-5 h-5 text-orange-400" />} 
                  label="Liên kết Calendly" 
                  value="calendly.com/user/meet" 
                  onCopy={() => copyToClipboard("https://calendly.com/user/meet", "Calendly Link")}
                />
             </div>
          </div>
        </section>
      </main>

      {/* MODAL: Sửa Sự Kiện */}
      {isEventModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="glass-card w-full max-w-sm p-6 shadow-2xl animate-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white">Chỉnh sửa sự kiện</h3>
              <button onClick={() => setIsEventModalOpen(false)} className="p-1 hover:bg-[#1e262f] rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Tên sự kiện</label>
                <input 
                  type="text" 
                  value={tempEventName}
                  onChange={e => setTempEventName(e.target.value)}
                  className="w-full bg-[#0a0f14] border border-[#1e262f] rounded-xl p-3 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Ngày đích</label>
                  <input 
                    type="date" 
                    value={tempEventDate}
                    onChange={e => setTempEventDate(e.target.value)}
                    className="w-full bg-[#0a0f14] border border-[#1e262f] rounded-xl p-3 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Giờ đích</label>
                  <input 
                    type="time" 
                    value={tempEventTime}
                    onChange={e => setTempEventTime(e.target.value)}
                    className="w-full bg-[#0a0f14] border border-[#1e262f] rounded-xl p-3 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <button 
                onClick={handleSaveEvent}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg"
              >
                Lưu thay đổi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Thêm/Sửa Task */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="glass-card w-full max-w-sm p-6 shadow-2xl animate-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white">{isEditingTask ? 'Sửa công việc' : 'Thêm công việc'}</h3>
              <button onClick={() => setIsTaskModalOpen(false)} className="p-1 hover:bg-[#1e262f] rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="space-y-5">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Công việc</label>
                <textarea 
                  value={taskText}
                  onChange={e => setTaskText(e.target.value)}
                  placeholder="Nhập nội dung công việc..."
                  rows={2}
                  className="w-full bg-[#0a0f14] border border-[#1e262f] rounded-xl p-3 text-sm text-gray-200 focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Mức độ ưu tiên</label>
                <div className="relative">
                   <select 
                    value={taskPriority}
                    onChange={e => setTaskPriority(e.target.value as TaskPriority)}
                    className="w-full bg-[#0a0f14] border border-[#1e262f] rounded-xl p-3 text-sm text-gray-200 focus:outline-none focus:border-blue-500 appearance-none"
                  >
                    <option value="urgent-important">🔥 Gấp, Quan trọng</option>
                    <option value="urgent-not-important">⚡ Gấp, Không quan trọng</option>
                    <option value="not-urgent-important">⭐ Không gấp, Quan trọng</option>
                    <option value="not-urgent-not-important">☕ Không gấp, Không quan trọng</option>
                  </select>
                  <ChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 rotate-90 pointer-events-none" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Deadline</label>
                <div className="relative">
                  <input 
                    type="date" 
                    value={taskDeadline}
                    onChange={e => setTaskDeadline(e.target.value)}
                    className="w-full bg-[#0a0f14] border border-[#1e262f] rounded-xl p-3 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
                  />
                  <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                </div>
              </div>
              <button 
                onClick={handleSaveTask}
                className={`w-full ${isEditingTask ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-blue-600 hover:bg-blue-700'} text-white font-bold py-3 rounded-xl transition-all shadow-lg`}
              >
                {isEditingTask ? 'Cập nhật công việc' : 'Thêm vào danh sách'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Thêm Mục Lớn */}
      {isCatModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="glass-card w-full max-w-sm p-6 shadow-2xl animate-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white">Thêm mục lớn mới</h3>
              <button onClick={() => setIsCatModalOpen(false)} className="p-1 hover:bg-[#1e262f] rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Tên mục</label>
                <input 
                  type="text" 
                  value={newCatName}
                  onChange={e => setNewCatName(e.target.value)}
                  placeholder="VD: Marketing, Social..."
                  className="w-full bg-[#0a0f14] border border-[#1e262f] rounded-xl p-3 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <button 
                onClick={handleAddCategory}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg"
              >
                Tạo mục lớn
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Thêm/Sửa Nhóm con */}
      {isItemModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
          <div className="glass-card w-full max-w-sm p-6 shadow-2xl animate-in zoom-in duration-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white">{isEditingItem ? 'Sửa nhóm' : 'Thêm nhóm mới'}</h3>
              <button onClick={closeItemModal} className="p-1 hover:bg-[#1e262f] rounded-lg transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Tên nhóm</label>
                <input 
                  type="text" 
                  value={newItemName}
                  onChange={e => setNewItemName(e.target.value)}
                  placeholder="VD: Quản lý QC"
                  className="w-full bg-[#0a0f14] border border-[#1e262f] rounded-xl p-3 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">URL</label>
                <input 
                  type="text" 
                  value={newItemUrl}
                  onChange={e => setNewItemUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-[#0a0f14] border border-[#1e262f] rounded-xl p-3 text-sm text-gray-200 focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Logo</label>
                <div className="flex gap-4 items-center">
                  <label className="flex-1 cursor-pointer">
                    <div className="w-full h-24 border border-dashed border-[#1e262f] rounded-xl flex flex-col items-center justify-center gap-2 text-gray-500 hover:bg-[#161d25] transition-all overflow-hidden">
                      {newItemLogo && newItemLogo.startsWith('data:image') ? (
                        <img src={newItemLogo} className="w-full h-full object-contain p-2" alt="Preview" />
                      ) : newItemLogo ? (
                         <div className="w-full h-full flex items-center justify-center p-2">
                           {getIcon(newItemLogo)}
                         </div>
                      ) : (
                        <>
                          <Upload className="w-6 h-6" />
                          <span className="text-[10px]">Tải ảnh lên</span>
                        </>
                      )}
                    </div>
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                  </label>
                  {newItemLogo && (
                    <button 
                      onClick={() => setNewItemLogo('')}
                      className="p-2 bg-rose-500/20 text-rose-500 rounded-lg"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
              <button 
                onClick={handleAddItem}
                className={`w-full ${isEditingItem ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-emerald-600 hover:bg-emerald-700'} text-white font-bold py-3 rounded-xl transition-all shadow-lg`}
              >
                {isEditingItem ? 'Cập nhật' : 'Thêm ứng dụng'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

interface LaunchItemProps {
  icon: React.ReactNode;
  label: string;
  className?: string;
  href?: string;
  onEdit: () => void;
  onDelete: () => void;
}

const LaunchItem: React.FC<LaunchItemProps> = ({ icon, label, className, href, onEdit, onDelete }) => {
  const Component = href ? 'a' : 'button';
  
  return (
    <div className={`relative group/item ${className}`}>
      <Component 
        href={href}
        target={href ? "_blank" : undefined}
        rel={href ? "noopener noreferrer" : undefined}
        className="glass-card flex flex-col items-center justify-center p-5 gap-3 hover:bg-[#161d25] group transition-all text-center min-h-[110px] w-full"
      >
        <div className="w-11 h-11 bg-[#1e262f] rounded-xl group-hover:scale-110 transition-transform flex items-center justify-center overflow-hidden p-2 text-blue-400">
          {icon}
        </div>
        <span className="text-[11px] font-medium text-gray-400 group-hover:text-white transition-colors leading-tight">{label}</span>
      </Component>
      
      <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover/item:opacity-100 transition-all z-10">
        <button 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onEdit();
          }}
          className="p-1 bg-[#0a0f14]/80 backdrop-blur rounded border border-[#1e262f] text-gray-500 hover:text-indigo-400 shadow-lg"
        >
          <Pencil className="w-3 h-3" />
        </button>
        <button 
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onDelete();
          }}
          className="p-1 bg-[#0a0f14]/80 backdrop-blur rounded border border-[#1e262f] text-gray-500 hover:text-rose-500 shadow-lg"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

const TimerBox: React.FC<{ value: string, label: string, isSeconds?: boolean }> = ({ value, label, isSeconds }) => (
  <div className="flex flex-col items-center gap-1.5 flex-1">
    <div className={`w-full bg-[#0a0f14] border border-[#1e262f] rounded-xl py-4 shadow-2xl flex items-center justify-center overflow-hidden relative group/timer ${isSeconds ? 'ring-1 ring-blue-500/20' : ''}`}>
      <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/5 to-transparent opacity-0 group-hover/timer:opacity-100 transition-opacity" />
      <span className={`text-2xl md:text-3xl font-mono font-black text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] z-10 ${isSeconds ? 'text-blue-400 animate-pulse' : ''}`}>
        {value}
      </span>
    </div>
    <span className={`text-[9px] font-black tracking-[0.1em] uppercase z-10 ${isSeconds ? 'text-blue-400' : 'text-gray-500'}`}>
      {label}
    </span>
  </div>
);

const CopyCard: React.FC<{ icon: React.ReactNode, label: string, value: string, onCopy: () => void }> = ({ icon, label, value, onCopy }) => {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      onClick={handleCopy}
      className="glass-card flex items-center gap-4 p-4 hover:bg-[#161d25] cursor-pointer group transition-all"
    >
      <div className="p-2.5 bg-[#1e262f] rounded-lg">
        {icon}
      </div>
      <div className="flex-1 overflow-hidden">
        <p className="text-xs font-bold text-white mb-0.5">{label}</p>
        <p className="text-[10px] text-gray-500 truncate">{value}</p>
      </div>
      <div className={`p-1.5 rounded-lg transition-colors ${copied ? 'bg-emerald-500/20 text-emerald-400' : 'text-gray-600 group-hover:bg-gray-700/50 group-hover:text-gray-300'}`}>
        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      </div>
    </div>
  );
};

export default App;
