# PyMT5 入門

> **快速設定同概覽** — 幾分鐘內就可以用 PyMT5（MetaTrader 5 嘅 Python）開始自動化交易。

---

## 🎯 PyMT5 係咩？

**PyMT5** 係一套工業級、型別安全嘅 Python 用戶端函式庫，靠高效能 **gRPC** 同 **MetaTrader 5** 終端機溝通。佢唔使搞複雜嘅 C++ DLL 包裝，直接畀你可靠嘅程式化交易。

成個 SDK 分成可以自由混用嘅**三層**：

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — 原始 gRPC、protobuf 入／出、完全控制。
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — 有型別嘅物件、乾淨參數。
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — 一行就搞掂嘅 helper。

想知佢哋點樣夾埋一齊，睇 [專案地圖](PROJECT_MAP.md)。

### 🌟 主要優勢

-  **高吞吐量**：原生 gRPC streaming，價格 tick 同落單可以去到亞毫秒級。
-  **三層架構**：底層 gRPC（`MT5Account`）、有型別嘅包裝方法（`MT5Service`）、高層便利層（`MT5Sugar`）。
-  **穩陣連線**：自動重連、指數退避，同埋透明嘅 channel 自我修復。
-  **完整覆蓋**：跨三層包晒成個 MT5 終端機 API——帳戶、市場資料、交易同即時 streaming。

---

## 📦 安裝同下載

用 PyMT5 有兩條路——拎**我哋現成嘅專案**，或者淨係拎 **protobuf stub** 自己砌用戶端。

### 1 · 拎我哋嘅專案（推薦）

我哋砌好嘅成套嘢：三層（`MT5Sugar` / `MT5Service` / `MT5Account`）、有型別嘅包裝，同埋產生出嚟嘅 stub——全部駁好。三層 SDK **跟住 repo 一齊嚟**，所以 clone 完，再由 `package/` 安裝底層用戶端就得：

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # 安裝 MetaRpcMT5（MT5Account + protobuf stub）
python examples/read_account.py     # 第一次用：淨係讀，唔落單
```

咁樣你會由已安裝嘅 `MetaRpcMT5` package 攞到 `MT5Account`（底層），**外加** `MT5Service` 同 `MT5Sugar`（喺 `src/pymt5/` 嘅中／高層），同埋可以跑嘅 `examples/`。

> 🎓 **第一次嚟？由成個 repo 開始（上面嗰句 `git clone`）。** 呢條係最好嘅入門路：你會並排見到**三層**（`MT5Account` → `MT5Service` → `MT5Sugar`），同埋**每一層都有人寫好**、可以直接跑同睇嘅**範例**。先用呢種方式學 SDK——等你上手之後，先至考慮由原始 proto 自己砌（下面選項 2）。

> 兩種 import 寫法都得：`from MetaRpcMT5 import MT5Account` 同 `from pymt5 import MT5Account, MT5Service, MT5Sugar`。

### 2 · 淨係拎 proto，自己砌（原始 gRPC）

**適合進階用途——等你已經識 SDK 之後。** 跳過我哋嘅層，直接用產生出嚟嘅 stub 同閘道傾偈。stub 放喺 **`package/MetaRpcMT5/`** 資料夾（`mt5_term_api_*_pb2.py`、`*_pb2_grpc.py`，同埋 helpers）。

**淨係下載 `package/` 資料夾**（唔使成個 repo）——例如：

```bash
# A) 最快 — 淨係拎子資料夾（冇 git 歷史）
npx degit MetaRPC/PyMT5/package package

# B) 純 git — 淨係 sparse-checkout package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

跟住一齊安裝 gRPC + protobuf 執行環境：

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

原始 **`.proto`** 來源（可以用嚟為其他語言或者版本重新產生 stub）喺 **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*。

> ⚠️ **stub 唔係獨立檔——要拎成個 `package/MetaRpcMT5/` 資料夾，唔好淨拎單個檔。** 每個 `*_pb2.py` 都會交叉 import 同層檔案同 `helpers/` 子資料夾。呢條路畀你嘅係**冇三層 SDK 嘅原始 gRPC**——睇 [Protobuf 檢視器](PROTOBUF_INSPECTOR_GUIDE.md)。

---

## 🔑 API 金鑰同驗證

連去 MetaRPC 生產端點（`mt5.mrpc.pro:443`）要有 API 金鑰：

1. **註冊**：去 [https://mrpc.pro/signup](https://mrpc.pro/signup) 免費開帳戶。
2. **產生 API 金鑰**：喺 [https://mrpc.pro/my](https://mrpc.pro/my) 嘅 MetaRPC Portal 儀表板入面，去 **API Keys** 產生同複製你自己嘅 API token。
3. **設定連線**：喺連線設定入面，連同伺服器位址（`mt5.mrpc.pro:443`）一齊傳入你嘅 API 金鑰／token——或者改設 `MRPC_API_KEY` 環境變數，唔好寫死喺程式碼。

> 💡 **`TRIAL`／免金鑰。** 未開帳戶？傳入字面值 `TRIAL` 做金鑰就可以先連線試吓。你自己嘅金鑰——註冊就免費攞——用嚟做正常用途。

你仲需要一個 MT5 **demo** 帳戶（login／password／server，例如 `MetaQuotes-Demo`）——睇 [MT5 新手入門](MT5_For_Beginners.md) 開一個（一掣 $1，或者經 MT5 終端機免費攞）。

### 🆔 Session ID 會自動產生

你永遠唔使叫 `GetId`，亦唔使自己提供 `id` 標頭。喺 `Connect`／`ConnectEx` 嗰陣，伺服器會產生終端機工作階段 GUID（`terminalInstanceGuid`），SDK 會自動將佢——連同你嘅 `APIKey`——掛去之後每一個請求同 stream。

---

## 🔌 連線同讀帳戶

淨係用底層用戶端已經夠你連線同讀數：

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

## 💸 第一單交易（demo）

將 account 包入 **Sugar**，就可以喺 demo 帳戶一行落單：

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # 好細嘅 demo 倉
print("已開倉 #", ticket)
await sugar.close_position(ticket)
```

交易 helper 喺經紀商拒單嗰陣會拋例外——用 `try/except` 包住。睇 [回傳碼同 error 模型](RETURN_CODES_REFERENCE.md)。

---

## 🪜 落多一層

Sugar 包住 Service，Service 包住 Account——高層冇暴露嘅嘢，隨時可以伸手去低一層攞：

```python
service = sugar.service          # MT5Service — 有型別嘅物件
account = service.get_account()  # MT5Account — 原始 protobuf

quote = await service.get_symbol_tick("EURUSD")   # 有型別嘅 tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # 原始 protobuf *Data
```

---

## 🗺️ 文件導覽

想用盡 PyMT5，跟住呢個建議閱讀次序：

1.  **[你嘅第一個專案](Your_First_Project.md)** — 10 分鐘砌好同跑通一個可運作專案。
2.  **[專案地圖](PROJECT_MAP.md)** — 搞清楚三層架構同互動流程。
3.  **[詞彙表](GLOSSARY.md)** — MetaTrader 5 同演算法交易必備術語。
4.  **[MT5 新手入門](MT5_For_Beginners.md)** — 一步步設定終端機同 demo 帳戶。
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** — 訂閱 tick、成交、DOM 同倉位更新。
6.  **[回傳碼](RETURN_CODES_REFERENCE.md)** — 經紀商同閘道回傳碼完整參考。
7.  **[SDK 生態系](SDK_Ecosystem.md)** — PyMT5 點同 **Trade Copier**（[PyCopier](https://github.com/MetaRPC/PyCopier)）搭配，跨帳戶鏡像交易。
