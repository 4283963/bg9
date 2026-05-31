import { useEffect, useState } from 'react';
import { Settings as SettingsIcon, Clock, DollarSign, Shield, Save } from 'lucide-react';
import { settingsApi } from '../services/api';
import { FeeRule } from '../types';

export default function Settings() {
  const [feeRules, setFeeRules] = useState<FeeRule | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    free_minutes: 30,
    hourly_rate: 5,
    max_daily_fee: 50,
  });

  useEffect(() => {
    loadFeeRules();
  }, []);

  const loadFeeRules = async () => {
    setLoading(true);
    try {
      const response = await settingsApi.getFeeRules();
      if (response.success && response.data) {
        setFeeRules(response.data);
        setFormData({
          free_minutes: response.data.free_minutes,
          hourly_rate: response.data.hourly_rate,
          max_daily_fee: response.data.max_daily_fee,
        });
      }
    } catch (error) {
      console.error('加载收费规则失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      await settingsApi.updateFeeRules(formData);
      await loadFeeRules();
      alert('保存成功！');
    } catch (error) {
      console.error('保存收费规则失败:', error);
      alert('保存失败，请重试');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">系统设置</h1>
        <p className="text-gray-500 mt-1">配置系统参数和收费规则</p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">收费规则</h2>
              <p className="text-sm text-gray-500">设置临时车辆的收费标准</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-gray-400" />
                    免费时长（分钟）
                  </div>
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.free_minutes}
                  onChange={(e) => setFormData({ ...formData, free_minutes: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">车辆入场后在此时间内免费</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-gray-400" />
                    每小时费率（元）
                  </div>
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={formData.hourly_rate}
                  onChange={(e) => setFormData({ ...formData, hourly_rate: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">超出免费时间后每小时收费</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-gray-400" />
                    每日最高收费（元）
                  </div>
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.max_daily_fee}
                  onChange={(e) => setFormData({ ...formData, max_daily_fee: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <p className="text-xs text-gray-500 mt-1">单日24小时内最高收费上限</p>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
              <h3 className="font-medium text-blue-900 mb-2">收费示例</h3>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• 停车 {formData.free_minutes} 分钟内：免费</li>
                <li>• 停车 1 小时：¥{formData.hourly_rate.toFixed(2)}</li>
                <li>• 停车 3 小时：¥{(formData.hourly_rate * 3).toFixed(2)}</li>
                <li>• 停车 24 小时：¥{Math.min(formData.hourly_rate * 24, formData.max_daily_fee).toFixed(2)}</li>
              </ul>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? '保存中...' : '保存设置'}
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
              <SettingsIcon className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">系统信息</h2>
              <p className="text-sm text-gray-500">查看系统基本信息</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500">系统版本</p>
              <p className="text-lg font-semibold text-gray-900">v1.0.0</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500">数据库</p>
              <p className="text-lg font-semibold text-gray-900">SQLite</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500">通信协议</p>
              <p className="text-lg font-semibold text-gray-900">WebSocket</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm text-gray-500">最后更新</p>
              <p className="text-lg font-semibold text-gray-900">
                {feeRules ? new Date(feeRules.updated_at).toLocaleDateString('zh-CN') : '-'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">账号信息</h2>
              <p className="text-sm text-gray-500">系统默认测试账号</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">用户名</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">密码</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">角色</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">权限说明</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="px-4 py-3 font-mono">admin</td>
                  <td className="px-4 py-3 font-mono">admin123</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-700">
                      管理员
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">全部功能权限</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono">operator</td>
                  <td className="px-4 py-3 font-mono">operator123</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">
                      值班员
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">值班监控、收费确认</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
