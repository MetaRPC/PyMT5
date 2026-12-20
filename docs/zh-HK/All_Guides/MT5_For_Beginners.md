# MT5 新手入門：你嘅交易第一步

歡迎！呢份指南專為從未接觸過 MetaTrader 5 或者交易嘅完全新手而寫。我哋會一步步帶你搞掂入門要識嘅嘢。

---

## MetaTrader 5（MT5）係咩？

**MetaTrader 5** 係一個好勁嘅交易平台，全球過百萬交易員都用緊。佢畀你可以：

- 交易外匯、股票、商品同加密貨幣
- 用圖表同指標分析市場
- 執行自動化交易策略
- 即時監察你嘅倉位

將 MT5 想像成進入金融市場嘅「駕駛艙」。PyMT5 就係畀你用 Python，以程式化方式操控呢個駕駛艙。

---

## Demo 帳戶 vs 真實帳戶：安全起步

### 點解要由 demo 帳戶開始？

**demo 帳戶**係用虛擬資金、零風險嘅練習帳戶。基於以下幾個理由，我哋**強烈建議**由 demo 開始：

- ✅ **零風險** — 用虛擬資金練習（通常 $10,000 – $100,000）
- ✅ **真實市場條件** — 即時價格同市場行為
- ✅ **熟悉平台** — 未用真錢之前，先搞清楚 MT5 點運作
- ✅ **測試你嘅程式碼** — 好適合開發同測試 PyMT5 應用

### 真實帳戶

**真實帳戶**用嘅係你嘅真錢。淨係喺你符合以下條件先轉去真實交易：

- 已經識得 MT5 點運作
- 已經喺 demo 上徹底測過你嘅策略
- 清楚入面涉及嘅風險

---

## 快速開始：開一個 demo 帳戶

你可以兩種方式攞 MT5 demo 帳戶——經 MetaRPC Explorer **即時用 $1 開**，或者喺 MT5 終端機**免費**開一個（下面逐步路線）。

### ⚡ 最快——喺 mrpc.pro 一掣搞掂（$1）

**[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)**（一個即時 API 試驗場）可以即開 demo 帳戶——唔使安裝終端機：

1. 開 **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)**（請先登入）。你嘅 **API key** 已經顯示喺頂部（*Active* · **Copy key**）。
2. demo **伺服器固定係 `MetaQuotes-Demo`**。撳 **Open demo account ($1)**。呢 **$1 會由你嘅 MetaRPC 餘額扣走**（持有你 API key 嗰個帳戶）——*唔係*向經紀商收。
3. demo 會**即時**開好，連埋現成嘅 **login／password／server**——你甚至可以直接喺嗰頁跑真正嘅 API 呼叫（金鑰會自動掛上）。

複製 demo 嘅 **login／password／server**，跟住直接跳去 [入門](GETTING_STARTED.md)，用 Python 連線。

### 🖥️ 免費——喺 MT5 終端機開 demo

免費路線：直接經 MT5 終端機應用程式開一個 MetaQuotes demo 帳戶。本節其餘部分會一步步帶你完成。

### 步驟 1️⃣：下載同安裝 MT5 終端機

1. 去 MetaTrader 官方網站：[https://www.metatrader5.com/en/download](https://www.metatrader5.com/en/download)

2. 下載適合你作業系統嘅版本（Windows／Mac／Linux）

3. 安裝應用程式

---

### 步驟 2️⃣：啟動 MT5，搵 Navigator 面板

你開 MetaTrader 5 應用程式嗰陣，通常會見到一個彈出視窗，提供：

- 註冊 MQL 社群

- 開新帳戶，或者登入已有帳戶

如果呢個彈出視窗冇自動出現，你就要搵 **Navigator** 面板。

![Navigator 面板位置](../Guide_Images/1.%20NAV.png)


**點樣搵 Navigator 面板：**

**Navigator** 面板通常喺螢幕**左邊**，喺 **Market Watch** 面板下面。

**喺 Navigator 面板入面**你會見到幾個區段：

- 帳戶（Accounts）
- 訂閱（Subscriptions）
- 技術指標（Indicators）
- Expert Advisors
- 以及其他

---

### 步驟 3️⃣：開新嘅 demo 帳戶

1. 喺 **Navigator** 面板入面，搵 **Accounts** 區段
2. 喺「Accounts」上**撳右鍵**
3. 由右鍵選單揀 **"Open an account"**

咁就會打開經紀商伺服器搜尋面板。

---

### 步驟 4️⃣：揀 MetaQuotes Demo 伺服器

喺經紀商搜尋視窗入面，你會見到一列可用嘅 MT5 伺服器。

**第一次開 demo，我哋用最簡單嗰個：**

- 喺列表搵 **"MetaQuotes-Demo"** 或者 **"MetaQuotes Ltd"**
- 呢個係 MetaTrader 開發者提供嘅標準 demo 伺服器
- 如果唔即刻見到，用頂部嘅搜尋欄搵

**揀好 MetaQuotes 伺服器**，再撳 **Next**。

![MetaQuotes 伺服器選擇](../Guide_Images/2.%20META.png)

---

### 步驟 5️⃣：揀帳戶類型

下一個畫面會有選項：

- **Open a new demo account**（最頂嗰個）
- 登入已有帳戶（demo 或者真實）

**揀 "Open a new demo account"**，再撳 **Next**。

![開新 demo 帳戶](../Guide_Images/3.%20OPEN.png)


---

### 步驟 6️⃣：填寫個人資料

而家你會見到一張表格，要你填：

- **Name**：你嘅名
- **Last Name**：你嘅姓
- **Email**：你嘅電郵
- **Phone**：可選（demo 可以唔填）
- **Account Type**：揀你想要嘅帳戶設定
- **Deposit**：虛擬金額（例如 $10,000）
- **Leverage**：1:100 係不錯嘅起步點
- **Currency**：USD、EUR 等等

**剔選方格**同意條款，再撳 **Next**。

![個人資料表格](../Guide_Images/4.%20creator.png)

---

### 步驟 7️⃣：儲好你嘅帳戶憑證

MT5 而家會開好你嘅 demo 帳戶，同埋顯示憑證：

**畫面會顯示嘅重要憑證：**

- **Login**：你嘅帳戶號碼（例如 591129415）
- **Password**：用嚟交易嘅主密碼
- **Investor Password**：唯讀密碼（用嚟監察）
- **Server**：伺服器名稱（例如 "MetaQuotes-Demo"）

**⚠️ 極度重要**：**即刻儲好呢啲憑證！** 之後你會用嚟：

- 再登入 MT5
- 喺 `examples/0_common/settings.json` 設定 PyMT5

撳 **Finish** 完成開戶。

![帳戶憑證](../Guide_Images/5.%20OKK.png)

---

### 步驟 8️⃣：用你嘅憑證設定 PyMT5

而家你有咗 MT5 demo 帳戶，就要設定 PyMT5 去連佢。

1. 打開你嘅 PyMT5 專案
2. 去到 **`examples/0_common/settings.json`**
3. 填入啱啱儲好嘅憑證：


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

**重要提示：**

- **user**：換成你嘅 login 號碼
- **password**：換成你嘅密碼
- **mt_cluster**：用 MT5 顯示嘅伺服器名稱（例如 "MetaQuotes-Demo"）
- **host、port、grpc_server**：由 MetaRPC 團隊提供（保持原樣）
- **api_key**：你嘅 MetaRPC 金鑰；`"TRIAL"` 可以先試用（或者改設 `MRPC_API_KEY`）

---

### 步驟 9️⃣：確認 MT5 連線

返去 MT5 終端機：

1. MT5 應該會自動登入你個新 demo 帳戶
2. 睇下終端機視窗**右下角**——你應該會見到：
   - **綠色連線指示**（代表已經連去伺服器）
   - **你嘅帳戶餘額**（例如 $10,000）

**而家可以開始測試喇！**

---

### 步驟 🔟：開始測試 PyMT5

MT5 demo 帳戶開好、`settings.json` 又設好之後，就可以跑範例：

```bash
# 去到 examples 資料夾
cd examples

# 跑你第一個範例
python main.py 1

# 或者用互動式選單
python main.py
```

有交易操作發生嗰陣，你嘅 demo 餘額會跟住升或者跌。**盡情實驗**——虛擬錢，冇風險！

PyMT5 執行嘅所有交易都會即時喺 MT5 終端機出現。

---

## 💡 核心交易概念

未開始自動化之前，先搞掂呢幾個概念——之後睇文件會暢順好多。

### 同錢有關嘅詞

| 術語 | 一句講清 |
| ---- | ----------- |
| **Balance** | 你已經結算咗嘅錢（唔計未平倉）。 |
| **Equity** | Balance **加埋**而家開緊嘅倉嘅盈虧。 |
| **Margin** | 開倉期間「預留」住嘅錢。 |
| **Free margin** | 仲剩低、用嚟再開新倉嘅額度。 |

你一開倉，equity 就會跟住 tick 郁。平倉之後，結果會摺入 balance。喺 PyMT5 呢啲分別係 `sugar.get_balance()`、`sugar.get_equity()`、`sugar.get_margin()` 同 `sugar.get_free_margin()`。

### 買同賣

* **Buy**（做多／go long）——價格**升**你先賺。
* **Sell**（做空／go short）——價格**跌**你先賺。

你用 **lots**（手數／成交量）交易。`0.01` 係 micro lot——最細嘅常見手數，好適合學。

兩種入場方式：

* **Market order** — **而家**用現價成交（`sugar.buy_market`／`sugar.sell_market`）。
* **Pending order** — 等某個價。**LIMIT** 等更好嘅價；**STOP** 等突破（`sugar.buy_limit`／`sugar.sell_stop`……）。

### 保護一單交易

* **Stop-Loss（SL）** — 價格逆你行到某個程度就自動平倉。封頂虧損。
* **Take-Profit（TP）** — 到咗你嘅目標就自動平倉。

可以設成價格，或者交俾 SDK 由 **pip** 距離計出嚟：

```python
# 20-pip 停損、40-pip 目標，手數自動計（風險 = 餘額 1%）
lots = await sugar.calculate_position_size("EURUSD", risk_percent=1.0, sl_pips=20)
await sugar.buy_market_with_pips("EURUSD", lots, sl_pips=20, tp_pips=40)
```

### 訂單、倉位、成交

呢點好易搞亂新手，記住：

* **order（訂單）** 係*指示*。
* **position（倉位）** 係跟住嚟嘅*未平倉交易*。
* **deal（成交）** 係每一次*執行*（fill），用嚟砌成倉位。

喺 MT5，呢三樣係**分開**嘅（同 MT4 唔同）。一張已成交嘅市價 BUY 會畀你一個 **position**，用 **ticket** 識別——就係 `buy_market()` 回傳、同埋 `close_position(ticket)` 要收嘅嗰個號碼。

---

## 🧩 理解 MT5 密碼類型

為咗安全同靈活，MT5 用**兩種密碼**：

### Master Password（主密碼）

- 對你嘅交易帳戶有**完整權限**
- 可以開／平倉、存／提款、改設定
- **就係你開戶嗰陣設嘅密碼**
- 用嚟：
  - 交易（包括 PyMT5 應用）
  - 改帳戶設定
  - 提款（真實帳戶）

### Investor Password（投資者／唯讀密碼）

- 對帳戶有**唯讀權限**
- 可以睇交易、餘額、歷史——**但唔可以落單**
- 適合：
  - 同人分享你嘅交易表現（投資者、朋友）
  - 冇風險咁監察帳戶
  - 審計同分析工具

**點樣攞 investor password：**

1. 喺 MT5，去 **Tools → Options**
2. 揀 **Server** 分頁
3. 喺 "Investor Password" 隔離撳 **Change**
4. 設一個新嘅 investor password

---

## 揀經紀商（可選）

雖然練習可以用 MetaQuotes demo 伺服器，之後你可能想揀特定經紀商，因為：

- 之後要做真實交易
- 想要更好嘅 demo 條件（點差、品種）
- 需要特定地區支援

### 常見 MT5 經紀商：

**注意**：呢個唔係投資建議。揀經紀商之前請自己做功課。

- **IC Markets** — 外匯同低點差好多人用
- **Pepperstone** — 監管齊、對新手友好
- **OANDA** — 口碑穩，接受美國客戶
- **XM** — 開戶易，帳戶類型多
- **RoboForex** — 適合自動化交易
- **FxPro** — demo 條件出色（PyMT5 範例有用）

### 要睇啲咩：

- ✅ **監管** — 查清楚有冇 FCA、ASIC、CySEC 等監管。

- ✅ **支援 MT5** — 確認佢哋有 MT5（唔止 MT4）。

- ✅ **Demo 帳戶** — 免費、唔會即過期嘅 demo（不過 demo 通常約 30 日後會變非活躍）。

- ✅ **好點差** — 點差愈低，交易成本愈低。

- ✅ **客戶支援** — 支援夠快，最好有你識嘅語言。

---

## 跟住點？

而家你有咗 demo 帳戶，又搞掂基本概念，可以去：

### 1. 設定 PyMT5

跟住主入門指南，將 PyMT5 連去你嘅 MT5 帳戶：

👉 **[PyMT5 入門](GETTING_STARTED.md)**

### 2. 理解 API 架構

PyMT5 由低到高砌成**三層**。你可以按需要揀邊層開始：

#### 第 1 層：MT5Account（底層 gRPC 基礎）
👉 **[MT5Account 總覽](../MT5Account/MT5Account.Master.Overview.md)**

- 對 MT5 終端機嘅**直接 gRPC 呼叫**
- **一切嘅根基**——其他層內部都用佢
- 最大控制同靈活度
- 最適合：需要細粒度控制嘅進階用戶

#### 第 2 層：MT5Service（便利包裝）
👉 **[MT5Service 總覽](../MT5Service/MT5Service.Overview.md)**

- 包住 MT5Account gRPC 呼叫嘅**wrapper 方法**
- 簡化錯誤處理同回應解析
- 比原始 gRPC 好用
- 最適合：大多數常見交易場景

#### 第 3 層：MT5Sugar（高層 helper）
👉 **[MT5Sugar API 總覽](../MT5Sugar/MT5Sugar.Master.Overview.md)**

- **語法糖**同便利方法
- 可串嘅操作、智慧預設值
- 最直覺、對新手最友好
- 最適合：快速試作同簡單策略

---

## 重要提醒

### 🛡️ 安全

- **永遠唔好同人分享你嘅 master password**
- 監察／分析工具用 investor password
- 好好保管憑證（用密碼管理器）

### 📊 風險管理

- Demo 帳戶係**零風險**，但要養成好習慣：
  - 永遠設 Stop Loss
  - 每單唔好冒超過 1–2% 風險
  - 搞清楚倉位手數點計

### 🧪 測試

- 所有 PyMT5 程式碼都**先喺 demo 測**
- 用幾個星期／幾個月驗證策略，唔好淨睇幾日
- 模擬交易（demo）唔保證真實結果

### 📚 學習

- 交易學習曲線好陡
- 重心放喺學，唔係即賺
- 考慮課程、書本同社群

---

## 有用嘅 Python 指令

### 安裝

```bash
# 安裝連埋所有依賴嘅 PyMT5 package
pip install MetaRpcMT5
```

### 跑範例

```bash
# 先去到 examples 資料夾
cd examples

# 選項 1：用編號跑指定範例
python main.py 1

# 選項 2：互動式選單
python main.py

# 選項 3：直接跑範例檔
python 1_lowlevel/01_general_operations.py
python 3_sugar/06_sugar_basics.py
```

### 檢查環境

```bash
# 確認 Python 版本（需要 3.8+）
python --version
```

---

**準備開始寫 code？** 去 [入門](GETTING_STARTED.md)，將 PyMT5 連去你嘅 MT5 帳戶！

**祝你交易之路順利！🚀**
