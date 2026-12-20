# Gabay sa User Code Sandbox

## Ano ito?

Ito ang **sandbox mo** para magsulat ng sariling MT5 trading code sa Python. Naka-setup na ang koneksyon — ikaw na lang ang magdadagdag ng trading logic!

## 🏁 Mabilis na simula

1. **Aktibo na ang case sa main.py**
   - Buksan ang `examples/main.py`
   - Handang gamitin ang case na "17" para sa user code sandbox

2. **Buksan ang `examples/5_usercode/17_usercode.py`**
   - Isulat ang code mo o i-uncomment ang mga halimbawa

3. **Patakbuhin:**
   ```bash
   cd examples
   python main.py usercode
   ```

Ganun lang! Tutakbo ang code mo na may buong koneksyon sa MT5.

## Paano gamitin

### Opsyon 1: I-uncomment ang mga halimbawa

May limang handang halimbawa sa file:

```python
# Halimbawa 1: Kunin ang balance ng account (Sugar — pinakamadali)
# balance = await sugar.get_balance()
# print(f"Balance: {balance:.2f}")
```

Tanggalin lang ang `#` para buksan!

### Opsyon 2: Sumulat ng sariling code

Ilagay ang logic mo sa pagitan ng mga marker:

```python
# =================================================================
# DITO ANG CODE MO
# =================================================================

# Trading strategy mo rito...

# TODO: Isulat ang trading logic mo rito
```

## Mga available na command

Patakbuhin ang code mo gamit ang:

```bash
# Mula sa direktoryo ng examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Ano ang naka-configure na

+ **Koneksyon** — nakakonekta ang MT5 terminal via gRPC

+ **Configuration** — Nilo-load mula sa `examples/0_common/settings.json`

+ **account** — low-level na gRPC client (MT5Account)

+ **service** — mid-level na wrapper (MT5Service)

+ **sugar** — high-level na Sugar API (MT5Sugar)

+ **async/await** — asynchronous ang lahat ng method

## 🧩 Pwede bang maghalo ng API level?

**Oo!** Pwede mong gamitin ang tatlong level sa iisang file:

```python
# Low-level (direktang gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Mid-level (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# High-level (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Parehong available ang tatlong variable:

- `account` — buong kontrol (gRPC protobuf)
- `service` — magagamit na method (Service layer)
- `sugar` — pinakasimple (Sugar API)

## Mabilis na sanggunian

### Kunin ang impormasyon ng account

```python
# Sugar API (pinakamadali)
balance = await sugar.get_balance()
print(f"Balance: {balance:.2f}")

# Service API (mas detalyado)
account_info = await service.get_account_summary()
print(f"Balance: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (buong kontrol)
summary = await account.account_summary()
print(f"Balance: {summary.account_balance:.2f}")
```

### Kunin ang kasalukuyang presyo

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Magbukas ng market order

```python
# Sugar API (pinakamadali)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order opened: #{ticket}")
except Exception as e:
    print(f"Order failed: {e}")

# May SL/TP sa pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Kalkulahin ang laki ng position ayon sa risk (2% na may 50 pip SL)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Maglagay ng pending order

```python
# Buy Limit na may absolute price at SL/TP sa pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop na may absolute price
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit na may absolute price at SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Kunin ang bukas na position

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Open positions: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Profit: {pos.profit:.2f}")

# Service API na may filter
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Isara ang mga position

```python
# Isara ang partikular na position
await sugar.close_position(ticket)

# Isara ang lahat ng position para sa symbol
await sugar.close_all_positions("EURUSD")

# Isara ang lahat ng position (lahat ng symbol)
await sugar.close_all_positions()
```

### Baguhin ang position

```python
# Baguhin ang SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# SL lang
await sugar.modify_position_sl(ticket, sl=1.0850)

# TP lang
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Kalkulahin ang laki ng position

```python
# Laki ng position ayon sa risk
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volume para sa 2% risk na may 20 pip SL: {volume:.2f} lot")

# Gamitin ang nakalkulang volume
ticket = await sugar.buy_market("EURUSD", volume)
```

## Return Codes (RetCodes)

**Laging suriin ang returned_code pagkatapos ng trading operation!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Buuin ang request
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market order (pupunuin ng broker ang presyo)
    # ... iba pang field
)

result = await service.place_order(request)

# Suriin ang RetCode
if result.returned_code == 10009:  # Tagumpay para sa market order
    print(f"[OK] Order opened: #{result.order}")
elif result.returned_code == 10008:  # Tagumpay para sa pending order
    print(f"[OK] Pending order placed: #{result.order}")
else:
    print(f"[X] Order failed: {result.comment} (code {result.returned_code})")
```

**Karaniwang RetCode:**

- `10009` — Matagumpay na na-execute ang market order
- `10008` — Matagumpay na nailagay ang pending order
- `10019` — Kulang ang pera (margin)
- `10016` — Invalid stops (masyadong malapit ang SL/TP sa presyo)
- `10018` — Sarado ang market

Buong listahan: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Pag-handle ng error

Gumagamit ang PyMT5 ng Python exception para sa error handling:

### 1. Error sa koneksyon / network

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Connection or network error: {e}")
    return
```

### 2. Error sa trading operation (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade rejected: {result.comment}")
```

**Suriin ang DALAWA!**

### Inirerekomendang pattern:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Success: Order #{result.order}")
    else:
        print(f"[X] Failed: {result.comment} (code: {result.returned_code})")

except Exception as e:
    print(f"[X] Error: {e}")
```

## 📝 Dokumentasyon

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) — Kumpletong API reference (43 method)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) — Mid-level wrapper (37 method)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) — High-level Sugar API (62 method + 7 property)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) — Lahat ng ENUM sa isang lugar

## 🔑 Configuration

Mula sa `examples/0_common/settings.json` binabasa ng `load_settings()` ang configuration — iyon lang ang config na ginagamit ng mga halimbawa (walang layer na `.env`).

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

Kailangan: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. Opsiyonal ang `api_key` — babalik sa environment variable na `MRPC_API_KEY`, pagkatapos sa `"TRIAL"`.

Tingnan ang [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) para sa loader.

## Mga tip

1. **Simulan nang simple** — I-uncomment ang isang halimbawa kada beses

2. **Gamitin ang Sugar API** — Mas madali ang mga method tulad ng `buy_market_with_pips()` at 
`calculate_position_size()` kaysa low-level

3. **Suriin ang returned_code** — Laging i-validate ang trading operation (10009 = tagumpay)

4. **Subukan muna sa demo** — Siguraduhing demo account ang gamit mo!

5. **Basahin ang docs** — Ipinaliliwanag ng [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) ang lahat ng error code

6. **Gumamit ng async/await** — Asynchronous ang lahat ng method

7. **Type hints** — Gamitin ang IDE autocomplete para mas maayos ang dev experience

8. **Tingnan ang mga halimbawa** — May 15+ working example sa folder na `examples/`

## Karaniwang pagkakamali

[X] **Nakalimutang mag-await**
```python
balance = sugar.get_balance()  # HUWAG kalimutan ang await!
```

[+] **Laging may await**
```python
balance = await sugar.get_balance()
```

[X] **Hindi sinusuri ang exception**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Walang try/except!
```

[+] **Laging may exception handling**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order opened: #{ticket}")
except Exception as e:
    print(f"Error: {e}")
```

[X] **Hindi sinusuri ang returned_code**
```python
result = await service.place_order(request)
# Inaakalang tagumpay!
```

[+] **Suriin ang returned_code sa trading**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade failed: {result.comment}")
    return
```

## Humingi ng tulong

- **Protobuf types**: Tingnan ang folder na `package/MetaRpcMT5/` para sa lahat ng protobuf definition
- **Error codes**: Tingnan ang [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Halimbawa**: Tingnan ang folder na `examples/` para sa working code
- **API documentation**: Kumpletong reference sa docs folder

## Halimbawa: Kumpletong trading strategy

Narito ang buong halimbawa na may tamang error handling:

```python
async def run_user_code():
    """Sandbox function mo — dito magsulat ng code!"""

    try:
        # I-load ang configuration
        config = load_settings()
    except Exception as e:
        print(f"Config error: {e}")
        return

    try:
        # Kumonekta sa MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Connection error: {e}")
        return

    # Gumawa ng service at sugar wrapper
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Kunin ang impormasyon ng account
    try:
        balance = await sugar.get_balance()
        print(f"Balance: {balance:.2f}")
    except Exception as e:
        print(f"Balance error: {e}")
        return

    # Kalkulahin ang laki ng position (1% risk, 50 pip SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Position size error: {e}")
        return

    # Magbukas ng position gamit ang nakalkulang volume
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Position opened: #{ticket} with {volume:.2f} lot")
    except Exception as e:
        print(f"Order error: {e}")
        return

    print("Strategy execution completed!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Maligayang trading!**