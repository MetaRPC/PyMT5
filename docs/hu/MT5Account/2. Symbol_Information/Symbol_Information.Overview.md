# MT5Account – Szimbóluminformáció – Áttekintés

> Szimbólumárak, tulajdonságok, paraméterek és kereskedési feltételek. Lekérdezhetsz egyedi tulajdonságokat, vagy a teljes szimbólumadatot egyszerre.

## 📁 Mi található itt

* **[symbols_total](./symbols_total.md)** – az elérhető szimbólumok **száma**.
* **[symbol_exist](./symbol_exist.md)** – **ellenőrzés**, hogy a szimbólum létezik-e a platformon.
* **[symbol_name](./symbol_name.md)** – **szimbólumnév** indexpozíció alapján.
* **[symbol_select](./symbol_select.md)** – szimbólum **hozzáadása/eltávolítása** a Market Watch-ból.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** – **ellenőrzés**, hogy a szimbólum adatai szinkronban vannak-e.
* **[symbol_info_double](./symbol_info_double.md)** – **egyetlen double tulajdonság** (BID, ASK, POINT stb.).
* **[symbol_info_integer](./symbol_info_integer.md)** – **egyetlen egész tulajdonság** (DIGITS, SPREAD stb.).
* **[symbol_info_string](./symbol_info_string.md)** – **egyetlen szöveges tulajdonság** (DESCRIPTION, CURRENCY_BASE stb.).
* **[symbol_info_tick](./symbol_info_tick.md)** – **aktuális tick adat** (BID, ASK, volume, idő).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** – **margin ráták** szimbólumhoz és megbízástípushoz.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** – **árjegyzési (quote) session időpontok** a hét napjaihoz.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** – **kereskedési session időpontok** a hét napjaihoz.
* **[symbol_params_many](./symbol_params_many.md)** – **minden szimbólum paraméter egyszerre** (AJÁNLOTT több tulajdonsághoz).

---

## 📚 Lépésről lépésre oktatóanyagok

Részletes magyarázatot és sorról sorra kódbontást keresel? Ezeket a HOW útmutatókat nézd:

* **[symbols_total – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many – hogyan működik](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Egyszerűen

* **symbols_total** – hány szimbólum érhető el (összes vagy csak Market Watch).
* **symbol_exist** – érvényes-e a szimbólumnév.
* **symbol_name** – szimbólumnév pozíciószám alapján.
* **symbol_select** – szimbólum megjelenítése/elrejtése a Market Watch-ban.
* **symbol_is_synchronized** – naprakész-e a szimbólum adata.
* **symbol_info_double** – egy numerikus érték (ár, spread stb.).
* **symbol_info_integer** – egy egész érték (digits, spread pontokban stb.).
* **symbol_info_string** – egy szöveges érték (leírás, pénznem stb.).
* **symbol_info_tick** – aktuális ár-pillanatkép.
* **symbol_info_margin_rate** – margin követelmények.
* **symbol_info_session_quote/trade** – kereskedési / árjegyzési időablakok.
* **symbol_params_many** – MINDEN tulajdonság egy hívásban (leghatékonyabb).

> Ökölszabály: **minden tulajdonság** kell – `symbol_params_many()` (AJÁNLOTT); **egy tulajdonság** – `symbol_info_*`; **aktuális ár** – `symbol_info_tick()`.

---

## Gyors választás

| Ha erre van szükséged                                          | Használd                        | Visszatér                    | Fő bemenetek                          |
| -------------------------------------------------------------- | ------------------------------- | ---------------------------- | ------------------------------------- |
| Szimbólumok száma                                              | `symbols_total`                 | SymbolsTotalData (count)     | selected_only (bool)                  |
| Létezik-e a szimbólum                                          | `symbol_exist`                  | SymbolExistData (bool)       | szimbólumnév                          |
| Szimbólumnév pozíció alapján                                   | `symbol_name`                   | SymbolNameData (string)      | index, selected                       |
| Market Watch-hoz adás/eltávolítás                              | `symbol_select`                 | SymbolSelectData (bool)      | symbol, select                        |
| Adatszinkron ellenőrzése                                       | `symbol_is_synchronized`        | SymbolIsSynchronizedData     | szimbólumnév                          |
| Egy double érték                                               | `symbol_info_double`            | SymbolInfoDoubleData         | symbol, property enum                 |
| Egy egész érték                                                | `symbol_info_integer`           | SymbolInfoIntegerData        | symbol, property enum                 |
| Egy szöveges érték                                             | `symbol_info_string`            | SymbolInfoStringData         | symbol, property enum                 |
| Aktuális tick (BID/ASK/volume)                                 | `symbol_info_tick`              | MrpcMqlTick                  | szimbólumnév                          |
| Margin ráták                                                   | `symbol_info_margin_rate`       | SymbolInfoMarginRateData     | symbol, order_type                    |
| Quote session időpontok                                        | `symbol_info_session_quote`     | SymbolInfoSessionQuoteData   | symbol, day, session_index            |
| Kereskedési session időpontok                                  | `symbol_info_session_trade`     | SymbolInfoSessionTradeData   | symbol, day, session_index            |
| MINDEN szimbólum paraméter (AJÁNLOTT)                        | `symbol_params_many`            | SymbolParamsManyData        | symbol_name (opcionális), lapozás     |

---

## ℹ️ Kereszthivatkozások és buktatók

* **symbol_params_many** – AJÁNLOTT több tulajdonság lekéréséhez (egy hívás sok helyett).
* **BID vs ASK** – BID az eladási ár, ASK a vételi. Spread = ASK − BID.
* **DIGITS** – tizedesjegyek száma (pl. EURUSD-nél 5 → 1.12345).
* **SPREAD** – aktuális spread pontokban, nem pip-ban (5 jegynél: 1 pip = 10 pont).
* **Market Watch** – az árakért a szimbólumnak a Market Watch-ban kell lennie.
* **Szinkronizáció** – kereskedés előtt hívd `symbol_is_synchronized()`-ot.
* **Session idők** – éjféltől számított másodpercekben jönnek (óra:perc konverzió szükséges).
* **Tick adat** – valós idejű ár-pillanatképhez `symbol_info_tick()`.

---

## 🟢 Minimális példák

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Teljes szimbólum paraméterek (AJÁNLOTT)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"Contract Size: {info.trade_contract_size}")
```

```python
# Aktuális tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Konkrét tulajdonságok
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# Létezik-e a szimbólum
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD létezik ({'egyedi' if data.is_custom else 'standard'})")
```

```python
# Összes Market Watch szimbólum
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market Watch szimbólumok: {symbols}")
```

```python
# Szimbólum hozzáadása a Market Watch-hoz
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Szimbólum hozzáadva a Market Watch-hoz")
```

```python
# Spread pip-ban
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pip")
```

```python
# Összes szimbólum paraméterekkel
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Összes szimbólum: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Margin ráták
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Kezdeti margin: {rates.initial_margin_rate}")
print(f"Fenntartó margin: {rates.maintenance_margin_rate}")
```

```python
# Kereskedési időablak ellenőrzése
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"Hétfői kereskedés: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Lásd még

* **Számlainformáció:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) – egyenleg, equity, tőkeáttétel
* **Pozíciók és megbízások:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) – nyitott pozíciók és megbízások kezelése
* **Kereskedési műveletek:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) – kereskedés indítása és kezelése