# MetaRPC SDK 家族

> PyMT5 的定位——以及它如何與 **Trade Copier**（[PyCopier](https://github.com/MetaRPC/PyCopier)）搭配，以跨帳戶鏡像一套策略。

MetaRPC 提供兩個 SDK 家族。它們共用**相同的 owner API key**、連到 `*.mrpc.pro` 的**相同 gRPC-over-TLS 傳輸**、相同的 [mrpc.pro](https://mrpc.pro/explorer/mt5-client) 入口網站，以及相同的 demo 導入流程——但它們做的是不同的工作。

| 家族 | 工作 | 端點 | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDK** | 操作**單一**交易帳戶——連線、讀取、交易、串流 | `mt5.mrpc.pro:443` (MT5) | **PyMT5**、GoMT5、CSharpMT5、CppMT5、NodeMT5、RubyMT5、RustMT5（+ MT4 變體） |
| **Copier SDK** | 在帳戶**之間**鏡像交易（master → followers） | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier)、RubyCopier、NodeCopier、GoCopier、CSharpCopier…… |

**PyMT5 是一個 Terminal SDK。** 當你想把一個帳戶上發生的事*複製*到其他帳戶時，請改用 **Copier** SDK——在 Python 中那就是 **[PyCopier](https://github.com/MetaRPC/PyCopier)**（`pycopier`）。

---

## PyMT5 與 PyCopier 的關係

|  | **PyMT5**（本 SDK） | **PyCopier** |
| --- | --- | --- |
| 範圍 | 單一帳戶 | 一組 master → follower **配對** |
| 功能 | `quick_connect`、報價、`buy_market_with_sltp`、串流 | `start` · `list` · `pause` · `remove` 一個 copier |
| 端點 | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| 思考單位 | tick、部位、訂單 | 風險計算手數、暫停/恢復、複製日誌 |
| 風格 | **async**（`await`） | **async**（`await`） |

**一句話：** PyMT5 是在一個帳戶上*產生與觀察*交易之處；PyCopier 則是將它們*分發*給 follower 的方式。

兩者都是原生 `asyncio`，因此可嵌入同一個事件迴圈——你可以用 PyMT5 驅動 master，並在同一個 `async def main()` 中用 PyCopier 開啟 copier。

---

## copier 如何連接帳戶

一個 copier 會登錄**兩個**帳戶——一個 `master` 與一個 `slave`——每個都由一個 `pycopier.Account` 描述：

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| 欄位 | 意義 |
| ----- | ------- |
| `type` | 帳戶路由——`"MT5"`、`"MT4"`、`"CT"`（cTrader）、`"TL"`（TradeLocker），外加 `*_MTAPI` / `*_MRPC` 變體。部署必須啟用該路由。 |
| `user` | login（int） |
| `password` | 帳戶 password |
| `server` | 經紀商伺服器 / 叢集 |
| `id` | 已連線的終端機/工作階段 id——**僅 `CT` / `TL` 需要**；對於 MT5 請留空，copier 會以憑證連線。若你確實要傳入，請保留其確切格式。 |

> PyCopier 中**沒有 GUID 橋接輔助工具**（不同於某些同系列 SDK）。對於 MT4/MT5，copier 會自行從 `user` / `password` / `server` 連接 master 與 slave——你**不需要**把 PyMT5 的工作階段 handle 交給它。

---

## 安裝 PyCopier

PyCopier 採**原始碼安裝**（無需另外下載執行環境），需 Python **3.10+**：

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

接著：

```python
from pycopier import CopierService, StartRequest, Account
```

### owner key（`user_key`）

copier 以你的 **owner API key** 驗證，作為 `user_key` 傳入（以 `apikey` gRPC metadata 標頭送出）：

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` 為選用，預設為 `user_key`。
- copier **不接受 `TRIAL`**——它需要一個真正的 owner key（可列印的 ASCII，無空白字元）。對 TRIAL/空白金鑰呼叫 `CopierService.start` 會拋出 `ValueError`，而非回傳 `ok=False`。

---

## 端對端：在 master 上執行策略，並複製到 follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — copier 不接受 TRIAL

async def main():
    # 1 · 用 PyMT5 操作 MASTER 帳戶（Terminal SDK，mt5.mrpc.pro）
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... 照常在 master 上產生/觀察交易，例如：
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · 啟動一個 copier：MASTER -> FOLLOWER（PyCopier，在 copy.mrpc.pro 上）
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # 或 "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # 十進位字串 — lots 或倍數
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier 啟動失敗: {rep.error}")
    print(f"copier #{rep.copier_id} 執行中")

    # 3 · 管理它
    await svc.pause(rep.copier_id, True)    # 暫停
    await svc.pause(rep.copier_id, False)   # 恢復（沒有獨立的 resume()——pause(id, False)）
    # await svc.remove(rep.copier_id)       # 拆除
    await svc.close()

asyncio.run(main())
```

### 用流暢式建構器（`CopierSugar`）做同一件事

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # 或 .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## copier 的核心操作

所有方法都是 **async**，並回傳簡單的 reply 物件：

| 呼叫 | 回傳 | 備註 |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | 開始 master → slave 複製；約 180 秒逾時 |
| `await svc.list()` | `ListReply(ok, copiers, error)` | 每個 `CopierSummary` 都有 `id`、master/slave 的 `type`/`user`/`server`、`risk_type`、`risk_value`、`paused`、`pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` 暫停，`paused=False` 恢復 |
| `await svc.remove(copier_id)` | `SimpleReply` | 移除該 copier |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` 串流 | 即時複製事件 |
| `await svc.close()` | — | 關閉用戶端 channel |

### 風險計算手數（`risk_type`）

| `risk_type` | `risk_value` 的意義 |
| ----------- | ------------------ |
| `LotMultiplier`（預設） | 將 master 的手數乘以此倍數 |
| `FixedLot` | 總是在 follower 上開啟這麼多 lots |
| `FixedBalanceMultiplier` | 依餘額比例縮放（將 `fixed_master_balance` 設為分母） |

（另有兩種計算手數政策存在，但此處未記錄。）

---

## 陷阱

- **`start` / `list` / `pause` / `remove` 會把 gRPC error 轉成 `ok=False` 回覆**；而*設定*錯誤（錯誤/空白/TRIAL 金鑰）則會改為拋出例外——兩者都要處理。
- **釋放用戶端並不會停止伺服器端的 copier。** 要真正拆除，請呼叫 `remove()`；`close()` 只會關閉你本地的 channel。
- **帳務可能會阻擋恢復**——`pause(id, False)` 可能回傳 `ok=False` 與一個 `pause_reason`。
- 此包裝器只對外提供**核心**路由（`start` / `list` / `pause` / `remove` + trade-log 串流），而非該服務擁有的每一條 REST 路由。

---

### 另請參閱

- **[GitHub 上的 PyCopier](https://github.com/MetaRPC/PyCopier)** — 原始碼、範例（`examples/list.py`、`examples/sizing_preview.py`）與參考。
- [入門](./GETTING_STARTED.md) · [你的第一個專案](./Your_First_Project.md) — PyMT5（Terminal SDK）這一側。
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — 你的 owner key 與原始 proto。
