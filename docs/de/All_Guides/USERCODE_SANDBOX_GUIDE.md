# Leitfaden zur User-Code-Sandbox

## Was ist das?

Dies ist **deine Sandbox**, um eigenen MT5-Trading-Code in Python zu schreiben. Die Verbindungseinrichtung ist bereits erledigt – du musst nur deine Handelslogik ergänzen!

## 🏁 Schnellstart

1. **Case in main.py bereits aktiv**
   - Öffne `examples/main.py`
   - Case "17" für die User-Code-Sandbox ist einsatzbereit

2. **Öffne `examples/5_usercode/17_usercode.py`**
   - Schreibe deinen Code oder kommentiere Beispiele ein

3. **Ausführen:**
   ```bash
   cd examples
   python main.py usercode
   ```

Das war's! Dein Code wird mit vollständiger MT5-Verbindung ausgeführt.

## Verwendung

### Option 1: Beispiele einkommentieren

Die Datei enthält 5 einsatzbereite Beispiele:

```python
# Beispiel 1: Kontostand abrufen (Sugar – am einfachsten)
# balance = await sugar.get_balance()
# print(f"Kontostand: {balance:.2f}")
```

Entferne einfach `#`, um es zu aktivieren!

### Option 2: Eigenen Code schreiben

Füge deine Logik zwischen den Markierungen ein:

```python
# =================================================================
# DEIN CODE HIER
# =================================================================

# Deine Handelsstrategie hier...

# TODO: Schreibe hier deine Handelslogik
```

## Verfügbare Befehle

Führe deinen Code aus mit:

```bash
# Aus dem examples-Verzeichnis
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## Was bereits konfiguriert ist

+ **Verbindung** - MT5-Terminal über gRPC verbunden

+ **Konfiguration** - Geladen aus `examples/0_common/settings.json`

+ **account** - Low-Level-gRPC-Client (MT5Account)

+ **service** - Mid-Level-Wrapper (MT5Service)

+ **sugar** - High-Level-Sugar-API (MT5Sugar)

+ **async/await** - Alle Methoden sind asynchron

## 🧩 Kann ich API-Ebenen mischen?

**Ja!** Du kannst alle drei Ebenen in derselben Datei verwenden:

```python
# Low-Level (direktes gRPC-Protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Mid-Level (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# High-Level (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

Alle drei Variablen sind gleichzeitig verfügbar:

- `account` - für volle Kontrolle (gRPC-Protobuf)
- `service` - für bequeme Methoden (Service-Ebene)
- `sugar` - für die einfachste Nutzung (Sugar-API)

## Kurzreferenz

### Kontoinformationen abrufen

```python
# Sugar-API (am einfachsten)
balance = await sugar.get_balance()
print(f"Kontostand: {balance:.2f}")

# Service-API (mehr Details)
account_info = await service.get_account_summary()
print(f"Kontostand: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account-API (volle Kontrolle)
summary = await account.account_summary()
print(f"Kontostand: {summary.account_balance:.2f}")
```

### Aktuellen Kurs abrufen

```python
# Sugar-API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service-API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### Market-Order eröffnen

```python
# Sugar-API (am einfachsten)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order geöffnet: #{ticket}")
except Exception as e:
    print(f"Order fehlgeschlagen: {e}")

# Mit SL/TP in Pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# Positionsgröße nach Risiko berechnen (2 % mit 50-Pip-SL)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### Pending-Order platzieren

```python
# Buy Limit mit absolutem Preis und SL/TP in Pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop mit absolutem Preis
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit mit absolutem Preis und SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### Offene Positionen abrufen

```python
# Sugar-API
positions = await sugar.get_open_positions()
print(f"Offene Positionen: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Profit: {pos.profit:.2f}")

# Service-API mit Filtern
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### Positionen schließen

```python
# Bestimmte Position schließen
await sugar.close_position(ticket)

# Alle Positionen für ein Symbol schließen
await sugar.close_all_positions("EURUSD")

# Alle Positionen schließen (alle Symbole)
await sugar.close_all_positions()
```

### Position ändern

```python
# SL/TP ändern
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# Nur Stop Loss ändern
await sugar.modify_position_sl(ticket, sl=1.0850)

# Nur Take Profit ändern
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### Positionsgröße berechnen

```python
# Positionsgröße nach Risiko berechnen
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volumen für 2% Risiko mit 20-Pip-SL: {volume:.2f} lot")

# Danach das berechnete Volumen verwenden
ticket = await sugar.buy_market("EURUSD", volume)
```

## Rückgabecodes (RetCodes)

**Prüfe nach Handelsoperationen immer `returned_code`!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# Anfrage erstellen
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market-Order (Preis wird vom Broker gefüllt)
    # ... weitere Felder
)

result = await service.place_order(request)

# RetCode prüfen
if result.returned_code == 10009:  # Erfolg bei Market-Orders
    print(f"[OK] Order geöffnet: #{result.order}")
elif result.returned_code == 10008:  # Erfolg bei Pending-Orders
    print(f"[OK] Pending-Order platziert: #{result.order}")
else:
    print(f"[X] Order fehlgeschlagen: {result.comment} (Code {result.returned_code})")
```

**Häufige RetCodes:**

- `10009` - Market-Order erfolgreich ausgeführt
- `10008` - Pending-Order erfolgreich platziert
- `10019` - Nicht genügend Geld (unzureichende Margin)
- `10016` - Ungültige Stops (SL/TP zu nah am Kurs)
- `10018` - Markt geschlossen

Vollständige Liste: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ Fehlerbehandlung

PyMT5 verwendet Python-Exceptions für die Fehlerbehandlung:

### 1. Verbindungs-/Netzwerkfehler

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Verbindungs- oder Netzwerkfehler: {e}")
    return
```

### 2. Fehler bei Handelsoperationen (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade abgelehnt: {result.comment}")
```

**Prüfe immer BEIDES!**

### Empfohlenes Muster:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Erfolg: Order #{result.order}")
    else:
        print(f"[X] Fehlgeschlagen: {result.comment} (Code: {result.returned_code})")

except Exception as e:
    print(f"[X] Fehler: {e}")
```

## 📝 Dokumentation

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) - Vollständige API-Referenz (43 Methoden)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) - Mid-Level-Wrapper (37 Methoden)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) - High-Level-Sugar-API (62 Methoden + 7 Properties)
- [ENUMS Usage Reference](ENUMS_USAGE_REFERENCE.md) - Alle ENUMs an einem Ort

## 🔑 Konfiguration

Die Konfiguration wird von `load_settings()` aus `examples/0_common/settings.json` gelesen — das ist die einzige Konfiguration, die die Beispiele verwenden (es gibt keine `.env`-Ebene).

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

Erforderlich: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` ist optional — es greift auf die Umgebungsvariable `MRPC_API_KEY` zurück, dann auf `"TRIAL"`.

Den Loader findest du in [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py).

## Tipps

1. **Einfach anfangen** - Kommentiere jeweils nur ein Beispiel ein

2. **Sugar-API nutzen** - Methoden wie `buy_market_with_pips()` und
`calculate_position_size()` sind einfacher als Low-Level

3. **returned_code prüfen** - Validiere Handelsoperationen immer (10009 = Erfolg)

4. **Auf Demo testen** - Stelle sicher, dass du zuerst ein Demokonto nutzt!

5. **Dokumentation lesen** - [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) erklärt alle Fehlercodes

6. **async/await verwenden** - Alle Methoden sind asynchron

7. **Type Hints** - Nutze die IDE-Autovervollständigung für ein besseres Entwicklungserlebnis

8. **Beispiele ansehen** - Im Ordner `examples/` findest du 15+ funktionierende Beispiele

## Häufige Fehler

[X] **await vergessen**
```python
balance = sugar.get_balance()  # await NICHT vergessen!
```

[+] **Immer await verwenden**
```python
balance = await sugar.get_balance()
```

[X] **Exceptions nicht geprüft**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # Kein try/except!
```

[+] **Exceptions immer behandeln**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order geöffnet: #{ticket}")
except Exception as e:
    print(f"Fehler: {e}")
```

[X] **returned_code nicht geprüft**
```python
result = await service.place_order(request)
# Nimmt einfach Erfolg an!
```

[+] **returned_code bei Handelsoperationen prüfen**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade fehlgeschlagen: {result.comment}")
    return
```

## Hilfe bekommen

- **Protobuf-Typen**: Siehe den Ordner `package/MetaRpcMT5/` für alle Protobuf-Definitionen
- **Fehlercodes**: Siehe [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **Beispiele**: Siehe den Ordner `examples/` für funktionierenden Code
- **API-Dokumentation**: Siehe den docs-Ordner für die vollständige Referenz

## Beispiel: Vollständige Handelsstrategie

Hier ein vollständiges Beispiel, das eine saubere Fehlerbehandlung zeigt:

```python
async def run_user_code():
    """Your sandbox function - write your code here!"""

    try:
        # Konfiguration laden
        config = load_settings()
    except Exception as e:
        print(f"Konfigurationsfehler: {e}")
        return

    try:
        # Mit MT5 verbinden
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Verbindungsfehler: {e}")
        return

    # Service- und Sugar-Wrapper erstellen
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Kontoinformationen abrufen
    try:
        balance = await sugar.get_balance()
        print(f"Kontostand: {balance:.2f}")
    except Exception as e:
        print(f"Fehler beim Kontostand: {e}")
        return

    # Positionsgröße nach Risiko berechnen (1 % mit 50-Pip-SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Fehler bei der Positionsgröße: {e}")
        return

    # Position mit dem berechneten Volumen eröffnen
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Position geöffnet: #{ticket} mit {volume:.2f} lot")
    except Exception as e:
        print(f"Order-Fehler: {e}")
        return

    print("Strategieausführung abgeschlossen!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**Viel Erfolg beim Trading!**
