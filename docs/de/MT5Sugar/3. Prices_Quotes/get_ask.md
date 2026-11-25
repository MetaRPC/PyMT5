# ASK-Kurs abrufen (`get_ask`)

> **Sugar-Methode:** Gibt den aktuellen ASK-Kurs für ein Symbol zurück.

**API-Informationen:**

* **Methode:** `sugar.get_ask(symbol)`
* **Rückgabe:** ASK-Kurs als `float`
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Eingabe / Ausgabe

| Eingabe | Typ | Beschreibung |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Handelssymbol (z. B. "EURUSD"). Verwendet default_symbol, wenn None |

| Ausgabe | Typ | Beschreibung |
|--------|------|-------------|
| `ask` | `float` | Aktueller ASK-Kurs |

---

## 🏛️ Grundlagen

* **Was es ist:** Der ASK-Kurs - der Kurs, zu dem Sie KAUFEN können (long eröffnen / short schließen).
* **Warum Sie es brauchen:** Long-Positionen eröffnen, Short-Positionen schließen, den Ausführungskurs prüfen.
* **Merken Sie sich:** ASK > BID immer (Sie zahlen den Spread)

---

## ⚡ Unter der Haube

```
MT5Sugar.get_ask(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Wann verwenden

**Long-Positionen eröffnen** - Kauf zum ASK-Kurs

**Short-Positionen schließen** - Ausstiegskurs für Shorts

**Einstiegskosten berechnen** - ASK + Spread

**Spread-Überwachung** - ASK - BID

**Order-Prüfung** - einen günstigen Kurs überprüfen

---

## 🔗 Anwendungsbeispiele

### 1) Long-Position zum aktuellen ASK eröffnen

```python
ask = await sugar.get_ask("EURUSD")
print(f"Eröffne Long bei ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Die Position wird zum ASK-Kurs eröffnet
```

---

### 2) Gesamte Einstiegskosten mit Spread berechnen

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Kosten:   ASK + Spread = {ask:.5f}")
```

---

### 3) Auf einen günstigen ASK-Kurs warten

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Guter Preis! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Zugehörige Methoden

**Kurs-Methoden:**

* `get_bid()` - BID-Kurs (Verkaufskurs)
* `get_spread()` - Spread in Points
* `get_price_info()` - vollständige Kursdaten
* `wait_for_price()` - auf eine Kursaktualisierung warten

**Kursbeziehungen:**
```python
# ASK = Kurs, zu dem Sie KAUFEN
ask = await sugar.get_ask("EURUSD")

# BID = Kurs, zu dem Sie VERKAUFEN
bid = await sugar.get_bid("EURUSD")

# Immer wahr:
assert ask > bid
```

---

## Typische Fehler

### 1) ASK verwenden, wenn BID benötigt wird

```python
# FALSCH - ASK zum Schließen einer Long-Position verwenden
ask = await sugar.get_ask("EURUSD")
# Long-Positionen werden zum BID geschlossen, nicht zum ASK!

# RICHTIG - Long-Positionen zum BID schließen
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Spread-Kosten vergessen

```python
# FALSCH - den Spread nicht berücksichtigen
ask = await sugar.get_ask("EURUSD")
# Um die Gewinnschwelle zu erreichen, muss sich der Kurs um den Spread-Betrag bewegen!

# RICHTIG - den Spread einrechnen
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Benötige {spread_pips:.1f} pips nur um den Break-even zu erreichen")
```

---

## Profi-Tipps

1. **ASK zum Eröffnen von Longs** - Sie kaufen zum ASK-Kurs

2. **ASK zum Schließen von Shorts** - Short-Ausstieg zum ASK

3. **Immer höher als BID** - ASK = BID + Spread

4. **Der Spread ist Ihre Kostenlast** - Sie müssen den Spread überwinden, um Gewinn zu machen

5. **Verwenden Sie get_price_info()** - BID und ASK zusammen abrufen

---

## 📚 Siehe auch

- [get_bid](get_bid.md) - BID-Kurs abrufen
- [get_spread](get_spread.md) - Bid-Ask-Spread abrufen
- [get_price_info](get_price_info.md) - BID, ASK und Spread zusammen abrufen
