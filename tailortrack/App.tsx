import React, { useState, useEffect } from 'react';
import { Navigation, Header } from './components/Navigation';
import { Dashboard } from './pages/Dashboard';
import { NewOrder } from './pages/NewOrder';
import { OrderList } from './pages/OrderList';
import { AppTab, Order, OrderStatus } from './types';
import { getAllOrders, deleteOrder, updateOrder } from './services/db';

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<AppTab>(AppTab.DASHBOARD);
  const [orders, setOrders] = useState<Order[]>([]);
  const [refreshKey, setRefreshKey] = useState(0);

  // Load orders when app mounts or refreshKey changes
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await getAllOrders();
        // Sort by created date desc by default
        setOrders(data.sort((a, b) => b.createdAt - a.createdAt));
      } catch (err) {
        console.error("Failed to load orders", err);
      }
    };
    fetchOrders();
  }, [refreshKey]);

  const handleDelete = async (id: string) => {
    await deleteOrder(id);
    setRefreshKey(prev => prev + 1);
  };

  const handleUpdateStatus = async (id: string, status: OrderStatus) => {
    const order = orders.find(o => o.id === id);
    if (order) {
        const updatedOrder = { ...order, status };
        await updateOrder(updatedOrder);
        setRefreshKey(prev => prev + 1);
    }
  };

  const handleOrderSuccess = () => {
      setRefreshKey(prev => prev + 1);
      setCurrentTab(AppTab.LIST);
  };

  const renderContent = () => {
    switch (currentTab) {
      case AppTab.DASHBOARD:
        return <Dashboard orders={orders} />;
      case AppTab.ADD:
        return <NewOrder onSuccess={handleOrderSuccess} />;
      case AppTab.LIST:
        return <OrderList orders={orders} onDelete={handleDelete} onUpdateStatus={handleUpdateStatus} />;
      default:
        return <Dashboard orders={orders} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <Header />
      <main className="max-w-2xl mx-auto">
        {renderContent()}
      </main>
      <Navigation currentTab={currentTab} onTabChange={setCurrentTab} />
    </div>
  );
};

export default App;
