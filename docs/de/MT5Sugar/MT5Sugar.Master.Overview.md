# MT5Sugar - Gesamtübersicht

> High-Level-Komfortmethoden zur Handelsautomatisierung für MetaTrader 5 in Python

**MT5Sugar** umschließt eine `MT5Service`-Instanz (Komposition, keine Vererbung) und fügt komfortable Methoden hinzu für:

- Risikobasierte Positionsgrößenbestimmung (Risikoprozentsatz, pip-basierte SL/TP)
- Automatische Normalisierung von Volumen und Kurs
- Massenoperationen (alle Positionen schließen, mehrere Trades verwalten)
- Historische Analyse und Statistiken
- Vorab-Validierung vor dem Handel und Margin-Prüfung
- Echtzeit-Überwachung von Gewinn/Verlust (G/V) und Positionsverfolgung
- Vereinfachte Verbindungsverwaltung

---

## Navigation nach Kategorie

### 🔌 [01] CONNECTION

**Mit dem MT5-Terminal verbinden und den Verbindungsstatus prüfen**

| Methode | Beschreibung | Dokumentation |
|--------|-------------|---------------|
| `quick_connect()` | Verbindung über Clusternamen (EMPFOHLEN) | [Docs](1.%20Connection/quick_connect.md) |
| `is_connected()` | Prüfen, ob mit MT5 verbunden | [Docs](1.%20Connection/is_connected.md) |
| `ping()` | Überprüfen, ob die Verbindung aktiv ist | [Docs](1.%20Connection/ping.md) |

---

### 💰 [02] ACCOUNT PROPERTIES

**Schneller Zugriff auf Kontostand und Margin-Kennzahlen**

| Methode | Beschreibung | Dokumentation |
|--------|-------------|---------------|
| `get_balance()` | Kontostand (nur realisierter Gewinn) | [Docs](2.%20Account_Properties/get_balance.md) |
| `get_equity()` | Aktuelle Equity (Kontostand + schwebender G/V) | [Docs](2.%20Account_Properties/get_equity.md) |
| `get_margin()` | Aktuell verwendete Margin | [Docs](2.%20Account_Properties/get_margin.md) |
| `get_free_margin()` | Verfügbare Margin für neue Positionen | [Docs](2.%20Account_Properties/get_free_margin.md) |
| `get_margin_level()` | Margin-Level in Prozent (Equity / Margin x 100) | [Docs](2.%20Account_Properties/get_margin_level.md) |
| `get_floating_profit()` | Gesamter schwebender Gewinn/Verlust aus allen offenen Positionen | [Docs](2.%20Account_Properties/get_floating_profit.md) |
| `get_account_info()` | Vollständige Momentaufnahme des Kontos in einem Aufruf | [Docs](2.%20Account_Properties/get_account_info.md) |

**Property-Syntax:**

- `balance` -- async Property, entspricht `get_balance()` | [Docs](2.%20Account_Properties/balance_property.md)

**Datenstrukturen:**

- `AccountInfo` -- login, balance, equity, profit, margin, free_margin, margin_level, leverage, currency, company, trade_allowed, trade_expert, server_name, server_time

---

### 💹 [03] PRICES AND QUOTES

**Arbeiten mit aktuellen Marktkursen**

| Methode | Beschreibung | Dokumentation |
|--------|-------------|---------------|
| `get_bid()` | Aktueller BID-Kurs für ein Symbol | [Docs](3.%20Prices_Quotes/get_bid.md) |
| `get_ask()` | Aktueller ASK-Kurs für ein Symbol | [Docs](3.%20Prices_Quotes/get_ask.md) |
| `get_spread()` | Aktueller Spread (ASK - BID) in Kurseinheiten | [Docs](3.%20Prices_Quotes/get_spread.md) |
| `get_price_info()` | Vollständige Kurs-Momentaufnahme (bid, ask, spread, time) | [Docs](3.%20Prices_Quotes/get_price_info.md) |
| `wait_for_price()` | Auf einen gültigen Kurs mit Timeout warten | [Docs](3.%20Prices_Quotes/wait_for_price.md) |

**Datenstrukturen:**

- `PriceInfo` -- symbol, bid, ask, spread, time

---

### 📦 [04] SIMPLE TRADING

**Market- und Pending-Orders ohne SL/TP platzieren**

#### Market-Orders

| Methode | Beschreibung | Dokumentation |
|--------|-------------|---------------|
| `buy_market()` | BUY zum aktuellen ASK-Kurs | [Docs](4.%20Simple_Trading/buy_market.md) |
| `sell_market()` | SELL zum aktuellen BID-Kurs | [Docs](4.%20Simple_Trading/sell_market.md) |

#### Pending-Orders

| Methode | Beschreibung | Dokumentation |
|--------|-------------|---------------|
| `buy_limit()` | Buy Limit -- Kauf unter dem aktuellen Kurs | [Docs](4.%20Simple_Trading/buy_limit.md) |
| `sell_limit()` | Sell Limit -- Verkauf über dem aktuellen Kurs | [Docs](4.%20Simple_Trading/sell_limit.md) |
| `buy_stop()` | Buy Stop -- Kauf über dem aktuellen Kurs (Ausbruch) | [Docs](4.%20Simple_Trading/buy_stop.md) |
| `sell_stop()` | Sell Stop -- Verkauf unter dem aktuellen Kurs (Ausbruch nach unten) | [Docs](4.%20Simple_Trading/sell_stop.md) |

---

### 🎯 [05] TRADING WITH SL/TP

**Orders mit Stop Loss und Take Profit in einem Aufruf platzieren**

Unterstützt sowohl absolute Kurswerte als auch die pip-basierte Notation über die Parameter `sl_pips` / `tp_pips`.

#### Market-Orders mit SL/TP

| Methode | Beschreibung | Dokumentation |
|--------|-------------|---------------|
| `buy_market_with_sltp()` | BUY mit SL/TP (Kurse oder Pips) | [Docs](5.%20Trading_With_SLTP/buy_market_with_sltp.md) |
| `sell_market_with_sltp()` | SELL mit SL/TP (Kurse oder Pips) | [Docs](5.%20Trading_With_SLTP/sell_market_with_sltp.md) |

#### Pending-Orders mit SL/TP

| Methode | Beschreibung | Dokumentation |
|--------|-------------|---------------|
| `buy_limit_with_sltp()` | Buy Limit mit SL/TP | [Docs](5.%20Trading_With_SLTP/buy_limit_with_sltp.md) |
| `sell_limit_with_sltp()` | Sell Limit mit SL/TP | [Docs](5.%20Trading_With_SLTP/sell_limit_with_sltp.md) |

**Beispiel:**
```python
# BUY EURUSD: 50 pip SL, 100 pip TP (1:2 R:R)
ticket = await sugar.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)
```

---

### ⚙️ [06] POSITION MANAGEMENT

**Bestehende Positionen ändern und schließen**

| Methode | Beschreibung | Dokumentation |
|--------|-------------|---------------|
| `close_position()` | Gesamte Position per Ticket schließen | [Docs](6.%20Position_Management/close_position.md) |
| `close_position_partial()` | Teilweises Schließen mit angegebenem Volumen | [Docs](6.%20Position_Management/close_position_partial.md) |
| `close_all_positions()` | Alle offenen Positionen schließen (optional nach Symbol) | [Docs](6.%20Position_Management/close_all_positions.md) |
| `modify_position_sltp()` | SL und/oder TP ändern (None übergeben, um unverändert zu lassen) | [Docs](6.%20Position_Management/modify_position_sltp.md) |
| `modify_position_sl()` | Nur den Stop Loss ändern | [Docs](6.%20Position_Management/modify_position_sl.md) |
| `modify_position_tp()` | Nur den Take Profit ändern | [Docs](6.%20Position_Management/modify_position_tp.md) |

---

### 📋 [07] POSITION INFORMATION

**Offene Positionen abfragen und analysieren**

| Methode | Beschreibung | Dokumentation |
|--------|-------------|---------------|
| `get_open_positions()` | Alle offenen Positionen abrufen | [Docs](7.%20Position_Information/get_open_positions.md) |
| `get_position_by_ticket()` | Bestimmte Position per Ticket abrufen (None, falls nicht gefunden) | [Docs](7.%20Position_Information/get_position_by_ticket.md) |
| `get_positions_by_symbol()` | Alle Positionen für ein bestimmtes Symbol abrufen | [Docs](7.%20Position_Information/get_positions_by_symbol.md) |
| `has_open_position()` | Prüfen, ob Positionen existieren (optional nach Symbol) | [Docs](7.%20Position_Information/has_open_position.md) |
| `count_open_positions()` | Gesamtzahl der offenen Positionen | [Docs](7.%20Position_Information/count_open_positions.md) |
| `get_total_profit()` | Gesamter schwebender G/V über alle Positionen | [Docs](7.%20Position_Information/get_total_profit.md) |
| `get_profit_by_symbol()` | Schwebender G/V für ein bestimmtes Symbol | [Docs](7.%20Position_Information/get_profit_by_symbol.md) |

**Datenstrukturen:**

- `PositionInfo` -- ticket, symbol, volume, type, profit, sl, tp, open_price, open_time

---

### 📊 [08] HISTORY AND STATISTICS

**Handelshistorie und Performance-Analysen abrufen**

| Methode | Beschreibung | Dokumentation |
|--------|-------------|---------------|
| `get_deals()` | Geschlossene Positionen für einen bestimmten Zeitraum | [Docs](8.%20History_Statistics/get_deals.md) |
| `get_profit()` | Gesamter realisierter G/V für einen bestimmten Zeitraum | [Docs](8.%20History_Statistics/get_profit.md) |
| `get_daily_stats()` | Umfassende Tagesstatistiken | [Docs](8.%20History_Statistics/get_daily_stats.md) |

**Komfort-Wrapper für `get_deals()`:**

- `get_deals_today()` -- Period.TODAY
- `get_deals_yesterday()` -- Period.YESTERDAY
- `get_deals_this_week()` -- Period.THIS_WEEK (von Montag bis jetzt)
- `get_deals_this_month()` -- Period.THIS_MONTH
- `get_deals_date_range(from_date, to_date)` -- Period.CUSTOM

**Komfort-Wrapper für `get_profit()`:**

- `get_profit_today()` -- Period.TODAY
- `get_profit_this_week()` -- Period.THIS_WEEK
- `get_profit_this_month()` -- Period.THIS_MONTH

**Datenstrukturen:**

- `DailyStats` -- date, deals_count, profit, commission, swap, volume

---

### 🏷️ [09] SYMBOL INFORMATION

**Symboleigenschaften und Handelsbedingungen**

| Methode | Beschreibung | Dokumentation |
|--------|-------------|---------------|
| `get_symbol_info()` | Vollständige Symbolparameter in einem Aufruf | [Docs](9.%20Symbol_Information/get_symbol_info.md) |
| `get_all_symbols()` | Liste aller beim Broker verfügbaren Symbole | [Docs](9.%20Symbol_Information/get_all_symbols.md) |
| `is_symbol_available()` | Prüfen, ob ein Symbol existiert und verfügbar ist | [Docs](9.%20Symbol_Information/is_symbol_available.md) |
| `get_min_stop_level()` | Minimaler SL/TP-Abstand in Points | [Docs](9.%20Symbol_Information/get_min_stop_level.md) |
| `get_symbol_digits()` | Dezimalgenauigkeit des Symbolkurses | [Docs](9.%20Symbol_Information/get_symbol_digits.md) |

**Datenstrukturen:**

- `SymbolInfo` -- name, bid, ask, spread, digits, point, volume_min, volume_max, volume_step, contract_size

---

### 🛡️ [10] RISK MANAGEMENT

**Positionsgrößenbestimmung, Margin-Berechnungen und Vorab-Validierung vor dem Handel**

| Methode | Beschreibung | Dokumentation |
|--------|-------------|---------------|
| `calculate_position_size()` | Lot-Größe automatisch nach Risikoprozentsatz berechnen | [Docs](10.%20Risk_Management/calculate_position_size.md) |
| `calculate_required_margin()` | Für eine bestimmte Position benötigte Margin | [Docs](10.%20Risk_Management/calculate_required_margin.md) |
| `can_open_position()` | Vollständige Vorab-Validierung über MT5 order_check | [Docs](10.%20Risk_Management/can_open_position.md) |
| `get_max_lot_size()` | Maximal handelbares Volumen für ein Symbol | [Docs](10.%20Risk_Management/get_max_lot_size.md) |

**Beispiel:**
```python
# Lot-Größe automatisch berechnen, um 2% mit 50 pip SL zu riskieren
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

## Häufige Anwendungsfälle

### 1. Einfache Market-Order
```python
ticket = await sugar.buy_market("EURUSD", volume=0.10)
print(f"Position eröffnet: #{ticket}")
```

### 2. Market-Order mit SL/TP in Pips
```python
ticket = await sugar.buy_market_with_sltp(
    "EURUSD", volume=0.10,
    sl_pips=50, tp_pips=100
)
print(f"BUY #{ticket} eröffnet (1:2 R:R)")
```

### 3. Risikobasierte Positionsgrößenbestimmung
```python
symbol = "EURUSD"
risk_percent = 2.0      # 2% des Kontostands riskieren
sl_pips = 50            # 50 pip Stop Loss

# Lot-Größe automatisch berechnen
volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)

# Vor dem Handel validieren
can_open, reason = await sugar.can_open_position(symbol, volume)
if not can_open:
    print(f"Handel nicht möglich: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp(symbol, volume, sl_pips=50, tp_pips=100)
    print(f"Position #{ticket} eröffnet (Risiko {risk_percent}%)")
```

### 4. Vollständiger Handelsablauf
```python
# Schritt 1: Verbinden
await sugar.quick_connect("FxPro-MT5 Demo")

# Schritt 2: Symbol prüfen
if not await sugar.is_symbol_available("EURUSD"):
    raise ValueError("Symbol not available")

# Schritt 3: Positionsgröße berechnen (2% Risiko)
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Schritt 4: Validieren
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    raise RuntimeError(f"Cannot trade: {reason}")

# Schritt 5: Handeln
ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
print(f"Position #{ticket} eröffnet")
```

### 5. Positionen überwachen und bei Drawdown schließen
```python
total_profit = await sugar.get_total_profit()
print(f"Schwebender P/L: ${total_profit:.2f}")

if total_profit < -500:
    print("Drawdown $500 -- schließe alle Positionen")
    closed_count = await sugar.close_all_positions()
    print(f"{closed_count} Positionen geschlossen")
```

### 6. Täglicher Performance-Bericht
```python
info = await sugar.get_account_info()
print(f"Konto: #{info.login}, Kontostand: ${info.balance:.2f}, Equity: ${info.equity:.2f}")

stats = await sugar.get_daily_stats()
print(f"Heute -- Deals: {stats.deals_count}, Gewinn: ${stats.profit:.2f}")
```

### 7. Symbolspezifische Analyse
```python
symbol = "EURUSD"

has_pos = await sugar.has_open_position(symbol)
print(f"{symbol} hat offene Position: {has_pos}")

if has_pos:
    profit = await sugar.get_profit_by_symbol(symbol)
    print(f"{symbol} schwebender P/L: ${profit:.2f}")

    if profit < -100:
        closed = await sugar.close_all_positions(symbol)
        print(f"{closed} Positionen für {symbol} geschlossen")
```

### 8. Pending-Order mit Validierung
```python
symbol = "EURUSD"
volume = 0.1
limit_price = 1.08500

# Aktuellen Kurs abrufen
price_info = await sugar.get_price_info(symbol)
print(f"Aktueller Bid: {price_info.bid}, Ask: {price_info.ask}")

# Margin validieren
margin_needed = await sugar.calculate_required_margin(symbol, volume)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    raise RuntimeError("Insufficient margin")

# Buy Limit unter dem aktuellen Kurs platzieren
if limit_price < price_info.ask:
    ticket = await sugar.buy_limit_with_sltp(
        symbol, volume, price=limit_price,
        sl=1.08000, tp=1.09000
    )
    print(f"Buy Limit platziert: #{ticket}")
```

### 9. Wöchentliche Performance-Verfolgung
```python
deals = await sugar.get_deals_this_week()
print(f"Trades diese Woche: {len(deals)}")

if deals:
    total_profit = sum(d.profit for d in deals)
    winners = sum(1 for d in deals if d.profit > 0)
    win_rate = (winners / len(deals)) * 100

    print(f"Trefferquote: {win_rate:.1f}%")
    print(f"Gesamtgewinn: ${total_profit:.2f}")
```

### 10. Portfolio aus mehreren Symbolen
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

print("PORTFOLIO-STATUS")
print("=" * 40)

total_floating = 0.0

for symbol in symbols:
    positions = await sugar.get_positions_by_symbol(symbol)
    count = len(positions)
    profit = 0.0

    if count > 0:
        profit = await sugar.get_profit_by_symbol(symbol)
        total_floating += profit

    print(f"{symbol}: {count} Positionen, P/L: ${profit:.2f}")

print(f"\nGesamter schwebender P/L: ${total_floating:.2f}")
```

---

## Zugehörige Dokumentation

- **MT5Account** -- Low-Level-Methoden für gRPC/Proto | [MT5Account Übersicht](../MT5Account/MT5Account.Master.Overview.md)
- **MT5Service** -- Service-Schicht auf mittlerer Ebene | [MT5Service Übersicht](../MT5Service/MT5Service.Overview.md)
- **MT5Sugar** (dieses Dokument) -- High-Level-Komfortmethoden

---

## Architektur

```
MT5Sugar (High-level)  <-- Sie sind hier
    |  Simplified trading, risk management, analytics
    v
MT5Service (Mid-level)
    |  Type conversion, timeout management
    v
MT5Account (Low-level)
    |  Direct gRPC/Protobuf calls
    v
MetaTrader 5 Terminal
```

**Vergleich der Schichten:**

| Merkmal | MT5Account | MT5Service | MT5Sugar |
|---------|------------|------------|----------|
| Komplexität | Low-Level-Proto | Typisiert, mittlere Ebene | High-Level-Komfort |
| Lernkurve | Steil | Moderat | Sanft |
| Ausführlichkeit | Hoch | Mittel | Gering |
| Risikomanagement | Manuell | Manuell | Integriert |
| Positionsgrößenbestimmung | Manuell | Manuell | Automatisch |
| SL/TP | Nur Kurse | Nur Kurse | Pips oder Kurse |
| Anwendungsfall | Eigene Wrapper | Standardanwendungen | Trading-Bots |

---

## Konventionen

- Alle Methoden sind async -- immer `await` verwenden
- Kurse sind immer absolut (z. B. 1.08500), nicht relativ
- Volumen sind immer in Lots (z. B. 0.1), nicht in Währungseinheiten
- **Points** -- minimaler Kursschritt (bei 5 Stellen: 0.00001)
- **Pips** -- Standardeinheit des Traders (bei 5 Stellen: 1 Pip = 10 Points = 0.0001)
- Die Parameter `sl_pips` / `tp_pips` nehmen Pips an
- `get_min_stop_level()` gibt Points zurück (nicht Pips)
- Timeouts sind integriert (typischerweise 5 Sekunden) -- müssen nicht angegeben werden
- Alle Zeiten sind MT5-Serverzeit (nicht lokale Zeit)
- Symbolnamen unterscheiden Groß-/Kleinschreibung -- Großbuchstaben verwenden (z. B. "EURUSD")
- `get_profit()` gibt den Bruttogewinn zurück -- zieht Kommission/Swap nicht ab. Verwenden Sie `get_daily_stats()` für den Nettowert
- `get_deals()` gibt bis zu 10.000 Positionen pro Anfrage zurück -- große Datumsbereiche aufteilen

---

## Best Practices

### Risikomanagement

```python
# IMMER calculate_position_size für risikobasierten Handel verwenden
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)  # Gut

# Keine festen Lot-Größen verwenden -- skaliert nicht mit der Kontogröße
# volume = 0.1  # Schlecht
```

### Vorab-Validierung vor dem Handel

```python
# IMMER vor dem Handel validieren
can_open, reason = await sugar.can_open_position("EURUSD", volume)
if not can_open:
    print(f"Handel nicht möglich: {reason}")
else:
    ticket = await sugar.buy_market_with_sltp("EURUSD", volume, sl_pips=50, tp_pips=100)
```

### Fehlerbehandlung

```python
# IMMER Fehler prüfen
try:
    ticket = await sugar.buy_market("EURUSD", volume=0.1)
    print(f"Erfolg: #{ticket}")
except RuntimeError as e:
    print(f"Trade fehlgeschlagen: {e}")
```

### Pip-basierte Methoden verwenden

```python
# Die pip-basierte Notation bevorzugen (intuitiver)
await sugar.buy_market_with_sltp("EURUSD", 0.1, sl_pips=50, tp_pips=100)  # Gut

# Statt Kurse manuell zu berechnen (fehleranfällig)
# ask = await sugar.get_ask("EURUSD")
# sl = ask - 0.00050  # Schlecht -- manuelle Berechnung
```

### Verbindungsverwaltung

```python
# Verbindung vor dem Handel prüfen
if not sugar.is_connected():  # is_connected() ist synchron (kein await)
    await sugar.quick_connect("FxPro-MT5 Demo")

# Mit ping überprüfen
if not await sugar.ping():
    raise RuntimeError("Connection lost")
```

---

## Schnellstart

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def main():
    # 1. Instanzen erstellen
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # 2. Verbinden
    await sugar.quick_connect("FxPro-MT5 Demo")

    # 3. Positionsgröße berechnen (2% Risiko)
    volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

    # 4. Validieren
    can_open, reason = await sugar.can_open_position("EURUSD", volume)
    if not can_open:
        raise RuntimeError(f"Cannot trade: {reason}")

    # 5. Mit Pips handeln
    ticket = await sugar.buy_market_with_sltp(
        "EURUSD", volume,
        sl_pips=50, tp_pips=100
    )
    print(f"Position #{ticket} eröffnet")
    print(f"Risiko: 2% | SL: 50 pips | TP: 100 pips | R:R 1:2")
```

---

Beginnen Sie mit `buy_market_with_sltp()`, `calculate_position_size()` und `can_open_position()` -- diese drei Methoden decken 80% der Handelsanforderungen ab.
