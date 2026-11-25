# PyMT5-Glossar

> Projektspezifische Begriffe und Konzepte. Dieses Glossar behandelt die Architektur von PyMT5, ihre Komponenten und die Terminologie der Handelsautomatisierung, die in der gesamten Codebasis verwendet wird.

---

## 🏗️ Architekturbegriffe

### Drei-Schichten-Architektur

Zentrales Entwurfsmuster von PyMT5 mit drei Abstraktionsebenen:

- **Schicht 1 (MT5Account):** Low-Level-gRPC-Kommunikation mit dem MT5-Terminal
- **Schicht 2 (MT5Service):** Wrapper-Methoden mit Dataclasses und Python-Typen
- **Schicht 3 (MT5Sugar):** High-Level-Komfortmethoden mit fertigen Mustern

---

### MT5Account

**🔹 Schicht 1 - Low-Level-API**

Basisschicht, die über das gRPC-Protokoll direkten Zugriff auf das MT5-Terminal bietet.

**Zentrale Eigenschaften:**

- Direkte gRPC-Aufrufe an das MT5-Terminal
- Eingebaute Verbindungsrobustheit mit automatischer Wiederverbindung
- Arbeitet mit protobuf-Request/Response-Objekten
- Volle Kontrolle, maximale Komplexität
- **43 async-Methoden**, die alle MT5-Operationen abdecken
- Gibt protobuf-Data-Objekte zurück
- Automatische Wiederverbindung mit exponentiellem Backoff
- Sitzungsverwaltung mit UUID-Tracking

**Wann verwenden:** Fortgeschrittene Anwender, die granulare Kontrolle benötigen, individuelle Integrationen, Erstellung eigener Wrapper.

**Speicherort:** `package/MetaRpcMT5/mt5_account.py` (~1900 Zeilen) — die von `MetaRpcMT5` exportierte Klasse

**Dokumentation:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 Schicht 2 - Wrapper-API**

Mittlere Schicht, die vereinfachte Methodensignaturen ohne proto-Komplexität bietet.

**Zentrale Eigenschaften:**

- Gibt saubere Python-Typen zurück (float, int, str, datetime)
- Entpackt automatisch protobuf-.data-Wrapper
- Konvertiert Timestamp in datetime-Objekte
- Typkonvertierung (proto zu Python-Primitiven/Dataclasses)
- Vereinfachte Methodennamen
- Keine Auto-Normalisierung (Sie steuern die Präzision)
- **37 Methoden** für gängige Szenarien
- Hauptzweck: architektonische Middleware-Schicht für MT5Sugar

**Wertverteilung:**

- ✅ **11 Methoden mit HOHEM/SEHR HOHEM Wert** - Aggregieren mehrere RPC-Aufrufe, komplexes protobuf-Entpacken, datetime-Konvertierungen

- ⚪ **25 Methoden mit KEINEM/GERINGEM Wert** - Direkte Durchreichung oder einfache Extraktion eines einzelnen Felds

**Wann verwenden:** Erstellung eigener Strategien, die mehr Kontrolle als Sugar, aber weniger Komplexität als MT5Account benötigen.

**Speicherort:** `src/pymt5/mt5_service.py` (1200+ Zeilen)

**Dokumentation:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 Schicht 3 - Komfort-API**

High-Level-API für gängige Handelsoperationen.

**Zentrale Eigenschaften:**

- Properties für sofortigen Zugriff (`await sugar.balance`)
- Unterstützung für Context-Manager (`async with MT5Sugar(service) as sugar`)
- Enums statt magischer Zahlen (`Period.TODAY`, `OrderType.BUY`)
- Einheitliche Methoden mit sinnvollen Standardwerten
- Einzeiler-Operationen
- Type-Hints überall
- Einfachste API, behandelt Randfälle
- **Bester Ausgangspunkt** für 95% der Anwendungsfälle
- **62 Methoden + 7 Properties = 69 insgesamt**

**Zentrale Funktionen:**

- `buy_market(symbol, volume)` - eine Zeile, um eine Position zu eröffnen
- `calculate_position_size(symbol, risk_percent, sl_pips)` - automatische Volumenberechnung nach Risiko
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` - Eröffnung mit SL/TP in Pips
- `get_balance()`, `get_equity()` - async-Methoden für Kontoinformationen
- `close_all_positions()` - Notausstieg

**Wann verwenden:** Schnelle Entwicklung, Prototyping, einfache Strategien, schnelle Skripte.

**Speicherort:** `src/pymt5/mt5_sugar.py` (2100+ Zeilen)

**Dokumentation:** [MT5Sugar-Übersicht](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 Python-spezifische Konzepte

### Async/Await-Muster
Das eingebaute asynchrone Programmiermodell von Python.

**Alle Methoden in PyMT5 sind async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Erstellen und verbinden
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Für alle async-Operationen muss 'await' verwendet werden
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Async-Funktion ausführen
asyncio.run(main())
```

**Warum async?**

- Nicht-blockierende E/A für gRPC-Aufrufe
- Bessere Leistung bei mehreren Operationen
- Kann Streaming-Daten effizient verarbeiten
- Standard-Python-Muster für Netzwerkoperationen

**Dokumentation:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
Pythons strukturierte Datencontainer.

**MT5Service verwendet Dataclasses für saubere Datenstrukturen:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Login-Nummer des Kontos
    balance: float                                  # Kontostand
    equity: float                                   # Equity (Kontostand + schwebender G/V)
    user_name: str                                  # Name des Kunden
    leverage: int                                   # Hebel des Kontos (z. B. 100)
    trade_mode: Any                                 # Handelsmodus (demo/real/contest)
    company_name: str                               # Name der Broker-Firma
    currency: str                                   # Einzahlungswährung
    server_time: Optional[datetime]                 # Serverzeit
    utc_timezone_shift_minutes: int                 # Zeitzonenverschiebung gegenüber UTC
    credit: float                                   # Kreditmittel
    margin: float                                   # Verwendete Margin
    free_margin: float                              # Freie Margin
    margin_level: float                             # Margin-Level, %
    profit: float                                   # Schwebender G/V

# Verwendung
summary = await service.get_account_summary()
print(f"Kontostand: {summary.balance}")  # Sauberer Attributzugriff
print(f"Zeit: {summary.server_time}")  # Bereits datetime-Objekt
```

**Vorteile:**

- Type-Hints für die Autovervollständigung in der IDE
- Sauberer Attributzugriff (keine Dict-Schlüssel)
- Automatische __repr__ und __eq__
- Unveränderlich mit frozen=True

---

### Async-Generatoren
Pythons Art, Daten asynchron zu streamen.

**Streaming-Methoden geben async-Generatoren zurück:**
```python
# Streaming gibt einen async-Generator zurück
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Zeit: {tick.time}")

    # Kann jederzeit abgebrochen werden
    if some_condition:
        break

# Automatische Bereinigung beim Verlassen der Schleife
```

**Kritische Regeln:**

- Verwenden Sie `async for`, um Daten zu konsumieren
- Der Generator stoppt automatisch bei break
- Keine manuelle Bereinigung erforderlich
- Kann `async with` für Streaming mit begrenztem Gültigkeitsbereich verwenden

**Beispiel mit Timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Verarbeitungs-Timeout")
```

---

### ➕ Properties
Pythons berechnete Attribute, die wie einfache Felder aussehen.

**MT5Sugar verwendet Properties für sofortigen Zugriff:**

```python
# Properties - keine Klammern nötig!
balance = await sugar.balance       # Nicht sugar.get_balance()
equity = await sugar.equity         # Nicht sugar.get_equity()
margin = await sugar.margin         # Nicht sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# Alle sind async-Properties
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**Vorteile:**

- Sauberere Syntax
- Sieht aus wie Attributzugriff
- Unter der Haube trotzdem async
- Besser für schnelle Skripte

---

### Context-Manager
Pythons Muster für die automatische Ressourcenbereinigung.

**MT5Sugar unterstützt async with:**
```python
# Vollständigen Stack erstellen
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# sugar mit Context-Manager verwenden
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Bereinigung nach Abschluss
await account.disconnect()
```

**Warum Context-Manager?**

- Sauberere Codestruktur
- Standard-Python-Muster
- Ressourcennutzung mit begrenztem Gültigkeitsbereich

**Wichtig: Manuelle Bereinigung erforderlich**

Rufen Sie `await account.disconnect()` auf, wenn Sie fertig sind. Dies schließt die persistente gRPC-Verbindung (`account.channel`) und gibt Ressourcen frei:

- Die persistente gRPC-Verbindung schließen
- Netzwerkressourcen freigeben
- Verbindungslecks verhindern
- DEADLINE_EXCEEDED-Fehler beim Beenden vermeiden

Ohne `disconnect()` bleibt die Verbindung offen und kann Ressourcenlecks oder Fehler beim Programmende verursachen.

**Empfohlenes Muster mit korrekter Bereinigung:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Hier arbeiten
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # Immer bereinigen
```

---

## 📦 Technische Konzepte

### Auto-Normalisierung
Automatische Anpassung der Handelsparameter an die Anforderungen des Brokers.

**Was normalisiert wird:**

- **Volumina:** Auf den Volumenschritt des Brokers gerundet (z. B. 0,01 Lot)
- **Preise:** Auf die Tickgröße/Nachkommastellen des Symbols gerundet (z. B. 5 Nachkommastellen für EURUSD)
- **Stop Loss / Take Profit:** An die Präzision des Symbols angepasst

**Wo:** Das MT5-Terminal selbst führt die Normalisierung durch (davon profitieren sowohl MT5Service als auch MT5Sugar)

**Beispiel:**
```python
# Sie übergeben: volume=0.0234
# Das Terminal normalisiert auf: volume=0.02 (wenn der Schritt des Brokers 0,01 ist)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**Manuelle Normalisierung bei Bedarf:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Volumenschritt abrufen
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Auf den Schritt runden
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Ergebnis: 0.02

# Nachkommastellen des Symbols für die Preisnormalisierung abrufen
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Preis auf die Nachkommastellen runden
price = 1.09876543
normalized_price = round(price, digits)
# Ergebnis: 1.09877 (für einen 5-stelligen Broker)
```

---

### Risikobasierte Volumenberechnung

Berechnung der Positionsgröße anhand des Dollar-Risikos anstelle einer festen Lotgröße.

**Formel:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**Parameter:**

- `risk_amount` - Dollarbetrag, den Sie zu riskieren bereit sind (z. B. $50)
- `stop_loss_pips` - Abstand zum SL in Pips (z. B. 20 Pips)
- Ergebnis: Lotgröße, bei der das Risiko genau $50 beträgt, wenn der SL ausgelöst wird

**Methoden (MT5Sugar):**

```python
# Volumen für ein gegebenes Risiko berechnen
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% Risiko bei einem SL von 50 Pips

# Kauf mit risikobasierter Berechnung
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**Anwendungsfall:** Einheitliches Risikomanagement über alle Trades hinweg.

---

### Points vs. Pips
**Point:** Kleinste Preisbewegung für ein Symbol (1 Tick).

**Pip:** Traditionelle Forex-Einheit (0,0001 für die meisten Paare).

**Beziehung:**

- **5-stellige Broker:** 1 Pip = 10 Points (EURUSD: von 1.10000 bis 1.10010 = 1 Pip)
- **3-stellige Broker:** 1 Pip = 1 Point (USDJPY: von 110.00 bis 110.01 = 1 Pip)

**In PyMT5:** Alle APIs verwenden aus Konsistenzgründen **Points**.

**Umrechnung:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Point-Größe abrufen
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 für einen 5-stelligen Broker

# Pips in Points umrechnen
pips = 20
points = pips * 10  # Für 5-stellige Paare
```

**Warum Points?** Universell über alle Instrumente hinweg (Forex, Metalle, Indizes, Krypto).

---

### Pip-basierte Methoden
Komfortmethoden, die für Forex-Trader mit Pips anstelle von Points arbeiten.

**Methoden (MT5Sugar):**

```python
# Market-Orders mit SL/TP in Pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Oder verwenden Sie den Alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Oder verwenden Sie den Alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Pending-Orders mit SL/TP in Pips (erfordert absoluten Preis)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**Vorteile:**

- SL/TP werden in Pips angegeben (vertraut für Forex-Trader)
- Automatische Umrechnung in Preise
- Weniger Fehler als bei manuellen Berechnungen

---

### Trailing Stop

Dynamischer Stop Loss, der dem Preis in Gewinnrichtung folgt.

**Wie es funktioniert:**

1. Position öffnet mit anfänglichem SL
2. Wenn der Gewinn eine Schwelle erreicht (z. B. +40 Pips)
3. SL wird auf Break-even oder besser verschoben
4. SL folgt dem Preis weiterhin in festem Abstand
5. Sichert Gewinn, während sich der Preis günstig bewegt

**Implementierungsbeispiel:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Position abrufen, um den Gewinn zu prüfen
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # Dollar
    trailing_distance_pips = 20  # 20 Pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # Für 5-stellig

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # SL nur nach oben verschieben (für BUY-Position)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**Anwendungsfall:** Gewinnsicherung in Trendmärkten.

---

### Hedging
Eröffnung einer Gegenposition, um das aktuelle Gewinn-/Verlustniveau zu fixieren.

**Wie es funktioniert:**

1. Hauptposition offen (z. B. BUY EURUSD 0,1 Lot)
2. Der Preis bewegt sich gegen Sie (-50 Pips)
3. Hedge ausgelöst: SELL EURUSD 0,1 Lot
4. Nettoposition = 0 (Verlust bei -50 Pips fixiert)

**Zweck:**

- Verluste fixieren, statt beim Stop-Loss zu schließen
- Position bei Volatilität/Nachrichten schützen
- Auf eine bessere Ausstiegsgelegenheit warten

**Implementierung:**
```python
# Hauptposition
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... der Preis bewegt sich gegen Sie ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Nettoposition = 0, Verlust fixiert
```

**WARNUNG:** Nicht alle Broker/Regulierungen erlauben Hedging. US-Broker unterstützen Hedging in der Regel nicht.

---

### Pending-Order
Order, die automatisch ausgeführt wird, wenn der Preis ein bestimmtes Niveau erreicht.

**Typen:**

- **BUY LIMIT:** Kauf zu einem Preis UNTER dem aktuellen (erwartet Rücksetzer, dann Anstieg)
- **SELL LIMIT:** Verkauf zu einem Preis ÜBER dem aktuellen (erwartet Anstieg, dann Rückgang)
- **BUY STOP:** Kauf zu einem Preis ÜBER dem aktuellen (Ausbruch nach oben)
- **SELL STOP:** Verkauf zu einem Preis UNTER dem aktuellen (Ausbruch nach unten)

**Methoden (MT5Sugar):**

```python
# Buy Limit ohne SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy Limit mit SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell Stop ohne SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell Stop mit SL/TP (keine eigene Methode, verwenden Sie sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 gRPC- und Protokollbegriffe

### gRPC

Leistungsstarkes RPC-Framework (Remote Procedure Call) auf Basis von HTTP/2.

**In PyMT5:**

- Die MT5Account-Schicht sendet gRPC-Anfragen an das MT5-Terminal
- Das Terminal betreibt einen gRPC-Server (konfiguriert über das Gateway)
- Request/Response-Muster für alle Operationen
- Async/await für nicht-blockierende Aufrufe

**Verbindungseinrichtung:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**Dokumentation:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers - Googles sprachunabhängiges Format zur Datenserialisierung.

**In PyMT5:**

- Alle MT5Account-Methoden verwenden protobuf-Request/Response
- Aus .proto-Dateien generiert
- Effiziente binäre Serialisierung
- Typsichere Nachrichtenstrukturen

**Beispiel:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account-Ebene - entpackt die protobuf-Antwort bereits intern
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Gibt zurück: float (z. B. 10000.0)
# HINWEIS: Die Methode extrahiert intern res.data.requested_value vor der Rückgabe

# MT5Service-Ebene - dasselbe Ergebnis, nur anderer Methodenname
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Gibt zurück: float (z. B. 10000.0)
```

**Sowohl MT5Account als auch MT5Service geben saubere Python-Typen (float, int, str) zurück, keine protobuf-Objekte.**

---

### ℹ️ Rückgabecodes

protobuf-Rückgabecodes, die Erfolg/Misserfolg einer Operation anzeigen.

**Gängige Codes:**

- **10009** = Erfolg (TRADE_RETCODE_DONE)
- **10008** = Pending-Order platziert (TRADE_RETCODE_PLACED)
- **10004** = Requote
- **10006** = Anfrage abgelehnt
- **10013** = Ungültige Anfrage
- **10014** = Ungültiges Volumen
- **10015** = Ungültiger Preis
- **10016** = Ungültige Stops
- **10018** = Markt geschlossen
- **10019** = Nicht genug Geld
- **10031** = Keine Verbindung zum Handelsserver

**Prüfen Sie bei Handelsoperationen immer returned_code.**

**Beispiel:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Trade erfolgreich! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Nicht genug Geld")
else:
    print(f"Trade fehlgeschlagen: Code {result.returned_code}")
```

**Dokumentation:** [Referenz der Rückgabecodes](RETURN_CODES_REFERENCE.md)

---

### 📡 Streaming-Muster
Echtzeit-Datenströme unter Verwendung von async-Generatoren.

**Streaming-Methoden:**
```python
# Tick-Daten streamen
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Automatische Bereinigung

# Handelsereignisse streamen
async for trade_data in account.on_trade():
    print(f"Typ: {trade_data.type}")
    if trade_data.event_data:
        print(f"Neue Orders: {len(trade_data.event_data.new_orders)}")

# Positionsgewinn streamen (alle 500 ms abfragen)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**Kritische Regeln:**

- Verwenden Sie `async for`, um den Stream zu konsumieren
- Brechen Sie ab (break), um den Stream zu stoppen (automatische Bereinigung)
- Keine manuelle Bereinigung erforderlich
- Kann asyncio.timeout für zeitliche Begrenzungen verwenden (Python 3.11+)

**Mit Timeout:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # Maximal 60 Sekunden
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 und früher - verwenden Sie stattdessen asyncio.wait_for
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**Dokumentation:** [gRPC-Stream-Verwaltung](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ Handelsbegriffe

### Grundlegende Handelsbegriffe

Zentrale Handelskonzepte, die jeder Trader vor der Arbeit mit MT5 verstehen muss.

| Begriff | Beschreibung | Beispiel / Details |
|------|-------------|-------------------|
| **Bid** | Preis, zu dem der Broker von Ihnen **kauft** (Sie **verkaufen** zum Bid) | EURUSD Bid: 1.10000 |
| **Ask** | Preis, zu dem der Broker an Sie **verkauft** (Sie **kaufen** zum Ask) | EURUSD Ask: 1.10002 |
| **Spread** | Differenz zwischen Ask und Bid (Provision des Brokers) | Ask 1.10002 - Bid 1.10000 = Spread von 2 Pips |
| **Long / Buy** | Eröffnung einer BUY-Position (Gewinn bei steigendem Preis) | Kauf EURUSD zu 1.10000, Schließung zu 1.10050 = +50 Pips Gewinn |
| **Short / Sell** | Eröffnung einer SELL-Position (Gewinn bei fallendem Preis) | Verkauf EURUSD zu 1.10000, Schließung zu 1.09950 = +50 Pips Gewinn |
| **Position** | Offener Trade (BUY oder SELL), der zu Gewinn oder Verlust führen kann | BUY 0,1 Lot EURUSD zu 1.10000 (aktuell im Gewinn +$50) |
| **Order** | Befehl zum Eröffnen einer Position | Market-Order (sofort), Pending-Order (zu bestimmtem Preis) |
| **Market-Order** | Order, die sofort zum aktuellen Preis ausgeführt wird | BUY EURUSD zum aktuellen Ask-Preis |
| **Pending-Order** | Order, die automatisch auslöst, wenn der Preis ein Niveau erreicht | BUY LIMIT zu 1.09950 (wenn der Preis auf dieses Niveau fällt) |
| **Lot / Volumen** | Positionsgröße (1 Lot = 100.000 Einheiten der Basiswährung) | 0,01 Lot = 1.000 Einheiten (Mikrolot) |
| **Stop Loss (SL)** | Preisniveau für automatischen, verlustbegrenzenden Ausstieg | SL bei 1.09950 begrenzt den Verlust auf 50 Pips |
| **Take Profit (TP)** | Preisniveau für automatischen, gewinnrealisierenden Ausstieg | TP bei 1.10050 sichert 50 Pips Gewinn |
| **Pip** | Standardeinheit der Preisbewegung (0,0001 für die meisten Forex) | EURUSD: von 1.10000 bis 1.10001 = 1 Pip |
| **Point** | Kleinste Preisbewegung (1 Tick) | Für einen 5-stelligen Broker: 1 Pip = 10 Points |
| **Hebel** | Vom Broker geliehenes Kapital (z. B. 1:100) | Mit 1:100 kontrollieren Sie $100.000 mit $1.000 Margin |
| **Margin** | Als Sicherheit für offene Positionen gebundene Mittel | Eröffnung von 1 Lot EURUSD mit Hebel 1:100 = $1.000 Margin |
| **Freie Margin** | Verfügbare Mittel zum Eröffnen neuer Positionen | Kontostand $10.000 - Margin $1.000 = freie Margin $9.000 |
| **Kontostand** | Kontomittel ohne Berücksichtigung offener Positionen | Ersteinzahlung + Gewinn/Verlust geschlossener Trades |
| **Equity** | Aktueller Kontowert (Kontostand +/- schwebender Gewinn/Verlust) | Kontostand $10.000 + schwebender Gewinn $500 = Equity $10.500 |
| **Schwebender G/V** | Nicht realisierter Gewinn/Verlust offener Positionen | Position aktuell im Gewinn +$50 (noch nicht geschlossen) |
| **Margin-Level** | Verhältnis von Equity zu Margin (%) | Equity $10.500 / Margin $1.000 = 1050% |
| **Margin Call** | Warnung, wenn der Margin-Level unter eine Schwelle fällt | Broker warnt bei 100% Margin-Level |
| **Stop Out** | Zwangsschließung von Positionen bei kritisch niedrigem Margin-Level | Broker schließt Positionen bei 50% Margin-Level |
| **Drawdown** | Rückgang vom Spitzenwert des Kontostands/der Equity | Spitze $11.000 bis aktuell $10.000 = $1.000 Drawdown (9,09%) |
| **Slippage** | Differenz zwischen erwartetem und ausgeführtem Preis | Angefordert 1.10000, ausgeführt zu 1.10003 = 3 Pips Slippage |

**Kritisch für die API-Nutzung:**

```python
# Preise abrufen
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Kontostatus abrufen
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Positionen eröffnen
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Positionen schließen
await sugar.close_position(buy_ticket)

# SL/TP ändern
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### Risikobetrag (Risk Amount)
Dollarbetrag, den Sie zu riskieren bereit sind, wenn der Stop Loss ausgelöst wird.

**Beispiel:** $50 Risiko pro Trade bedeutet, dass Sie bei Auslösung des SL genau $50 verlieren.

**Verwendet in:**

```python
# Volumen für 2% Risiko bei einem SL von 50 Pips berechnen
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Eröffnung mit risikobasierter Berechnung
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# Risiko genau 2% des Kontostands
```

---

### Break-even
Verschieben des Stop Loss auf den Einstiegspreis, um das Risiko zu eliminieren.

**Beispiel:**

- Einstieg: BUY zu 1.10000
- Preis steigt auf 1.10050 (+50 Pips Gewinn)
- SL von 1.09950 auf 1.10000 verschieben (Break-even)
- Jetzt risikofrei: schlimmster Fall = Break-even

**Implementierung:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # Pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### Grid-Trading
Strategie, die mehrere Pending-Orders in gleichen Abständen über und unter dem aktuellen Preis platziert.

**Wie es funktioniert:**

1. Buy-Limit-Orders unter dem aktuellen Preis platzieren (z. B. alle 20 Pips)
2. Sell-Limit-Orders über dem aktuellen Preis platzieren (z. B. alle 20 Pips)
3. Während der Preis schwankt, lösen Orders aus und schließen beim TP
4. Funktioniert am besten in Seitwärtsmärkten

**Beispiel:**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**Implementierung:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Pips in Points umrechnen

    # Buy Limit unter dem Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit über dem Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**WARNUNG:** Hohe Volatilität kann viele Orders auslösen und das Exposure erhöhen.

---

### Scalping
Schnelle Handelsstrategie mit kleinen Gewinnen (5-25 Pips) und engen Stops (10-20 Pips).

**Merkmale:**

- Sehr kurze Haltezeiten (Sekunden-Minuten)
- Hohe Trefferquote, kleiner Gewinn pro Trade
- Risiko:Ertrag typischerweise 1:1 bis 1:2
- Erfordert niedrige Spreads

**Implementierung:**
```python
# Scalp mit 10 Pips SL, 15 Pips TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### News-Trading
Platzierung von Orders auf beiden Seiten des Preises vor wichtigen Nachrichtenereignissen.

**Wie es funktioniert:**

1. Vor den Nachrichten: Buy Stop darüber + Sell Stop darunter platzieren
2. Nachrichtenveröffentlichung: Der Preis bricht in eine Richtung aus
3. Eine Order löst aus, die andere wird storniert
4. Volatilitätsspitze abschöpfen

**Beispiel:**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**Implementierung:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 Pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... auf Nachrichten warten ...

# HINWEIS: MT5Sugar hat keine delete_order-Methode
# Zum Stornieren von Pending-Orders verwenden Sie Methoden der Ebene MT5Service oder MT5Account
```

**WARNUNG:** Slippage während der Nachrichten kann beide Orders auslösen.

---

### Volumengrenzen
Broker-Beschränkungen für die Positionsgröße.

**Abrufen über:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**Verwendet für:** Volumenvalidierung.

**Validierung:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Auf den Schritt runden
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 Konfigurationsbegriffe

### settings.json

Die Beispiele lesen ihre Konfiguration aus **`examples/0_common/settings.json`** — einfaches JSON, das von `load_settings()` in `examples/0_common/demo_helpers.py` geladen wird. Es gibt in diesem Projekt keine `.env`-/Umgebungsvariablen-Schicht.

**Felder:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **Erforderlich** (von `load_settings()` validiert): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **Optional:** `api_key` — fällt auf die Umgebungsvariable `MRPC_API_KEY` zurück, dann auf `"TRIAL"`.
- `host`, `port` und `test_volume` werden zur Referenz beibehalten, aber **nicht** von `load_settings()` / `create_and_connect_mt5()` gelesen.

`grpc_server` ist die Adresse des MetaRPC-Gateways; `mt_cluster` ist der MT5-Servername, der an `connect_by_server_name()` übergeben wird.

**Verwendung:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # liest settings.json
account = await create_and_connect_mt5(config)  # erstellt MT5Account, dann connect_by_server_name(server_name=config["mt_cluster"])
```

**WARNUNG:** `settings.json` enthält echte Zugangsdaten — halten Sie es aus git heraus (fügen Sie es zu `.gitignore` hinzu).

---

## Komponentenübergreifende Begriffe

### Batch-Operationen
Ausführen einer Aktion über mehrere Positionen/Orders gleichzeitig.

**Methoden (MT5Sugar):**
```python
# Alle Positionen schließen
count = await sugar.close_all_positions()          # Alle Positionen
count = await sugar.close_all_positions("EURUSD")  # Nur nach Symbol
```

**Hinweis:** Zum Löschen von Pending-Orders verwenden Sie Methoden der Ebene MT5Service oder MT5Account.

**Anwendungsfall:** Notausstiege, Bereinigung am Sitzungsende, Strategie-Resets.

---

### 📝 Verlaufsabfragen
Abrufen vergangener Orders und Positionen zur Analyse.

**Methoden (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Orderverlauf abrufen
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Positionsverlauf abrufen
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**Anwendungsfall:** Performance-Analyse, Handelsprotokolle, Strategievalidierung.

---

### Lehrprojekt

Die Beispiele und Hilfsfunktionen von PyMT5 sind Lehrmaterialien und API-Demonstrationen, KEINE produktiven Handelssysteme.

**Konsequenzen:**

- Code und Muster studieren (JA)
- Für Ihre Bedürfnisse anpassen (JA)
- Auf Demo-Konten testen (JA)
- Als Vorlagen für den Aufbau Ihrer Strategien verwenden (JA)
- Nicht unverändert mit echtem Geld verwenden (NEIN)
- Kein produktionsreifes Risikomanagement erwarten (NEIN)
- Keine korrekte Fehlerbehandlung für alle Randfälle erwarten (NEIN)

**Denken Sie daran:** Dies sind Lehrbeispiele, keine kampferprobten Produktionssysteme.

---

## Python-spezifische Muster

### Ausnahmebehandlung
Pythons Fehlerbehandlungsmechanismus für API-Fehler.

**Benutzerdefinierte Ausnahmen:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"Verbindung fehlgeschlagen: {e}")
except ApiExceptionMT5 as e:
    print(f"API-Fehler: {e}")
```

**Fehler bei Handelsoperationen:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Position geöffnet: Ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar löst RuntimeError aus, wenn returned_code != 10009
    print(f"Trade fehlgeschlagen: {e}")
except Exception as e:
    print(f"Unerwarteter Fehler: {e}")
```

---

### Type-Hints
Pythons optionale statische Typisierung für bessere IDE-Unterstützung.

**Der gesamte PyMT5-Code verwendet Type-Hints:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Get account balance."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Open BUY position at market price.

    Returns:
        int: Ticket number
    """
    pass
```

**Vorteile:**

- Autovervollständigung in der IDE
- Statische Typprüfung (mypy)
- Bessere Dokumentation
- Fehler vor der Laufzeit abfangen

---

### 🧱 Enums
Pythons Aufzählungstypen für benannte Konstanten.

**PyMT5 verwendet Enums anstelle magischer Zahlen:**
```python
# MT5Sugar-Enums
from pymt5.mt5_sugar import OrderType, Period

# protobuf-Enums
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Statt magischer Zahlen
order_type = OrderType.BUY  # Nicht 0
period = Period.TODAY       # Nicht 0

# Symbol-Eigenschaften
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Nicht 1
)

# Konto-Eigenschaften
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Nicht 0
)
```

**Dokumentation:** [ENUM-Verwendungsreferenz](ENUMS_USAGE_REFERENCE.md)

---

## Siehe auch

- **[MT5Account-Hauptübersicht](../MT5Account/MT5Account.Master.Overview.md)** - Vollständige Low-Level-API-Referenz
- **[MT5Service-API-Übersicht](../MT5Service/MT5Service.Overview.md)** - Wrapper-API der mittleren Ebene
- **[MT5Sugar-API-Referenz](../MT5Sugar/MT5Sugar.Master.Overview.md)** - High-Level-Sugar-API
- **[gRPC-Stream-Verwaltung](GRPC_STREAM_MANAGEMENT.md)** - Leitfaden für Streaming-Abonnements
- **[Referenz der Rückgabecodes](RETURN_CODES_REFERENCE.md)** - Vollständige Referenz der Rückgabecodes
- **[Leitfaden zur User-Code-Sandbox](USERCODE_SANDBOX_GUIDE.md)** - Wie man eigenen Code schreibt
- **[Ihr erstes Projekt](Your_First_Project.md)** - Einrichtungs- und Schnellstart-Leitfaden
- **[ENUM-Verwendungsreferenz](ENUMS_USAGE_REFERENCE.md)** - Alle verfügbaren Enums
- **[Leitfaden zum Protobuf-Inspector](PROTOBUF_INSPECTOR_GUIDE.md)** - protobuf-Typen erkunden

---

"Handeln Sie sicher, schreiben Sie sauberen Code, und mögen Ihre async-Funktionen immer anmutig awaiten."
