# MT5Account - Symbol Information - Přehled

> Ceny symbolů, vlastnosti, parametry a obchodní podmínky. Dotazujte se na jednotlivé vlastnosti nebo získejte kompletní data symbolu.

## 📁 Co zde najdete

* **[symbols_total](./symbols_total.md)** - **počet** dostupných symbolů.
* **[symbol_exist](./symbol_exist.md)** - **kontrola, zda symbol existuje** na platformě.
* **[symbol_name](./symbol_name.md)** - **získání názvu symbolu** podle pozice v indexu.
* **[symbol_select](./symbol_select.md)** - **přidání/odebrání symbolu** z Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **kontrola, zda jsou data symbolu** synchronizovaná.
* **[symbol_info_double](./symbol_info_double.md)** - **jedna vlastnost typu double** (BID, ASK, POINT atd.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **jedna vlastnost typu integer** (DIGITS, SPREAD atd.).
* **[symbol_info_string](./symbol_info_string.md)** - **jedna vlastnost typu string** (DESCRIPTION, CURRENCY_BASE atd.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **aktuální data ticku** (BID, ASK, objem, čas).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **sazby marže** pro symbol a typ pokynu.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **časy quote session** pro den v týdnu.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **časy trade session** pro den v týdnu.
* **[symbol_params_many](./symbol_params_many.md)** - **všechny parametry symbolu najednou** (DOPORUČENO pro více vlastností).

---

## 📚 Podrobné návody krok za krokem

Chcete podrobné vysvětlení s rozborem kódu řádek po řádku? Podívejte se na tyto průvodce:

* **[symbols_total - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - How it works](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Srozumitelně řečeno

* **symbols_total** - kolik symbolů je dostupných (všechny, nebo pouze Market Watch).
* **symbol_exist** - kontrola, zda je název symbolu platný.
* **symbol_name** - získání názvu symbolu podle čísla pozice.
* **symbol_select** - zobrazení/skrytí symbolu v Market Watch.
* **symbol_is_synchronized** - ověření, že data symbolu jsou aktuální.
* **symbol_info_double** - získání jedné číselné hodnoty (cena, spread atd.).
* **symbol_info_integer** - získání jedné celočíselné hodnoty (digits, body spreadu atd.).
* **symbol_info_string** - získání jedné textové hodnoty (popis, měna atd.).
* **symbol_info_tick** - získání aktuálního snímku ceny.
* **symbol_info_margin_rate** - získání požadavků na marži.
* **symbol_info_session_quote/trade** - získání obchodních hodin.
* **symbol_params_many** - získání VŠECH vlastností v jednom volání (nejefektivnější).

> Orientační pravidlo: potřebujete **všechny vlastnosti** - `symbol_params_many()` (DOPORUČENO); potřebujete **jednu vlastnost** - `symbol_info_*`; potřebujete **aktuální cenu** - `symbol_info_tick()`.

---

## Rychlá volba

| Pokud potřebujete                                    | Použijte                      | Vrací                      | Klíčové vstupy                      |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Počet symbolů                                        | `symbols_total`               | SymbolsTotalData (počet)   | selected_only (bool)                |
| Kontrola existence symbolu                           | `symbol_exist`                | SymbolExistData (bool)     | název symbolu                       |
| Název symbolu podle pozice                           | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Přidání/odebrání z Market Watch                      | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Kontrola synchronizace dat                           | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | název symbolu                       |
| Jedna hodnota double                                 | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, enum vlastnosti             |
| Jedna hodnota integer                                | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, enum vlastnosti             |
| Jedna hodnota string                                 | `symbol_info_string`          | SymbolInfoStringData       | symbol, enum vlastnosti             |
| Aktuální tick (BID/ASK/objem)                        | `symbol_info_tick`            | MrpcMqlTick                | název symbolu                       |
| Sazby marže                                          | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Časy quote session                                   | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Časy trade session                                   | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| VŠECHNY parametry symbolu (DOPORUČENO)               | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (volitelné), stránkování |

---

## ℹ️ Křížové odkazy a úskalí

* **symbol_params_many** - DOPORUČENO pro získání více vlastností (jedno volání místo mnoha).
* **BID vs ASK** - BID je prodejní cena, ASK je nákupní cena. Spread = ASK - BID.
* **DIGITS** - počet desetinných míst symbolu (např. 5 pro EURUSD = 1.12345).
* **SPREAD** - aktuální spread v points, nikoliv v pips (pro 5 digits: 1 pip = 10 points).
* **Market Watch** - symboly musí být v Market Watch, aby bylo možné získat ceny.
* **Synchronizace** - před obchodováním zkontrolujte `symbol_is_synchronized()`.
* **Časy session** - vrácené v sekundách od půlnoci (převeďte na hodiny:minuty).
* **Data ticku** - pro snímek ceny v reálném čase použijte `symbol_info_tick()`.

---

## 🟢 Minimální úryvky

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Získání kompletních parametrů symbolu (DOPORUČENO)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Digits: {info.digits}")
    print(f"Contract Size: {info.trade_contract_size}")
```

```python
# Získání aktuálního ticku
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Získání konkrétních vlastností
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
# Kontrola, zda symbol existuje
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD existuje ({'custom' if data.is_custom else 'standard'})")
```

```python
# Získání všech symbolů z Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Symboly v Market Watch: {symbols}")
```

```python
# Přidání symbolu do Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Symbol přidán do Market Watch")
```

```python
# Výpočet spreadu v pips
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# Získání všech symbolů s parametry
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Celkem symbolů: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Získání sazeb marže
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Počáteční marže: {rates.initial_margin_rate}")
print(f"Udržovací marže: {rates.maintenance_margin_rate}")
```

```python
# Kontrola obchodních hodin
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

print(f"Pondělní obchodování: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Viz také

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - získání zůstatku účtu, vlastního kapitálu, páky
* **Positions & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - správa otevřených pozic a pokynů
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - zadávání a správa obchodů
