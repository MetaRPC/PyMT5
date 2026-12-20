# 僅修改部位止蝕 (`modify_position_sl`)

> **Sugar 方法：** 淨係改倉位 Stop Loss 的方便方法。

**API 資訊：**

* **方法：** `sugar.modify_position_sl(ticket, sl)`
* **回傳：** 成功修改就係 `True`，否則就係 `False`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 倉單 ticket |
| `sl` | `float` | 是 | - | 新的 Stop Loss 價格 |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `bool` | 修改成功 (return_code == 10009) 就係 `True`，否則就係 `False` |

**會拋出例外：**
- 如果搵唔到指定 ticket 嘅倉位就會拋出 `ValueError`

---

## 🏛️ 重點

**佢做啲咩：**

- 淨係改 Stop Loss 價格
- 保持 Take Profit 唔變
- 是 `modify_position_sltp()` 嘅方便包裝
- 針對僅修改 SL 提供更簡潔嘅寫法

**重點行為：**

- Take Profit 保持唔變
- 一定要跟足券商的最小止蝕距離
- SL 一定要對倉方向有效
- 內部會呼叫 `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ 背後原理

```
MT5Sugar.modify_position_sl()
    ↓ 呼叫
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ 取得部位
MT5Service.get_opened_orders()
    ↓ 建立 OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 以 sl 參數與 tp=None 呼叫 modify_position_sltp()
2. 完整呼叫鏈可以睇 [modify_position_sltp](modify_position_sltp.md)
3. Take Profit 值由而家部位保留

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1299`
- 內部會呼叫: `src/pymt5/mt5_sugar.py:1196`

---

## 幾時用

**以下情況適合用 `modify_position_sl()`：**

- 只需更改 Stop Loss
- 實作移動止蝕
- 將 SL 移到打和（保本）
- Take Profit 應保持唔變

**以下情況唔好用：**

- 需要同時改 SL 與 TP（用 `modify_position_sltp()`）
- 只想修改 TP（用 `modify_position_tp()`）

---

## 🔗 例子

### 例子 1：將 SL 移到打和（保本）

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 喺 1.0850 開倉
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 等 30 pips 獲利
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # 將 SL 移到打和（保本） (TP 維持在原目標)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL 已移至打和（保本）: {entry_price}")
                break

        await asyncio.sleep(5)

```

### 例子 2：收緊止蝕

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 以 50 pip SL 開倉
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"初始 SL: {initial_sl}")

    # 一段時間後，收緊到 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL 已收緊到: {new_sl}")

```

### 例子 3：簡單移動止蝕

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開倉
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # 初始 SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # 移動止蝕
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # 淨係往上移動 SL
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL 已移到: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## 常見陷阱

**陷阱 1：忘記 TP 保持唔變**
```python
# 如果倉位 TP 原為 1.0950，佢會維持喺 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP 仍為 1.0950，唔會被移走
```

**點搞：** 如果要改修改 TP，用 modify_position_sltp()
```python
# 同時改兩者
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**陷阱 2：SL 方向錯誤**
```python
# BUY 部位喺 1.0850
ticket = await sugar.buy_market()

# 錯： SL 高過入場價
await sugar.modify_position_sl(ticket, sl=1.0900)  # 方向錯誤
```

**點搞：** 記得 BUY：SL 低過入場價
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # 正確
```

**陷阱 3：未檢查回傳值**
```python
# 修改可能失敗（券商限制等等）
await sugar.modify_position_sl(ticket, sl=1.0800)
# 如果失敗，SL 可能未改變
```

**點搞：** 檢查回傳值
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL 修改失敗")
```

---

## 實戰貼士

**貼士 1：將 SL 設為 0 以移除**
```python
# 移除 Stop Loss (保留 TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**貼士 2：批次修改所有倉的 SL**
```python
# 將所有倉移到打和（保本）
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # 將 SL 移到入場價
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"倉位 #{pos.ticket} 已移至打和（保本）")
```

**貼士 3：逐步收緊 SL**
```python
# 隨著價格移動逐步收緊 SL
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # 逐漸收緊

for new_sl in stops:
    # 等價格足以支援更緊的 SL
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL 已收緊到 {new_sl}")
```

---

## 📚 可以睇埋

- [modify_position_tp](modify_position_tp.md) - 淨係改 Take Profit
- [modify_position_sltp](modify_position_sltp.md) - 同時改 SL 與 TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - 開倉時帶 SL/TP
- [close_position](close_position.md) - 平倉
