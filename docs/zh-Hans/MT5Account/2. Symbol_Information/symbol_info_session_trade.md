# 获取交易品种的交易时段

> **请求：** 获取指定交易品种交易时段的开始和结束时间。

**API 信息：**

* **底层 API：** `MT5Account.symbol_info_session_trade(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `SymbolInfoSessionTrade`（定义于 `mt5-term-api-market-info.proto`）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `SymbolInfoSessionTrade(SymbolInfoSessionTradeRequest) -> SymbolInfoSessionTradeReply`
* **底层客户端（自动生成）：** `MarketInfoStub.SymbolInfoSessionTrade(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 获取指定交易日中某个交易品种交易时段的开始和结束时间。
* **用途：** 了解何时可以为该交易品种下单，并区分交易时段与报价时段。
* **适用场景：** 查询何时允许交易、确认下单时间、安排自动交易计划。

---

## 🎯 用途

使用此方法查询交易时段安排：

* 获取交易品种每一天的交易时段
* 查看何时允许下单
* 比较交易时段与报价时段
* 安排自动交易计划
* 了解时段间隔
* 与市场开放时间相协调

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [symbol_info_session_trade - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**

---

## 方法签名

```python
async def symbol_info_session_trade(
    self,
    symbol: str,
    day_of_week: market_info_pb2.DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoSessionTradeData
```

**请求消息：**

```protobuf
message SymbolInfoSessionTradeRequest {
  string symbol = 1;
  DayOfWeek day_of_week = 2;
  uint32 session_index = 3;
}
```

**响应消息：**

```protobuf
message SymbolInfoSessionTradeReply {
  oneof response {
    SymbolInfoSessionTradeData data = 1;
    Error error = 2;
  }
}

message SymbolInfoSessionTradeData {
  google.protobuf.Timestamp from = 1;
  google.protobuf.Timestamp to = 2;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| --------------- | ------------------------- | ---------------------------- |
| `symbol` | `str`（必填） | 交易品种名称 |
| `day_of_week` | `DayOfWeek`（enum） | 星期几（SUNDAY、MONDAY 等） |
| `session_index` | `int`（必填） | 时段索引（主时段通常为 0） |
| `deadline` | `datetime`（可选） | gRPC 调用截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

---

## ⬆️ 输出

| 字段 | 类型 | Python 类型 | 描述 |
| ------- | ----------- | ----------- | --------------------- |
| `from` | `Timestamp` | `Timestamp` | 时段开始时间（google.protobuf.Timestamp） |
| `to` | `Timestamp` | `Timestamp` | 时段结束时间（google.protobuf.Timestamp） |

**返回值：** 方法返回 `SymbolInfoSessionTradeData` 对象，包含 `from` 和 `to` 两个 Timestamp 字段。

---

## 🧱 相关 enum（来自 proto）

> **说明：** 在 Python 代码中，请直接使用 market_info 模块中的常量。

### `DayOfWeek`

定义于 `mt5-term-api-market-info.proto`。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `SUNDAY` | 0 | 星期日 |
| `MONDAY` | 1 | 星期一 |
| `TUESDAY` | 2 | 星期二 |
| `WEDNESDAY` | 3 | 星期三 |
| `THURSDAY` | 4 | 星期四 |
| `FRIDAY` | 5 | 星期五 |
| `SATURDAY` | 6 | 星期六 |

**Python 用法：**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取星期一的交易时段
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)
print(f"交易时段：{getattr(session, 'from').seconds}s - {session.to.seconds}s")
```

---

## 🧩 说明与提示

* **自动重新连接：** 内置机制可防护临时 gRPC 错误，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **Timestamp 格式：** `from` 和 `to` 字段是 `google.protobuf.Timestamp` 对象，具有 `seconds` 和 `nanos` 属性。
* **时间含义：** 时间表示指定日期从午夜（00:00）开始经过的秒数。
* **时段索引：** 大多数交易品种每天只有一个主时段（索引 0）。某些品种可能有多个时段（例如午休前后）。
* **多个时段：** 如果某个交易品种每天有多个交易时段，请使用不同的 `session_index` 值（0、1、2……）。
* **时区：** 时间采用经纪商服务器所在时区，而不是 UTC。
* **没有时段：** 如果某个时段不存在，方法可能报错，或返回零值时间戳。
* **交易时段与报价时段：** 交易时段（允许下单的时间）可能与报价时段（价格更新的时间）不同。结合这两个方法可以了解完整的市场时间安排。

---

## 🔗 使用示例

### 1）获取星期一的交易时段

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取星期一的交易时段
session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"星期一交易时段：")
print(f"  开始：{getattr(session, 'from').seconds}s（{getattr(session, 'from').seconds // 3600}h:{(getattr(session, 'from').seconds % 3600) // 60}m）")
print(f"  结束：{session.to.seconds}s（{session.to.seconds // 3600}h:{(session.to.seconds % 3600) // 60}m）")
```

### 2）获取一周内所有交易时段

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

days = {
    market_info_pb2.SUNDAY: "星期日",
    market_info_pb2.MONDAY: "星期一",
    market_info_pb2.TUESDAY: "星期二",
    market_info_pb2.WEDNESDAY: "星期三",
    market_info_pb2.THURSDAY: "星期四",
    market_info_pb2.FRIDAY: "星期五",
    market_info_pb2.SATURDAY: "星期六"
}

print("EURUSD 交易时段：")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_trade(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, 'from').seconds // 3600
        from_mins = (getattr(session, 'from').seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception as e:
        print(f"  {day_name:10s} 无可用时段")
```

### 3）比较交易时段与报价时段

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取交易时段
trade_session = await account.symbol_info_session_trade(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

# 获取报价时段
quote_session = await account.symbol_info_session_quote(
    symbol="XAUUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

print(f"XAUUSD 星期一时段：")
print(f"  交易：{getattr(trade_session, "from").seconds // 3600:02d}:{(getattr(trade_session, "from").seconds % 3600) // 60:02d} - {trade_session.to.seconds // 3600:02d}:{(trade_session.to.seconds % 3600) // 60:02d}")
print(f"  报价：{getattr(quote_session, "from").seconds // 3600:02d}:{(getattr(quote_session, "from").seconds % 3600) // 60:02d} - {quote_session.to.seconds // 3600:02d}:{(quote_session.to.seconds % 3600) // 60:02d}")

if getattr(trade_session, "from").seconds != getattr(quote_session, "from").seconds:
    print("  交易时段与报价时段不同！")
```

### 4）检查当前是否允许交易

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def is_trading_allowed(account, symbol: str) -> bool:
    """检查当前是否允许交易"""
    now = datetime.now(timezone.utc)
    day_of_week = now.weekday() + 1  # datetime 中星期一为 1，enum 中星期一也为 1
    if day_of_week == 7:  # 星期日
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        # 计算当前时间距离午夜的秒数
        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        # 检查当前时间是否处于交易时段内
        if getattr(session, 'from').seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False

# 用法
if await is_trading_allowed(account, "EURUSD"):
    print("当前允许交易")
else:
    print("当前休市")
```

### 5）获取某天的全部时段（多个时段）

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_trade_sessions(account, symbol: str, day_of_week: int):
    """获取某个交易品种在指定日期的所有交易时段"""
    sessions = []
    session_index = 0

    while session_index < 10:  # 最多检查 10 个时段
        try:
            session = await account.symbol_info_session_trade(
                symbol=symbol,
                day_of_week=day_of_week,
                session_index=session_index
            )

            # 检查时段是否有效
            if getattr(session, 'from').seconds == 0 and session.to.seconds == 0:
                break

            sessions.append({
                'index': session_index,
                'from': getattr(session, 'from').seconds,
                'to': session.to.seconds
            })
            session_index += 1
        except Exception:
            break

    return sessions

# 用法
sessions = await get_all_trade_sessions(account, "NIKKEI", market_info_pb2.MONDAY)
print(f"找到 {len(sessions)} 个交易时段：")
for s in sessions:
    from_h = s['from'] // 3600
    from_m = (s['from'] % 3600) // 60
    to_h = s['to'] // 3600
    to_m = (s['to'] % 3600) // 60
    print(f"  时段 {s['index']}：{from_h:02d}:{from_m:02d} - {to_h:02d}:{to_m:02d}")
```

### 6）设置超时获取时段

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    session = await account.symbol_info_session_trade(
        symbol="GBPUSD",
        day_of_week=market_info_pb2.FRIDAY,
        session_index=0,
        deadline=deadline
    )
    print(f"已成功获取时段信息")
except Exception as e:
    print(f"超时或发生错误：{e}")
```

---

## 📚 另请参阅

* [symbol_info_session_quote](./symbol_info_session_quote.md) - 获取报价时段时间
* [symbol_info_integer](./symbol_info_integer.md) - 获取其他交易品种 integer 属性
* [symbol_info_double](./symbol_info_double.md) - 获取交易品种的 double 类型属性
