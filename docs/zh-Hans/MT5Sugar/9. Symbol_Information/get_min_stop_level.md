# 获取最小止损距离（`get_min_stop_level`）

> **Sugar 方法：**返回 SL 和 TP 允许设置的最小距离，单位为 points。

**API 信息：**

* **方法：**`sugar.get_min_stop_level(symbol)`
* **返回值：**最小止损距离，单位为 points，类型为 integer
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易 symbol（例如 `"EURUSD"`） |

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `int` | 最小止损距离，单位为 points（0 表示没有限制） |

---

## 🏛️ 核心要点

**功能：**

- 获取价格与 SL/TP 之间允许设置的最小距离
- 返回值的单位是 points，而不是 pips
- 可用于验证 SL/TP 的设置位置
- 该限制由经纪商决定

**主要行为：**

- 没有最小距离限制时返回 0
- 单位为 points（EURUSD：1 point = 0.00001）
- SL 和 TP 使用相同的最小距离
- 距离以当前价格为基准，而不是开仓价
- 未满足该距离要求会导致交易被拒绝

---

## ⚡ 内部调用流程

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**调用链：**

1. Sugar 使用 SYMBOL_TRADE_STOPS_LEVEL 属性调用 Service.get_symbol_integer()
2. Service 将请求转发给 Account.symbol_info_integer()
3. Account 使用 property enum 发送 gRPC 请求
4. 终端获取该 symbol 的最小止损距离
5. 以 integer 形式返回，单位为 points

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1677`
- Service：`src/pymt5/mt5_service.py:497`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## 适用场景

**在以下情况使用 `get_min_stop_level()`：**

- 下单前验证 SL/TP
- 计算安全的 SL/TP 距离
- 编写订单校验逻辑
- 避免自动交易中的错误
- 根据经纪商要求调整 SL/TP

**以下情况不需要使用：**

- 经纪商没有限制时（此方法仍会返回 0）
- 已经知道最小距离时
- 订单中不使用 SL/TP 时
- 只进行不带 SL/TP 的市价交易时

---

## 🔗 示例

### 示例 1：查看最小止损距离

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 获取最小止损距离
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}：没有最小止损距离限制")
    else:
        print(f"{symbol}：最小止损距离为 {min_level} points")

        # 获取 symbol 信息，将 points 换算为价格距离
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"SL/TP 最小距离：{min_distance:.{info.digits}f}")

# Output:
# EURUSD: Minimum stop level = 20 points
# Minimum SL/TP distance: 0.00020
```

### 示例 2：下单前验证 SL/TP

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 获取当前价格和最小距离
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # 将 SL 设为距离价格 10 points
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # 验证距离
    if min_level > 0 and desired_sl_points < min_level:
        print("错误：SL 距离价格太近")
        print(f"设定距离：{desired_sl_points} points")
        print(f"最小距离：{min_level} points")

        # 调整到最小允许距离
        adjusted_sl = bid - (min_level * info.point)
        print(f"调整后的 SL：{adjusted_sl:.{info.digits}f}")
    else:
        print("SL 校验通过")

        # 可以安全下单
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# ERROR: SL too close to price
# Desired: 10 points
# Minimum: 20 points
# Adjusted SL: 1.08412
```

### 示例 3：安全计算 SL/TP

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 获取交易条件
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # 用户希望 SL/TP 距离为 50 pips
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # 与最小距离比较
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"距离已从 {desired_pips} 调整为 {actual_points/10} pips（经纪商最小要求）")

    # 计算 BUY 订单的 SL/TP
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"入场价：{ask:.{info.digits}f}")
    print(f"SL：{sl_price:.{info.digits}f}（{actual_points} points）")
    print(f"TP：{tp_price:.{info.digits}f}（{actual_points} points）")

    # 下单
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"订单已提交：{ticket}")
```

---

## 常见问题

**问题 1：混淆 points 和 pips**
```python
# 错误：min_level 的单位是 points，不是 pips
min_level = await sugar.get_min_stop_level("EURUSD")
# 返回 20（points），而不是 2（pips）

# 将 SL 设在距离价格 20 pips 的位置，而不是 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # 错误！距离过大
```

**解决方法：**直接使用 points
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# 正确：min_level 的单位已经是 points
sl = bid - (min_level * info.point)
```

**问题 2：没有检查返回值是否为零**
```python
# 假设一定存在最小距离限制
min_level = await sugar.get_min_stop_level("EURUSD")

# 如果返回 0，表示没有最低要求
# 校验逻辑可能因此无法按预期工作
if desired_points < min_level:  # min_level=0 时条件始终为 False
    print("距离太近")
```

**解决方法：**显式检查是否为零
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"距离太近，最小要求为 {min_level} points")
```

**问题 3：使用开仓价，而不是当前价格**
```python
# 错误：最小距离以当前价格为基准，不是开仓价
open_price = 1.08500
sl = open_price - (min_level * info.point)

# 如果当前价格已经变动，这个 SL 可能不符合最小距离要求
```

**解决方法：**始终使用当前市场价格
```python
# BUY 头寸（以 BID 校验）
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# SELL 头寸（以 ASK 校验）
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## 实用技巧

**技巧 1：编写 SL/TP 距离校验辅助函数**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """校验 SL/TP 是否满足最小距离要求。"""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # 没有限制

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # 检查 SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL 距离太近：{sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # 检查 TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP 距离太近：{tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# 用法
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**技巧 2：自动调整到最小允许距离**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """确保 SL/TP 满足最小距离要求。"""
    min_level = await sugar.get_min_stop_level(symbol)

    # 取设定值和最小要求中的较大值
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"距离已从 {desired_points} 调整为 {actual_points} points（经纪商最小要求）")

    return actual_points

# 用法
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**技巧 3：编写将 points 换算为价格的辅助函数**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """计算 SL/TP 价格，并确保满足最小距离要求。"""
    # 获取最小距离并据此调整
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# 用法
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"入场价：{prices['entry']}，SL：{prices['sl']}，TP：{prices['tp']}")
```

---

## 📚 另请参阅

- [get_symbol_info](get_symbol_info.md) - 获取 symbol 参数，包括 point 值
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - 开立带 SL/TP 的 BUY 头寸
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 修改头寸的 SL/TP
