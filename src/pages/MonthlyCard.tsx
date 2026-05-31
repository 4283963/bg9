import { useEffect, useState, useMemo } from 'react';
import { Plus, Edit2, Trash2, Search, Calendar, Phone, User, CreditCard, AlertCircle, CheckCircle } from 'lucide-react';
import { monthlyApi } from '../services/api';
import { MonthlyCard } from '../types';
import { normalizePlate, validatePlate } from '../utils/plateUtils';

export default function MonthlyCardPage() {
  const [cards, setCards] = useState<MonthlyCard[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCard, setEditingCard] = useState<MonthlyCard | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    plate_number: '',
    owner_name: '',
    phone: '',
    start_date: '',
    end_date: '',
  });

  const plateValidation = useMemo(() => validatePlate(formData.plate_number), [formData.plate_number]);
  const normalizedPreview = useMemo(() => normalizePlate(formData.plate_number), [formData.plate_number]);

  useEffect(() => {
    loadCards();
  }, []);

  const loadCards = async () => {
    try {
      const response = await monthlyApi.getAll();
      if (response.success) {
        setCards(response.data || []);
      }
    } catch (error) {
      console.error('加载月卡列表失败:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!plateValidation.valid) {
      return;
    }

    setLoading(true);

    try {
      const submitData = { ...formData, plate_number: plateValidation.plate };
      if (editingCard) {
        await monthlyApi.update(editingCard.id, submitData);
      } else {
        await monthlyApi.create(submitData);
      }
      await loadCards();
      closeModal();
    } catch (error) {
      console.error('保存月卡失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (card: MonthlyCard) => {
    setEditingCard(card);
    setFormData({
      plate_number: card.plate_number,
      owner_name: card.owner_name,
      phone: card.phone,
      start_date: card.start_date.split('T')[0],
      end_date: card.end_date.split('T')[0],
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm('确定要删除这张月卡吗？')) {
      try {
        await monthlyApi.delete(id);
        await loadCards();
      } catch (error) {
        console.error('删除月卡失败:', error);
      }
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingCard(null);
    setFormData({
      plate_number: '',
      owner_name: '',
      phone: '',
      start_date: '',
      end_date: '',
    });
  };

  const filteredCards = cards.filter(
    (card) =>
      card.plate_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      card.owner_name.includes(searchTerm)
  );

  const isCardValid = (card: MonthlyCard) => {
    const today = new Date();
    const endDate = new Date(card.end_date);
    return endDate >= today;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('zh-CN');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">月卡管理</h1>
          <p className="text-gray-500 mt-1">管理固定车辆的月卡信息</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          <Plus className="w-5 h-5" />
          新增月卡
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="搜索车牌号或车主姓名..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">车牌号</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">车主</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">联系电话</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">有效期</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredCards.map((card) => (
                <tr key={card.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-primary-500" />
                      <span className="font-mono font-medium">{card.plate_number}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-gray-400" />
                      {card.owner_name}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      {card.phone || '-'}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span>
                        {formatDate(card.start_date)} ~ {formatDate(card.end_date)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 text-xs rounded-full ${
                      isCardValid(card)
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {isCardValid(card) ? '有效' : '已过期'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(card)}
                        className="p-2 text-gray-400 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(card.id)}
                        className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCards.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-400">
                    {searchTerm ? '未找到匹配的月卡' : '暂无月卡数据'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md mx-4">
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingCard ? '编辑月卡' : '新增月卡'}
              </h2>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  车牌号 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.plate_number}
                  onChange={(e) => setFormData({ ...formData, plate_number: e.target.value })}
                  placeholder="如：京A12345、粤AD12345、川A·12345D"
                  className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:border-transparent ${
                    formData.plate_number && !plateValidation.valid
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-primary-500'
                  }`}
                  required
                />
                {formData.plate_number && normalizedPreview !== formData.plate_number.trim().toUpperCase() && (
                  <p className="mt-1 text-xs text-blue-600 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    归一化为：{normalizedPreview}
                  </p>
                )}
                {formData.plate_number && !plateValidation.valid && plateValidation.error && (
                  <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" />
                    {plateValidation.error}
                  </p>
                )}
                {formData.plate_number && plateValidation.valid && (
                  <p className="mt-1 text-xs text-green-600 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    格式正确
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  车主姓名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.owner_name}
                  onChange={(e) => setFormData({ ...formData, owner_name: e.target.value })}
                  placeholder="请输入车主姓名"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  联系电话
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="请输入联系电话"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    开始日期 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    结束日期 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  取消
                </button>
                <button
                  type="submit"
                  disabled={loading || (formData.plate_number.length > 0 && !plateValidation.valid)}
                  className="flex-1 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50"
                >
                  {loading ? '保存中...' : '保存'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
