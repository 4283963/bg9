## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["值班控制台 (React)"]
        B["月卡管理页 (React)"]
        C["系统设置页 (React)"]
    end
    
    subgraph "通信层"
        D["WebSocket (实时推送)"]
        E["HTTP API (REST)"]
    end
    
    subgraph "后端服务层"
        F["入口控制服务"]
        G["出口控制服务"]
        H["月卡管理服务"]
        I["收费计算服务"]
        J["道闸控制服务"]
    end
    
    subgraph "数据层"
        K["SQLite 数据库"]
    end
    
    subgraph "设备层"
        L["入口车牌识别摄像头"]
        M["出口车牌识别摄像头"]
        N["入口道闸"]
        O["出口道闸"]
    end
    
    A --> D
    A --> E
    B --> E
    C --> E
    
    D --> F
    D --> G
    E --> H
    E --> I
    
    F --> K
    G --> K
    H --> K
    I --> K
    
    F --> J
    G --> J
    J --> N
    J --> O
    
    L --> F
    M --> G
```

## 2. 技术描述

### 2.1 前端技术栈
- **框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式**: TailwindCSS@3
- **状态管理**: Zustand
- **实时通信**: Socket.IO Client
- **路由**: React Router@6
- **UI 组件**: 自定义组件 + Lucide Icons

### 2.2 后端技术栈
- **框架**: Node.js + Express@4
- **实时通信**: Socket.IO
- **数据库**: SQLite + better-sqlite3
- **ORM**: 原生 SQL (轻量级项目)
- **认证**: JWT

### 2.3 项目结构
```
bg9/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── components/       # 通用组件
│   │   ├── pages/           # 页面组件
│   │   ├── stores/          # 状态管理
│   │   ├── services/        # API 服务
│   │   ├── hooks/           # 自定义 Hooks
│   │   └── utils/           # 工具函数
│   ├── package.json
│   └── vite.config.ts
├── backend/                  # 后端项目
│   ├── src/
│   │   ├── controllers/     # 控制器
│   │   ├── services/        # 业务逻辑
│   │   ├── models/          # 数据模型
│   │   ├── routes/          # 路由
│   │   ├── sockets/         # WebSocket 处理
│   │   └── utils/           # 工具函数
│   ├── package.json
│   └── server.js
└── .trae/documents/          # 项目文档
```

## 3. 路由定义

### 3.1 前端路由

| 路由 | 页面 | 功能 |
|-------|---------|------|
| / | 值班控制台 | 实时监控、出入记录、收费确认 |
| /monthly | 月卡管理 | 月卡车的增删改查 |
| /settings | 系统设置 | 收费标准、系统配置 |
| /login | 登录页 | 用户登录 |

### 3.2 后端 API 路由

| 方法 | 路由 | 功能 |
|------|-------|------|
| POST | /api/auth/login | 用户登录 |
| GET | /api/vehicles/records | 获取出入记录 |
| POST | /api/entrance/recognize | 入口车牌识别回调 |
| POST | /api/exit/recognize | 出口车牌识别回调 |
| POST | /api/exit/confirm-payment | 确认收费放行 |
| GET | /api/monthly | 获取月卡车列表 |
| POST | /api/monthly | 新增月卡车 |
| PUT | /api/monthly/:id | 更新月卡车信息 |
| DELETE | /api/monthly/:id | 删除月卡车 |
| POST | /api/gate/open | 手动开闸 |
| GET | /api/settings/fee-rules | 获取收费规则 |
| PUT | /api/settings/fee-rules | 更新收费规则 |

## 4. WebSocket 事件定义

### 4.1 服务端推送事件

| 事件名 | 数据 | 说明 |
|--------|------|------|
| entrance:vehicle-detected | { plateNumber, type, timestamp } | 入口检测到车辆 |
| entrance:pass-allowed | { plateNumber, message, gateStatus } | 入口允许通行 |
| exit:vehicle-detected | { plateNumber, entryTime, duration, fee } | 出口检测到车辆 |
| exit:payment-confirmed | { plateNumber, gateStatus } | 出口收费确认 |
| gate:status-changed | { gate, status } | 道闸状态变化 |

### 4.2 客户端发送事件

| 事件名 | 数据 | 说明 |
|--------|------|------|
| gate:manual-open | { gate: 'entrance' \| 'exit' } | 手动开闸 |
| exit:confirm-payment | { recordId } | 确认收费 |

## 5. 数据模型

### 5.1 ER 图

```mermaid
erDiagram
    USER ||--o{ MONTHLY_CARD : manages
    MONTHLY_CARD ||--o{ VEHICLE_RECORD : has
    VEHICLE_RECORD }o--|| FEE_RULE : calculated_by
    
    USER {
        int id PK
        string username
        string password_hash
        string role
        datetime created_at
    }
    
    MONTHLY_CARD {
        int id PK
        string plate_number UK
        string owner_name
        string phone
        datetime start_date
        datetime end_date
        decimal balance
        datetime created_at
        datetime updated_at
    }
    
    VEHICLE_RECORD {
        int id PK
        string plate_number
        string type
        datetime entry_time
        datetime exit_time
        decimal duration_hours
        decimal fee
        string status
        datetime created_at
    }
    
    FEE_RULE {
        int id PK
        int free_minutes
        decimal hourly_rate
        decimal max_daily_fee
        datetime updated_at
    }
```

### 5.2 DDL 语句

```sql
-- 用户表
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'operator',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 月卡表
CREATE TABLE IF NOT EXISTS monthly_cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plate_number TEXT UNIQUE NOT NULL,
  owner_name TEXT NOT NULL,
  phone TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  balance DECIMAL(10,2) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 车辆出入记录表
CREATE TABLE IF NOT EXISTS vehicle_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plate_number TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'temporary',
  entry_time DATETIME,
  exit_time DATETIME,
  duration_hours DECIMAL(10,2),
  fee DECIMAL(10,2),
  status TEXT NOT NULL DEFAULT 'entered',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 收费规则表
CREATE TABLE IF NOT EXISTS fee_rules (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  free_minutes INTEGER NOT NULL DEFAULT 30,
  hourly_rate DECIMAL(10,2) NOT NULL DEFAULT 5.00,
  max_daily_fee DECIMAL(10,2) NOT NULL DEFAULT 50.00,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 初始数据
INSERT OR IGNORE INTO users (username, password_hash, role) 
VALUES ('admin', 'admin123', 'admin'), ('operator', 'operator123', 'operator');

INSERT OR IGNORE INTO fee_rules (free_minutes, hourly_rate, max_daily_fee) 
VALUES (30, 5.00, 50.00);

INSERT OR IGNORE INTO monthly_cards (plate_number, owner_name, phone, start_date, end_date)
VALUES 
  ('京A12345', '张三', '13800138001', date('now'), date('now', '+1 month')),
  ('京B67890', '李四', '13800138002', date('now'), date('now', '+3 months'));
```

## 6. TypeScript 类型定义

```typescript
// 用户类型
interface User {
  id: number;
  username: string;
  role: 'admin' | 'operator';
}

// 月卡类型
interface MonthlyCard {
  id: number;
  plateNumber: string;
  ownerName: string;
  phone: string;
  startDate: string;
  endDate: string;
  balance: number;
  createdAt: string;
  updatedAt: string;
}

// 车辆记录类型
interface VehicleRecord {
  id: number;
  plateNumber: string;
  type: 'monthly' | 'temporary';
  entryTime: string;
  exitTime?: string;
  durationHours?: number;
  fee?: number;
  status: 'entered' | 'exited' | 'pending_payment';
  createdAt: string;
}

// 收费规则类型
interface FeeRule {
  id: number;
  freeMinutes: number;
  hourlyRate: number;
  maxDailyFee: number;
  updatedAt: string;
}

// 道闸状态
type GateStatus = 'closed' | 'opening' | 'open' | 'closing';

// 车辆检测事件
interface VehicleDetectedEvent {
  plateNumber: string;
  type: 'monthly' | 'temporary';
  timestamp: string;
  direction: 'entrance' | 'exit';
}

// 收费信息
interface PaymentInfo {
  plateNumber: string;
  entryTime: string;
  duration: number;
  fee: number;
  recordId: number;
}
```
