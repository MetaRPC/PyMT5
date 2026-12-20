# 🗺️ PyMT5 專案地圖

> 成個專案用一棵加咗註解嘅樹嚟睇，連埋連結。**連結只去各區段嘅*總覽*，唔會直接指去單一方法頁**——開總覽就可以再鑽入各個方法。

---

## 🧱 三層

PyMT5 由三個互相解耦嘅層砌成。你嘅程式碼可以由任何一層切入。

| 層 | 原始碼 | 做咩 | 總覽 |
| ----- | ------ | ------------ | -------- |
| **3 · MT5Sugar** | `src/pymt5/mt5_sugar.py` | 建喺 Service 上面嘅便利功能：按風險計手數、價格／數量正規化、點數偏移 helper、批次平倉／取消。 | [MT5Sugar 總覽](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) |
| **2 · MT5Service** | `src/pymt5/mt5_service.py` | 有型別嘅 facade：乾淨簽章，回傳即用嘅 Python 資料（冇原始 proto）。多數程式碼用呢一層。 | [MT5Service 總覽](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) |
| **1 · MT5Account** | `package/MetaRpcMT5/mt5_account.py` | 底層 gRPC：proto 請求／回覆、連線／工作階段、自動重連、streaming。其他一切都建喺佢上面。 | [MT5Account 總覽](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) |

```
你嘅程式碼  →  MT5Sugar  →  MT5Service  →  MT5Account  →  gRPC  →  MetaRPC 閘道 → MT5 終端機
```

---

## 🌳 Repo 樹狀結構

- **`PyMT5/`** — repo 根目錄（範例／示範專案；SDK 本身係可以 `import` 嘅 `pymt5` package）
  - **`src/pymt5/`** — 你 `import` 嗰個 package
    - `mt5_service.py` — **第 2 層**原始碼 → [MT5Service 總覽](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - `mt5_sugar.py` — **第 3 層**原始碼 → [MT5Sugar 總覽](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
  - **`package/MetaRpcMT5/`** — 底層 gRPC 層
    - `mt5_account.py` — **第 1 層**原始碼 → [MT5Account 總覽](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`helpers/`** — `errors.py`、連線同重試 helper
    - `*_pb2.py` / `*_pb2_grpc.py` — 產生出嚟嘅 gRPC／protobuf stub（原始契約）
  - **`examples/`** — 可以跑嘅示範（編號選單），由 `main.py` 啟動
    - `main.py` — 互動式選單／CLI runner → [入門](GETTING_STARTED.md)
    - **`0_common/`** — 共用 helper（`demo_helpers.py`、`progress_bar.py`）+ `settings.json`（你嘅 MT5 憑證）· protobuf inspector (16) → [Protobuf 檢視器](PROTOBUF_INSPECTOR_GUIDE.md)
    - **`1_lowlevel/`** — `01`–`03` → [MT5Account 總覽](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)
    - **`2_service/`** — `04`–`05` → [MT5Service 總覽](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)
    - **`3_sugar/`** — `06`–`10` → [MT5Sugar 總覽](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)
    - **`4_orchestrators/`** — `11`–`15` → [Strategies 總覽](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/)
    - **`5_usercode/`** — `17` → [UserCode 沙箱](USERCODE_SANDBOX_GUIDE.md)
  - **`docs/`** — 呢個文件網站（見下方地圖）
  - **`tests/`** — 單元測試
  - `mkdocs.yml` — 文件網站設定 · `.github/workflows/` — CI

---

## 📚 文件樹狀結構

- **`docs/`**
  - [首頁](../index.md) — 登陸頁
  - **`All_Guides/`** — 各份指南（Getting Started、Your First Project、Glossary、Sync vs Async、gRPC Streaming、ENUMs、Return Codes……）；可以喺左邊導覽或者[文件網站](https://metarpc.github.io/PyMT5/)睇
  - **`MT5Account/`** — 底層 gRPC 文件 → [總覽](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/) *(入面有各方法頁)*
  - **`MT5Service/`** — 有型別嘅 facade 文件 → [總覽](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/) *(入面有各方法頁)*
  - **`MT5Sugar/`** — 便利 API 文件 → [總覽](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/) *(入面有各方法頁)*
  - **`Strategies/`** — 五個 orchestrator → [總覽](https://metarpc.github.io/PyMT5/Strategies/Strategies.Master.Overview/) *(入面有各策略頁)*
  - `Guide_Images/` · `styles/` · `javascripts/` · `includes/` — 資產同佈景主題

> `MT5Account/`、`MT5Service/`、`MT5Sugar/` 同 `Strategies/` 資料夾收錄各方法／各策略頁。按設計，本地圖淨係連佢哋嘅**總覽**——每份總覽就係通往細節頁嘅索引。

---

## 🎯 你應該用邊一層？

- **多數交易應用 → [MT5Sugar](https://metarpc.github.io/PyMT5/MT5Sugar/MT5Sugar.Master.Overview/)。** 按風險計手數同自動正規化，幫你避開 off-quote 同無效數量拒單。
- **自訂執行 → [MT5Service](https://metarpc.github.io/PyMT5/MT5Service/MT5Service.Overview/)。** 你自己管手數／正規化嗰陣，用有型別嘅呼叫。
- **協定層控制 → [MT5Account](https://metarpc.github.io/PyMT5/MT5Account/MT5Account.Master.Overview/)。** 原始 proto 結構同 stream。
