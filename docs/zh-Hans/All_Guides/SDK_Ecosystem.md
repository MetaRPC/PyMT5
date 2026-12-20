# MetaRPC SDK 家族

> PyMT5 在其中扮演什么角色 — 以及它如何与 **Trade Copier**（[PyCopier](https://github.com/MetaRPC/PyCopier)）配合，在多个账户间复制策略。

MetaRPC 提供两类 SDK。它们共用**同一个所有者 API key**、连接到 `*.mrpc.pro` 的 **gRPC-over-TLS** 传输方式、同一个 [mrpc.pro](https://mrpc.pro/explorer/mt5-client) Portal 和相同的 demo 账户注册流程，但用途不同。

| SDK 家族 | 用途 | Endpoint | SDK |
| ------ | --- | -------- | ---- |
| **Terminal SDK** | 操作**一个**交易账户 — 连接、读取、交易和 streaming | `mt5.mrpc.pro:443`（MT5） | **PyMT5**、GoMT5、CSharpMT5、CppMT5、NodeMT5、RubyMT5、RustMT5（以及 MT4 版本） |
| **Copier SDK** | 在账户之间复制交易（主账户 → 跟随账户） | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier)、RubyCopier、NodeCopier、GoCopier、CSharpCopier 等 |

**PyMT5 属于 Terminal SDK。** 如果你想把一个账户上的操作*复制*到其他账户，请使用 **Copier** SDK；Python 版本是 **[PyCopier](https://github.com/MetaRPC/PyCopier)**（`pycopier`）。

---

## PyMT5 与 PyCopier 如何配合

|  | **PyMT5**（本 SDK） | **PyCopier** |
| --- | --- | --- |
| 范围 | 一个账户 | 一对主账户 → 跟随账户 |
| 用途 | `quick_connect`、报价、`buy_market_with_sltp`、streams | 对 copier 执行 `start` · `list` · `pause` · `remove` |
| Endpoint | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| 关注内容 | tick、持仓、订单 | 风险计算、暂停 / 恢复、复制日志 |
| 模式 | **async**（`await`） | **async**（`await`） |

**一句话概括：** PyMT5 用于在账户上*生成和观察*交易；PyCopier 用于将交易*分发*给跟随账户。

两者都原生支持 `asyncio`，因此可以使用同一个 event loop：在同一个 `async def main()` 中通过 PyMT5 操作主账户，并通过 PyCopier 启动 copier。

---

## Copier 如何连接账户

Copier 会登记**两个**账户：一个 `master` 和一个 `slave`，各自用 `pycopier.Account` 描述：

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| 字段 | 含义 |
| ----- | ------- |
| `type` | 账户路由 — `"MT5"`、`"MT4"`、`"CT"`（cTrader）、`"TL"`（TradeLocker），以及 `*_MTAPI` / `*_MRPC` 变体。部署环境必须启用对应路由。 |
| `user` | 登录名（int） |
| `password` | 账户密码 |
| `server` | broker 服务器 / 集群 |
| `id` | 已连接的终端 / session id — **仅 `CT` / `TL` 必填**；MT5 留空即可，copier 会根据凭据建立连接。若要传入此值，请保持其格式完全一致。 |

> PyCopier **没有 GUID bridge 辅助方法**（部分同系列 SDK 中有）。对于 MT4 / MT5，copier 会自行使用 `user` / `password` / `server` 连接主账户和跟随账户；**无需**将 PyMT5 的 session handle 传给它。

---

## 安装 PyCopier

PyCopier 通过**源码安装**（无需单独下载运行时），需要 Python **3.10+**：

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

然后导入：

```python
from pycopier import CopierService, StartRequest, Account
```

### 所有者 key（`user_key`）

Copier 使用你的**所有者 API key**进行身份验证，并通过 `user_key` 传入（作为 `apikey` gRPC metadata header 发送）：

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` 是可选参数；默认值为 `user_key`。
- Copier **不接受 `TRIAL`**，必须使用真实的所有者 key（可打印 ASCII 字符，不能包含空格）。使用 TRIAL 或空 key 调用 `CopierService.start` 会抛出 `ValueError`，而不是返回 `ok=False`。

---

## 端到端示例：在主账户运行策略并复制到跟随账户

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # 所有者 key — Copier 不接受 TRIAL

async def main():
    # 1 · 使用 PyMT5（Terminal SDK，mt5.mrpc.pro）操作主账户
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... 按常规方式在主账户生成 / 观察交易，例如：
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)  # 示例：市价买入并设置 SL/TP

    # 2 · 启动 copier：主账户 → 跟随账户（PyCopier，连接 copy.mrpc.pro）
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # 或 "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # 十进制 STRING — 手数或倍数
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"启动 copier 失败：{rep.error}")
    print(f"copier #{rep.copier_id} 正在运行")

    # 3 · 管理 copier
    await svc.pause(rep.copier_id, True)    # 暂停
    await svc.pause(rep.copier_id, False)   # 恢复（没有单独的 resume()；使用 pause(id, False)）
    # await svc.remove(rep.copier_id)       # 停止并移除
    await svc.close()

asyncio.run(main())
```

### 使用流式 builder（`CopierSugar`）完成相同操作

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

## Copier 的核心操作

所有方法都是 **async**，并返回简洁的 reply 对象：

| 调用 | 返回值 | 说明 |
| ---- | ------- | ----- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | 启动主账户 → 跟随账户的复制；超时时间约为 180 秒 |
| `await svc.list()` | `ListReply(ok, copiers, error)` | 每个 `CopierSummary` 包含 `id`、主 / 从账户的 `type` / `user` / `server`、`risk_type`、`risk_value`、`paused` 和 `pause_reason` |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` 时暂停；`paused=False` 时恢复 |
| `await svc.remove(copier_id)` | `SimpleReply` | 移除 copier |
| `async for log in svc.stream_trade_logs(copier_id)` | `TradeLog` stream | 实时复制事件 |
| `await svc.close()` | — | 关闭客户端 channel |

### 风险计算（`risk_type`）

| `risk_type` | `risk_value` 的含义 |
| ----------- | ------------------ |
| `LotMultiplier`（默认值） | 主账户手数乘以此系数 |
| `FixedLot` | 跟随账户始终开立指定手数 |
| `FixedBalanceMultiplier` | 按余额比例缩放（将 `fixed_master_balance` 设为分母） |

（另外还有两种仓位计算方式，但本文档未作介绍。）

---

## 注意事项

- **`start` / `list` / `pause` / `remove` 会将 gRPC 错误转换为 `ok=False` reply**；配置错误（key 无效、为空或为 TRIAL）则会抛出异常 — 两种情况都要处理。
- **释放客户端不会停止服务器上的 copier。** 要真正停止 copier，请调用 `remove()`；`close()` 只会关闭本地 channel。
- **计费状态可能导致无法恢复。** `pause(id, False)` 可能返回 `ok=False` 和 `pause_reason`。
- 此封装提供核心路由（`start` / `list` / `pause` / `remove` 和 trade-log stream），没有覆盖服务支持的所有 REST 路由。

---

### 另请参阅

- **[GitHub 上的 PyCopier](https://github.com/MetaRPC/PyCopier)** — 源码、示例（`examples/list.py`、`examples/sizing_preview.py`）和参考资料。
- [快速入门](./GETTING_STARTED.md) · [你的第一个项目](./Your_First_Project.md) — PyMT5（Terminal SDK）部分。
- [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client) — 获取所有者 key 和原始 protos。
