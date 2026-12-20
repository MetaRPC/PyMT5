# 開立附 SL/TP 嘅 BUY 部位 (`buy_market_with_sltp`)

> **Sugar 方法：** 一次呼叫以市價開立附 Stop Loss 與 Take Profit 嘅 BUY 部位。

**API 資訊：**

* **方法：** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **回傳：** 部位 ticket 編號（`int`）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def buy_market_with_sltp(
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

- 以目前 ASK 價格開立 BUY 部位
- 自動設定 Stop Loss 與 Take Profit
- 同時支援絕對價格與 pips 表示法
- 用商品 point 值從 pips 計算 SL/TP

**關鍵行為：**

- BUY：SL 喺入場價下方，TP 喺入場價上方
- 可用絕對價格（sl、tp）或 pips（sl_pips、tp_pips）
- pips 計算：`price ± (pips × point × 10)`
- 若用 pips 則擷取商品資訊
- 預設滑價：10 points

---

## ⚡ 幕後原理

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar 擷取目前嘅 tick（ASK 價格）
2. 若提供 sl_pips 或 tp_pips，則擷取商品資訊以攞 point 值
3. 計算 SL/TP 價格：SL = ask - (pips × point × 10)，TP = ask + (pips × point × 10)
4. 以 stop_loss 與 take_profit 欄位建構 OrderSendRequest
5. 透過 Service → Account → gRPC 傳送訂單
6. 成功時回傳 ticket 編號

**相關檔案：**

- Sugar：`src/pymt5/mt5_sugar.py:824`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 使用時機

**以下情況適合用 `buy_market_with_sltp()`：**

- 從進場就需要風險管理（需要 SL/TP）
- 想要以 pips 設定 SL/TP（比計算價格容易）
- 實作具固定風險報酬嘅自動化策略
- 需要立即開立帶保護嘅部位

**以下情況唔適合用：**

- 想要稍後再加上 SL/TP（請用 `buy_market()` 再搭配 `modify_position_sltp()`）
- 需要複雜嘅訂單修改邏輯
- 初始不需要 SL/TP

---

## 🔗 範例

### 範例 1：用 Pips（建議）

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 以 50 pips SL 和 100 pips TP 開立 BUY
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 喺入場價下方 50 pips
        tp_pips=100,  # Take Profit 喺入場價上方 100 pips
        comment="1:2 risk/reward"
    )

    print(f"BUY 部位已開立：#{ticket}")
    print(f"SL：50 pips，TP：100 pips（1:2 R/R）")

# 輸出：
# BUY 部位已開立：#123456795
# SL：50 pips，TP：100 pips（1:2 R/R）
```

### 範例 2：用絕對價格

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 攞目前價格
    ask = await sugar.get_ask()  # 1.0850

    # 以特定 SL/TP 價格開立 BUY
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss 於 1.0800
        tp=1.0950,  # Take Profit 於 1.0950
        comment="Support/Resistance levels"
    )

    print(f"以 {ask} 開立 BUY")
    print(f"SL：1.0800，TP：1.0950")
```

### 範例 3：風險管理策略

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 固定風險：帳戶餘額的 1%
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% 風險

    # 根據 50 pip SL 計算交易量
    # 以 EURUSD 為例：每 0.1 lot 1 pip = $1
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # 簡化

    # 以 1:2 風險報酬開立
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2 倍報酬
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"部位：#{ticket}")
    print(f"風險：${risk_amount:.2f}（${balance} 嘅 1%）")
    print(f"交易量：{volume:.2f} lots")
```

---

## 常見陷阱

**陷阱 1：混用 pips 與價格**
```python
# 錯誤：唔好將 sl/tp 與 sl_pips/tp_pips 混用
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # 絕對價格
    tp_pips=100     # pips
)
# 兩者都會被用，tp_pips 會覆寫 tp
```

**解決方法：** 只用絕對價格或只用 pips，唔好兩者並用
```python
# 選項 1：全部用 pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# 選項 2：全部用絕對價格
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**陷阱 2：BUY 嘅 SL/TP 方向錯誤**
```python
# 錯誤：SL 喺入場價上方，TP 喺入場價下方（顛倒了！）
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # 錯誤：SL 喺入場價上方
    tp=1.0800   # 錯誤：TP 喺入場價下方
)
# 訂單很可能失敗或立即觸發
```

**解決方法：** 記住 BUY：SL 在下方，TP 在上方
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # 正確：SL 喺入場價下方（50 pips）
    tp=1.0950   # 正確：TP 喺入場價上方（100 pips）
)
```

**陷阱 3：SL/TP 離進場太近**
```python
# 錯誤：未遵守券商嘅最小停損水準
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # 太近（券商最小為 10 pips）
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**解決方法：** 檢查券商嘅最小停損水準
```python
# 用合理嘅 SL/TP 距離
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # 高於券商最小值
    tp_pips=40
)
```

---

## 專家提示

**提示 1：快速設定 1:2 風險報酬比**
```python
# 將 TP 設為 SL 嘅 2 倍以達成 1:2 R/R
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**提示 2：用 pips 令不同商品嘅風險一致**
```python
# 相同的 pip 值適用於不同商品
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} 部位：#{ticket}")
```

**提示 3：計算實際風險金額**
```python
# 交易前檢查實際嘅美元風險
sl_pips = 50
volume = 0.1

# 以 EURUSD 為例：每 0.1 lot 1 pip ≈ $1
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"風險：{volume} lots 搭配 {sl_pips} pip SL 為 ${risk_dollars}")

if risk_dollars <= 100:  # 最大風險檢查
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 另請參閱

- [sell_market_with_sltp](sell_market_with_sltp.md) - 開立附 SL/TP 嘅 SELL
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - 附 SL/TP 嘅 BUY LIMIT
- [buy_market](../4.%20Simple_Trading/buy_market.md) - 開立不帶 SL/TP 嘅 BUY
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 開立後修改 SL/TP
