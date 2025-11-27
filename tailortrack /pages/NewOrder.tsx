import React, { useState, useRef, useEffect } from 'react';
import { OrderStatus, AppTab } from '../types';
import { Camera, Upload, Sparkles, X, Save } from 'lucide-react';
import { resizeImage } from '../utils/image';
import { analyzeClothingImage } from '../services/gemini';
import { saveOrder } from '../services/db';
import { v4 as uuidv4 } from 'uuid';

interface NewOrderProps {
  onSuccess: () => void;
}

export const NewOrder: React.FC<NewOrderProps> = ({ onSuccess }) => {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    customerName: '',
    price: '',
    description: '',
    aiDescription: '',
    platform: '闲鱼',
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setAnalyzing(true);
      // 1. Resize/Compress image for storage
      const resizedBase64 = await resizeImage(file, 800);
      setImage(resizedBase64);

      // 2. Analyze with Gemini (Auto-tagging)
      // Check if API key exists in env (conceptually) - the service handles safe fail
      if (process.env.API_KEY) {
          const analysis = await analyzeClothingImage(resizedBase64);
          if (analysis) {
            setForm(prev => ({ ...prev, aiDescription: analysis }));
          }
      }
    } catch (err) {
      console.error("Image processing error", err);
      alert("图片处理失败，请重试");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) {
        alert("请先上传衣服照片");
        return;
    }
    if (!form.customerName || !form.price) {
        alert("请填写顾客名称和价格");
        return;
    }

    setLoading(true);
    try {
      const newOrder = {
        id: uuidv4(),
        createdAt: Date.now(),
        imageUrl: image,
        customerName: form.customerName,
        price: parseFloat(form.price),
        description: form.description,
        aiDescription: form.aiDescription,
        status: OrderStatus.PENDING,
        platform: form.platform,
      };

      await saveOrder(newOrder);
      // Reset form
      setForm({
          customerName: '',
          price: '',
          description: '',
          aiDescription: '',
          platform: '闲鱼'
      });
      setImage(null);
      onSuccess(); // Navigate back or show success toast
    } catch (err) {
        console.error(err);
        alert("保存失败");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="p-4 pb-24 max-w-lg mx-auto">
      <h2 className="text-xl font-bold mb-6 text-gray-800">新建改衣订单</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Image Upload Area */}
        <div className="relative">
            {!image ? (
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-2xl h-48 flex flex-col items-center justify-center bg-gray-50 cursor-pointer active:bg-gray-100 transition-colors"
                >
                    <Camera size={40} className="text-gray-400 mb-2" />
                    <span className="text-gray-500 font-medium">点击拍照 / 上传图片</span>
                    <span className="text-xs text-gray-400 mt-1">支持闲鱼截图或实拍</span>
                </div>
            ) : (
                <div className="relative h-64 rounded-2xl overflow-hidden shadow-md">
                    <img src={image} alt="preview" className="w-full h-full object-cover" />
                    <button 
                        type="button"
                        onClick={() => { setImage(null); setForm(prev => ({...prev, aiDescription: ''})); }}
                        className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full backdrop-blur-sm"
                    >
                        <X size={20} />
                    </button>
                    {analyzing && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px]">
                            <div className="bg-white px-4 py-2 rounded-full flex items-center space-x-2">
                                <Sparkles className="animate-spin text-purple-600" size={16} />
                                <span className="text-xs font-medium">AI 正在识别款式...</span>
                            </div>
                        </div>
                    )}
                     {!analyzing && form.aiDescription && (
                         <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-8">
                             <div className="flex items-start text-white text-xs">
                                 <Sparkles size={12} className="mr-1 mt-0.5 text-yellow-300 flex-shrink-0" />
                                 <p>{form.aiDescription}</p>
                             </div>
                         </div>
                     )}
                </div>
            )}
            <input 
                ref={fileInputRef}
                type="file" 
                accept="image/*" 
                className="hidden" 
                onChange={handleImageUpload}
                capture="environment" 
            />
        </div>

        {/* Inputs */}
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">顾客 ID / 名称</label>
                <input 
                    type="text"
                    required
                    placeholder="例如: 闲鱼-小王"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-all"
                    value={form.customerName}
                    onChange={e => setForm({...form, customerName: e.target.value})}
                />
            </div>

            <div className="flex space-x-4">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">价格 (元)</label>
                    <input 
                        type="number"
                        required
                        placeholder="0.00"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-500 outline-none"
                        value={form.price}
                        onChange={e => setForm({...form, price: e.target.value})}
                    />
                </div>
                <div className="w-1/3">
                     <label className="block text-sm font-medium text-gray-700 mb-1">来源</label>
                     <select 
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-500 outline-none bg-white"
                        value={form.platform}
                        onChange={e => setForm({...form, platform: e.target.value})}
                     >
                         <option>闲鱼</option>
                         <option>微信</option>
                         <option>线下</option>
                     </select>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">改衣备注</label>
                <textarea 
                    rows={3}
                    placeholder="例如: 改短 3cm，收腰，保留原边..."
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-brand-500 outline-none"
                    value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                />
            </div>
        </div>

        <button 
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg flex items-center justify-center space-x-2 transition-transform active:scale-95 ${loading ? 'bg-gray-400' : 'bg-brand-600 hover:bg-brand-700'}`}
        >
            <Save size={20} />
            <span>{loading ? '保存中...' : '保存订单'}</span>
        </button>

      </form>
    </div>
  );
};
