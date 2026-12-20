# 部分平倉 (`close_position_partial`)

> **Sugar 方法：** 依指定的手數平倉的一部分。

**API 資訊：**

* **方法：** `sugar.close_position_partial(ticket, volume)`
* **回傳：** 部分平倉成功就係 `True`，否則就係 `False`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 倉單 ticket |
| `volume` | `float` | 是 | - | 要平倉的手數（一定要小於倉手數） |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `bool` | 部分平倉成功 (return_code == 10009) 就係 `True`，否則就係 `False` |

**會拋出例外：**

- 如果搵唔到倉位就會拋出 `ValueError`
- 如果 volume >= 倉手數就會拋出 `ValueError`

---

## 🏛️ 重點

**佢做啲咩：**

- 平倉未平倉的指定手數
- 剩低手數維持為原始部位
- 為指定手數建立反向市價單
- 原始倉單 ticket保留，但手數減少

**重點行為：**

- volume 一定要小於倉手數
- BUY 部位：以 BID 價格的 SELL 平倉
- SELL 部位：以 ASK 價格的 BUY 平倉
- 剩低部位保留同一個的票號
- 用預設的 10 points 滑價

---

## ⚡ 背後原理

```
MT5Sugar.close_position_partial()
    ↓ 取得部位
MT5Service.get_opened_orders()
    ↓ 驗證 volume < position.volume
    ↓ 決定反向訂單類型
    ↓ 取得目前價格
MT5Service.get_symbol_tick()
    ↓ 建立 OrderSendRequest (反方向)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 攞晒所有倉以尋找符合的 ticket
2. 如果搵唔到倉位就會拋出 ValueError
3. 驗證 volume < position.volume（如果 >= 就會拋出例外）
4. 決定反向訂單類型 (BUY→SELL, SELL→BUY)
5. 攞而家 tick 價格（SELL 用 BID，BUY 用 ASK）
6. 用反向操作與部分手數建立 OrderSendRequest
7. 透過 Service.place_order() 送出訂單
8. 如果 returned_code == 10009 就回傳 True

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1241`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 幾時用

**以下情況適合用 `close_position_partial()`：**

- 在目標價位分批止盈
- 逐步減倉退出部位
- 保留有倉開住的同時減少風險敞口
- 實作分層出場策略

**以下情況唔好用：**

- 想平晒成個倉（用 `close_position()`）
- volume 等於或超過倉手數
- 倉已平倉

---

## 🔗 例子

### 例子 1：止盈一半

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開倉 0.1 手部位
    ticket = await sugar.buy_market(volume=0.10)
    print(f"倉已開: #{ticket}, 0.10 lots")

    # 等獲利（簡化版）
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # 平倉的一半
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("已平倉 0.05 lots, 剩餘 0.05 lots")
    else:
        print("部分平倉失敗")

```

### 例子 2：分層出場策略

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開倉 0.3 手部位
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"倉: #{ticket}, 0.30 lots 於 {entry_price}")

    # 分 3 階段出場
    targets = [
        (entry_price + 0.0030, 0.10, "目標 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "目標 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "目標 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # 等價格到達目標
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - 已平倉 {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("所有目標皆達成，倉已全部平晒")

```

### 例子 3：賺緊錢嗰陣減低風險

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開倉
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # 盈利達到 50 pips 時平倉 75%，留低 25% 繼續持有
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # 平倉 0.15 lots (75%)，保留 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("已平倉 75%，讓 25% 搭配追蹤止蝕續抱")

                # 將剩低 0.05 lots 移到打和（保本）
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## 常見陷阱

**陷阱 1：手數過大**
```python
# 倉位有 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# 錯： 做唔到平倉 0.10 或更多
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**點搞：** 一定要平倉小於倉手數的量
```python
# 部分平倉，而非全部
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**陷阱 2：未跟蹤剩低手數**
```python
# 開倉 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# 平倉 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# 錯： 做唔到平倉 0.06（只剩 0.05）
await sugar.close_position_partial(ticket, volume=0.06)
```

**點搞：** 跟蹤或檢查剩低手數
```python
# 平倉之前檢查倉手數
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"剩低手數: {remaining}")

        # 淨係平剩下的量
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**陷阱 3：多次部分平倉未更新手數**
```python
# 開倉 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# 分步平倉
await sugar.close_position_partial(ticket, 0.10)  # 剩 0.20
await sugar.close_position_partial(ticket, 0.10)  # 剩 0.10
await sugar.close_position_partial(ticket, 0.10)  # 剩 0.00

# 錯： 倉已全部平晒，ticket 做唔到再做部分平倉
await sugar.close_position_partial(ticket, 0.05)
```

**點搞：** 檢查倉位是否仍存在
```python
# 每次部分平倉之後，驗證倉位是否存在
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # 檢查倉位是否仍存在
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("倉已全部平晒")
```

---

## 實戰貼士

**貼士 1：按百分比減倉出場**
```python
# 攞而家倉手數
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # 平倉的 50%
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"已平倉 50%: {close_volume} lots")
```

**貼士 2：結合 SL 調整**
```python
# 部分平倉並將 SL 移到打和（保本）
entry_price = 1.0850

# 平倉 50%
await sugar.close_position_partial(ticket, volume=0.05)

# 將剩低部分的 SL 移到打和（保本）
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**貼士 3：金字塔出場策略**
```python
# 以金字塔方式出場（先平倉較大的量）
total_volume = 0.30

exits = [
    (0.15, "50%"),  # 平倉一半
    (0.10, "33%"),  # 平倉剩餘的三分之一
    (0.05, "17%")   # 讓小量續抱
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"已平倉 {label}: {volume} lots")

    await asyncio.sleep(60)  # 退場之間等待
```

---

## 📚 可以睇埋

- [close_position](close_position.md) - 平晒成個倉
- [close_all_positions](close_all_positions.md) - 平晒部位
- [modify_position_sltp](modify_position_sltp.md) - 修改 SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - 開倉 BUY 部位
