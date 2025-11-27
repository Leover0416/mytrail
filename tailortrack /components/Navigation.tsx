import React from 'react';
import { LayoutDashboard, PlusCircle, List, Scissors } from 'lucide-react';
import { AppTab } from '../types';

interface NavigationProps {
  currentTab: AppTab;
  onTabChange: (tab: AppTab) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ currentTab, onTabChange }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe z-50 shadow-lg">
      <div className="flex justify-around items-center h-16">
        <button
          onClick={() => onTabChange(AppTab.DASHBOARD)}
          className={`flex flex-col items-center justify-center w-full h-full ${
            currentTab === AppTab.DASHBOARD ? 'text-brand-600' : 'text-gray-400'
          }`}
        >
          <LayoutDashboard size={24} />
          <span className="text-xs mt-1">概览</span>
        </button>

        <button
          onClick={() => onTabChange(AppTab.ADD)}
          className="relative -top-5 bg-brand-600 rounded-full p-4 shadow-lg text-white border-4 border-gray-50 hover:bg-brand-500 transition-colors"
        >
          <PlusCircle size={32} />
        </button>

        <button
          onClick={() => onTabChange(AppTab.LIST)}
          className={`flex flex-col items-center justify-center w-full h-full ${
            currentTab === AppTab.LIST ? 'text-brand-600' : 'text-gray-400'
          }`}
        >
          <List size={24} />
          <span className="text-xs mt-1">订单</span>
        </button>
      </div>
    </div>
  );
};

export const Header: React.FC = () => (
  <header className="bg-white shadow-sm sticky top-0 z-40 px-4 py-3 flex items-center justify-between">
    <div className="flex items-center space-x-2 text-brand-600 font-bold text-xl">
      <Scissors size={24} />
      <span>TailorTrack</span>
    </div>
    <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
      本地存储版
    </div>
  </header>
);
