# 開立附 SL/TP 嘅 SELL 部位 (`sell_market_with_sltp`)

> **Sugar 方法：** 一次呼叫以市價開立附 Stop Loss 與 Take Profit 嘅 SELL 部位。

**API 資訊：**

* **方法：** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **回傳：** 部位 ticket 編號（`int`）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 交易商品（若果未指定則用預設值） |
| `volume` | `float` | 否 | `0.01` | 以 lots 計嘅部位交易量 |
| `sl` | `Optional[float]` | 否 | `None` | Stop Loss 價格（絕對價格） |
| `tp` | `Optional[float]` | 否 | `None` | Take Profit 價格（絕對價格） |
| `sl_pips` | `Optional[float]` | 否 | `None` | 以 pips 計的 Stop Loss（sl 嘅替代選項） |
| `tp_pips` | `Optional[float]` | 否 | `None` | 以 pips 計的 Take Profit（tp 嘅替代選項） |
| `comment` | `str` | 否 | `""` | 訂單註解（喺終端機入面睇到） |
| `magic` | `int` | 否 | `0` | 用於識別訂單嘅 magic number |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `int` | 部位 ticket 編號（唯一識別碼） |

**例外：**

- 若果未指定商品且未設定預設值就拋出 `ValueError`
- 若果訂單執行失敗（returned_code != 10009）就拋出 `RuntimeError`

---

## 🏛️ 要點

**佢做啲咩：**

- 以目前 BID 價格開立 SELL 部位
- 自動設定 Stop Loss 與 Take Profit
- 同時支援絕對價格與 pips 表示法
- 用商品 point 值從 pips 計算 SL/TP

**關鍵行為：**

- SELL：SL 喺入場價上方，TP 喺入場價下方
- 可用絕對價格（sl、tp）或 pips（sl_pips、tp_pips）
- pips 計算：SL = bid + (pips × point × 10)，TP = bid - (pips × point × 10)
- 若用 pips 則擷取商品資訊
- 預設滑價：10 points

---

## ⚡ 幕後原理

```
MT5Sugar.sell_market_with_sltp()
    ↓ 擷取價格
MT5Service.get_symbol_tick()
    ↓ 若提供 pips，則擷取
MT5Sugar.get_symbol_info()
    ↓ 計算 SL/TP 價格
    ↓ 建構附 SL/TP 嘅 OrderSendRequest
MT5Service.place_order()
    ↓ 呼叫
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 終端機
```

**呼叫鏈：**

1. Sugar 擷取目前嘅 tick（BID 價格）
2. 若提供 sl_pips 或 tp_pips，則擷取商品資訊以攞 point 值
3. 計算 SL/TP 價格：SL = bid + (pips × point × 10)，TP = bid - (pips × point × 10)
4. 以 stop_loss 與 take_profit 欄位建構 OrderSendRequest
5. 透過 Service → Account → gRPC 傳送訂單
6. 成功時回傳 ticket 編號

**相關檔案：**

- Sugar：`src/pymt5/mt5_sugar.py:903`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用時機

**以下情況適合用 `sell_market_with_sltp()`：**

- 從進場就需要風險管理（需要 SL/TP）
- 想要以 pips 設定 SL/TP（比計算價格容易）
- 實作具固定風險報酬嘅自動化策略
- 預期價格下跌且風險明確

**以下情況唔適合用：**

- 想要稍後再加上 SL/TP（請用 `sell_market()` 再搭配 `modify_position_sltp()`）
- 需要複雜嘅訂單修改邏輯
- 初始不需要 SL/TP

---

## 🔗 範例

### 範例 1：用 Pips（建議）

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 以 50 pips SL 和 100 pips TP 開立 SELL
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 喺入場價上方 50 pips
        tp_pips=100,  # Take Profit 喺入場價下方 100 pips
        comment="1:2 risk/reward"
    )

    print(f"SELL 部位已開立：#{ticket}")
    print(f"SL：50 pips，TP：100 pips（1:2 R/R）")

# 輸出：
# SELL 部位已開立：#123456796
# SL：50 pips，TP：100 pips（1:2 R/R）
```

### 範例 2：用絕對價格

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 攞目前價格
    bid = await sugar.get_bid()  # 1.0850

    # 以特定 SL/TP 價格開立 SELL
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss 於 1.0900（進場上方）
        tp=1.0750,  # Take Profit 於 1.0750（進場下方）
        comment="Resistance/Support levels"
    )

    print(f"以 {bid} 開立 SELL")
    print(f"SL：1.0900，TP：1.0750")
```

### 範例 3：下降趨勢策略

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 檢查是否處於下降趨勢（簡化）
    bid = await sugar.get_bid()

    # 開立 SELL 預期趨勢延續
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # 緊縮停損
        tp_pips=120,  # 3 倍報酬
        comment="Downtrend continuation"
    )

    print(f"SELL 部位：#{ticket}")
    print(f"風險報酬：1:3")

    # 監控部位
    floating_profit = await sugar.get_floating_profit()
    print(f"目前 P&L：${floating_profit:.2f}")
```

---

## 常見陷阱

**陷阱 1：SELL 嘅 SL/TP 方向錯誤**
```python
# 錯誤：SL 喺入場價下方，TP 喺入場價上方（顛倒了！）
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # 錯誤：SL 喺入場價下方
    tp=1.0900   # 錯誤：TP 喺入場價上方
)
# 訂單很可能失敗或立即觸發
```

**解決方法：** 記住 SELL：SL 在上方，TP 在下方
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # 正確：SL 喺入場價上方（50 pips）
    tp=1.0750   # 正確：TP 喺入場價下方（100 pips）
)
```

**陷阱 2：混淆 BUY 與 SELL 嘅 SL/TP 邏輯**
```python
# BUY：SL 在下方，TP 在上方
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 進場下方 50 pips
    tp_pips=100  # 進場上方 100 pips
)

# SELL：SL 在上方，TP 在下方（相反！）
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 進場上方 50 pips
    tp_pips=100  # 進場下方 100 pips
)
```

**陷阱 3：多筆交易用相同嘅絕對價格**
```python
# 錯誤：市場已移動，舊的 SL/TP 價格失效
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 小時後，價格在 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # 仍有效但非常遠（100 pips！）
    tp=1.0750   # 已觸及！訂單失敗
)
```

**解決方法：** 用 pips 以獲得一致嘅行為
```python
# 不論目前價格為何都能運作
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# 稍後仍然正確運作
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## 專家提示

**提示 1：追蹤 SELL 並改善進場**
```python
# 若價格下行，等待更好嘅進場點
initial_bid = await sugar.get_bid()  # 1.0850

# 等待 60 秒
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# 更好嘅進場點（價格已下跌）
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**提示 2：搭配壓力位**
```python
# 在壓力位賣出，SL 設在壓力位上方
resistance = 1.0900
bid = await sugar.get_bid()

# 只有喺接近壓力位時才交易
if abs(bid - resistance) < 0.0010:  # 10 pips 以內
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 在壓力位上方 10 pips
        tp=resistance - 0.0100,  # TP 在下方 100 pips
        comment="Sell at resistance"
    )
```

**提示 3：以多個部位分批進場**
```python
# 以不同 TP 水準開立多個 SELL 部位
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50、75、100 pips TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"已開立 {len(tickets)} 個分批部位")
```

---

## 📚 另請參閱

- [buy_market_with_sltp](buy_market_with_sltp.md) - 開立附 SL/TP 嘅 BUY
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - 附 SL/TP 嘅 SELL LIMIT
- [sell_market](../4.%20Simple_Trading/sell_market.md) - 開立不帶 SL/TP 嘅 SELL
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 開立後修改 SL/TP
