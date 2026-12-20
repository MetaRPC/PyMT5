# 🗺️ PyMT5 專案地圖

> 整個專案以一棵加註解的樹呈現，並附連結。**連結指向各區段的*總覽*，而非個別方法頁面**——開啟總覽即可深入其中的各個方法。

---

## 🧱 三個層級

PyMT5 由三個彼此解耦的層級構成。你的程式碼可以從任一層級切入。

| 層級 | 原始碼 | 用途 | 總覽 |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | 建立在 Service 之上的便利功能：基於風險的手數計算、價格/數量正規化、點數偏移輔助工具、批次平倉/取消。 | [MT5Sugar 總覽](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | 具型別的 facade：乾淨的簽章，回傳可直接使用的 Python 資料（無原始 proto）。多數程式碼使用的層級。 | [MT5Service 總覽](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | 底層 gRPC：proto 請求/回覆、連線/工作階段、自動重連、串流。其餘一切都建立在它之上。 | [MT5Account 總覽](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
你的程式碼  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC 閘道 → MT5 終端機
```

---

## 🌳 儲存庫樹狀結構

- **`PyMT5/`** — 儲存庫根目錄（範例/示範專案；SDK 本身是可匯入的 `pymt5` 套件）
  - **`src/pymt5/`** — 你 `import` 的套件
    - `mt5_service.py` — **第 2 層**原始碼 → [MT5Service 總覽](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **第 3 層**原始碼 → [MT5Sugar 總覽](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — 底層 gRPC 層
    - `mt5_account.py` — **第 1 層**原始碼 → [MT5Account 總覽](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`、連線與重試輔助工具
    - `*_pb2.py` / `*_pb2_grpc.py` — 產生的 gRPC / protobuf stub（原始契約）
  - **`examples/`** — 可執行的示範（編號選單），由 `main.py` 啟動
    - `main.py` — 互動式選單 / CLI 執行器 → [入門](GETTING_STARTED.md)
    - **`0_common/`** — 共用輔助工具（`demo_helpers.py`、`progress_bar.py`）+ `settings.json`（你的 MT5 憑證）· protobuf inspector (16) → [Protobuf 檢視器](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account 總覽](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service 總覽](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar 總覽](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies 總覽](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode 沙箱](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — 本文件網站（見下方地圖）
  - **`tests/`** — 單元測試
  - `mkdocs.yml` — 文件網站設定 · `.github/workflows/` — CI

---

## 📚 文件樹狀結構

- **`docs/`**
  - [首頁](../index.md) — 登陸頁面
  - **`All_Guides/`** — 各份指南（Getting Started、Your First Project、Glossary、Sync vs Async、gRPC Streaming、ENUMs、Return Codes……）；可在左側導覽或[文件網站](https://metarpc.github.io/PyMT5/)上瀏覽
  - **`MT5Account/`** — 底層 gRPC 文件 → [總覽](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(內含各方法頁面)*
  - **`MT5Service/`** — 具型別的 facade 文件 → [總覽](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(內含各方法頁面)*
  - **`MT5Sugar/`** — 便利 API 文件 → [總覽](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(內含各方法頁面)*
  - **`Strategies/`** — 五個 orchestrator → [總覽](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(內含各策略頁面)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — 資產與佈景主題

> `MT5Account/`、`MT5Service/`、`MT5Sugar/` 與 `Strategies/` 資料夾收錄各方法 / 各策略頁面。依設計，本地圖只連結它們的**總覽**——每份總覽都是通往其細節頁面的索引。

---

## 🎯 你該使用哪一層？

- **多數交易應用 → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)。** 風險計算手數與自動正規化可保護你免於 off-quote 與無效數量的拒單。
- **自訂執行 → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)。** 當你自行管理手數計算/正規化時使用的具型別呼叫。
- **協定層級的控制 → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)。** 原始 proto 結構與串流。
