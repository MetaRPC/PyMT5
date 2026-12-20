# MT5Account: informații despre instrumente

> Consultă cotațiile, proprietățile și condițiile de tranzacționare ale unui instrument. Poți citi o singură proprietate sau mai mulți parametri într-un singur apel.

## 📁 Metode disponibile

* **[symbols_total](./symbols_total.md)** — numără instrumentele disponibile.
* **[symbol_exist](./symbol_exist.md)** — verifică dacă instrumentul există în platformă.
* **[symbol_name](./symbol_name.md)** — citește simbolul de la indexul indicat.
* **[symbol_select](./symbol_select.md)** — adaugă sau scoate instrumentul din Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** — verifică dacă datele instrumentului sunt sincronizate.
* **[symbol_info_double](./symbol_info_double.md)** — citește o proprietate de tip `double`, cum ar fi BID, ASK sau POINT.
* **[symbol_info_integer](./symbol_info_integer.md)** — citește o proprietate întreagă, cum ar fi DIGITS sau SPREAD.
* **[symbol_info_string](./symbol_info_string.md)** — citește o proprietate text, cum ar fi DESCRIPTION sau CURRENCY_BASE.
* **[symbol_info_tick](./symbol_info_tick.md)** — citește ultima cotație, cu BID, ASK, volum și oră.
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** — citește coeficienții de marjă pentru instrumentul și tipul de ordin specificate.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** — citește programul de cotare pentru o zi a săptămânii.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** — citește programul de tranzacționare pentru o zi a săptămânii.
* **[symbol_params_many](./symbol_params_many.md)** — citește mai mulți parametri ai instrumentelor într-un singur apel.

---

## 📚 Tutoriale pas cu pas

Tutorialele de mai jos explică exemplele linie cu linie:

* **[symbols_total — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many — cum funcționează](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Pe scurt

* **symbols_total** — află câte instrumente sunt disponibile în terminal sau în Market Watch.
* **symbol_exist** — verifică dacă numele indică un instrument disponibil.
* **symbol_name** — identifică instrumentul după poziția din listă.
* **symbol_select** — controlează ce instrumente apar în Market Watch.
* **symbol_is_synchronized** — verifică dacă terminalul are date sincronizate pentru instrument.
* **symbol_info_double** — citește o valoare numerică, de exemplu un preț.
* **symbol_info_integer** — citește o valoare întreagă, de exemplu numărul de zecimale sau spread-ul în puncte.
* **symbol_info_string** — citește un text, de exemplu descrierea sau moneda.
* **symbol_info_tick** — consultă ultima cotație disponibilă.
* **symbol_info_margin_rate** — obține coeficienții necesari la calculul marjei.
* **symbol_info_session_quote/trade** — verifică intervalele de cotare și de tranzacționare.
* **symbol_params_many** — grupează proprietățile instrumentelor într-un singur răspuns.

> Pentru mai multe proprietăți, începe cu `symbol_params_many()`. Pentru o singură proprietate, alege metoda `symbol_info_*` corespunzătoare. Pentru ultima cotație, folosește `symbol_info_tick()`.

---

## Alegerea metodei

| Dacă ai nevoie de | Metodă | Rezultat | Parametri principali |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Numărul de instrumente | `symbols_total` | `SymbolsTotalData` (număr) | `selected_only` (`bool`) |
| Verificarea existenței instrumentului | `symbol_exist` | `SymbolExistData` (valoare logică) | Numele instrumentului |
| Numele instrumentului de la un index | `symbol_name` | `SymbolNameData` (text) | `index`, `selected` |
| Adăugare în Market Watch sau eliminare | `symbol_select` | `SymbolSelectData` (valoare logică) | `symbol`, `select` |
| Verificarea sincronizării datelor | `symbol_is_synchronized` | `SymbolIsSynchronizedData` | Numele instrumentului |
| O valoare de tip double | `symbol_info_double` | `SymbolInfoDoubleData` | Instrumentul și enumerarea proprietății |
| O valoare întreagă | `symbol_info_integer` | `SymbolInfoIntegerData` | Instrumentul și enumerarea proprietății |
| O valoare text | `symbol_info_string` | `SymbolInfoStringData` | Instrumentul și enumerarea proprietății |
| Ultima cotație (BID, ASK, volum) | `symbol_info_tick` | `MrpcMqlTick` | Numele instrumentului |
| Coeficienții de marjă | `symbol_info_margin_rate` | `SymbolInfoMarginRateData` | `symbol`, `order_type` |
| Programul de cotare | `symbol_info_session_quote` | `SymbolInfoSessionQuoteData` | Instrumentul, ziua și indexul sesiunii |
| Programul de tranzacționare | `symbol_info_session_trade` | `SymbolInfoSessionTradeData` | Instrumentul, ziua și indexul sesiunii |
| Mai mulți parametri ai instrumentelor | `symbol_params_many` | `SymbolParamsManyData` | `symbol_name` (opțional) și paginarea |

---

## ℹ️ Detalii de utilizare

* **`symbol_params_many()`** este metoda recomandată când ai nevoie de mai multe proprietăți.
* **BID și ASK:** vinzi la BID și cumperi la ASK. Spread-ul este diferența ASK − BID.
* **DIGITS** indică numărul de zecimale afișate, de exemplu 5 pentru o cotație EURUSD de forma 1,12345.
* **SPREAD** se exprimă în puncte. La EURUSD cotat cu cinci zecimale, un pip înseamnă zece puncte.
* **Market Watch:** adaugă instrumentele în listă pentru a le putea citi prețurile.
* **Sincronizare:** verifică `symbol_is_synchronized()` înainte de a tranzacționa.
* **Programul sesiunilor:** orele sunt exprimate în secunde de la miezul nopții și se pot converti în ore și minute.
* **Cotații:** folosește `symbol_info_tick()` pentru ultima cotație disponibilă.

---

## 🟢 Exemple scurte

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Citește parametrii instrumentului într-un singur apel
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"Preț de vânzare (Bid): {info.bid}, preț de cumpărare (Ask): {info.ask}")
    print(f"Spread: {info.spread}, zecimale: {info.digits}")
    print(f"Mărimea contractului: {info.trade_contract_size}")
```

```python
# Citește ultima cotație
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"Preț de vânzare (Bid): {tick.bid}, preț de cumpărare (Ask): {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Citește proprietățile individuale
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"Preț de vânzare (Bid): {bid_data.value:.{digits_data.value}f}")
```

```python
# Verifică dacă instrumentul există
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD există ({'personalizat' if data.is_custom else 'standard'})")
```

```python
# Listează instrumentele din Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Instrumente din Market Watch: {symbols}")
```

```python
# Adaugă instrumentul în Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Instrumentul a fost adăugat în Market Watch")
```

```python
# Calculează spread-ul în pips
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
# Citește instrumentele și parametrii lor
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Număr total de instrumente: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: Bid={info.bid}, Ask={info.ask}, spread={info.spread}")
```

```python
# Citește coeficienții de marjă
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Coeficientul marjei inițiale: {rates.initial_margin_rate}")
print(f"Coeficientul marjei de menținere: {rates.maintenance_margin_rate}")
```

```python
# Verifică programul de tranzacționare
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

print(f"Programul de luni: {from_hours:02d}:{from_mins:02d} – {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Vezi și

* **Informații despre cont:** [Prezentare](../1. Account_Information/Account_Information.Overview.md) — citește soldul, capitalul propriu și levierul.
* **Poziții și ordine:** [Prezentare](../3. Positions_Orders/Positions_Orders.Overview.md) — gestionează pozițiile deschise și ordinele.
* **Tranzacționare:** [Prezentare](../5. Trading_Operations/Trading_Operations.Overview.md) — plasează și gestionează ordine.
