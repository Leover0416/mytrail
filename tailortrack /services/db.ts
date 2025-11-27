import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Order } from '../types';

interface TailorDB extends DBSchema {
  orders: {
    key: string;
    value: Order;
    indexes: { 'by-date': number };
  };
}

const DB_NAME = 'tailor-track-db';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<TailorDB>>;

export const initDB = () => {
  if (!dbPromise) {
    dbPromise = openDB<TailorDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const orderStore = db.createObjectStore('orders', { keyPath: 'id' });
        orderStore.createIndex('by-date', 'createdAt');
      },
    });
  }
  return dbPromise;
};

export const saveOrder = async (order: Order) => {
  const db = await initDB();
  return db.put('orders', order);
};

export const getAllOrders = async (): Promise<Order[]> => {
  const db = await initDB();
  return db.getAllFromIndex('orders', 'by-date');
};

export const deleteOrder = async (id: string) => {
  const db = await initDB();
  return db.delete('orders', id);
};

export const updateOrder = async (order: Order) => {
  const db = await initDB();
  return db.put('orders', order);
};

// New functions for Backup/Restore
export const importOrders = async (orders: Order[]) => {
  const db = await initDB();
  const tx = db.transaction('orders', 'readwrite');
  // Use Promise.all to execute all puts in parallel within the transaction
  await Promise.all(orders.map(order => tx.store.put(order)));
  await tx.done;
};

export const clearAllOrders = async () => {
  const db = await initDB();
  return db.clear('orders');
};