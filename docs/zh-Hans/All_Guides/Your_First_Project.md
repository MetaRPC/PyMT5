# 10 分钟完成你的第一个项目（Python）

> **动手快速入门** — 编写一个完整的小型 PyMT5 脚本：连接终端、读取报价、按风险计算仓位并交易，最后输出结果。

---

## 步骤 0：获取 API Key

连接 MetaRPC 端点（`mt5.mrpc.pro:443`）需要 API key：

1. 在 [https://mrpc.pro/signup](https://mrpc.pro/signup) 免费注册。
2. 在控制面板 [https://mrpc.pro/my](https://mrpc.pro/my) 中生成 API token。
3. 准备好 token；运行脚本时通过环境变量 `MRPC_API_KEY` 提供。首次体验也可以直接传入字面值 `TRIAL`，无需 API key。

运行脚本前，请在 shell 中设置环境变量：

```bash
# macOS / Linux（bash / zsh）
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows（PowerShell）
$env:MRPC_API_KEY = "your_token_here"
```

你还需要一个 MT5 **demo** 账户（登录名 / 密码 / 服务器，例如 `MetaQuotes-Demo`）；创建方法请参阅 [MT5 新手指南](MT5_For_Beginners.md)。

---

## 步骤 1：创建项目

三层 SDK（`MT5Account` → `MT5Service` → `MT5Sugar`）随仓库一起提供。克隆仓库并安装底层客户端：

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

在仓库根目录创建 `main.py`。所有调用都是异步的，因此整个脚本需要放在 `asyncio.run(...)` 中运行。

---

## 步骤 2：建立连接

PyMT5 由三个可自由组合的层次构成：底层 `MT5Account`（原始 gRPC）、中层 `MT5Service`（类型化对象）和高层 `MT5Sugar`（便捷的一行式辅助方法）。本项目使用易上手的 **Sugar** 层，它封装了另外两层：

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # 创建底层客户端（session id 会自动生成并附加）。
    account = MT5Account(
        user=591129415,                  # 你的 MT5 登录号
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # MetaRPC gateway 地址
    )

    # 使用 Service 和 Sugar 封装，并为所有辅助方法设置默认 symbol。
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # 按 broker / 集群名称连接（使用上面提供的凭据）。
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("已连接？", sugar.is_connected())
```

> 不想把密钥直接写进代码？可以从环境变量读取 `user` / `password`，并通过 `MRPC_API_KEY` 传入 API key；快速测试时也可以使用 `TRIAL`。详见[快速入门 → API Key](GETTING_STARTED.md)。

---

## 步骤 3：查看市场行情

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  Bid {price.bid:.5f}  Ask {price.ask:.5f}  Spread {price.spread:.5f}")
```

`get_price_info()` 返回一个 `PriceInfo`，包含 `.bid`、`.ask`、`.spread`（Ask − Bid，以价格单位表示）和 `.time`。

---

## 步骤 4：按风险计算仓位并交易

让 SDK 为你计算仓位：以余额的 1% 作为风险，设置 20 pip 的止损和 40 pip 的止盈：

```python
    # 计算交易量：以余额的 1% 为风险，止损距离为 20 pip。
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # 发送订单前进行预检查。
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"无法交易：{reason}")

    # 按 pip 指定 SL / TP，发送市价 BUY 订单。
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"已开仓 #{ticket}，交易量 {lots} lots")
```

`can_open_position()` 返回 `(can_open, reason)` 元组；`buy_market_with_pips()` 返回**持仓 ticket**。

---

## 步骤 5：管理持仓并输出报告

```python
    print("未平仓持仓数量：", await sugar.count_open_positions())
    print("浮动 P/L：", await sugar.get_total_profit())

    # demo 结束时清理：平掉本次开立的所有持仓。
    await sugar.close_all_positions()

    # 直接根据持仓历史生成每日摘要。
    stats = await sugar.get_daily_stats()
    print(f"今日：{stats.deals_count} 笔成交，净盈亏 {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` 返回已平仓的持仓数量；`get_daily_stats()` 返回一个 `DailyStats`，包含 `.deals_count`、`.profit`、`.volume`、`.commission` 和 `.swap`。

---

## 步骤 6：运行脚本

```bash
python main.py
```

你会看到连接状态、实时报价、开仓 ticket 和每日摘要，例如：

```
connected? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
opened #123456789 with 0.5 lots
open positions: 1
floating P/L: -0.17
today: 1 deals, net -0.02
```

---

## 🚀 接下来可以做什么

恭喜！你已经完成了连接 → 获取报价 → 交易 → 输出报告的完整流程。接下来可以：

- 订阅实时价格 → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**。
- 了解策略循环 → **[Strategies 概览](../Strategies/Strategies.Master.Overview.md)**。
- 查看所有辅助方法 → **[MT5Sugar API](../MT5Sugar/MT5Sugar.Master.Overview.md)**（62 个方法 + 7 个属性）。
- 查阅完整终端 API → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)**（43 个方法）。
