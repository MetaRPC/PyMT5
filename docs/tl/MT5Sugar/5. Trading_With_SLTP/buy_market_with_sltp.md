# Magbukas ng Posisyong BUY na may SL/TP (`buy_market_with_sltp`)

> **Metodong Sugar:** Nagbubukas ng posisyong BUY sa market na may Stop Loss at Take Profit sa isang tawag lang.

**Impormasyon ng API:**

* **Metode:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Ibinabalik:** Numero ng ticket ng posisyon (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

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

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Hindi | `None` | Simbolo ng trading (gagamitin ang default kung hindi ibinigay) |
| `volume` | `float` | Hindi | `0.01` | Dami ng posisyon sa lot |
| `sl` | `Optional[float]` | Hindi | `None` | Presyo ng Stop Loss (absolute price) |
| `tp` | `Optional[float]` | Hindi | `None` | Presyo ng Take Profit (absolute price) |
| `sl_pips` | `Optional[float]` | Hindi | `None` | Stop Loss sa pips (alternatibo sa sl) |
| `tp_pips` | `Optional[float]` | Hindi | `None` | Take Profit sa pips (alternatibo sa tp) |
| `comment` | `str` | Hindi | `""` | Komento sa order (makikita sa terminal) |
| `magic` | `int` | Hindi | `0` | Magic number para makilala ang order |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `int` | Numero ng ticket ng posisyon (natatanging identifier) |

**Maaaring mag-throw ng:**

- `ValueError` kung walang simbolo at walang naka-set na default
- `RuntimeError` kung nabigo ang pag-execute ng order (returned_code != 10009)

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Nagbubukas ng posisyong BUY sa kasalukuyang presyong ASK
- Awtomatikong nagse-set ng Stop Loss at Take Profit
- Suportado ang absolute price at pips notation
- Kinakalkula ang SL/TP mula sa pips gamit ang point value ng simbolo

**Mahahalagang asal:**

- BUY: ang SL ay nasa ibaba ng entry, ang TP ay nasa itaas ng entry
- Puwedeng gumamit ng absolute price (sl, tp) O pips (sl_pips, tp_pips)
- Kalkulasyon ng pips: `price ± (pips × point × 10)`
- Kumukuha ng symbol info kung gagamit ng pips
- Default na slippage: 10 points

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.buy_market_with_sltp()
    ↓ kumukuha ng presyo
MT5Service.get_symbol_tick()
    ↓ kung may pips, kumukuha ng
MT5Sugar.get_symbol_info()
    ↓ kinakalkula ang presyo ng SL/TP
    ↓ gumagawa ng OrderSendRequest na may SL/TP
MT5Service.place_order()
    ↓ tumatawag sa
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal ng MT5
```

**Kadena ng tawag:**

1. Kinukuha ng Sugar ang kasalukuyang tick (presyong ASK)
2. Kung may sl_pips o tp_pips, kinukuha ang symbol info para sa point value
3. Kinakalkula ang presyo ng SL/TP: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Binubuo ang OrderSendRequest na may stop_loss at take_profit
5. Ipinapadala ang order sa Service → Account → gRPC
6. Ibinabalik ang numero ng ticket kapag matagumpay

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Kailan Gamitin

**Gamitin ang `buy_market_with_sltp()` kapag:**

- Kailangan mo ng risk management mula sa entry (kailangan ng SL/TP)
- Gusto mong mag-set ng SL/TP sa pips (mas madali kaysa kalkulahin ang presyo)
- Gumagamit ng automated strategy na may fixed risk/reward
- Kailangan mong may proteksyon agad pagkabukas ng posisyon

**Huwag gamitin kapag:**

- Gusto mong idagdag ang SL/TP mamaya (gamitin ang `buy_market()` tapos `modify_position_sltp()`)
- Kailangan mo ng mas komplikadong logic sa pag-modify ng order
- Hindi pa kailangan ang SL/TP sa simula

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Gamit ang Pips (Inirerekomenda)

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

    # Bukas ng BUY na may SL na 50 pips at TP na 100 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss na 50 pips sa ibaba ng entry
        tp_pips=100,  # Take Profit na 100 pips sa itaas ng entry
        comment="1:2 risk/reward"
    )

    print(f"Nabukas ang posisyong BUY: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# Nabukas ang posisyong BUY: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Halimbawa 2: Gamit ang Absolute na Presyo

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

    # Kunin ang kasalukuyang presyo
    ask = await sugar.get_ask()  # 1.0850

    # Bukas ng BUY na may tiyak na presyo ng SL/TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss sa 1.0800
        tp=1.0950,  # Take Profit sa 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY sa {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### Halimbawa 3: Risk Management Strategy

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

    # Fixed risk: 1% ng balance ng account
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% risk

    # Kalkulahin ang volume base sa 50 pip SL
    # Para sa EURUSD: 1 pip ≈ $1 bawat 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Pinasimple

    # Bukas na may 1:2 risk/reward
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x reward
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Posisyon: #{ticket}")
    print(f"Risk: ${risk_amount:.2f} (1% ng ${balance})")
    print(f"Volume: {volume:.2f} lot")
```

---

## Mga Karaniwang Mali

**Mali 1: Pinaghahalo ang pips at presyo**
```python
# ERROR: Huwag paghaluin ang sl/tp at sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absolute price
    tp_pips=100     # Pips
)
# Gagamitin ang pareho, maa-overwrite ng tp_pips ang tp
```

**Solusyon:** Gumamit lang ng absolute O pips, huwag pareho
```python
# Opsyon 1: Lahat pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Opsyon 2: Lahat absolute
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Mali 2: Mali ang direksyon ng SL/TP para sa BUY**
```python
# ERROR: SL sa itaas ng entry, TP sa ibaba ng entry (baliktad!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # MALI: SL sa itaas ng entry
    tp=1.0800   # MALI: TP sa ibaba ng entry
)
# Malamang mabibigo ang order o agad na ma-trigger
```

**Solusyon:** Tandaan sa BUY: SL sa ibaba, TP sa itaas
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Tama: SL sa ibaba ng entry (50 pips)
    tp=1.0950   # Tama: TP sa itaas ng entry (100 pips)
)
```

**Mali 3: Masyadong malapit ang SL/TP sa entry**
```python
# ERROR: Hindi sinusunod ang minimum stop level ng broker
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Sobrang lapit (minimum ng broker ay 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Solusyon:** Suriin ang minimum stop level ng broker
```python
# Gumamit ng makatwirang distansya ng SL/TP
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Higit sa minimum ng broker
    tp_pips=40
)
```

---

## Mga Tip

**Tip 1: Mabilis na 1:2 risk/reward ratio**
```python
# I-set ang TP sa 2x ng SL para sa 1:2 R/R
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Tip 2: Gamitin ang pips para consistent ang risk sa iba't ibang simbolo**
```python
# Parehong halaga ng pips sa iba't ibang simbolo
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"Posisyon sa {symbol}: #{ticket}")
```

**Tip 3: Kalkulahin ang aktwal na halaga ng risk**
```python
# Suriin muna ang dollar risk bago mag-trade
sl_pips = 50
volume = 0.1

# Para sa EURUSD: 1 pip ≈ $1 bawat 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Risk: ${risk_dollars} para sa {volume} lot na may {sl_pips} pip SL")

if risk_dollars <= 100:  # Max risk check
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Tingnan Din

- [sell_market_with_sltp](sell_market_with_sltp.md) - Magbukas ng SELL na may SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT na may SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Magbukas ng BUY nang walang SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - I-modify ang SL/TP pagkatapos magbukas