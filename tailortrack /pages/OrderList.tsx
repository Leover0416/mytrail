import React, { useState } from 'react';
import { Order, OrderStatus } from '../types';
import { Search, Trash2, Calendar, Tag } from 'lucide-react';

interface OrderListProps {
  orders: Order[];
  onDelete: (id: string) => void;
  onUpdateStatus: (id: string, status: OrderStatus) => void;
}

export const OrderList: React.FC<OrderListProps> = ({ orders, onDelete, onUpdateStatus }) => {
  const [filter, setFilter] = useState<'ALL' | OrderStatus>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOrders = orders
    .filter(o => filter === 'ALL' || o.status === filter)
    .filter(o => 
      o.customerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      o.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (o.aiDescription && o.aiDescription.toLowerCase().includes(searchTerm.toLowerCase()))
    )
    .sort((a, b) => b.createdAt - a.createdAt);

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return 'bg-gray-100 text-gray-600';
      case OrderStatus.PROCESSING: return 'bg-amber-100 text-amber-700';
      case OrderStatus.COMPLETED: return 'bg-green-100 text-green-700';
    }
  };

  const getPlatformColor = (platform: string) => {
      if (platform === '闲鱼') return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      if (platform === '微信') return 'bg-green-50 text-green-700 border-green-200';
      return 'bg-gray-100 text-gray-600 border-gray-200';
  };

  return (
    <div className="p-4 pb-24 min-h-screen">
      <div className="sticky top-16 bg-gray-50 z-30 pb-4">
        <div className="flex gap-2 mb-4">
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input 
                    type="text" 
                    placeholder="搜索备注、顾客..." 
                    className="w-full pl-10 pr-4 py-2 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            <button 
                onClick={() => setFilter('ALL')}
                className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${filter === 'ALL' ? 'bg-brand-600 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}
            >
                全部
            </button>
            <button 
                onClick={() => setFilter(OrderStatus.PENDING)}
                className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${filter === OrderStatus.PENDING ? 'bg-gray-600 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}
            >
                待处理
            </button>
            <button 
                onClick={() => setFilter(OrderStatus.PROCESSING)}
                className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${filter === OrderStatus.PROCESSING ? 'bg-amber-500 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}
            >
                修改中
            </button>
            <button 
                onClick={() => setFilter(OrderStatus.COMPLETED)}
                className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${filter === OrderStatus.COMPLETED ? 'bg-green-600 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}
            >
                已完成
            </button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredOrders.length === 0 && (
            <div className="text-center text-gray-400 py-10">
                <p>没有找到相关订单</p>
            </div>
        )}
        {filteredOrders.map(order => (
          <div key={order.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
            <div className="flex">
                <div className="w-1/3 h-32 relative bg-gray-100">
                    <img 
                        src={order.imageUrl} 
                        alt="cloth" 
                        className="absolute inset-0 w-full h-full object-cover"
                        loading="lazy"
                    />
                     <div className="absolute top-0 left-0 bg-black/30 text-white px-2 py-0.5 text-xs rounded-br-lg backdrop-blur-sm">
                        {order.platform || '线下'}
                     </div>
                </div>
                <div className="w-2/3 p-3 flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-start mb-1">
                            <h3 className="font-semibold text-gray-900 truncate pr-2 flex-1">{order.customerName}</h3>
                            <span className="font-bold text-brand-600 flex-shrink-0">¥{order.price}</span>
                        </div>
                        
                        <p className="text-sm text-gray-500 line-clamp-2 mb-1">{order.description}</p>
                        
                        {order.aiDescription && (
                            <div className="flex items-center text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded self-start w-fit">
                                <span className="mr-1">✨</span>
                                <span className="truncate max-w-[140px]">{order.aiDescription}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            
            <div className="px-3 py-2 bg-gray-50 border-t border-gray-100 flex justify-between items-center text-xs">
                <div className="flex items-center space-x-2">
                    <span className="flex items-center text-gray-400">
                        <Calendar size={12} className="mr-1" />
                        {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                </div>
                
                <div className="flex items-center space-x-2">
                    <select 
                        value={order.status}
                        onChange={(e) => onUpdateStatus(order.id, e.target.value as OrderStatus)}
                        className={`appearance-none px-3 py-1 rounded-full text-xs font-medium border-none outline-none cursor-pointer ${getStatusColor(order.status)}`}
                    >
                        <option value={OrderStatus.PENDING}>待处理</option>
                        <option value={OrderStatus.PROCESSING}>修改中</option>
                        <option value={OrderStatus.COMPLETED}>已完成</option>
                    </select>

                    <button 
                        onClick={() => {
                           if(window.confirm('确定要删除这个订单吗？')) {
                               onDelete(order.id);
                           }
                        }}
                        className="p-1.5 text-gray-400 hover:text-red-500"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};