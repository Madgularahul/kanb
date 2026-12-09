import React, { useState } from 'react';
import { DragDropContext } from '@hello-pangea/dnd';
import { useBoard } from '../../context/BoardContext';
import { KanbanColumn } from './KanbanColumn';
import { CreateTaskModal } from './CreateTaskModal';
import { TaskDetailModal } from './TaskDetailModal';
import { Loader2, Plus, Sparkles } from 'lucide-react';

export const KanbanBoard = ({
  createTaskModalOpen,
  setCreateTaskModalOpen,
  onOpenCreateBoard,
}) => {
  const { activeBoard, tasks, loadingActiveBoard, handleDragEnd, deleteTask } =
    useBoard();

  const [selectedTask, setSelectedTask] = useState(null);
  const [columnForNewTask, setColumnForNewTask] = useState('todo');

  if (loadingActiveBoard) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-500">
        <Loader2 className="w-8 h-8 animate-spin text-teal-600 mb-3" />
        <p className="text-sm font-medium">Loading workspace cards...</p>
      </div>
    );
  }

  if (!activeBoard) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
        <div className="w-16 h-16 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
          <Sparkles className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">No Workspace Selected</h2>
        <p className="text-sm text-slate-500 max-w-sm mb-6">
          Create your first board to start tracking and organizing your project cards.
        </p>
        <button
          onClick={onOpenCreateBoard}
          className="py-2.5 px-5 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-lg shadow-sm hover:shadow-md transition-all flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Create Workspace</span>
        </button>
      </div>
    );
  }

  const handleOpenCreateForColumn = (columnId) => {
    setColumnForNewTask(columnId);
    setCreateTaskModalOpen(true);
  };

  const columns = activeBoard.columns || [
    { id: 'todo', title: 'To Do', order: 0 },
    { id: 'inprogress', title: 'In Progress', order: 1 },
    { id: 'done', title: 'Done', order: 2 },
  ];

  return (
    <div className="flex-1 overflow-x-auto p-4 sm:p-6 lg:p-8">
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex items-start gap-6 pb-6 min-w-max">
          {columns.map((column) => {
            const columnTasks = tasks.filter((t) => t.columnId === column.id);
            return (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={columnTasks}
                onSelectTask={(task) => setSelectedTask(task)}
                onDeleteTask={deleteTask}
                onOpenCreateTaskForColumn={handleOpenCreateForColumn}
              />
            );
          })}
        </div>
      </DragDropContext>

      {/* Create Task Modal */}
      {createTaskModalOpen && (
        <CreateTaskModal
          initialColumnId={columnForNewTask}
          columns={columns}
          onClose={() => setCreateTaskModalOpen(false)}
        />
      )}

      {/* Task Detail & Edit Modal */}
      {selectedTask && (
        <TaskDetailModal
          task={selectedTask}
          columns={columns}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
};
