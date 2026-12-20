# MT5Service - Přehled API střední úrovně

---

## ⚠️ Zásadní pochopení

**MT5Service je architektonický middleware** - nachází se mezi MT5Account (gRPC protobuf) a MT5Sugar (business logika).

### Třívrstvá architektura:

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  VYSOKÁ                                      │
│ Business logika, hotové vzory, jednořádkové operace      │
└────────────────────┬─────────────────────────────────────┘
                     │  používá metody Service
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  STŘEDNÍ  ← jste zde                       │
│ Rozbaluje protobuf do dataclass                          │
│ (některé metody přidávají hodnotu, některé jen předávají) │
└────────────────────┬─────────────────────────────────────┘
                     │  volá metody Account
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  NÍZKÁ                                     │
│ Přímá volání gRPC, vrací protobuf objekty Data           │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminál
```

### Realistické zhodnocení hodnoty

**Ne všechny metody MT5Service přidávají stejnou hodnotu:**

- ✅ **VYSOKÁ / VELMI VYSOKÁ hodnota** - Složité rozbalování protobuf + převod na dataclass

- ⚪ **STŘEDNÍ / NÍZKÁ hodnota** - Jednoduché vytažení pole z protobuf

- ⚪ **ŽÁDNÁ hodnota** - Přímé předání (`return await account.method()` nebo `yield data`)

**Klíčový poznatek:** MT5Service existuje především kvůli **architektonickým potřebám MT5Sugar**. Pro přímé použití zhodnoťte skutečnou zpracovatelskou hodnotu každé metody.

---

## Rychlá navigace - Přehledy sekcí

### [1. Account Information](./1.%20Account_Information.md)

**4 metody** - Zůstatek / vlastní kapitál / marže / páka účtu

- ✅ 1 metoda s VYSOKOU hodnotou: `get_account_summary()` - agreguje 5 volání RPC + převod datetime

- ⚪ 3 metody se ŽÁDNOU hodnotou: Jednoduché předávací wrappery pro architektonickou konzistenci

### [2. Symbol Information](./2.%20Symbol_Information.md)

**13 metod** - Vlastnosti symbolu, kotace, obchodní podmínky

- ✅ 9 metod má hodnotu - MT5Account vrací protobuf Data, která je třeba rozbalit (VELMI VYSOKÁ až NÍZKÁ)
- ⚪ 4 metody se ŽÁDNOU hodnotou - Přímé předání pro architektonickou konzistenci

### [3. Positions & Orders](./3.%20Positions_Orders.md)

**5 metod** - Otevřené pozice, čekající pokyny, historie

- ✅ 1 metoda se STŘEDNÍ hodnotou: `get_opened_tickets()` - převádí protobuf repeated → seznamy Pythonu

- ⚪ 1 metoda s NÍZKOU hodnotou: Jednoduché rozbalení

- ⚪ 3 metody se ŽÁDNOU hodnotou: Přímé předání

### [4. Market Depth](./4.%20Market_Depth.md)

**3 metody** - Kotace úrovně II, kniha pokynů (DOM)

- ✅ 1 metoda s VYSOKOU hodnotou: `get_market_depth()` - převádí protobuf repeated → List[BookInfo]

- ⚪ 2 metody se STŘEDNÍ hodnotou: Jednoduché rozbalení bool

### [5. Trading Operations](./5.%20Trading_Operations.md)

**6 metod** - Provádění pokynů, výpočty marže

- ✅ 1 metoda s VELMI VYSOKOU hodnotou: `check_order()` - extrahuje hluboce vnořenou strukturu protobuf

- ✅ 2 metody s VYSOKOU hodnotou: `place_order()`, `modify_order()` - zploští 10 polí → dataclass

- ⚪ 3 metody s NÍZKOU hodnotou: Jednoduché vytažení jediného pole

### [6. Streaming Methods](./6.%20Streaming_Methods.md)

**5 asynchronních generátorů** - Ticky, obchody a zisky v reálném čase

- ✅ 1 metoda s VYSOKOU hodnotou: `stream_ticks()` - převod datetime + vytvoření dataclass

- ⚪ 4 metody se ŽÁDNOU hodnotou: Přímé předání (`yield data`)

---

## Všech 36 metod - Seskupeno podle hodnoty

### ✅ Metody, které se vyplatí používat přímo

**VELMI VYSOKÁ hodnota** (1 metoda):

- `check_order()` - Extrahuje hluboce vnořený `mql_trade_check_result` → OrderCheckResult

**VYSOKÁ hodnota** (7 metod):

- `get_account_summary()` - Agreguje 5 volání RPC + převod datetime
- `get_symbol_params_many()` - Agreguje 17 polí + rozbaluje seznam protobuf
- `get_symbol_tick()` - Unix timestamp → datetime + rozbaluje 8 polí
- `get_symbol_session_quote()` - 2x protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2x protobuf Timestamp → datetime
- `place_order()` - Zploští 10 polí protobuf → dataclass OrderResult
- `modify_order()` - Zploští 10 polí protobuf → dataclass OrderResult
- `get_market_depth()` - Převádí protobuf repeated → dataclass List[BookInfo]
- `stream_ticks()` - Převádí protobuf Timestamp → datetime + dataclass SymbolTick

**STŘEDNÍ hodnota** (3 metody):

- `get_symbol_margin_rate()` - Rozbaluje protobuf + vytváří dataclass
- `get_opened_tickets()` - Převádí protobuf repeated → seznamy Pythonu
- `subscribe_market_depth()` - Rozbaluje `data.opened_successfully` z protobuf
- `unsubscribe_market_depth()` - Rozbaluje `data.closed_successfully` z protobuf

### ⚪ Metody s minimální / žádnou hodnotou

**NÍZKÁ hodnota** (8 metod) - Jednoduché vytažení jediného pole:

- `get_symbols_total()` - Rozbaluje `data.total`
- `get_symbol_double()` - Rozbaluje `data.value`
- `get_symbol_integer()` - Rozbaluje `data.value`
- `get_symbol_string()` - Rozbaluje `data.value`
- `get_positions_total()` - Rozbaluje `data.total_positions`
- `close_order()` - Rozbaluje `data.returned_code`
- `calculate_margin()` - Rozbaluje `data.margin`
- `calculate_profit()` - Rozbaluje `data.profit`

**ŽÁDNÁ hodnota** (18 metod) - Přímé předání:

- `get_account_double()` - Jen volá `account.account_info_double()`
- `get_account_integer()` - Jen volá `account.account_info_integer()`
- `get_account_string()` - Jen volá `account.account_info_string()`
- `symbol_exist()` - Jen volá `account.symbol_exist()`
- `get_symbol_name()` - Jen volá `account.symbol_name()`
- `symbol_select()` - Jen volá `account.symbol_select()`
- `is_symbol_synchronized()` - Jen volá `account.symbol_is_synchronized()`
- `get_opened_orders()` - Jen volá `account.opened_orders()`
- `get_order_history()` - Jen volá `account.order_history()`
- `get_positions_history()` - Jen volá `account.positions_history()`
- `stream_trade_updates()` - Jen `yield data`
- `stream_position_profits()` - Jen `yield data`
- `stream_opened_tickets()` - Jen `yield data`
- `stream_transactions()` - Jen `yield data`

---

## Kdy použít MT5Service vs MT5Account

### Použijte MT5Service, když:

- ✅ Metoda přidává významnou hodnotu (VYSOKÁ / VELMI VYSOKÁ z výše uvedeného seznamu)
- ✅ Potřebujete čistší API než protobuf (převod datetime, dataclass)
- ✅ Pracujete s MT5Sugar (architektonický požadavek)

### Použijte přímo MT5Account, když:

- Metoda má ŽÁDNOU / NÍZKOU hodnotu (přímé předání nebo jednoduché rozbalení)
- Potřebujete plnou kontrolu nad strukturami protobuf
- Záleží na výkonu (vyhnete se další vrstvě)
- Metoda není v MT5Service dostupná

**Přístup k MT5Account z MT5Service:**

```python
account = service.get_account()
# Nyní volejte nízkoúrovňové metody přímo
```

---

## Vzor použití

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # Nízkoúrovňový klient gRPC
from pymt5.mt5_service import MT5Service  # Wrapper střední úrovně
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. Vytvořte MT5Account (nízkoúrovňový klient gRPC)
    account = MT5Account(
        user=12345678,  # přihlašovací číslo MT5
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # výchozí "mt5.mrpc.pro:443"
        id_=uuid4()  # volitelný UUID pro instanci terminálu
    )

    # 2. Připojte se k serveru MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # název serveru / clusteru brokera MT5
        base_chart_symbol="EURUSD",  # symbol pro inicializaci grafu
        timeout_seconds=120
    )

    # 3. Zabalte do MT5Service (střední úroveň)
    service = MT5Service(account)

    # 4. Použijte metody s VYSOKOU hodnotou
    summary = await service.get_account_summary()
    print(f"Zůstatek: ${summary.balance:.2f}, Vlastní kapitál: ${summary.equity:.2f}")

    # 5. Pro metody se ŽÁDNOU hodnotou zvažte přímé volání Account
    # Místo: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # Přímé volání: balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. Po dokončení uzavřete připojení
    await account.disconnect()

asyncio.run(main())
```

---

## Kompletní rejstřík metod

### 1. Account Information (4 metody)

**Přehled:** [Account_Information.md](./1.%20Account_Information.md)

| Metoda | Hodnota | Co dělá |
|--------|-------|--------------|
| `get_account_summary()` | ✅ VYSOKÁ | Agreguje 5 volání RPC + převod datetime |
| `get_account_double()` | ⚪ ŽÁDNÁ | Předání: `return await account.account_info_double()` |
| `get_account_integer()` | ⚪ ŽÁDNÁ | Předání: `return await account.account_info_integer()` |
| `get_account_string()` | ⚪ ŽÁDNÁ | Předání: `return await account.account_info_string()` |

---

### 2. Symbol Information (13 metod)

**Přehled:** [Symbol_Information.md](./2.%20Symbol_Information.md)

| Metoda | Hodnota | Co dělá |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ VELMI VYSOKÁ | Agreguje 17 polí + rozbaluje seznam protobuf |
| `get_symbol_tick()` | ✅ VYSOKÁ | Unix timestamp → datetime + rozbaluje 8 polí |
| `get_symbol_session_quote()` | ✅ VYSOKÁ | 2x protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ VYSOKÁ | 2x protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ STŘEDNÍ | Rozbaluje protobuf + vytváří dataclass |
| `get_symbols_total()` | ⚪ NÍZKÁ | Rozbaluje `data.total` z protobuf |
| `get_symbol_double()` | ⚪ NÍZKÁ | Rozbaluje `data.value` z protobuf |
| `get_symbol_integer()` | ⚪ NÍZKÁ | Rozbaluje `data.value` z protobuf |
| `get_symbol_string()` | ⚪ NÍZKÁ | Rozbaluje `data.value` z protobuf |
| `symbol_exist()` | ⚪ ŽÁDNÁ | Předání: `return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ ŽÁDNÁ | Předání: `return await account.symbol_name()` |
| `symbol_select()` | ⚪ ŽÁDNÁ | Předání: `return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ ŽÁDNÁ | Předání: `return await account.symbol_is_synchronized()` |

---

### 3. Positions & Orders (5 metod)

**Přehled:** [Positions_Orders.md](./3.%20Positions_Orders.md)

| Metoda | Hodnota | Co dělá |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ STŘEDNÍ | Převádí protobuf repeated → seznamy Pythonu |
| `get_positions_total()` | ⚪ NÍZKÁ | Rozbaluje `data.total_positions` z protobuf |
| `get_opened_orders()` | ⚪ ŽÁDNÁ | Předání: `return await account.opened_orders()` |
| `get_order_history()` | ⚪ ŽÁDNÁ | Předání: `return await account.order_history()` |
| `get_positions_history()` | ⚪ ŽÁDNÁ | Předání: `return await account.positions_history()` |

---

### 4. Market Depth (3 metody)

**Přehled:** [Market_Depth.md](./4.%20Market_Depth.md)

| Metoda | Hodnota | Co dělá |
|--------|-------|--------------|
| `get_market_depth()` | ✅ VYSOKÁ | Převádí protobuf repeated → dataclass List[BookInfo] |
| `subscribe_market_depth()` | ⚪ STŘEDNÍ | Rozbaluje `data.opened_successfully` z protobuf |
| `unsubscribe_market_depth()` | ⚪ STŘEDNÍ | Rozbaluje `data.closed_successfully` z protobuf |

---

### 5. Trading Operations (6 metod)

**Přehled:** [Trading_Operations.md](./5.%20Trading_Operations.md)

| Metoda | Hodnota | Co dělá |
|--------|-------|--------------|
| `check_order()` | ✅ VELMI VYSOKÁ | Extrahuje hluboce vnořený `mql_trade_check_result` → OrderCheckResult (8 polí) |
| `place_order()` | ✅ VYSOKÁ | Zploští 10 polí protobuf → dataclass OrderResult |
| `modify_order()` | ✅ VYSOKÁ | Zploští 10 polí protobuf → dataclass OrderResult |
| `close_order()` | ⚪ NÍZKÁ | Rozbaluje `data.returned_code` z protobuf → int |
| `calculate_margin()` | ⚪ NÍZKÁ | Rozbaluje `data.margin` z protobuf → float |
| `calculate_profit()` | ⚪ NÍZKÁ | Rozbaluje `data.profit` z protobuf → float |

---

### 6. Streaming Methods (5 asynchronních generátorů)

**Přehled:** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| Metoda | Hodnota | Co dělá |
|--------|-------|--------------|
| `stream_ticks()` | ✅ VYSOKÁ | Převádí protobuf Timestamp → datetime + vytváří dataclass SymbolTick (8 polí) |
| `stream_trade_updates()` | ⚪ ŽÁDNÁ | Předání: `async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ ŽÁDNÁ | Předání: `async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ ŽÁDNÁ | Předání: `async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ ŽÁDNÁ | Předání: `async for data in account.on_trade_transaction(): yield data` |

---

## Osvědčené postupy

### 1. Používejte metody s VYSOKOU hodnotou

```python
# DOBŘE - používejte metody, které přidávají skutečnou hodnotu
summary = await service.get_account_summary()  # Agreguje 5 volání RPC
symbols, _ = await service.get_symbol_params_many("EURUSD")  # Agreguje 17 polí
result = await service.check_order(request)  # Extrahuje hluboce vnořený protobuf

# ZVAŽTE - u metod se ŽÁDNOU hodnotou volejte přímo Account
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# Místo: balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. Validujte obchodní operace

```python
# VŽDY použijte check_order() před place_order() - má VELMI VYSOKOU hodnotu!
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"Úspěch! Pokyn: {result.order}")
```

### 3. Ošetřujte chyby

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"Chyba: {e}")
```

### 4. Pro streamy používejte události zrušení

```python
import asyncio

cancel_event = asyncio.Event()

# Použijte stream_ticks() s VYSOKOU hodnotou
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time je už datetime!
    if should_stop:
        cancel_event.set()
```

---


**Volte moudře podle skutečné zpracovatelské hodnoty, ne jen podle úrovně API!**
