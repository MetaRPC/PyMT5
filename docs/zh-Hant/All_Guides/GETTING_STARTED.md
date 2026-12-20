# PyMT5 入門

> **快速設定與總覽** - 在數分鐘內開始使用 PyMT5（適用於 MetaTrader 5 的 Python）自動化你的交易。

---

## 🎯 PyMT5 是什麼？

**PyMT5** 是一套工業級、型別安全的 Python 用戶端函式庫，透過高效能的 **gRPC** 與 **MetaTrader 5** 終端機互動。它免去了複雜的 C++ DLL 包裝器，提供直接且可靠的程式化交易。

它分為可自由組合的**三個層級**：

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — 原始 gRPC、protobuf 輸入/輸出、完全控制。
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — 具型別的物件、單純的引數。
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — 單行輔助工具。

關於它們如何協同運作，請見[專案地圖](PROJECT_MAP.md)。

### 🌟 主要優勢

-  **高吞吐量**：原生 gRPC 串流，達成亞毫秒級的價格 tick 與交易執行。
-  **三層架構**：底層 gRPC（`MT5Account`）、具型別的包裝方法（`MT5Service`）與高層便利功能（`MT5Sugar`）。
-  **具韌性的連線**：自動重連、指數退避，以及透明的 channel 自我修復。
-  **完整涵蓋**：跨三個層級提供完整的 MT5 終端機 API——帳戶、市場資料、交易與即時串流。

---

## 📦 安裝與下載

使用 PyMT5 有兩種方式——取用**我們現成的專案**，或只取用 **protobuf stub** 自行建構你的用戶端。

### 1 · 取用我們的專案（推薦）

我們所建構的完整成品：三個層級（`MT5Sugar` / `MT5Service` / `MT5Account`）、具型別的包裝器，以及產生的 stub——全部串接在一起。三層 SDK 隨**儲存庫**一同提供，因此請將其複製（clone），並從 `package/` 安裝底層用戶端：

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # 安裝 MetaRpcMT5（MT5Account + protobuf stub）
python examples/read_account.py     # 唯讀的首次執行
```

這會從已安裝的 `MetaRpcMT5` 套件提供 `MT5Account`（底層），**外加** `MT5Service` 與 `MT5Sugar`（位於 `src/pymt5/` 的中/高層）以及可執行的 `examples/`。

> 🎓 **新來的？從完整的儲存庫開始（上方的 `git clone`）。** 這是最好的入門方式：你會得到並排的**三個層級**（`MT5Account` → `MT5Service` → `MT5Sugar`），以及**在每一層之上撰寫的**現成**範例**，可供你執行與閱讀。先用這種方式學習 SDK——只有在你上手之後，才應考慮從原始 proto 自行建構（下方選項 2）。

> 兩種匯入寫法皆可：`from MetaRpcMT5 import MT5Account` 與 `from pymt5 import MT5Account, MT5Service, MT5Sugar`。

### 2 · 只取用 proto 並自行建構（原始 gRPC）

**適合進階用途——在你熟悉 SDK 之後。** 略過我們的層級，直接從產生的 stub 與閘道通訊。stub 位於 **`package/MetaRpcMT5/`** 資料夾（`mt5_term_api_*_pb2.py`、`*_pb2_grpc.py` 以及 helper）。

**只下載 `package/` 資料夾**（而非整個儲存庫）——例如：

```bash
# A) 最快 — 只抓取子資料夾（無 git 歷史）
npx degit MetaRPC/PyMT5/package package

# B) 純 git — 只 sparse-checkout package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

接著在旁邊安裝 gRPC + protobuf 執行環境：

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

原始的 **`.proto`** 來源（可用於為其他語言或版本重新產生 stub）位於 **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*。

> ⚠️ **stub 並非獨立運作——請取用整個 `package/MetaRpcMT5/` 資料夾，而非單一檔案。** 每個 `*_pb2.py` 都會交叉匯入其同層檔案與 `helpers/` 子資料夾。此路徑給你的是**沒有三層 SDK 的原始 gRPC**——請見 [Protobuf 檢視器](PROTOBUF_INSPECTOR_GUIDE.md)。

---

## 🔑 API 金鑰與驗證

連線至 MetaRPC 生產端點（`mt5.mrpc.pro:443`）需要 API 金鑰：

1. **註冊**：在 [https://mrpc.pro/signup](https://mrpc.pro/signup) 免費建立帳戶。
2. **產生 API 金鑰**：在你位於 [https://mrpc.pro/my](https://mrpc.pro/my) 的 MetaRPC Portal 儀表板中，前往 **API Keys** 以產生並複製你的個人 API token。
3. **設定連線**：在你的連線設定中，連同伺服器位址（`mt5.mrpc.pro:443`）一併傳入你的 API 金鑰 / token——或改為設定 `MRPC_API_KEY` 環境變數，而非寫死在程式碼中。

> 💡 **`TRIAL` / 免金鑰。** 還沒有帳戶？傳入字面值 `TRIAL` 作為金鑰即可連線先行試用。你自己的金鑰——註冊即免費取得——則用於一般用途。

你還需要一個 MT5 **demo** 帳戶（login / password / server，例如 `MetaQuotes-Demo`）——請見 [MT5 新手入門](MT5_For_Beginners.md) 以建立一個（一鍵 $1，或透過 MT5 終端機免費取得）。

### 🆔 Session ID 為自動產生

你永遠不需要呼叫 `GetId` 或提供 `id` 標頭。在 `Connect` / `ConnectEx` 時，伺服器會產生終端機工作階段 GUID（`terminalInstanceGuid`），而 SDK 會自動將它——連同你的 `APIKey`——附加到之後的每個請求與串流。

---

## 🔌 連線並讀取帳戶

只需底層用戶端即可完成連線與讀取：

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"餘額: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 第一筆交易（demo）

把 account 包進 **Sugar**，即可在你的 demo 帳戶上進行單行交易：

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # 微小的 demo 部位
print("已開倉 #", ticket)
await sugar.close_position(ticket)
```

交易輔助工具在經紀商拒單時會拋出例外——請用 `try/except` 包起來。請見 [回傳碼與 error 模型](RETURN_CODES_REFERENCE.md)。

---

## 🪜 下降一層

Sugar 包裝 Service，而 Service 包裝 Account——每當你需要較高層未對外提供的功能時，就改用較低的層級：

```python
service = sugar.service          # MT5Service — 具型別的物件
account = service.get_account()  # MT5Account — 原始 protobuf

quote = await service.get_symbol_tick("EURUSD")   # 具型別的 tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # 原始 protobuf *Data
```

---

## 🗺️ 文件導覽圖

為了充分發揮 PyMT5，請依此建議的閱讀順序進行：

1.  **[你的第一個專案](Your_First_Project.md)** - 在 10 分鐘內建構並執行一個可運作的專案。
2.  **[專案地圖](PROJECT_MAP.md)** - 了解 3 個架構層級與互動流程。
3.  **[詞彙表](GLOSSARY.md)** - MetaTrader 5 與演算法交易的必備術語。
4.  **[MT5 新手入門](MT5_For_Beginners.md)** - 逐步完成終端機設定與 demo 帳戶指南。
5.  **[gRPC 串流](GRPC_STREAM_MANAGEMENT.md)** - 訂閱 tick、交易、DOM 與部位更新。
6.  **[回傳碼](RETURN_CODES_REFERENCE.md)** - 經紀商與閘道回傳碼的完整參考。
7.  **[SDK 生態系](SDK_Ecosystem.md)** - PyMT5 如何與 **Trade Copier**（[PyCopier](https://github.com/MetaRPC/PyCopier)）搭配，以跨帳戶鏡像交易。
