import { useEffect, useState } from 'react';
import { ArrowUpCircle, ArrowDownCircle, Clock, DollarSign, CheckCircle, XCircle, Play, AlertTriangle, User as UserIcon, Shield } from 'lucide-react';
import { useParkingStore } from '../stores/useParkingStore';
import { useSocketConnection } from '../hooks/useSocket';
import { vehiclesApi, gateApi, exitApi } from '../services/api';

export default function Dashboard() {
  useSocketConnection();
  
  const {
    user,
    vehicleRecords,
    setVehicleRecords,
    entranceEvent,
    pendingPayment,
    setPendingPayment,
    gateStatus,
    manualOverrideEvent,
  } = useParkingStore();
  
  const [simulatingEntrance, setSimulatingEntrance] = useState(false);
  const [simulatingExit, setSimulatingExit] = useState(false);
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [overrideGate, setOverrideGate] = useState<'entrance' | 'exit'>('entrance');
  const [overrideRemark, setOverrideRemark] = useState('');
  const [executingOverride, setExecutingOverride] = useState(false);

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      const response = await vehiclesApi.getRecords(50);
      if (response.success) {
        setVehicleRecords(response.data || []);
      }
    } catch (error) {
      console.error('加载记录失败:', error);
    }
  };

  const simulateEntrance = async (plateNumber: string) => {
    setSimulatingEntrance(true);
    try {
      await fetch('/api/entrance/recognize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plateNumber }),
      });
      await loadRecords();
    } catch (error) {
      console.error('模拟入场失败:', error);
    } finally {
      setSimulatingEntrance(false);
    }
  };

  const simulateExit = async (plateNumber: string) => {
    setSimulatingExit(true);
    try {
      await fetch('/api/exit/recognize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plateNumber }),
      });
      await loadRecords();
    } catch (error) {
      console.error('模拟出场失败:', error);
    } finally {
      setSimulatingExit(false);
    }
  };

  const handleConfirmPayment = async () => {
    if (!pendingPayment) return;
    
    setConfirmingPayment(true);
    try {
      await exitApi.confirmPayment(pendingPayment.recordId);
      setPendingPayment(null);
      await loadRecords();
    } catch (error) {
      console.error('确认收费失败:', error);
    } finally {
      setConfirmingPayment(false);
    }
  };

  const handleManualOpenGate = async (gate: 'entrance' | 'exit') => {
    try {
      await gateApi.open(gate);
    } catch (error) {
      console.error('手动开闸失败:', error);
    }
  };

  const handleOpenOverrideModal = (gate: 'entrance' | 'exit') => {
    setOverrideGate(gate);
    setOverrideRemark('');
    setShowOverrideModal(true);
  };

  const handleManualOverride = async () => {
    if (!user) return;
    
    setExecutingOverride(true);
    try {
      await gateApi.manualOverride(
        overrideGate,
        user.username,
        overrideRemark.trim() || '不认牌强抬放行'
      );
      await loadRecords();
      setShowOverrideModal(false);
    } catch (error) {
      console.error('不认牌强抬失败:', error);
    } finally {
      setExecutingOverride(false);
    }
  };

  const formatTime = (timeStr: string) => {
    return new Date(timeStr).toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}小时${mins}分钟`;
    }
    return `${mins}分钟`;
  };

  const getGateStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      closed: '已关闭',
      opening: '开闸中',
      open: '已开启',
      closing: '关闸中',
    };
    return statusMap[status] || status;
  };

  const getGateStatusColor = (status: string) => {
    const colorMap: Record<string, string> = {
      closed: 'bg-gray-400',
      opening: 'bg-yellow-500',
      open: 'bg-green-500',
      closing: 'bg-orange-500',
    };
    return colorMap[status] || 'bg-gray-400';
  };

  return (
    <div className="p-6 space-y-6">
      {manualOverrideEvent && (
        <div className="bg-red-50 border-2 border-red-400 rounded-xl p-4 flex items-center gap-4 animate-pulse">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Shield className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h3 className="font-bold text-red-700 text-lg">手动强抬开闸</h3>
            <p className="text-red-600 text-sm">
              操作人：{manualOverrideEvent.operator} | 
              方向：{manualOverrideEvent.gate === 'entrance' ? '入口' : '出口'} | 
              备注：{manualOverrideEvent.remark}
            </p>
            <p className="text-red-500 text-xs mt-1">
              时间：{formatTime(manualOverrideEvent.timestamp)} | 已记录特殊流水
            </p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">值班控制台</h1>
          <p className="text-gray-500 mt-1">实时监控车库出入口状态</p>
        </div>
        <div className="flex gap-3">
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border">
            <div className={`w-3 h-3 rounded-full ${getGateStatusColor(gateStatus.entrance)} animate-pulse`} />
            <span className="text-sm text-gray-600">入口: {getGateStatusText(gateStatus.entrance)}</span>
          </div>
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border">
            <div className={`w-3 h-3 rounded-full ${getGateStatusColor(gateStatus.exit)} animate-pulse`} />
            <span className="text-sm text-gray-600">出口: {getGateStatusText(gateStatus.exit)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ArrowUpCircle className="w-6 h-6 text-green-500" />
              <h2 className="text-lg font-semibold text-gray-900">入口监测</h2>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleOpenOverrideModal('entrance')}
                className="px-3 py-1.5 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <AlertTriangle className="w-4 h-4" />
                不认牌强抬
              </button>
              <button
                onClick={() => handleManualOpenGate('entrance')}
                className="px-3 py-1.5 text-sm bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition-colors"
              >
                手动开闸
              </button>
            </div>
          </div>

          {entranceEvent ? (
            <div className={`p-6 rounded-xl text-center ${
              entranceEvent.type === 'monthly' ? 'bg-green-50' : 'bg-blue-50'
            }`}>
              <div className="text-4xl font-bold mb-2" style={{ 
                fontFamily: 'Consolas, Monaco, monospace',
                letterSpacing: '0.1em'
              }}>
                {entranceEvent.plateNumber}
              </div>
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                entranceEvent.type === 'monthly' 
                  ? 'bg-green-100 text-green-700' 
                  : 'bg-blue-100 text-blue-700'
              }`}>
                {entranceEvent.type === 'monthly' ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                {entranceEvent.type === 'monthly' ? '月卡车' : '临时车'}
              </div>
              {entranceEvent.message && (
                <p className="mt-3 text-gray-600">{entranceEvent.message}</p>
              )}
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-xl">
              <div className="text-center text-gray-400">
                <Play className="w-8 h-8 mx-auto mb-2" />
                <p>等待车辆进入</p>
              </div>
            </div>
          )}

          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-gray-500 mb-3">模拟车辆入场（测试用）：</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => simulateEntrance('京A12345')}
                disabled={simulatingEntrance}
                className="px-3 py-2 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
              >
                月卡车辆入场
              </button>
              <button
                onClick={() => simulateEntrance('京C' + Math.floor(Math.random() * 10000))}
                disabled={simulatingEntrance}
                className="px-3 py-2 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
              >
                临时车辆入场
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ArrowDownCircle className="w-6 h-6 text-orange-500" />
              <h2 className="text-lg font-semibold text-gray-900">出口监测</h2>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleOpenOverrideModal('exit')}
                className="px-3 py-1.5 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <AlertTriangle className="w-4 h-4" />
                不认牌强抬
              </button>
              <button
                onClick={() => handleManualOpenGate('exit')}
                className="px-3 py-1.5 text-sm bg-primary-50 text-primary-600 rounded-lg hover:bg-primary-100 transition-colors"
              >
                手动开闸
              </button>
            </div>
          </div>

          {pendingPayment ? (
            <div className="p-6 rounded-xl bg-orange-50 border-2 border-orange-300">
              <div className="text-3xl font-bold mb-3 text-center" style={{ 
                fontFamily: 'Consolas, Monaco, monospace',
                letterSpacing: '0.1em'
              }}>
                {pendingPayment.plateNumber}
              </div>
              <div className="space-y-3 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">入场时间</span>
                  <span className="font-medium">{formatTime(pendingPayment.entryTime)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">停车时长</span>
                  <span className="font-medium">{formatDuration(pendingPayment.duration)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-orange-200">
                  <span className="text-gray-600 font-medium">应收金额</span>
                  <span className="text-2xl font-bold text-orange-600">
                    ¥{pendingPayment.fee.toFixed(2)}
                  </span>
                </div>
              </div>
              <button
                onClick={handleConfirmPayment}
                disabled={confirmingPayment}
                className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <DollarSign className="w-5 h-5" />
                {confirmingPayment ? '处理中...' : '确认收费并放行'}
              </button>
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-xl">
              <div className="text-center text-gray-400">
                <XCircle className="w-8 h-8 mx-auto mb-2" />
                <p>等待缴费车辆</p>
              </div>
            </div>
          )}

          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-gray-500 mb-3">模拟车辆出场（测试用）：</p>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => simulateExit('京A12345')}
                disabled={simulatingExit}
                className="px-3 py-2 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50"
              >
                月卡车辆出场
              </button>
              {vehicleRecords.filter(r => r.status === 'entered' && r.type === 'temporary').slice(0, 2).map(record => (
                <button
                  key={record.id}
                  onClick={() => simulateExit(record.plate_number)}
                  disabled={simulatingExit}
                  className="px-3 py-2 text-sm bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors disabled:opacity-50"
                >
                  {record.plate_number}出场
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">出入记录</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">车牌号</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">类型</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">入场时间</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">出场时间</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">费用</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作人</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {vehicleRecords.map((record) => (
                <tr key={record.id} className={`hover:bg-gray-50 ${record.type === 'manual' ? 'bg-red-50' : ''}`}>
                  <td className="px-4 py-3 font-mono font-medium">
                    {record.plate_number ? record.plate_number : (
                      <span className="text-red-500 flex items-center gap-1">
                        <Shield className="w-4 h-4" />
                        手动抬杆
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2 py-1 text-xs rounded-full ${
                      record.type === 'monthly' 
                        ? 'bg-green-100 text-green-700' 
                        : record.type === 'manual'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {record.type === 'monthly' ? '月卡' : record.type === 'manual' ? '强抬' : '临时'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{record.entry_time ? formatTime(record.entry_time) : '-'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {record.exit_time ? formatTime(record.exit_time) : '-'}
                  </td>
                  <td className="px-4 py-3 text-sm font-medium text-orange-600">
                    {record.fee !== undefined && record.fee !== null ? `¥${record.fee.toFixed(2)}` : '-'}
                  </td>
                  <td className="px-4 py-3">
                    {record.operator ? (
                      <span className="inline-flex items-center gap-1 text-sm text-gray-600">
                        <UserIcon className="w-4 h-4" />
                        {record.operator}
                      </span>
                    ) : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full ${
                      record.status === 'entered' 
                        ? 'bg-yellow-100 text-yellow-700' 
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      {record.status === 'entered' ? '在场内' : '已出场'}
                    </span>
                  </td>
                </tr>
              ))}
              {vehicleRecords.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    暂无出入记录
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showOverrideModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 border-4 border-red-500">
            <div className="p-6 border-b border-red-100 bg-red-50 rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-red-700">不认牌强抬确认</h2>
                  <p className="text-sm text-red-600">此操作将直接开闸并记录特殊流水</p>
                </div>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="text-sm text-red-700">
                    <p className="font-medium mb-1">⚠️ 重要提示</p>
                    <ul className="list-disc list-inside space-y-1 text-red-600">
                      <li>系统将不进行车牌识别</li>
                      <li>道闸将直接开启</li>
                      <li>会自动记录一笔无车牌的特殊流水</li>
                      <li>请确认是摄像头故障或车牌无法识别的情况</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  开闸方向
                </label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setOverrideGate('entrance')}
                    className={`flex-1 py-3 rounded-lg border-2 font-medium transition-colors ${
                      overrideGate === 'entrance'
                        ? 'border-red-500 bg-red-50 text-red-700'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <ArrowUpCircle className="w-5 h-5 mx-auto mb-1" />
                    入口
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverrideGate('exit')}
                    className={`flex-1 py-3 rounded-lg border-2 font-medium transition-colors ${
                      overrideGate === 'exit'
                        ? 'border-red-500 bg-red-50 text-red-700'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    <ArrowDownCircle className="w-5 h-5 mx-auto mb-1" />
                    出口
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  备注（可选）
                </label>
                <textarea
                  value={overrideRemark}
                  onChange={(e) => setOverrideRemark(e.target.value)}
                  placeholder="请输入原因，如：摄像头故障、车牌太脏..."
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                />
              </div>

              <div className="flex items-center gap-2 text-sm text-gray-500">
                <UserIcon className="w-4 h-4" />
                <span>操作人：<span className="font-medium text-gray-700">{user?.username}</span></span>
              </div>
            </div>

            <div className="p-6 border-t flex gap-3">
              <button
                onClick={() => setShowOverrideModal(false)}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                取消
              </button>
              <button
                onClick={handleManualOverride}
                disabled={executingOverride}
                className="flex-1 px-4 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors font-medium disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Shield className="w-5 h-5" />
                {executingOverride ? '执行中...' : '确认强抬开闸'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
