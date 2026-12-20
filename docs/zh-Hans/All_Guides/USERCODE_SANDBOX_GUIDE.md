# User Code Sandbox 使用指南

## 这是什么？

这里是你编写自定义 MT5 Python 交易代码的 **sandbox**。连接设置已经完成，你只需要添加自己的交易逻辑！

## 🏁 快速开始

1. **`main.py` 中已启用对应入口**
   - 打开 `examples/main.py`
   - User Code Sandbox 的 Case `"17"` 已准备好

2. **打开 `examples/5_usercode/17_usercode.py`**
   - 编写自己的代码，或取消示例代码的注释

3. **运行：**
   ```bash
   cd examples
   python main.py usercode
   ```

就这么简单！代码会在完整的 MT5 连接环境中执行。

## 如何使用

### 方式 1：取消示例代码的注释

文件中包含 5 个可直接使用的示例：

```python
# 示例 1：获取账户余额（Sugar — 最简单的方式）
# balance = await sugar.get_balance()
# print(f"余额：{balance:.2f}")
```

删除行首的 `#` 即可启用！

### 方式 2：编写自己的代码

在标记之间添加交易逻辑：

```python
# =================================================================
# 在此编写你的代码
# =================================================================

# 在这里编写你的交易策略……

# TODO：在此编写交易逻辑
```

## 可用的运行命令

可以使用以下命令运行代码：

```bash
# 在 examples 目录中运行
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## 已经配置好的内容

+ **连接** — 已通过 gRPC 连接 MT5 终端

+ **配置** — 从 `examples/0_common/settings.json` 读取

+ **account** — 底层 gRPC 客户端（MT5Account）

+ **service** — 中层封装（MT5Service）

+ **sugar** — 高层 Sugar API（MT5Sugar）

+ **async/await** — 所有方法均为异步方法

## 🧩 可以混用不同层次的 API 吗？

**可以！** 你可以在同一个文件中使用所有三层：

```python
# 底层（直接使用 gRPC protobuf）
summary = await account.account_summary()
balance_pb = summary.account_balance

# 中层（MT5Service）
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# 高层（MT5Sugar）
balance_sugar = await sugar.get_balance()
```

这三个变量可以同时使用：

- `account` — 用于完整控制（gRPC protobuf）
- `service` — 使用更方便的方法（Service 层）
- `sugar` — 最简单的调用方式（Sugar API）

## 快速参考

### 获取账户信息

```python
# Sugar API（最简单）
balance = await sugar.get_balance()
print(f"余额：{balance:.2f}")

# Service API（信息更多）
account_info = await service.get_account_summary()
print(f"余额：{account_info.balance:.2f} {account_info.currency}")
print(f"净值：{account_info.equity:.2f}")

# Account API（控制最完整）
summary = await account.account_summary()
print(f"余额：{summary.account_balance:.2f}")
```

### 获取当前价格

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD：Bid={bid:.5f}，Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid：{tick.bid:.5f}，Ask：{tick.ask:.5f}")
```

### 开立市价单

```python
# Sugar API（最简单）
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"订单已开立：#{ticket}")
except Exception as e:
    print(f"订单失败：{e}")

# 按 pip 设置 SL / TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# 根据风险计算仓位大小（风险为 2%，SL 为 50 pip）
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### 下达挂单

```python
# Buy Limit：使用绝对价格，并按 pip 设置 SL / TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop：使用绝对价格
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit：使用绝对价格和 SL / TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### 获取未平仓持仓

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"未平仓持仓：{len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lots，"
          f"盈亏：{pos.profit:.2f}")

# 使用筛选条件的 Service API
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### 平仓

```python
# 平掉指定持仓
await sugar.close_position(ticket)

# 平掉指定 symbol 的全部持仓
await sugar.close_all_positions("EURUSD")

# 平掉所有 symbol 的全部持仓
await sugar.close_all_positions()
```

### 修改持仓

```python
# 修改 SL / TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# 只修改 Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# 只修改 Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### 计算仓位大小

```python
# 根据风险计算仓位大小
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"风险 2%、止损 20 pip 时的交易量：{volume:.2f} lot")

# 使用计算出的交易量
ticket = await sugar.buy_market("EURUSD", volume)
```

## 返回码（RetCodes）

**每次交易操作后都要检查 `returned_code`！**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# 构建请求
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # 市价单（broker 会填写价格）
    # ... 其他字段
)

result = await service.place_order(request)

# 检查 RetCode
if result.returned_code == 10009:  # 市价单执行成功
    print(f"[OK] 订单已开立：#{result.order}")
elif result.returned_code == 10008:  # 挂单已成功提交
    print(f"[OK] 挂单已提交：#{result.order}")
else:
    print(f"[X] 订单失败：{result.comment}（返回码 {result.returned_code}）")
```

**常见 RetCode：**

- `10009` — 市价单已成功执行
- `10008` — 挂单已成功提交
- `10019` — 资金不足（保证金不足）
- `10016` — 止损 / 止盈无效（与价格距离过近）
- `10018` — 市场已关闭

完整列表请参阅：[RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ 错误处理

PyMT5 使用 Python exception 处理错误：

### 1. 连接 / 网络错误

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"连接或网络错误：{e}")
    return
```

### 2. 交易操作错误（RetCode）

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"交易被拒绝：{result.comment}")
```

**两种情况都要检查！**

### 建议的处理方式：

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] 成功：订单 #{result.order}")
    else:
        print(f"[X] 失败：{result.comment}（返回码：{result.returned_code}）")

except Exception as e:
    print(f"[X] 错误：{e}")
```

## 📝 文档

- [MT5Account 总览](../MT5Account/MT5Account.Master.Overview.md) — 完整 API 参考（43 个方法）
- [MT5Service 概览](../MT5Service/MT5Service.Overview.md) — 中层封装（37 个方法）
- [MT5Sugar 总览](../MT5Sugar/MT5Sugar.Master.Overview.md) — 高层 Sugar API（62 个方法 + 7 个属性）
- [ENUM 使用参考](ENUMS_USAGE_REFERENCE.md) — ENUM 一览

## 🔑 配置

`load_settings()` 从 `examples/0_common/settings.json` 读取配置，这是示例唯一使用的配置来源（没有 `.env` 层）。

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

必填项：`user`、`password`、`grpc_server`、`mt_cluster`、`test_symbol`。`api_key` 可选；未设置时依次使用环境变量 `MRPC_API_KEY`，然后回退到 `"TRIAL"`。

配置读取器的实现请参阅 [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py)。

## 提示

1. **从简单的开始** — 每次只取消一个示例的注释。

2. **使用 Sugar API** — `buy_market_with_pips()` 和 `calculate_position_size()` 等方法比底层调用更容易上手。

3. **检查 `returned_code`** — 始终验证交易操作结果（10009 表示成功）。

4. **先在 demo 账户上测试** — 确认使用的是 demo 账户！

5. **阅读文档** — [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) 解释了所有错误码。

6. **使用 async/await** — 所有方法都是异步的。

7. **使用类型提示** — 利用 IDE 自动补全提高开发效率。

8. **查看示例** — `examples/` 文件夹中有 15 个以上可运行示例。

## 常见错误

[X] **忘记使用 await**
```python
balance = sugar.get_balance()  # 不要忘记 await！
```

[+] **始终使用 await**
```python
balance = await sugar.get_balance()
```

[X] **没有检查异常**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # 没有 try/except！
```

[+] **始终处理异常**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"订单已开立：#{ticket}")
except Exception as e:
    print(f"错误：{e}")
```

[X] **没有检查 `returned_code`**
```python
result = await service.place_order(request)
# 误以为一定成功！
```

[+] **检查交易操作的 `returned_code`**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"交易失败：{result.comment}")
    return
```

## 获取帮助

- **Protobuf 类型：** 查看 `package/MetaRpcMT5/` 文件夹中的 protobuf 定义
- **错误码：** 参阅 [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **示例：** 查看 `examples/` 文件夹中的可运行代码
- **API 文档：** 查看 docs 文件夹中的完整参考资料

## 示例：完整交易策略

下面是一个完整示例，演示如何正确处理错误：

```python
async def run_user_code():
    """你的 sandbox 函数 — 在这里编写代码！"""

    try:
        # 加载配置
        config = load_settings()
    except Exception as e:
        print(f"配置错误：{e}")
        return

    try:
        # 连接 MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"连接错误：{e}")
        return

    # 创建 Service 和 Sugar 封装
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # 获取账户信息
    try:
        balance = await sugar.get_balance()
        print(f"余额：{balance:.2f}")
    except Exception as e:
        print(f"获取余额失败：{e}")
        return

    # 按风险计算仓位大小（风险为 1%，SL 为 50 pip）
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"计算仓位大小失败：{e}")
        return

    # 使用计算出的交易量开仓
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] 持仓已开立：#{ticket}，交易量 {volume:.2f} lot")
    except Exception as e:
        print(f"订单错误：{e}")
        return

    print("策略执行完毕！")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**祝交易顺利！**
