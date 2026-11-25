# Position vollständig schließen (`close_position`)

> **Sugar-Methode:** Schließt eine offene Position per Ticketnummer in einem einzigen Aufruf.

**API-Informationen:**

* **Methode:** `sugar.close_position(ticket: int)`
* **Gibt zurück:** `True` bei erfolgreichem Schließen, andernfalls `False`
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 Eingabeparameter

| Parameter | Typ | Erforderlich | Standard | Beschreibung |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Ja | - | Ticketnummer der zu schließenden Position |

---

## Rückgabewert

| Typ | Beschreibung |
|------|-------------|
| `bool` | `True`, wenn die Position geschlossen wurde (return_code == 10009), andernfalls `False` |

---

## 🏛️ Grundlagen

**Was sie tut:**

- Schließt die gesamte Position per Ticketnummer
- Erstellt automatisch eine Gegen-Market-Order (BUY→SELL, SELL→BUY)
- Gibt einen booleschen Erfolgsstatus zurück
- Validiert den Rückgabecode vom Terminal

**Wichtige Verhaltensweisen:**

- BUY-Positionen werden mit SELL zum BID-Kurs geschlossen
- SELL-Positionen werden mit BUY zum ASK-Kurs geschlossen
- Gibt False zurück, wenn das Schließen fehlschlug (keine Exception)
- Die Position wird bei Erfolg aus dem Terminal entfernt

---

## ⚡ Unter der Haube

```
MT5Sugar.close_position()
    ↓ builds OrderCloseRequest
MT5Service.close_order()
    ↓ calls
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**Aufrufkette:**

1. Sugar erstellt einen OrderCloseRequest mit dem Ticket
2. Sugar ruft Service.close_order() auf
3. Service leitet an Account.order_close() weiter
4. Account sendet die gRPC-Anfrage an das Terminal
5. Das Terminal erstellt eine Gegen-Market-Order, um die Position zu schließen
6. Sugar prüft return_code == 10009 (TRADE_RETCODE_DONE)
7. Gibt True bei Erfolg, False bei Fehlschlag zurück

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:1141`
- Service: `src/pymt5/mt5_service.py:996`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1803`

---

## Wann zu verwenden

**Verwenden Sie `close_position()`, wenn:**

- Sie eine Position vollständig verlassen müssen
- Sie Gewinne mitnehmen oder Verluste manuell begrenzen
- Sie eine Position im Notfall schließen
- Aufräumen am Ende der Handelssitzung

**Nicht verwenden, wenn:**

- Sie ein Teilschließen wünschen (verwenden Sie `close_position_partial()`)
- Sie alle Positionen schließen möchten (verwenden Sie `close_all_positions()`)
- Die Position bereits geschlossen ist

---

## 🔗 Beispiele

### Beispiel 1: Grundlegendes Schließen einer Position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position eröffnen
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position eröffnet: #{ticket}")

    # Position schließen
    success = await sugar.close_position(ticket)

    if success:
        print(f"Position #{ticket} erfolgreich geschlossen")
    else:
        print(f"Position #{ticket} konnte nicht geschlossen werden")
```

### Beispiel 2: Schließen mit Gewinnprüfung

```python
async def close_with_profit_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Position eröffnen
    ticket = await sugar.buy_market(volume=0.1)

    # Gewinn überwachen
    while True:
        profit = await sugar.get_floating_profit()
        print(f"Aktueller Gewinn: ${profit:.2f}")

        # Schließen, wenn Gewinn >= $50 oder Verlust >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"Position geschlossen bei ${profit:.2f}")
                break
            else:
                print("Schließen fehlgeschlagen, erneuter Versuch...")

        await asyncio.sleep(5)
```

### Beispiel 3: Mehrere Positionen schließen

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Mehrere Positionen eröffnen
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"Position {i+1}: #{ticket}")

    # Jede Position schließen
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"Geschlossen #{ticket}")
        else:
            print(f"Fehlgeschlagen #{ticket}")
```

---

## Häufige Fallstricke

**Fallstrick 1: Rückgabewert nicht prüfen**
```python
# SCHLECHT: Annehmen, dass das Schließen immer gelingt
await sugar.close_position(ticket)
# Die Position kann noch offen sein, wenn das Schließen fehlschlug!
```

**Lösung:** Immer den Rückgabewert prüfen
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"Position {ticket} konnte nicht geschlossen werden")
    # Fehlschlag behandeln (Wiederholung, Benachrichtigung usw.)
```

**Fallstrick 2: Versuchen, eine bereits geschlossene Position zu schließen**
```python
# Position schließen
await sugar.close_position(ticket)

# FEHLER: Erneuter Schließversuch
await sugar.close_position(ticket)  # Gibt False zurück
```

**Lösung:** Geschlossene Positionen verfolgen
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# Später: vor dem Schließen prüfen
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**Fallstrick 3: Marktbedingungen ignorieren**
```python
# Markt am Wochenende geschlossen
success = await sugar.close_position(ticket)  # Gibt False zurück
```

**Lösung:** Handelszeiten prüfen oder sauber behandeln
```python
success = await sugar.close_position(ticket)

if not success:
    # Könnte geschlossener Markt, Verbindungsproblem usw. sein
    print("Schließen fehlgeschlagen - Marktstatus prüfen")
```

---

## Profi-Tipps

**Tipp 1: Für mehr Robustheit mit try-except verwenden**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("Position geschlossen")
    else:
        print("Schließen ergab False")

except Exception as e:
    print(f"Ausnahme beim Schließen: {e}")
```

**Tipp 2: Mit der Gewinnprüfung der Position kombinieren**
```python
# Endgültigen Gewinn vor dem Schließen ermitteln
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"Mit Gewinn geschlossen: ${profit:.2f}")
```

**Tipp 3: Positionen nach Magic number schließen**
```python
# Alle Positionen abrufen
positions_data = await sugar._service.get_opened_orders()

# Nur Positionen mit einer bestimmten Magic number schließen
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"Magic {magic_to_close} geschlossen: #{pos.ticket}")
```

---

## 📚 Siehe auch

- [close_all_positions](close_all_positions.md) - Alle offenen Positionen schließen
- [close_position_partial](close_position_partial.md) - Position teilweise schließen
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY-Position eröffnen
- [sell_market](../4.%20Simple_Trading/sell_market.md) - SELL-Position eröffnen
