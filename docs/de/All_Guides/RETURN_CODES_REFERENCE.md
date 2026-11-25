# Referenz der MT5-Rückgabecodes (RetCodes) - Python

## 🛡️ Was ist ein RetCode?

**RetCode** (Return Code, Rückgabecode) ist ein Statuscode, den das MT5-Terminal nach der Ausführung einer Handelsoperation zurückgibt. Der Code zeigt den Erfolg oder den Grund des Fehlschlags an.

RetCodes **treten nur in Handelsmethoden auf**, weil nur Handelsoperationen über den Broker laufen und aus verschiedenen Gründen abgelehnt werden können (unzureichende Margin, ungültiger Preis, geschlossener Markt usw.).

### Schnelles Beispiel: Korrekte RetCode-Behandlung

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Order platzieren
result = await service.place_order(request)

# ✅ IMMER returned_code explizit prüfen
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Trade erfolgreich! Order #{result.order}")
else:
    print(f"✗ Trade fehlgeschlagen: {get_retcode_message(result.returned_code)}")
    # Beispiel: "Insufficient funds" (10019) oder "Market closed" (10018)
```

**Kernpunkt:** Keine Ausnahme = die API hat funktioniert, aber **prüfen Sie den RetCode**, um zu wissen, ob der **Trade erfolgreich war**.

---

## Quelle der RetCodes

RetCodes sind **standardisierte MQL5-Codes**, die in der offiziellen MetaQuotes-Dokumentation definiert sind:

**MQL5-Dokumentation**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Diese Codes sind:

- **Einheitlich über alle Sprachen hinweg** (C#, Python, Java, Node.js, Go, PHP)
- **Einheitlich mit dem MT5-Terminal** - werden direkt vom Handelsserver zurückgegeben
- **In protobuf definiert** - werden als `uint32`-Feld `returned_code` in den Strukturen des Handelsergebnisses zurückgegeben
- **Als Python-Konstanten verfügbar** - definiert in `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Wo wird RetCode in der API verwendet?

RetCode wird in **allen Handelsoperationen** zurückgegeben, die Positionen oder Orders ändern:

### 1. OrderSend (Orders eröffnen)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Mit der Sugar-API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Order geöffnet: #{ticket}")
except ApiError as e:
    # Prüfen, ob es sich um einen Handelsfehler mit RetCode handelt
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Beschreibung: {e.mql_error_trade_description()}")

# Mit der Service-API (mittlere Ebene)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Order geöffnet! Ticket: {result.order}")
else:
    print(f"[X] Order fehlgeschlagen: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (SL/TP ändern)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Mit der Sugar-API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP erfolgreich geändert")
except ApiError as e:
    print(f"[X] Änderung fehlgeschlagen: {e.mql_error_trade_description()}")

# Mit der Service-API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP erfolgreich geändert")
else:
    print(f"[X] Änderung fehlgeschlagen: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (Positionen schließen)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Mit der Sugar-API
try:
    await sugar.close_position(ticket)
    print("[OK] Position geschlossen")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position bereits geschlossen")
    else:
        print(f"[X] Schließen fehlgeschlagen: {e}")

# Mit der Service-API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Position geschlossen")
```

---

## 👁️ Warum RetCode nur in Handelsmethoden?

**Informative Methoden** (Abrufen von Preisen, Symbolen, Kontostand) **geben KEINEN RetCode zurück**, weil:

- Sie nicht über den Broker laufen
- Sie nicht „abgelehnt" werden können - entweder existieren die Daten oder es gibt einen gRPC-Fehler
- Sie mit lokalen Terminaldaten arbeiten

**Handelsmethoden** geben RetCode zurück, weil:

- Die Anfrage über den Handelsserver an den Broker gesendet wird
- Der Broker validiert: Margin, Symbolregeln, Handelszeiten, Limits
- Der Broker die Anfrage aus Dutzenden von Gründen ablehnen kann
- Jeder Grund seinen eigenen eindeutigen Code hat

---

## Vollständige RetCode-Liste

### Erfolgscodes

| Code | Python-Konstante | Beschreibung | Wann zurückgegeben |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Anfrage erfolgreich abgeschlossen** | Market-Order eröffnet/geschlossen |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Teilausführung** | Nur ein Teil des Volumens ausgeführt |
| **10008** | `TRADE_RETCODE_PLACED` | **Pending-Order platziert** | Limit-/Stop-Order platziert |

### Requote-Codes (Wiederholung empfohlen)

| Code | Python-Konstante | Beschreibung | Aktion |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Preis hat sich geändert, Anfrage wiederholen |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Preis geändert** | Ähnlich wie Requote, wiederholen |

**Hilfsfunktion:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Mit aktualisiertem Preis wiederholen
    pass
```

### ⚠️ Fehler bei der Anfragenvalidierung

| Code | Python-Konstante | Beschreibung | Häufige Ursache |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Ungültige Anfrage** | Falsche Parameter |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Ungültiges Volumen** | Volumen < MinVolume oder > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Ungültiger Preis** | Preis entspricht nicht den Symbolregeln |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Ungültige Stops** | SL/TP zu nah am Preis (StopLevel prüfen) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Ungültiger Verfall** | Verfallszeit falsch |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Ungültiger Order-Ausführungstyp** | Ausführungstyp nicht erlaubt |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Ungültiger Ordertyp** | Ordertyp für das Symbol verboten |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Ungültiges Schließungsvolumen** | Schließungsvolumen übersteigt das Positionsvolumen |

### 🚫 Handelsbeschränkungen

| Code | Python-Konstante | Beschreibung | Grund |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Handel deaktiviert** | Handel für das Symbol deaktiviert |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Markt geschlossen** | Außerhalb der Handelszeiten |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Autotrading vom Server deaktiviert** | Server hat Autotrading deaktiviert |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Autotrading vom Client deaktiviert** | Terminal hat Autotrading deaktiviert |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Nur Echtgeld-Konten** | Aktion auf Demo nicht verfügbar |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Nur Long-Positionen erlaubt** | Short-Positionen verboten |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Nur Short-Positionen erlaubt** | Long-Positionen verboten |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Nur Positionsschließung erlaubt** | Eröffnung neuer Positionen verboten |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Positionsschließung nur nach FIFO-Regel** | FIFO-Regel erzwungen |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Entgegengesetzte Positionen verboten** | Hedging deaktiviert |

### 💰 Ressourcenlimits

| Code | Python-Konstante | Beschreibung | Lösung |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Unzureichende Mittel** | Freie Margin prüfen |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Limit der Pending-Orders** | Einige Pending-Orders schließen |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Volumenlimit** | Positionsvolumen reduzieren |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Positionslimit** | Einige Positionen schließen |

### 🔄 Technische Probleme (wiederholbar)

| Code | Python-Konstante | Beschreibung | Wiederholbar |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Verarbeitungsfehler** | Nein |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Zeitüberschreitung der Anfrage** | Ja |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Keine Kurse** | Ja |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Ratenbegrenzung** | Ja (mit Verzögerung) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Anfrage zur Verarbeitung gesperrt** | Ja |
| **10029** | `TRADE_RETCODE_FROZEN` | **Order oder Position eingefroren** | Ja |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Keine Verbindung** | Ja |

**Hilfsfunktion:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Wiederholung mit exponentiellem Backoff ist sicher
    await asyncio.sleep(2)
    # Operation wiederholen...
```

### Zustandsverwaltung

| Code | Python-Konstante | Beschreibung | Bedeutung |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **Orderzustand geändert** | Order bereits geändert/geschlossen |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Keine Änderungen** | Neue Parameter = aktuelle Parameter |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Position geschlossen** | Position existiert nicht |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Schließungsorder existiert** | Kann nicht mehr als das Positionsvolumen schließen |

### ❌ Ablehnungscodes

| Code | Python-Konstante | Beschreibung | Grund |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Anfrage abgelehnt** | Vom Broker abgelehnt |
| **10007** | `TRADE_RETCODE_CANCEL` | **Anfrage storniert** | Vom Trader storniert |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Aktivierung der Pending-Order abgelehnt** | Aktivierung abgelehnt und storniert |

---

## Zentraler Fehlerbehandler (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 stellt ein Modul zur zentralen Fehlerbehandlung bereit**, das die Arbeit mit RetCodes vereinfacht.

Anstatt Rückgabecodes manuell zu prüfen und eigene Fehlermeldungen zu schreiben, können Sie die eingebauten Hilfsfunktionen aus `package/MetaRpcMT5/helpers/errors.py` verwenden:

### Was enthalten ist

Das Modul enthält:

- **Alle RetCode-Konstanten** (z. B. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Hilfsfunktionen** zum Prüfen von Rückgabecodes (`is_retcode_success`, `is_retcode_requote` usw.)

- **Menschenlesbare Fehlermeldungen** für alle RetCodes

- **Vorgefertigte Logik zur Fehlerbehandlung** für gängige Szenarien

### Warum es verwenden?

✅ **Keine magischen Zahlen** - Verwenden Sie benannte Konstanten statt `10009`, `10019`

✅ **Automatische Fehlerbeschreibungen** - Erhalten Sie menschenlesbare Meldungen für jeden RetCode

✅ **Intelligente Kategorisierung** - Identifizieren Sie leicht Requotes, wiederholbare Fehler usw.

✅ **Einheitliche Fehlerbehandlung** - Verwenden Sie dieselbe Logik in Ihrem gesamten Projekt

### Wann RetCode explizit zu prüfen ist

**KRITISCH:** Sie **MÜSSEN** `returned_code` nach jeder Handelsoperation **explizit prüfen**:

```python
# ❌ FALSCH - Nur Ausnahmen abzufangen ist NICHT genug!
try:
    result = await service.place_order(request)
    print(f"Order platziert: {result.order}")  # ← Das bedeutet keinen Erfolg!
except ApiError as e:
    print(f"Fehler: {e}")

# ✅ RICHTIG - Immer returned_code prüfen
try:
    result = await service.place_order(request)

    # RetCode MUSS explizit geprüft werden
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Order platziert: {result.order}")
    else:
        print(f"✗ Order fehlgeschlagen: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API-Fehler: {e}")
```

**Warum?** Weil:

- Keine Ausnahme bedeutet, dass der **API-Aufruf erfolgreich war** (Verbindung OK, Terminal hat geantwortet)

- Aber es bedeutet **NICHT**, dass der **Trade erfolgreich war** (der Broker kann ihn abgelehnt haben)

- Sie müssen `returned_code` prüfen, um das **tatsächliche Handelsergebnis** zu kennen

---

## Python-Hilfsfunktionen

Das Modul `package/MetaRpcMT5/helpers/errors.py` stellt Hilfsfunktionen für die Arbeit mit RetCodes bereit:

### is_retcode_success()

Prüft, ob der RetCode eine erfolgreiche Handelsausführung anzeigt.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Verwendung
if is_retcode_success(result.returned_code):
    print("Trade erfolgreich!")

# Gibt nur für retcode == 10009 (TRADE_RETCODE_DONE) True zurück
```

### is_retcode_requote()

Prüft, ob der RetCode eine Preisänderung (Requote) anzeigt - sicher, sofort zu wiederholen.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Verwendung
if is_retcode_requote(result.returned_code):
    print("Preis geändert, erneuter Versuch...")
    # Mit aktualisiertem Preis wiederholen

# Gibt True für 10004 oder 10020 zurück
```

### is_retcode_retryable()

Prüft, ob der RetCode einen temporären Fehler anzeigt - sicher, mit Verzögerung zu wiederholen.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Verwendung
if is_retcode_retryable(result.returned_code):
    # Diese Fehler sind temporär, mit Verzögerung wiederholen
    await asyncio.sleep(2)
    # Operation wiederholen

# Gibt True zurück für: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Gibt eine menschenlesbare Beschreibung für jeden RetCode zurück.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Verwendung
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Fehler: {get_retcode_message(result.returned_code)}")

# Gibt eine menschenlesbare Beschreibung für jeden RetCode zurück
```

### check_retcode()

Gibt eine formatierte Meldung mit Hinweisen aus und gibt bei Erfolg `True` zurück.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Verwendung
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order-Ticket: {result.order}")

# Gibt eine formatierte Meldung und hilfreiche Hinweise für häufige Fehler aus
```

---

## Verwendungsbeispiele

### Beispiel 1: Grundlegende Orderplatzierung mit RetCode-Prüfung

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # MT5Account-Instanz erstellen
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Mit dem MT5-Server verbinden
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # service und sugar erstellen
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Buy-Market-Order platzieren
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market-Order
        )

        result = await service.place_order(request)

        # RetCode prüfen
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Order erfolgreich geöffnet!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volumen: {result.volume:.2f} lots")
            print(f"   Preis: {result.price:.5f}")
        else:
            print(f"[X] Order fehlgeschlagen!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Beschreibung: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Beispiel 2: Behandlung häufiger Fehler (if/elif-Anweisung)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Order #{ticket} geöffnet")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Unzureichende Mittel!")
        print("   Lösung: Volumen reduzieren oder Margin hinzufügen")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Markt geschlossen")
        print("   Lösung: Während der Handelszeiten versuchen")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP zu nah am Marktpreis")
        print("   Lösung: Abstand vergrößern (StopLevel prüfen)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Ungültiges Volumen")
        # Symbollimits abrufen
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Preis geändert, erneuter Versuch...")
        await asyncio.sleep(0.1)
        # Order wiederholen

    else:
        print(f"[X] Fehler: {e.mql_error_trade_description()}")
```

### Beispiel 3: Wiederholungslogik für temporäre Fehler

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """Place order with automatic retry logic."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Erfolg
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - sofort wiederholen
            if is_retcode_requote(retcode):
                print(f"Requote bei Versuch {attempt}, erneuter Versuch...")
                await asyncio.sleep(0.1)
                continue

            # Wiederholbarer Fehler - exponentielles Backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Temporärer Fehler bei Versuch {attempt}, "
                      f"waiting {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Permanenter Fehler - Wiederholungen stoppen
            raise RuntimeError(
                f"Permanent error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Anderer Fehler (Netzwerk usw.)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# Verwendung
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Order platziert: #{ticket}")
except Exception as e:
    print(f"Order konnte nicht platziert werden: {e}")
```

### Beispiel 4: Verwendung von check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode gibt eine formatierte Meldung aus und bei Erfolg True zurück
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order-Ticket: {result.order}")

# Ausgabe bei Erfolg:
#   [OK] Order placement successful (RetCode: 10009)

# Ausgabe bei Fehlschlag (z. B. Markt geschlossen):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### Beispiel 5: SL/TP mit Validierung ändern

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP erfolgreich aktualisiert")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Neue SL/TP identisch mit aktuellen – keine Aktion")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position bereits durch SL/TP oder manuell geschlossen")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Ungültiger SL/TP-Abstand")
        # Stop-Level des Symbols abrufen
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Mindestabstand: {symbol_info.spread} points")

    else:
        print(f"[X] Änderung fehlgeschlagen: {get_retcode_message(retcode)}")
```

---

## Bewährte Praktiken

### TUN:

1. **Immer returned_code prüfen** nach Handelsoperationen
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Erfolg
       pass
   ```

2. **Hilfsfunktionen verwenden** für saubereren Code
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Requotes wiederholen** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Mit aktualisiertem Preis wiederholen
       pass
   ```

4. **Margin vor dem Handel prüfen**, um 10019 zu vermeiden
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Unzureichende Margin!")
   ```

### ❌ NICHT TUN:

1. **returned_code nicht ignorieren** - nur Ausnahmen abzufangen ist NICHT genug!
   ```python
   # ❌ FALSCH - Gefährlich! Sieht wie Erfolg aus, aber der Trade könnte fehlgeschlagen sein!
   try:
       result = await service.place_order(request)
       print(f"Order: {result.order}")  # ← NEIN! Könnte 0 sein, wenn der Trade fehlschlug
       # Fehlende RetCode-Prüfung = stille Fehlschläge!
   except ApiError:
       pass

   # ✅ RICHTIG - Immer returned_code prüfen
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Jetzt WISSEN wir, dass der Trade erfolgreich war
           print(f"Order: {result.order}")
       else:
           # Trade fehlgeschlagen - den Fehler behandeln
           print(f"Fehlgeschlagen: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # API-/Verbindungsfehler behandeln
       print(f"API-Fehler: {e}")
   ```

2. **Keine magischen Zahlen verwenden** - verwenden Sie Konstanten
   ```python
   # FALSCH:
   if retcode == 10009: ...

   # RICHTIG:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Permanente Fehler nicht wiederholen** (unzureichende Margin, Markt geschlossen)
   ```python
   # Verwenden Sie is_retcode_retryable() zur Prüfung
   if is_retcode_retryable(retcode):
       # Wiederholung ist sicher
       pass
   ```

4. **Nicht annehmen, dass keine Ausnahme = Erfolg**
   ```python
   # Sie müssen sowohl die Ausnahme ALS AUCH den RetCode prüfen
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Fehler behandeln
       pass
   ```

---

## ℹ️ Kurzreferenztabelle

| Kategorie | RetCodes | Aktion |
|----------|----------|--------|
| **Erfolg** | 10008, 10009, 10010 | Normal fortfahren |
| **Requote** | 10004, 10020 | Sofort wiederholen |
| **Temporär** | 10012, 10021, 10024, 10028, 10029, 10031 | Mit Verzögerung wiederholen |
| **Validierung** | 10013-10016, 10022, 10030, 10035, 10038 | Parameter korrigieren |
| **Beschränkungen** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Handelsbedingungen prüfen |
| **Limits** | 10019, 10033, 10034, 10040 | Volumen/Positionen reduzieren |
| **Zustand** | 10023, 10025, 10036, 10039 | Aktuellen Zustand prüfen |
| **Ablehnung** | 10006, 10007, 10041 | Anfrage prüfen |
| **Technisch** | 10011 | Support kontaktieren |

---

## Konstantenreferenz

Alle RetCode-Konstanten sind in `package/MetaRpcMT5/helpers/errors.py` definiert:

```python
# Erfolgscodes
TRADE_RETCODE_SUCCESS = 0           # Erfolg (generisch, selten verwendet - DONE bevorzugen)
TRADE_RETCODE_DONE = 10009          # Anfrage erfolgreich abgeschlossen
TRADE_RETCODE_DONE_PARTIAL = 10010  # Nur ein Teil der Anfrage wurde abgeschlossen
TRADE_RETCODE_PLACED = 10008        # Order platziert (Pending-Order aktiviert)

# Requote-Codes
TRADE_RETCODE_REQUOTE = 10004       # Requote (Preis geändert, Wiederholung nötig)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Preise geändert (dasselbe wie Requote)

# Codes zur Anfragenablehnung
TRADE_RETCODE_REJECT = 10006        # Anfrage vom Server abgelehnt
TRADE_RETCODE_CANCEL = 10007        # Anfrage vom Trader storniert
TRADE_RETCODE_INVALID_REQUEST = 10013       # Ungültige Anfrage
TRADE_RETCODE_INVALID_VOLUME = 10014        # Ungültiges Volumen in der Anfrage
TRADE_RETCODE_INVALID_PRICE = 10015         # Ungültiger Preis in der Anfrage
TRADE_RETCODE_INVALID_STOPS = 10016         # Ungültige Stops (SL/TP zu nah am Preis)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Ungültiges Verfallsdatum der Order
TRADE_RETCODE_INVALID_FILL = 10030          # Ungültiger Order-Ausführungstyp
TRADE_RETCODE_INVALID_ORDER = 10035         # Falscher oder verbotener Ordertyp
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Ungültiges Schließungsvolumen

# Alias zur Abwärtskompatibilität
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Codes für Handelsbeschränkungen
TRADE_RETCODE_TRADE_DISABLED = 10017    # Handel ist deaktiviert
TRADE_RETCODE_MARKET_CLOSED = 10018     # Markt ist geschlossen
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autotrading vom Server deaktiviert
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autotrading vom Client-Terminal deaktiviert
TRADE_RETCODE_ONLY_REAL = 10032         # Operation nur für Echtgeld-Konten erlaubt
TRADE_RETCODE_LONG_ONLY = 10042         # Nur Long-Positionen erlaubt
TRADE_RETCODE_SHORT_ONLY = 10043        # Nur Short-Positionen erlaubt
TRADE_RETCODE_CLOSE_ONLY = 10044        # Nur Positionsschließungsoperationen erlaubt
TRADE_RETCODE_FIFO_CLOSE = 10045        # Positionsschließung nur nach FIFO-Regel
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Entgegengesetzte Positionen verboten (Hedging deaktiviert)

# Codes für Ressourcenlimits
TRADE_RETCODE_NO_MONEY = 10019          # Nicht genug Geld (unzureichende Margin)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Anzahl der Pending-Orders hat das Limit erreicht
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Volumen der Orders und Positionen hat das Limit erreicht
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Anzahl der offenen Positionen hat das Limit erreicht

# Codes für technische Probleme
TRADE_RETCODE_ERROR = 10011             # Fehler bei der Anfragenverarbeitung
TRADE_RETCODE_TIMEOUT = 10012           # Anfrage durch Zeitüberschreitung abgebrochen
TRADE_RETCODE_NO_QUOTES = 10021         # Keine Kurse zur Verarbeitung der Anfrage
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Zu häufige Anfragen
TRADE_RETCODE_LOCKED = 10028            # Anfrage zur Verarbeitung gesperrt
TRADE_RETCODE_FROZEN = 10029            # Order oder Position eingefroren
TRADE_RETCODE_NO_CONNECTION = 10031     # Keine Verbindung zum Handelsserver

# Aliase zur Abwärtskompatibilität
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Codes zur Zustandsverwaltung
TRADE_RETCODE_ORDER_CHANGED = 10023     # Orderzustand während der Anfrage geändert
TRADE_RETCODE_NO_CHANGES = 10025        # Keine Änderungen in der Anfrage
TRADE_RETCODE_POSITION_CLOSED = 10036   # Position mit der angegebenen ID bereits geschlossen
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Für die Position existiert bereits eine Schließungsorder
TRADE_RETCODE_REJECT_CANCEL = 10041     # Aktivierung der Pending-Order abgelehnt und storniert
```


## Unbekannter Handelsausgang (Transportfehler)

Ein Handelsaufruf — `order_send`, `order_modify`, `order_close` — kann auf der **Transportebene** fehlschlagen (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` oder `INTERNAL`), **nachdem die Anfrage möglicherweise bereits das Terminal erreicht hat**. Ein erneutes Senden könnte einen **doppelten** Trade platzieren, daher wiederholt das SDK ihn **nicht** automatisch — es löst stattdessen `TradeOutcomeUnknownError` aus. Nicht-handelsbezogene (schreibgeschützte) Aufrufe werden weiterhin transparent wiederholt/wiederverbunden.

`TradeOutcomeUnknownError` ist zugleich ein `ApiError` (sein `error_code` ist `"TRADE_OUTCOME_UNKNOWN"`) und ein `grpc.aio.AioRpcError`, dessen `code()` / `details()` den ursprünglichen Transportstatus tragen, sodass sowohl `except ApiError` als auch `except grpc.RpcError` ihn abfangen. Sein `operation`-Attribut benennt den fehlgeschlagenen Aufruf.

**Nicht blind erneut senden.** Die Order kann ausgeführt worden sein oder nicht. Gleichen Sie zuerst mit dem realen Zustand ab (`order_history`, `opened_orders`) und senden Sie nur dann erneut, wenn Sie bestätigen, dass der Trade nicht durchgegangen ist.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Der Transport ist fehlgeschlagen, NACHDEM die Anfrage das Terminal erreicht haben könnte - NICHT erneut senden.
    # Vor jeder Wiederholung mit order_history / opened_orders abgleichen.
    print(f"Unbekanntes Ergebnis für {e.operation}: {e.code()} {e.details()}")
```
