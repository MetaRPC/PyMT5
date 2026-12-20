# 僅修改部位止盈 (`modify_position_tp`)

> **Sugar 方法：** 淨係改倉位 Take Profit 的方便方法。

**API 資訊：**

* **方法：** `sugar.modify_position_tp(ticket, tp)`
* **回傳：** 成功修改就係 `True`，否則就係 `False`
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 倉單 ticket |
| `tp` | `float` | 是 | - | 新的 Take Profit 價格 |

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

- 淨係改 Take Profit 價格
- 保持 Stop Loss 唔變
- 是 `modify_position_sltp()` 嘅方便包裝
- 針對僅修改 TP 提供更簡潔嘅寫法

**重點行為：**

- Stop Loss 保持唔變
- 一定要跟足券商的最小止蝕距離
- TP 一定要對倉方向有效
- 內部會呼叫 `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ 背後原理

```
MT5Sugar.modify_position_tp()
    ↓ 呼叫
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ 取得部位
MT5Service.get_opened_orders()
    ↓ 建立 OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 以 tp 參數與 sl=None 呼叫 modify_position_sltp()
2. 完整呼叫鏈可以睇 [modify_position_sltp](modify_position_sltp.md)
3. Stop Loss 值由而家部位保留

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1315`
- 內部會呼叫: `src/pymt5/mt5_sugar.py:1196`

---

## 幾時用

**以下情況適合用 `modify_position_tp()`：**

- 只需更改 Take Profit
- 拉遠止盈目標
- 為冇 TP 的部位加上 TP
- Stop Loss 應保持唔變

**以下情況唔好用：**

- 需要同時改 SL 與 TP（用 `modify_position_sltp()`）
- 只想修改 SL（用 `modify_position_sl()`）

---

## 🔗 例子

### 例子 1：為部位加上 TP

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開倉唔帶 TP 的部位
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # 初始無 TP
    )

    print(f"倉已開: #{ticket} 僅帶 SL")

    # 遲啲加上 Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP 已加上於 {tp_price}")

```

### 例子 2：拉遠止盈目標

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 以保守的 TP 開倉
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # 保守的 1:1 風報比
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"初始 TP: {initial_tp} (50 pips)")

    # 如果趨勢持續，延伸 TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # 將 TP 延伸至 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP 已延伸至 {new_tp} (100 pips)")

```

### 例子 3：依波動度動態調整 TP

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 開倉
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # 依近期價格波動計 TP（簡化版）
    # 實際情況中，用 ATR 或其他波動度指標
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # 將 TP 設為而家 spread 的 3 倍
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"動態 TP 已設定於 {tp_price}")
        print(f"TP 距離: {tp_distance:.5f}")

```

---

## 常見陷阱

**陷阱 1：忘記 SL 保持唔變**
```python
# 如果倉位 SL 原為 1.0800，佢會維持喺 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL 仍為 1.0800，唔會被移走
```

**點搞：** 如果要改修改 SL，用 modify_position_sltp()
```python
# 同時改兩者
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**陷阱 2：TP 方向錯誤**
```python
# BUY 部位喺 1.0850
ticket = await sugar.buy_market()

# 錯： TP 低過入場價
await sugar.modify_position_tp(ticket, tp=1.0800)  # 方向錯誤
```

**點搞：** 記得 BUY：TP 高過進場
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # 正確
```

**陷阱 3：TP 設得太近**
```python
# 券商要求最小距離
bid = await sugar.get_bid()  # 1.0850

# 錯： TP 只差 2 pips（券商最小為 10）
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# 回傳 False
```

**點搞：** 跟足券商的最小止蝕距離
```python
bid = await sugar.get_bid()

# 至少用券商最小值（例如 10 pips）
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## 實戰貼士

**貼士 1：將 TP 設為 0 以移除**
```python
# 移除 Take Profit (保留 SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**貼士 2：依倉位大小調整 TP**
```python
# 較大的倉位 = 較近的 TP（較低風險）
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # 大部位: 保守的 TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # 小部位: 積極的 TP (100 pips)
        tp = pos.price_open + 0.0100

    # 針對 BUY 部位
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**貼士 3：漸進式 TP 調整**
```python
# 隨著倉位入咗利延伸 TP
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # 漸進式目標

for new_tp in tps:
    # 等價格更接近而家的 TP
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP 已延伸至 {new_tp}")
```

---

## 📚 可以睇埋

- [modify_position_sl](modify_position_sl.md) - 淨係改 Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - 同時改 SL 與 TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - 開倉時帶 SL/TP
- [close_position](close_position.md) - 平倉
