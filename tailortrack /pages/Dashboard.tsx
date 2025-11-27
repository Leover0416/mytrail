import React, { useMemo, useRef } from 'react';
import { Order, OrderStatus } from '../types';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Wallet, CheckCircle, Clock, Download, Upload, AlertTriangle } from 'lucide-react';
import { importOrders, getAllOrders } from '../services/db';

interface DashboardProps {
  orders: Order[];
}

export const Dashboard: React.FC<DashboardProps> = ({ orders }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + o.price, 0);
    const pending = orders.filter(o => o.status === OrderStatus.PENDING).length;
    const processing = orders.filter(o => o.status === OrderStatus.PROCESSING).length;
    const completed = orders.filter(o => o.status === OrderStatus.COMPLETED).length;

    // Group by last 7 days
    const last7Days = new Array(7).fill(0).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' });
      
      const dayOrders = orders.filter(o => {
        const orderDate = new Date(o.createdAt);
        return orderDate.getDate() === d.getDate() && orderDate.getMonth() === d.getMonth();
      });

      const revenue = dayOrders.reduce((sum, o) => sum + o.price, 0);
      return { name: dateStr, revenue, originalDate: d };
    }).reverse();

    return { totalRevenue, pending, processing, completed, last7Days };
  }, [orders]);

  const handleExport = () => {
    const dataStr = JSON.stringify(orders, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tailor-track-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!window.confirm("导入备份将覆盖或合并现有相同ID的订单。确定继续吗？")) {
        e.target.value = '';
        return;
    }

    try {
      const text = await file.text();
      const importedOrders = JSON.parse(text) as Order[];
      if (!Array.isArray(importedOrders)) throw new Error("Invalid format");
      
      await importOrders(importedOrders);
      alert(`成功导入 ${importedOrders.length} 个订单！请刷新页面查看。`);
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert("导入失败：文件格式错误");
    }
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      <h2 className="text-2xl font-bold text-gray-800">经营概览</h2>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 bg-gradient-to-r from-brand-500 to-brand-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex items-center space-x-2 opacity-80 mb-2">
            <Wallet size={20} />
            <span className="text-sm">总收入 (元)</span>
          </div>
          <div className="text-4xl font-bold">¥{stats.totalRevenue.toFixed(2)}</div>
          <div className="mt-4 text-sm opacity-90">
             总接单数: {orders.length}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-center items-center">
            <Clock className="text-amber-500 mb-2" />
            <span className="text-2xl font-bold text-gray-800">{stats.processing}</span>
            <span className="text-xs text-gray-500">修改中</span>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-center items-center">
            <CheckCircle className="text-green-500 mb-2" />
            <span className="text-2xl font-bold text-gray-800">{stats.completed}</span>
            <span className="text-xs text-gray-500">已完成</span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold mb-4 text-gray-700">近七日收入</h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.last7Days}>
              <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                cursor={{fill: '#f0f9ff'}}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Bar dataKey="revenue" radius={[4, 4, 0, 0]}>
                 {stats.last7Days.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill="#0ea5e9" />
                  ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Data Management Section */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 text-gray-700 flex items-center">
              <AlertTriangle className="mr-2 text-amber-500" size={20} />
              数据备份与管理
          </h3>
          <p className="text-xs text-gray-500 mb-4">
              由于数据存储在您的手机本地，建议定期备份，防止丢失。
          </p>
          <div className="flex space-x-3">
              <button 
                onClick={handleExport}
                className="flex-1 flex items-center justify-center space-x-2 bg-gray-100 text-gray-700 py-3 rounded-lg hover:bg-gray-200 transition-colors"
              >
                  <Download size={18} />
                  <span>导出备份</span>
              </button>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 flex items-center justify-center space-x-2 bg-gray-100 text-gray-700 py-3 rounded-lg hover:bg-gray-200 transition-colors"
              >
                  <Upload size={18} />
                  <span>恢复数据</span>
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImport} 
                accept=".json" 
                className="hidden" 
              />
          </div>
      </div>
    </div>
  );
};