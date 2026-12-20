# User Code Sandbox útmutató

## Mi ez?

Ez a **te homokozód** egyedi MT5 kereskedési kód írásához Pythonban. A kapcsolatbeállítás már kész — csak a kereskedési logikát kell hozzáadnod!

## 🏁 Gyorskezdés

1. **A case már aktív a main.py-ban**
   - Nyisd meg az `examples/main.py`-t
   - A „17” case a user code sandboxhoz készen áll

2. **Nyisd meg az `examples/5_usercode/17_usercode.py`-t**
   - Írd a kódodat, vagy kommenteld ki a példákat

3. **Futtasd:**
   ```bash
   cd examples
   python main.py usercode
   ```

Ennyi! A kódod teljes MT5 kapcsolattal fut.

## Használat

### 1. opció: Példák kikommentelése

A fájlban 5 kész példa van:

```python
# Example 1: Get account balance (Sugar - easiest)
# balance = await sugar.get_balance()
# print(f"Balance: {balance:.2f}")
```

Csak vedd le a `#`-t az aktiváláshoz!

### 2. opció: Saját kód

Add a logikádat a markerek közé:

```python
# =================================================================
# YOUR CODE HERE
# =================================================================

# Your trading strategy here...

# TODO: Write your trading logic here
```

## Elérhető parancsok

Futtasd a kódodat így:

```bash
# From examples directory
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Ami már be van állítva

+ **Kapcsolat** — MT5 terminál gRPC-n csatlakoztatva

+ **Konfiguráció** — betöltve az `examples/0_common/settings.json`-ből

+ **account** — alacsony szintű gRPC kliens (MT5Account)

+ **service** — középszintű wrapper (MT5Service)

+ **sugar** — magas szintű Sugar API (MT5Sugar)

+ **async/await** — minden metódus aszinkron

## 🧩 Keverhetem az API-szinteket?

**Igen!** Ugyanabban a fájlban mindhárom szintet használhatod:

```python
# Low-level (direct gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Mid-level (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# High-level (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Mindhárom változó egyszerre elérhető:

- `account` — teljes kontrollhoz (gRPC protobuf)
- `service` — kényelmes metódusokhoz (Service réteg)
- `sugar` — a legegyszerűbb használathoz (Sugar API)

## Gyorsreferencia

### Számlainformáció

```python
# Sugar API (easiest)
balance = await sugar.get_balance()
print(f"Balance: {balance:.2f}")

# Service API (more details)
account_info = await service.get_account_summary()
print(f"Balance: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (full control)
summary = await account.account_summary()
print(f"Balance: {summary.account_balance:.2f}")
```

### Aktuális ár

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Piaci megbízás nyitása

```python
# Sugar API (easiest)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order opened: #{ticket}")
except Exception as e:
    print(f"Order failed: {e}")

# With SL/TP in pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Calculate position size based on risk (2% with 50 pip SL)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Pending megbízás

```python
# Buy Limit with absolute price and SL/TP in pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop with absolute price
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit with absolute price and SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Nyitott pozíciók

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Open positions: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Profit: {pos.profit:.2f}")

# Service API with filters
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Pozíciók zárása

```python
# Close specific position
await sugar.close_position(ticket)

# Close all positions for symbol
await sugar.close_all_positions("EURUSD")

# Close all positions (all symbols)
await sugar.close_all_positions()
```

### Pozíció módosítása

```python
# Modify SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Modify only Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# Modify only Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Pozícióméret számítása

```python
# Calculate position size based on risk
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volume for 2% risk with 20 pip SL: {volume:.2f} lot")

# Then use calculated volume
ticket = await sugar.buy_market("EURUSD", volume)
```

## Visszatérési kódok (RetCodes)

**Kereskedési műveletek után mindig ellenőrizd a `returned_code`-ot!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Build request
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market order (price will be filled by broker)
    # ... other fields
)

result = await service.place_order(request)

# Check RetCode
if result.returned_code == 10009:  # Success for market orders
    print(f"[OK] Order opened: #{result.order}")
elif result.returned_code == 10008:  # Success for pending orders
    print(f"[OK] Pending order placed: #{result.order}")
else:
    print(f"[X] Order failed: {result.comment} (code {result.returned_code})")
```

**Gyakori RetCode-ok:**

- `10009` — piaci megbízás sikeresen végrehajtva
- `10008` — pending megbízás sikeresen elhelyezve
- `10019` — nincs elég pénz (elégtelen margin)
- `10016` — érvénytelen stopok (SL/TP túl közel az árhoz)
- `10018` — piac zárva

Teljes lista: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Hibakezelés

A PyMT5 Python kivételeket használ a hibakezeléshez:

### 1. Kapcsolat-/hálózati hibák

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Connection or network error: {e}")
    return
```

### 2. Kereskedési műveleti hibák (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade rejected: {result.comment}")
```

**Mindig ellenőrizd MINDKETTŐT!**

### Ajánlott minta:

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

## 📝 Dokumentáció

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) — teljes API-referencia (43 metódus)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) — középszintű wrapper (37 metódus)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) — magas szintű Sugar API (62 metódus + 7 tulajdonság)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) — minden ENUM egy helyen

## 🔑 Konfiguráció

A konfigurációt az `examples/0_common/settings.json`-ből olvassa a `load_settings()` — ez az egyetlen config, amit a példák használnak (nincs `.env` réteg).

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

Kötelező: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. Az `api_key` opcionális — visszaesik a `MRPC_API_KEY` környezeti változóra, majd a `"TRIAL"`-re.

Lásd [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) a betöltőhöz.

## Tippek

1. **Kezdj egyszerűen** — egyszerre egy példát kommentelj ki

2. **Használd a Sugar API-t** — a `buy_market_with_pips()` és a `calculate_position_size()` könnyebb, mint az alacsony szint

3. **Ellenőrizd a returned_code-ot** — mindig validáld a kereskedési műveleteket (10009 = siker)

4. **Tesztelj demón** — először demo számlát használj!

5. **Olvasd a dokumentációt** — a [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) minden hibakódot elmagyaráz

6. **Használj async/await-et** — minden metódus aszinkron

7. **Típushintek** — használd az IDE autocomplete-jét a jobb fejlesztéshez

8. **Nézd a példákat** — az `examples/` mappában 15+ működő példa van

## Gyakori hibák

[X] **Elfelejtetted az await-et**
```python
balance = sugar.get_balance()  # DON'T forget await!
```

[+] **Mindig használj await-et**
```python
balance = await sugar.get_balance()
```

[X] **Nincs kivételkezelés**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # No try/except!
```

[+] **Mindig kezeld a kivételeket**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order opened: #{ticket}")
except Exception as e:
    print(f"Error: {e}")
```

[X] **Nem ellenőrzöd a returned_code-ot**
```python
result = await service.place_order(request)
# Assuming it's success!
```

[+] **Kereskedési műveleteknél ellenőrizd a returned_code-ot**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade failed: {result.comment}")
    return
```

## Segítség

- **Protobuf típusok**: nézd a `package/MetaRpcMT5/` mappát az összes protobuf definícióhoz
- **Hibakódok**: lásd [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Példák**: nézd az `examples/` mappát működő kódért
- **API-dokumentáció**: a docs mappa a teljes referenciához

## Példa: teljes kereskedési stratégia

Teljes példa a helyes hibakezelésre:

```python
async def run_user_code():
    """Your sandbox function - write your code here!"""

    try:
        # Load configuration
        config = load_settings()
    except Exception as e:
        print(f"Config error: {e}")
        return

    try:
        # Connect to MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Connection error: {e}")
        return

    # Create service and sugar wrappers
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Get account information
    try:
        balance = await sugar.get_balance()
        print(f"Balance: {balance:.2f}")
    except Exception as e:
        print(f"Balance error: {e}")
        return

    # Calculate position size based on risk (1% with 50 pip SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Position size error: {e}")
        return

    # Open position with calculated volume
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

**Jó kereskedést!**
