# MetaRPC SDK 家族

> PyMT5 坐喺邊——同埋佢點同 **Trade Copier**（[PyCopier](https://github.com/MetaRPC/PyCopier)）搭配，將一套策略跨帳戶鏡像出嚟。

MetaRPC 提供兩個 SDK 家族。佢哋共用**同一個 owner API key**、連去 `*.mrpc.pro` 嘅**同一套 gRPC-over-TLS 傳輸**、同一個 [mrpc.pro](https://mrpc.pro/explorer/mt5-client) 入口，同埋同一套 demo 入門流程——但做嘅嘢唔同。

| 家族 | 工作 | 端點 | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDK** | 操作**單一**交易帳戶——連線、讀取、交易、streaming | `mt5.mrpc.pro:443` (MT5) | **PyMT5**、GoMT5、CSharpMT5、CppMT5、NodeMT5、RubyMT5、RustMT5（+ MT4 變體） |
| **Copier SDK** | 喺帳戶**之間**鏡像交易（master → followers） | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier)、RubyCopier、NodeCopier、GoCopier、CSharpCopier…… |

**PyMT5 係一個 Terminal SDK。** 當你想將一個帳戶發生嘅事*複製*去其他帳戶，就改用 **Copier** SDK——喺 Python 就係 **[PyCopier](https://github.com/MetaRPC/PyCopier)**（`pycopier`）。

---

## PyMT5 同 PyCopier 嘅關係

|  | **PyMT5**（本 SDK） | **PyCopier** |
| --- | --- | --- |
| 範圍 | 單一帳戶 | 一組 master → follower **配對** |
| 功能 | `quick_connect`、報價、`buy_market_with_sltp`、streaming | `start` · `list` · `pause` · `remove` 一個 copier |
| 端點 | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| 思考單位 | tick、倉位、訂單 | 按風險計手數、暫停／恢復、複製日誌 |
| 風格 | **async**（`await`） | **async**（`await`） |

**一句講清：** PyMT5 係喺一個帳戶上*產生同觀察*交易嘅地方；PyCopier 就係將佢哋*分發*去 follower 嘅方式。

兩者都原生用 `asyncio`，所以可以塞入同一個事件迴圈——你可以用 PyMT5 驅動 master，再喺同一個 `async def main()` 入面用 PyCopier 開 copier。

---

## Copier 點樣駁帳戶

一個 copier 會登錄**兩個**帳戶——一個 `master` 同一個 `slave`——每個都由一個 `pycopier.Account` 描述：

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| 欄位 | 意思 |
| ----- | ------- |
| `type` | 帳戶路由——`"MT5"`、`"MT4"`、`"CT"`（cTrader）、`"TL"`（TradeLocker），外加 `*_MTAPI`／`*_MRPC` 變體。部署必須啟用嗰條路由。 |
| `user` | login（int） |
| `password` | 帳戶 password |
| `server` | 經紀商伺服器／叢集 |
| `id` | 已連線嘅終端機／工作階段 id——**淨係 `CT`／`TL` 先要**；MT5 請留空，copier 會用憑證自己連。如果你真係要傳，請保留原本格式。 |

> PyCopier **冇 GUID 橋接 helper**（同某啲同系列 SDK 唔同）。對於 MT4／MT5，copier 會自己由 `user`／`password`／`server` 駁 master 同 slave——你**唔使**將 PyMT5 嘅 session handle 交俾佢。

---

## 安裝 PyCopier

PyCopier 用**原始碼安裝**（唔使另外下載執行環境），需要 Python **3.10+**：

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

跟住：

```python
from pycopier import CopierService, StartRequest, Account
```

### owner key（`user_key`）

copier 用你嘅 **owner API key** 驗證，以 `user_key` 傳入（用 `apikey` gRPC metadata 標頭送出）：

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` 係可選，預設等於 `user_key`。
- copier **唔接受 `TRIAL`**——佢要真正嘅 owner key（可列印 ASCII，冇空白）。對 TRIAL／空白金鑰叫 `CopierService.start` 會拋 `ValueError`，而唔係回 `ok=False`。

---

## 端到端：喺 master 跑策略，再複製去 follower

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # owner key — copier 唔接受 TRIAL

async def main():
    # 1 · 用 PyMT5 操作 MASTER 帳戶（Terminal SDK，mt5.mrpc.pro）
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... 照常喺 master 產生／觀察交易，例如：
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · 啟動 copier：MASTER -> FOLLOWER（PyCopier，喺 copy.mrpc.pro）
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # 或者 "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # 十進位字串 — lots 或者倍數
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

    # 3 · 管理佢
    await svc.pause(rep.copier_id, True)    # 暫停
    await svc.pause(rep.copier_id, False)   # 恢復（冇獨立 resume()——pause(id, False)）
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
    .with_lot_multiplier(1.0)   # 或者 .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## Copier 嘅核心操作

所有方法都係 **async**，回傳簡單嘅 reply 物件：

| 呼叫 | 回傳 | 備註 |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | 開始 master → slave 複製；約 180 秒逾時 |
| `await svc.list()` | `ListReply(ok, copiers, error)` | 每個 `CopierSummary` 有 `id`、master／slave 嘅 `type`／`user`／`server`、`risk_type`、`risk_value`、`paused`、`pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` 暫停，`paused=False` 恢復 |
| `await svc.remove(copier_id)` | `SimpleReply` | 移除嗰個 copier |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` stream | 即時複製事件 |
| `await svc.close()` | — | 關閉用戶端 channel |

### 按風險計手數（`risk_type`）

| `risk_type` | `risk_value` 嘅意思 |
| ----------- | ------------------ |
| `LotMultiplier`（預設） | 將 master 嘅手數乘以呢個倍數 |
| `FixedLot` | 永遠喺 follower 開咁多 lots |
| `FixedBalanceMultiplier` | 按餘額比例縮放（將 `fixed_master_balance` 設做分母） |

（另外仲有兩種計手數政策，呢度唔展開。）

---

## 陷阱

- **`start`／`list`／`pause`／`remove` 會將 gRPC error 轉成 `ok=False` 回覆**；而*設定*錯誤（錯／空／TRIAL 金鑰）會改為拋例外——兩邊都要處理。
- **釋放用戶端唔等於停咗伺服器端嘅 copier。** 要真正拆除，請叫 `remove()`；`close()` 淨係關你本地嘅 channel。
- **帳務可能會擋恢復**——`pause(id, False)` 可能回 `ok=False` 同一個 `pause_reason`。
- 呢個包裝器淨係對外提供**核心**路由（`start`／`list`／`pause`／`remove` + trade-log stream），唔係服務入面每一條 REST 路由。

---

### 另請參閱

- **[GitHub 上嘅 PyCopier](https://github.com/MetaRPC/PyCopier)** — 原始碼、範例（`examples/list.py`、`examples/sizing_preview.py`）同參考。
- [入門](./GETTING_STARTED.md) · [你嘅第一個專案](./Your_First_Project.md) — PyMT5（Terminal SDK）呢一邊。
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — 你嘅 owner key 同原始 proto。
