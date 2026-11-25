# MT5Account - Symbolinformationen - Übersicht

> Kurse, Eigenschaften, Parameter von Symbolen und Handelsbedingungen. Fragen Sie einzelne Eigenschaften ab oder rufen Sie vollständige Symboldaten ab.

## 📁 Was sich hier befindet

* **[symbols_total](./symbols_total.md)** - **Anzahl** der verfügbaren Symbole.
* **[symbol_exist](./symbol_exist.md)** - **prüfen, ob ein Symbol existiert** auf der Plattform.
* **[symbol_name](./symbol_name.md)** - **Symbolnamen abrufen** nach Index-Position.
* **[symbol_select](./symbol_select.md)** - **Symbol hinzufügen/entfernen** aus der Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **prüfen, ob die Symboldaten** synchronisiert sind.
* **[symbol_info_double](./symbol_info_double.md)** - **eine einzelne double-Eigenschaft** (BID, ASK, POINT usw.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **eine einzelne Integer-Eigenschaft** (DIGITS, SPREAD usw.).
* **[symbol_info_string](./symbol_info_string.md)** - **eine einzelne String-Eigenschaft** (DESCRIPTION, CURRENCY_BASE usw.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **aktuelle Tick-Daten** (BID, ASK, Volumen, Zeit).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **Margin-Raten** für Symbol und Order-Typ.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **Zeiten der Quote-Session** für einen Wochentag.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **Zeiten der Handelssession** für einen Wochentag.
* **[symbol_params_many](./symbol_params_many.md)** - **alle Symbol-Parameter auf einmal** (EMPFOHLEN für mehrere Eigenschaften).

---

## 📚 Schritt-für-Schritt-Anleitungen

Möchten Sie detaillierte Erklärungen mit zeilenweiser Code-Aufschlüsselung? Sehen Sie sich diese Anleitungen an:

* **[symbols_total - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Wie es funktioniert](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 Einfach erklärt

* **symbols_total** - wie viele Symbole verfügbar sind (alle oder nur Market Watch).
* **symbol_exist** - prüfen, ob ein Symbolname gültig ist.
* **symbol_name** - Symbolnamen nach Positionsnummer abrufen.
* **symbol_select** - Symbol in der Market Watch anzeigen/ausblenden.
* **symbol_is_synchronized** - überprüfen, ob die Symboldaten aktuell sind.
* **symbol_info_double** - einen numerischen Wert abrufen (Kurs, Spread usw.).
* **symbol_info_integer** - einen Integer-Wert abrufen (Nachkommastellen, Spread-Punkte usw.).
* **symbol_info_string** - einen Text-Wert abrufen (Beschreibung, Währung usw.).
* **symbol_info_tick** - aktuelle Kurs-Momentaufnahme abrufen.
* **symbol_info_margin_rate** - Margin-Anforderungen abrufen.
* **symbol_info_session_quote/trade** - Handelszeiten abrufen.
* **symbol_params_many** - ALLE Eigenschaften in einem Aufruf abrufen (am effizientesten).

> Faustregel: benötigen Sie **alle Eigenschaften** - `symbol_params_many()` (EMPFOHLEN); benötigen Sie **eine Eigenschaft** - `symbol_info_*`; benötigen Sie den **aktuellen Kurs** - `symbol_info_tick()`.

---

## Schnellauswahl

| Wenn Sie benötigen                                   | Verwenden Sie                 | Gibt zurück                | Wichtige Eingaben                   |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Anzahl der Symbole                                   | `symbols_total`               | SymbolsTotalData (count)   | selected_only (bool)                |
| Prüfen, ob ein Symbol existiert                      | `symbol_exist`                | SymbolExistData (bool)     | symbol name                         |
| Symbolname nach Position                             | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Aus Market Watch hinzufügen/entfernen                | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Prüfen, ob Daten synchronisiert sind                 | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | symbol name                         |
| Einzelner double-Wert                                | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| Einzelner Integer-Wert                               | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| Einzelner String-Wert                                | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| Aktueller Tick (BID/ASK/Volumen)                     | `symbol_info_tick`            | MrpcMqlTick                | symbol name                         |
| Margin-Raten                                         | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Zeiten der Quote-Session                             | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Zeiten der Handelssession                            | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| ALLE Symbol-Parameter (EMPFOHLEN)                    | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (optional), pagination  |

---

## ℹ️ Querverweise & Fallstricke

* **symbol_params_many** - EMPFOHLEN, um mehrere Eigenschaften abzurufen (ein Aufruf statt vieler).
* **BID vs ASK** - BID ist der Verkaufskurs, ASK ist der Kaufkurs. Spread = ASK - BID.
* **DIGITS** - Anzahl der Nachkommastellen für ein Symbol (z. B. 5 für EURUSD = 1.12345).
* **SPREAD** - aktueller Spread in Punkten, nicht in Pips (bei 5 Stellen: 1 Pip = 10 Punkte).
* **Market Watch** - Symbole müssen in der Market Watch sein, um Kurse abzurufen.
* **Synchronisation** - prüfen Sie `symbol_is_synchronized()` vor dem Handel.
* **Session-Zeiten** - werden in Sekunden ab Mitternacht zurückgegeben (in Stunden:Minuten umrechnen).
* **Tick-Daten** - verwenden Sie `symbol_info_tick()` für eine Echtzeit-Kurs-Momentaufnahme.

---

## 🟢 Minimale Snippets

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Vollständige Symbol-Parameter abrufen (EMPFOHLEN)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Nachkommastellen: {info.digits}")
    print(f"Kontraktgröße: {info.trade_contract_size}")
```

```python
# Aktuellen Tick abrufen
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Bestimmte Eigenschaften abrufen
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
# Prüfen, ob ein Symbol existiert
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD existiert ({'custom' if data.is_custom else 'standard'})")
```

```python
# Alle Market-Watch-Symbole abrufen
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Market-Watch-Symbole: {symbols}")
```

```python
# Symbol zur Market Watch hinzufügen
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Symbol zu Market Watch hinzugefügt")
```

```python
# Spread in Pips berechnen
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
# Alle Symbole mit Parametern abrufen
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Symbole gesamt: {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Margin-Raten abrufen
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Initial-Margin: {rates.initial_margin_rate}")
print(f"Maintenance-Margin: {rates.maintenance_margin_rate}")
```

```python
# Handelszeiten prüfen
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

print(f"Montag Handel: {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Siehe auch

* **Kontoinformationen:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - Kontostand, Equity, Hebel abrufen
* **Positionen & Orders:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - offene Positionen und Orders verwalten
* **Handelsoperationen:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - Trades platzieren und verwalten
