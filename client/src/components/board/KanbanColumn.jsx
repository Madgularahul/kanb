import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { TaskCard } from './TaskCard';
import { Plus, Inbox } from 'lucide-react';

const columnTheme = {
  todo: {
    accent: 'bg-slate-500',
    headerBg: 'bg-slate-100',
    titleColor: 'text-slate-700',
  },
  inprogress: {
    accent: 'bg-blue-500',
    headerBg: 'bg-blue-50/70',
    titleColor: 'text-blue-800',
  },
  done: {
    accent: 'bg-emerald-500',
    headerBg: 'bg-emerald-50/70',
    titleColor: 'text-emerald-800',
  },
};

export const KanbanColumn = ({
  column,
  tasks,
  onSelectTask,
  onDeleteTask,
  onOpenCreateTaskForColumn,
}) => {
  const theme = columnTheme[column.id] || {
    accent: 'bg-teal-500',
    headerBg: 'bg-slate-100',
    titleColor: 'text-slate-700',
  };

  // Sort tasks in column by order index
  const sortedTasks = [...tasks].sort((a, b) => a.order - b.order);

  return (
    <div className="flex flex-col w-80 sm:w-88 flex-shrink-0 bg-slate-100/80 rounded-2xl border border-slate-200/80 max-h-[calc(100vh-12rem)] shadow-sm">
      {/* Column Header */}
      <div className={`p-3.5 rounded-t-2xl border-b border-slate-200/80 flex items-center justify-between ${theme.headerBg}`}>
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${theme.accent}`} />
          <h2 className={`font-bold text-sm tracking-tight ${theme.titleColor}`}>
            {column.title}
          </h2>
          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white/80 text-slate-600 border border-slate-200">
            {sortedTasks.length}
          </span>
        </div>

        <button
          onClick={() => onOpenCreateTaskForColumn(column.id)}
          title={`Add task to ${column.title}`}
          className="p-1 rounded-md text-slate-500 hover:text-teal-700 hover:bg-white/80 transition-all"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Droppable Card Area */}
      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex-1 p-3 overflow-y-auto transition-colors duration-150 min-h-[140px] ${
              snapshot.isDraggingOver ? 'bg-teal-50/50' : ''
            }`}
          >
            {sortedTasks.length === 0 ? (
              <div className="h-32 flex flex-col items-center justify-center text-slate-400 text-xs border-2 border-dashed border-slate-200 rounded-xl m-1">
                <Inbox className="w-5 h-5 mb-1 text-slate-300" />
                <span>No tasks in this column</span>
              </div>
            ) : (
              sortedTasks.map((task, index) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  index={index}
                  onSelectTask={onSelectTask}
                  onDeleteTask={onDeleteTask}
                />
              ))
            )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>

      {/* Column Footer: Quick Add Button */}
      <div className="p-2 border-t border-slate-200/80 bg-slate-50/50 rounded-b-2xl">
        <button
          onClick={() => onOpenCreateTaskForColumn(column.id)}
          className="w-full py-2 px-3 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 hover:text-teal-700 hover:bg-white rounded-lg transition-all border border-transparent hover:border-slate-200 shadow-none hover:shadow-sm"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Card</span>
        </button>
      </div>
    </div>
  );
};
