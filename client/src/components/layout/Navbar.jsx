import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useBoard } from '../../context/BoardContext';
import {
  Kanban,
  Plus,
  LogOut,
  ChevronDown,
  Layout,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react';

export const Navbar = ({ onOpenCreateBoard, onOpenCreateTask }) => {
  const { user, logout } = useAuth();
  const { boards, activeBoard, selectBoard, notification } = useBoard();
  const [boardDropdownOpen, setBoardDropdownOpen] = useState(false);

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      {/* Toast Notification Bar */}
      {notification && (
        <div
          className={`py-2 px-4 text-xs font-medium flex items-center justify-center gap-2 transition-all ${
            notification.type === 'error'
              ? 'bg-rose-500 text-white'
              : notification.type === 'success'
              ? 'bg-emerald-600 text-white'
              : 'bg-teal-600 text-white'
          }`}
        >
          {notification.type === 'error' ? (
            <AlertCircle className="w-4 h-4" />
          ) : notification.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4" />
          ) : (
            <Info className="w-4 h-4" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand & Board Switcher */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-600 to-emerald-500 flex items-center justify-center text-white shadow-md shadow-teal-500/20">
              <Kanban className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-slate-900 tracking-tight">
                Task<span className="text-teal-600">Flow</span>
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-semibold uppercase px-1.5 py-0.5 bg-teal-50 text-teal-700 rounded border border-teal-200">
                MERN
              </span>
            </div>
          </div>

          {/* Board Selector */}
          <div className="relative">
            <button
              onClick={() => setBoardDropdownOpen(!boardDropdownOpen)}
              className="flex items-center gap-2 py-1.5 px-3 rounded-lg bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-sm font-medium transition-all"
            >
              <Layout className="w-4 h-4 text-teal-600" />
              <span className="max-w-[140px] sm:max-w-[200px] truncate">
                {activeBoard ? activeBoard.title : 'Select Board'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {boardDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setBoardDropdownOpen(false)}
                />
                <div className="absolute left-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl z-50 py-1 overflow-hidden animate-fadeIn">
                  <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                    Workspaces ({boards.length})
                  </div>
                  <div className="max-h-60 overflow-y-auto py-1">
                    {boards.map((board) => (
                      <button
                        key={board._id}
                        onClick={() => {
                          selectBoard(board._id);
                          setBoardDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2 text-sm flex items-center justify-between hover:bg-slate-50 transition-colors ${
                          activeBoard?._id === board._id
                            ? 'bg-teal-50/70 text-teal-700 font-semibold'
                            : 'text-slate-700'
                        }`}
                      >
                        <span className="truncate">{board.title}</span>
                        {activeBoard?._id === board._id && (
                          <span className="w-2 h-2 rounded-full bg-teal-600 flex-shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-slate-100 p-2">
                    <button
                      onClick={() => {
                        setBoardDropdownOpen(false);
                        onOpenCreateBoard();
                      }}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 px-3 text-xs font-medium text-teal-600 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Create New Board</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Actions: Add Task & User Menu */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenCreateTask}
            disabled={!activeBoard}
            className="flex items-center gap-1.5 py-2 px-3.5 bg-teal-600 hover:bg-teal-700 active:scale-95 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Task</span>
          </button>

          <div className="h-6 w-px bg-slate-200" />

          {/* User Profile & Logout */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-slate-800 text-white flex items-center justify-center text-xs font-bold uppercase shadow-sm">
                {user?.name ? user.name.slice(0, 2) : 'U'}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold text-slate-800 leading-tight">
                  {user?.name}
                </div>
                <div className="text-[11px] text-slate-400 leading-tight truncate max-w-[120px]">
                  {user?.email}
                </div>
              </div>
            </div>

            <button
              onClick={logout}
              title="Sign Out"
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
