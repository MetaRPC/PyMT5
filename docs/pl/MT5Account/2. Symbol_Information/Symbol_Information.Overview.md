# MT5Account - Informacje o symbolu - Przegląd

> Ceny symboli, właściwości, parametry i warunki handlu. Odpytuj pojedyncze właściwości lub pobierz pełne dane symbolu.

## 📁 Co się tutaj znajduje

* **[symbols_total](./symbols_total.md)** - **liczba** dostępnych symboli.
* **[symbol_exist](./symbol_exist.md)** - **sprawdź, czy symbol istnieje** na platformie.
* **[symbol_name](./symbol_name.md)** - **pobierz nazwę symbolu** według pozycji w indeksie.
* **[symbol_select](./symbol_select.md)** - **dodaj/usuń symbol** z Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **sprawdź, czy dane symbolu** są zsynchronizowane.
* **[symbol_info_double](./symbol_info_double.md)** - **pojedyncza właściwość double** (BID, ASK, POINT itd.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **pojedyncza właściwość całkowita** (DIGITS, SPREAD itd.).
* **[symbol_info_string](./symbol_info_string.md)** - **pojedyncza właściwość tekstowa** (DESCRIPTION, CURRENCY_BASE itd.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **bieżące dane tick** (BID, ASK, wolumen, czas).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **stawki depozytu** dla symbolu i typu zlecenia.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **godziny sesji notowań** dla dnia tygodnia.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **godziny sesji handlowych** dla dnia tygodnia.
* **[symbol_params_many](./symbol_params_many.md)** - **wszystkie parametry symbolu naraz** (ZALECANE dla wielu właściwości).

---

## 📚 Samouczki krok po kroku

Chcesz szczegółowych wyjaśnień z analizą kodu linia po linii? Sprawdź te przewodniki:

* **[symbols_total - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Jak to działa](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 W prostych słowach

* **symbols_total** - ile symboli jest dostępnych (wszystkie lub tylko Market Watch).
* **symbol_exist** - sprawdź, czy nazwa symbolu jest prawidłowa.
* **symbol_name** - pobierz nazwę symbolu według numeru pozycji.
* **symbol_select** - pokaż/ukryj symbol w Market Watch.
* **symbol_is_synchronized** - zweryfikuj, czy dane symbolu są aktualne.
* **symbol_info_double** - pobierz jedną wartość numeryczną (cena, spread itd.).
* **symbol_info_integer** - pobierz jedną wartość całkowitą (liczba cyfr, spread points itd.).
* **symbol_info_string** - pobierz jedną wartość tekstową (opis, waluta itd.).
* **symbol_info_tick** - pobierz migawkę bieżącej ceny.
* **symbol_info_margin_rate** - pobierz wymagania depozytowe.
* **symbol_info_session_quote/trade** - pobierz godziny handlu.
* **symbol_params_many** - pobierz WSZYSTKIE właściwości w jednym wywołaniu (najbardziej wydajne).

> Zasada ogólna: potrzebujesz **wszystkich właściwości** - `symbol_params_many()` (ZALECANE); potrzebujesz **jednej właściwości** - `symbol_info_*`; potrzebujesz **bieżącej ceny** - `symbol_info_tick()`.

---

## Szybki wybór

| Jeśli potrzebujesz                                   | Użyj                          | Zwraca                     | Główne dane wejściowe               |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Liczba symboli                                      | `symbols_total`               | SymbolsTotalData (liczba)  | selected_only (bool)                |
| Sprawdź, czy symbol istnieje                        | `symbol_exist`                | SymbolExistData (bool)     | nazwa symbolu                       |
| Nazwa symbolu według pozycji                        | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Dodaj/usuń z Market Watch                           | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Sprawdź synchronizację danych                       | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | nazwa symbolu                       |
| Pojedyncza wartość double                           | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| Pojedyncza wartość całkowita                        | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| Pojedyncza wartość tekstowa                         | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| Bieżący tick (BID/ASK/wolumen)                      | `symbol_info_tick`            | MrpcMqlTick                | nazwa symbolu                       |
| Stawki depozytu                                     | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Godziny sesji notowań                               | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Godziny sesji handlowych                            | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| WSZYSTKIE parametry symbolu (ZALECANE)              | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (optional), paginacja   |

---

## ℹ️ Odsyłacze i pułapki

* **symbol_params_many** - ZALECANE do pobierania wielu właściwości (jedno wywołanie zamiast wielu).
* **BID vs ASK** - BID to cena sprzedaży, ASK to cena kupna. Spread = ASK - BID.
* **DIGITS** - liczba miejsc dziesiętnych dla symbolu (np. 5 dla EURUSD = 1.12345).
* **SPREAD** - bieżący spread w points, nie w pips (dla 5 cyfr: 1 pip = 10 points).
* **Market Watch** - symbole muszą znajdować się w Market Watch, aby uzyskać ceny.
* **Synchronizacja** - sprawdź `symbol_is_synchronized()` przed handlem.
* **Godziny sesji** - zwracane w sekundach od północy (przelicz na godziny:minuty).
* **Dane tick** - użyj `symbol_info_tick()` dla migawki ceny w czasie rzeczywistym.

---

## 🟢 Minimalne fragmenty

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Pobierz pełne parametry symbolu (ZALECANE)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Cyfry: {info.digits}")
    print(f"Rozmiar kontraktu: {info.trade_contract_size}")
```

```python
# Pobierz bieżący tick
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Pobierz konkretne właściwości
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
# Sprawdź, czy symbol istnieje
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD istnieje ({'custom' if data.is_custom else 'standard'})")
```

```python
# Pobierz wszystkie symbole Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Symbole Market Watch: {symbols}")
```

```python
# Dodaj symbol do Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Symbol dodany do Market Watch")
```

```python
# Oblicz spread w pips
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
# Pobierz wszystkie symbole z parametrami
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Łączna liczba symboli: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Pobierz stawki depozytu
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Depozyt początkowy: {rates.initial_margin_rate}")
print(f"Depozyt utrzymaniowy: {rates.maintenance_margin_rate}")
```

```python
# Sprawdź godziny handlu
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

print(f"Handel w poniedziałek: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Zobacz także

* **Informacje o koncie:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - pobierz saldo, equity, dźwignię konta
* **Pozycje i zlecenia:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - zarządzaj otwartymi pozycjami i zleceniami
* **Operacje handlowe:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - składaj transakcje i zarządzaj nimi
