import React from 'react';
import { useBoard } from '../../context/BoardContext';
import { Search, Filter, Trash2, SlidersHorizontal } from 'lucide-react';

export const BoardHeader = () => {
  const {
    activeBoard,
    searchQuery,
    setSearchQuery,
    priorityFilter,
    setPriorityFilter,
    allTasks,
    deleteBoard,
  } = useBoard();

  if (!activeBoard) return null;

  const priorities = ['All', 'High', 'Medium', 'Low'];

  const handleDeleteBoard = () => {
    if (
      window.confirm(
        `Are you sure you want to archive the workspace "${activeBoard.title}"?`
      )
    ) {
      deleteBoard(activeBoard._id);
    }
  };

  return (
    <div className="bg-white border-b border-slate-200 py-4 px-4 sm:px-6 lg:px-8 shadow-sm">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Title & Stats */}
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {activeBoard.title}
            </h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
              {allTasks.length} {allTasks.length === 1 ? 'task' : 'tasks'}
            </span>
            <button
              onClick={handleDeleteBoard}
              title="Archive this board"
              className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
          {activeBoard.description && (
            <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl">
              {activeBoard.description}
            </p>
          )}
        </div>

        {/* Search & Priority Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative flex-grow sm:flex-grow-0 sm:w-60">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cards..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs sm:text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
            />
          </div>

          {/* Priority Pill Filters */}
          <div className="flex items-center bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1" />
            {priorities.map((priority) => {
              const active = priorityFilter === priority;
              return (
                <button
                  key={priority}
                  onClick={() => setPriorityFilter(priority)}
                  className={`px-2.5 py-1 rounded-md font-medium transition-all ${
                    active
                      ? 'bg-white text-slate-900 shadow-sm font-semibold'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {priority}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
