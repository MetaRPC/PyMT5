# MT5 新手入門：你的交易第一步

歡迎！本指南專為從未接觸過 MetaTrader 5 或交易的完全新手而設計。我們會帶你了解入門所需知道的一切。

---

## 什麼是 MetaTrader 5（MT5）？

**MetaTrader 5** 是一個強大的交易平台，全球數百萬交易者都在使用。它讓你能夠：

- 交易外匯、股票、商品與加密貨幣
- 用圖表與指標分析市場
- 執行自動化交易策略
- 即時監控你的部位

把 MT5 想成是你進入金融市場的「駕駛艙」。PyMT5 讓你能用 Python 以程式化方式控制這個駕駛艙。

---

## Demo 帳戶 vs 真實帳戶：安全起步

### 為什麼要從 demo 帳戶開始？

**demo 帳戶**是一個使用虛擬資金、零風險的練習帳戶。基於以下幾個理由，我們**強烈建議**從 demo 開始：

- ✅ **零風險** - 用虛擬資金練習（通常為 $10,000 - $100,000）
- ✅ **真實市場條件** - 即時價格與市場行為
- ✅ **熟悉平台** - 在拿真錢冒險之前了解 MT5 如何運作
- ✅ **測試你的程式碼** - 非常適合開發與測試你的 PyMT5 應用程式

### 真實帳戶

**真實帳戶**使用的是你的真錢。只有在你符合以下條件時才轉向真實交易：

- 了解 MT5 如何運作
- 已在 demo 上徹底測試過你的策略
- 清楚其中涉及的風險

---

## 快速開始：建立 demo 帳戶

你可以用兩種方式取得 MT5 demo 帳戶——透過 MetaRPC Explorer **即時以 $1 取得**，或在 MT5 終端機中**免費**建立一個（下方的逐步路線）。

### ⚡ 最快——在 mrpc.pro 上一鍵完成（$1）

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)**（一個即時 API 試驗場）可即時建立一個 demo 帳戶——無需安裝終端機：

1. 開啟 **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)**（請先登入）。你的 **API key** 已顯示在頂部（*Active* · **Copy key**）。
2. demo **伺服器固定為 `MetaQuotes-Demo`**。點選 **Open demo account ($1)**。這 **$1 會從你的 MetaRPC 餘額扣款**（持有你 API key 的帳戶）——*而非*向經紀商收取。
3. demo 會**即時**建立，並附上現成的 **login / password / server**——你甚至可以直接在該頁面上執行真正的 API 呼叫（金鑰會自動附加）。

複製 demo 的 **login / password / server**，然後直接跳到[入門](GETTING_STARTED.md)，從 Python 連線。

### 🖥️ 免費——在 MT5 終端機中建立 demo

免費路線：直接透過 MT5 終端機應用程式建立一個 MetaQuotes demo 帳戶。本節其餘部分會逐步帶你完成。

### 步驟 1️⃣：下載並安裝 MT5 終端機

1. 造訪 MetaTrader 官方網站：[https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. 下載適用於你作業系統的版本（Windows/Mac/Linux）

3. 安裝該應用程式

---

### 步驟 2️⃣：啟動 MT5 並找到 Navigator 面板

當你開啟 MetaTrader 5 應用程式時，通常會看到一個彈出視窗，提供以下選項：

- 註冊 MQL 社群

- 開立新帳戶或登入既有帳戶

如果這個彈出視窗沒有自動出現，你需要找到 **Navigator** 面板。

![Navigator 面板位置](../Guide_Images/1.%20NAV.png)


**尋找 Navigator 面板：**

**Navigator** 面板通常位於螢幕**左側**，在 **Market Watch** 面板下方。

**在 Navigator 面板內**你會看到幾個區段：

- 帳戶（Accounts）
- 訂閱（Subscriptions）
- 技術指標（Indicators）
- Expert Advisors
- 以及其他

---

### 步驟 3️⃣：開立新的 demo 帳戶

1. 在 **Navigator** 面板中，找到 **Accounts** 區段
2. 在「Accounts」上**按右鍵**
3. 從右鍵選單中選擇 **"Open an account"**

這會開啟經紀商伺服器搜尋面板。

---

### 步驟 4️⃣：選擇 MetaQuotes Demo 伺服器

在經紀商搜尋視窗中，你會看到一份可用 MT5 伺服器的清單。

**對於你的第一個 demo 帳戶，我們會使用最簡單的選項：**

- 在清單中尋找 **"MetaQuotes-Demo"** 或 **"MetaQuotes Ltd"**
- 這是 MetaTrader 開發者提供的標準 demo 伺服器
- 如果沒有立刻看到，請使用頂部的搜尋欄位找到它

**選擇 MetaQuotes 伺服器**並點選 **Next**。

![MetaQuotes 伺服器選擇](../Guide_Images/2.%20META.png)

---

### 步驟 5️⃣：選擇帳戶類型

在下一個畫面中，你會有幾個選項：

- **Open a new demo account**（最上方選項）
- 登入既有帳戶（demo 或真實）

**選擇「Open a new demo account」**並點選 **Next**。

![開立新的 demo 帳戶](../Guide_Images/3.%20OPEN.png)


---

### 步驟 6️⃣：填寫你的個人資訊

現在你會看到一份要求填寫你詳細資料的表單：

- **Name**：你的名字
- **Last Name**：你的姓氏
- **Email**：你的電子郵件地址
- **Phone**：選填（demo 可略過）
- **Account Type**：選擇你偏好的帳戶設定
- **Deposit**：虛擬金額（例如 $10,000）
- **Leverage**：1:100 是個不錯的起點
- **Currency**：USD、EUR 等

**勾選核取方塊**以同意條款與條件，然後點選 **Next**。

![個人資訊表單](../Guide_Images/4.%20creator.png)

---

### 步驟 7️⃣：儲存你的帳戶憑證

MT5 現在會建立你的 demo 帳戶並顯示你的憑證：

**顯示的重要憑證：**

- **Login**：你的帳號（例如 591129415）
- **Password**：你用於交易的 master password
- **Investor Password**：唯讀密碼（用於監控）
- **Server**：伺服器名稱（例如 "MetaQuotes-Demo"）

**⚠️ 極其重要**：**請立即儲存這些憑證！** 你會在以下情況需要用到它們：

- 重新登入 MT5
- 在 `examples/0_common/settings.json` 中設定 PyMT5

點選 **Finish** 以完成帳戶建立。

![帳戶憑證](../Guide_Images/5.%20OKK.png)

---

### 步驟 8️⃣：用你的憑證設定 PyMT5

既然你已經有了 MT5 demo 帳戶，就需要設定 PyMT5 以連線到它。

1. 開啟你的 PyMT5 專案
2. 前往 **`examples/0_common/settings.json`**
3. 填入你剛才儲存的憑證：


```json
{
  "user": 591129415,
  "password": "YourPasswordHere",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

**重要備註：**

- **user**：替換成你的 login 號碼
- **password**：替換成你的 password
- **mt_cluster**：使用 MT5 中確切的伺服器名稱（例如 "MetaQuotes-Demo"）
- **host、port、grpc_server**：由 MetaRPC 團隊提供（保持原樣）
- **api_key**：你的 MetaRPC 金鑰；`"TRIAL"` 可供試用（或改為設定 `MRPC_API_KEY`）

---

### 步驟 9️⃣：驗證 MT5 連線

回到 MT5 終端機：

1. MT5 應該會自動讓你登入新的 demo 帳戶
2. 檢查終端機視窗的**右下角** - 你應該會看到：
   - **綠色連線指示燈**（表示已連線至伺服器）
   - **你的帳戶餘額**（例如 $10,000）

**你現在可以開始測試了！**

---

### 步驟 🔟：開始測試 PyMT5

在你建立好 MT5 demo 帳戶並設定好 `settings.json` 後，就可以開始執行範例：

```bash
# 前往 examples 資料夾
cd examples

# 執行你的第一個範例
python main.py 1

# 或以互動模式執行
python main.py
```

當交易操作發生時，你的 demo 帳戶餘額會隨之增加或減少。**盡情實驗** - 這是虛擬資金，所以沒有風險！

PyMT5 執行的所有交易都會即時出現在你的 MT5 終端機中。

---

## 💡 核心交易概念

在你自動化任何東西之前，以下這幾個概念能讓文件的其餘部分豁然開朗。

### 關於資金的詞彙

| 術語 | 一句話說明 |
| ---- | ----------- |
| **餘額（Balance）** | 你已結算的資金（不計入未平倉交易）。 |
| **Equity** | 餘額**加上**你目前持有未平倉交易的獲利/虧損。 |
| **保證金（Margin）** | 交易開啟期間被「保留」的資金。 |
| **可用保證金（Free margin）** | 剩餘可用於開新交易的金額。 |

當你開啟一筆交易時，Equity 會隨著每個 tick 變動。當你平倉時，結果會併入餘額。在 PyMT5 中，這些分別是 `sugar.get_balance()`、`sugar.get_equity()`、`sugar.get_margin()` 與 `sugar.get_free_margin()`。

### 買進與賣出

* **Buy**（做多）——若價格**上漲**你就獲利。
* **Sell**（做空）——若價格**下跌**你就獲利。

你以 **lots**（數量）進行交易。`0.01` 是一個微型手數（micro lot）——通常最小的規格，非常適合學習。

有兩種進場方式：

* **市價單（Market order）**——以目前價格**立即**成交（`sugar.buy_market` / `sugar.sell_market`）。
* **掛單（Pending order）**——等待某個價格。**LIMIT** 等待更好的價格；**STOP** 等待突破（`sugar.buy_limit` / `sugar.sell_stop`……）。

### 保護一筆交易

* **停損（Stop-Loss，SL）**——若價格對你不利達一定程度就自動平倉。限制虧損上限。
* **停利（Take-Profit，TP）**——一旦達到你的目標就自動平倉。

可將它們設為價格，或讓 SDK 從 **pip** 距離計算出來：

```python
# 20-pip 停損、40-pip 目標，自動計算手數（風險為餘額的 1%）
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### 訂單、部位、成交

這點常讓新手搞混，所以請記住：

* **訂單**是*指令*。
* **部位**是由此產生的*未平倉交易*。
* **成交**是構成一個部位的每一次*執行*（fill）。

在 MT5 上，這些是**各自獨立**的東西（不同於 MT4）。一筆成交的市價 BUY 會給你一個**部位**，以一個 **ticket** 識別——也就是 `buy_market()` 回傳、而 `close_position(ticket)` 接收的那個號碼。

---

## 🧩 了解 MT5 的密碼類型

MT5 為了安全與彈性而使用**兩種類型的密碼**：

### Master Password（主密碼）

- 對你交易帳戶的**完整存取權**
- 可開倉/平倉、存入/提領資金、變更設定
- **這就是你在帳戶註冊時建立的密碼**
- 請在以下情況使用此密碼：
  - 交易（包括 PyMT5 應用程式）
  - 變更帳戶設定
  - 提領資金（真實帳戶）

### Investor Password（唯讀密碼）

- 對你帳戶的**僅檢視存取權**
- 可查看交易、餘額、歷史 - **但無法交易**
- 適用於：
  - 與他人（投資人、朋友）分享你的交易績效
  - 無風險地監控你的帳戶
  - 稽核與分析工具

**如何取得你的 investor password：**

1. 在 MT5 中，前往 **Tools → Options**
2. 選擇 **Server** 分頁
3. 點選「Investor Password」旁的 **Change**
4. 設定一個新的 investor password

---

## 選擇經紀商（選用）

雖然你可以使用 MetaQuotes demo 伺服器來練習，但你可能會想為了以下目的選擇特定的經紀商：

- 日後進行真實交易
- 更好的 demo 條件（Spread、商品）
- 特定區域的支援

### 熱門的 MT5 經紀商：

**備註**：這並非財務建議。選擇經紀商前，請務必自行研究。

- **IC Markets** - 以外匯與低 Spread 聞名
- **Pepperstone** - 監管良好、對新手友善
- **OANDA** - 聲譽卓著，接受美國客戶
- **XM** - 開戶容易、帳戶類型眾多
- **RoboForex** - 適合自動化交易
- **FxPro** - 極佳的 demo 交易條件（PyMT5 範例中使用）

### 該注意什麼：

- ✅ **監管** - 檢查是否受 FCA、ASIC、CySEC 等監管。

- ✅ **支援 MT5** - 確認他們提供 MT5（而不只是 MT4）。

- ✅ **demo 帳戶** - 免費且無到期限制的 demo（不過 demo 帳戶通常維持 30 天，之後就會變為停用）。

- ✅ **良好的 Spread** - 較低的 Spread = 較低的交易成本。

- ✅ **客戶支援** - 以你的語言提供即時回應的支援。

---

## 接下來呢？

既然你已經有了 demo 帳戶並了解了基礎知識，就可以準備進入：

### 1. 設定 PyMT5

依照我們主要的入門指南，把 PyMT5 連線到你的 MT5 帳戶：

👉 **[PyMT5 入門](GETTING_STARTED.md)**

### 2. 了解 API 架構

PyMT5 建立在**三個層級**之上，從底層到高層。你可以依需求選擇從哪裡開始：

#### 第 1 層：MT5Account（底層 gRPC 基礎）
👉 **[MT5Account 總覽](../MT5Account/MT5Account.Master.Overview.md)**

- 對 MT5 終端機的**直接 gRPC 呼叫**
- **一切的基礎** - 其他所有層級內部都使用它
- 最大的控制權與彈性
- 最適合：需要細緻控制的進階使用者

#### 第 2 層：MT5Service（便利的包裝器）
👉 **[MT5Service 總覽](../MT5Service/MT5Service.Overview.md)**

- 在 MT5Account gRPC 呼叫之上的**包裝方法**
- 簡化的 error 處理與回應解析
- 比原始 gRPC 更容易使用
- 最適合：最常見的交易情境

#### 第 3 層：MT5Sugar（高層輔助工具）
👉 **[MT5Sugar API 總覽](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **語法糖**與便利方法
- 可鏈式串接的操作、智慧預設值
- 最直覺、對新手最友善
- 最適合：快速原型開發與簡單策略

---

## 重要提醒

### 🛡️ 安全

- **切勿將你的 master password 分享**給任何人
- 監控/分析工具請使用 investor password
- 妥善保管你的憑證（使用密碼管理器）

### 📊 風險管理

- demo 帳戶**零風險**，但要養成好習慣：
  - 永遠使用 Stop Loss
  - 每筆交易承擔的風險不要超過 1-2%
  - 了解部位手數的計算方式

### 🧪 測試

- 先**在 demo 上**測試你所有的 PyMT5 程式碼
- 以數週/數月、而非數天來驗證策略
- 紙上交易（demo）並不保證真實的結果

### 📚 學習

- 交易的學習曲線很陡
- 專注於學習，而非賺錢
- 可考慮課程、書籍與社群

---

## 實用的 Python 指令

### 安裝

```bash
# 安裝 PyMT5 套件與所有相依套件
pip install MetaRpcMT5
```

### 執行範例

```bash
# 先前往 examples 資料夾
cd examples

# 選項 1：依編號執行特定範例
python main.py 1

# 選項 2：互動式選單
python main.py

# 選項 3：直接執行範例檔案
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### 檢查環境

```bash
# 驗證 Python 版本（需 3.8+）
python --version
```

---

**準備好開始寫程式了嗎？** 前往[入門](GETTING_STARTED.md)，把 PyMT5 連線到你的 MT5 帳戶！

**祝你的交易之旅順利！🚀**
