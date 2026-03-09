# 🏃‍♂️ 塗鴉跑酷 Doodle Dash

手繪塗鴉風格的平台跳躍遊戲，使用 React + Canvas 開發，透過 Capacitor 打包成 iOS App。

## 🎮 遊戲特色

- 手繪筆記本風格視覺
- 5 個精心設計的關卡（草原→森林→天空→熔岩→水晶）
- 雙段跳、金幣收集、血條系統
- 老鷹與火球障礙物
- 計時排行、死亡統計
- 觸控按鈕支援手機操作

## 📁 專案結構

```
doodle-dash-app/
├── index.html              # 入口 HTML
├── package.json            # 依賴與腳本
├── vite.config.js          # Vite 建構設定
├── capacitor.config.json   # Capacitor iOS 設定
├── public/
│   ├── manifest.json       # PWA manifest
│   └── icons/              # App 圖示（需生成）
├── scripts/
│   └── generate-icons.js   # 圖示生成腳本
└── src/
    ├── main.jsx            # React 入口
    ├── App.jsx             # App 外殼（Capacitor 整合）
    └── Game.jsx            # 遊戲主體（全部遊戲邏輯）
```

## 🚀 iOS App 建構步驟

### 前置需求

- **macOS** 電腦（必須，因為 Xcode 只能在 Mac 上跑）
- **Xcode 15+**（從 App Store 安裝）
- **Node.js 18+**（建議用 nvm 安裝）
- **Apple Developer 帳號**（免費帳號可以裝到自己手機，$99/年可上架 App Store）

### Step 1：安裝依賴

```bash
cd doodle-dash-app
npm install
```

### Step 2：生成 App 圖示

```bash
# 安裝 canvas 套件（用於生成圖示）
npm install canvas --save-dev

# 生成所有尺寸的圖示
node scripts/generate-icons.js
```

或者你也可以自己設計一張 1024x1024 的圖，然後用 https://appicon.co 產生所有尺寸。

### Step 3：建構 Web 版本

```bash
npm run build
```

這會在 `dist/` 資料夾產生打包好的檔案。

### Step 4：初始化 Capacitor iOS 專案

```bash
# 初始化（只需第一次）
npx cap init "Doodle Dash" com.doodledash.app --web-dir dist

# 新增 iOS 平台
npx cap add ios

# 同步 web 內容到 iOS 專案
npx cap sync ios
```

### Step 5：在 Xcode 中開啟

```bash
npx cap open ios
```

### Step 6：Xcode 設定

1. 在 Xcode 左側選擇 **App** 專案
2. 在 **Signing & Capabilities** 選擇你的 Team（Apple Developer 帳號）
3. 設定 **Bundle Identifier** 為 `com.doodledash.app`（或你自己的）
4. 在 **General** 設定：
   - Display Name: `塗鴉跑酷`
   - Deployment Target: `iOS 14.0`
   - Device Orientation: 勾選 **Landscape Left** 和 **Landscape Right**（取消 Portrait）
5. 拖入 App 圖示到 **Assets.xcassets → AppIcon**

### Step 7：執行與測試

- 連接 iPhone，在 Xcode 頂部選擇你的裝置
- 按 ▶️ 執行
- 第一次安裝需要到手機的 **設定 → 一般 → VPN與裝置管理** 信任開發者

### Step 8：上架 App Store（選擇性）

1. 需要 Apple Developer Program ($99/年)
2. 在 Xcode: **Product → Archive**
3. 上傳到 App Store Connect
4. 填寫 App 資訊、截圖、描述
5. 提交審核

## 🔧 快速指令

```bash
# 一鍵建構並開啟 Xcode
npm run build:ios

# 只同步更新（改了遊戲程式碼後）
npm run build && npx cap sync ios

# 本地瀏覽器測試
npm run dev
```

## 📱 iOS 優化提示

### 效能優化
遊戲已針對行動裝置做了以下優化：
- Canvas 渲染，效能優於 DOM
- 觸控按鈕支援
- 防止頁面滑動/彈跳
- Safe Area 支援（瀏海/動態島）

### 如果需要橫屏鎖定
在 `capacitor.config.json` 裡已設定好，但也需要在 Xcode 的 General → Device Orientation 中取消勾選 Portrait。

### 觸控優化
遊戲下方已有觸控按鈕（← → 跳），在手機上可以直接用手指操作。

## 🎨 自訂修改

### 修改關卡
編輯 `src/Game.jsx` 中的 `LEVELS` 陣列，每個關卡包含：
- `platforms` - 平台位置與類型
- `eagles` - 老鷹位置與飛行範圍
- `fireballs` - 火球位置
- `coins` - 金幣位置
- `spikes` - 尖刺位置

### 調整難度
修改 `Game.jsx` 頂部的常數：
- `GRAVITY` - 重力（越大越快掉）
- `JUMP_FORCE` - 跳躍力度
- `MOVE_SPEED` - 移動速度
- `MAX_HP` - 每關血量
- `INVULN_TIME` - 受傷無敵時間

## 📄 授權

此專案可自由使用、修改、發佈。
