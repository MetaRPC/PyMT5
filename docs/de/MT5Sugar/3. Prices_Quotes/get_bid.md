# BID-Kurs abrufen (`get_bid`)

> **Sugar-Methode:** Gibt den aktuellen BID-Kurs für ein Symbol zurück.

**API-Informationen:**

* **Methode:** `sugar.get_bid(symbol)`
* **Rückgabe:** BID-Kurs als `float`
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Eingabe / Ausgabe

| Eingabe | Typ | Beschreibung |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Handelssymbol (z. B. "EURUSD"). Verwendet default_symbol, wenn None |

| Ausgabe | Typ | Beschreibung |
|--------|------|-------------|
| `bid` | `float` | Aktueller BID-Kurs |

---

## 🏛️ Grundlagen

* **Was es ist:** Der BID-Kurs - der Kurs, zu dem Sie VERKAUFEN können (long schließen / short eröffnen).
* **Warum Sie es brauchen:** Den aktuellen Marktkurs prüfen, Ein-/Ausstiegspunkte berechnen.
* **Merken Sie sich:** BID < ASK immer (Spread = ASK - BID)

---

## ⚡ Unter der Haube

```
MT5Sugar.get_bid(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Was passiert:**

1. **Sugar-Schicht:** Prüft das Symbol, extrahiert das Feld bid aus dem Tick
2. **Service-Schicht:** Gibt die SymbolTick-dataclass zurück
3. **Account-Schicht:** gRPC-Aufruf zum Abrufen des letzten Ticks
4. **Ergebnis:** Aktueller BID-Kurs

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Wann verwenden

**Long-Positionen schließen** - Verkauf zum BID-Kurs

**Short-Positionen eröffnen** - Einstiegskurs für Shorts

**Kursüberwachung** - den aktuellen Marktkurs verfolgen

**Spread-Berechnung** - BID mit ASK vergleichen

**Order-Prüfung** - prüfen, ob der Kurs günstig ist

---

## 🔗 Anwendungsbeispiele

### 1) Aktuellen BID-Kurs abrufen

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Ausgabe: EURUSD BID: 1.08530
```

---

### 2) Vor dem Schließen einer Long-Position prüfen, ob der Kurs günstig ist

```python
# Sie haben eine Long-Position zu 1.08000
entry_price = 1.08000
target_profit = 50  # Pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Ziel erreicht! Gewinn: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Warte... Aktueller Gewinn: {profit_pips:.1f} pips")
```

---

### 3) Spread berechnen

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Umrechnung in Pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Zugehörige Methoden

**Kurs-Methoden:**

* `get_ask()` - ASK-Kurs (Kaufkurs)
* `get_spread()` - Spread in Points
* `get_price_info()` - vollständige Kursdaten (BID, ASK, Spread, Zeit)
* `wait_for_price()` - auf eine Kursaktualisierung warten

**BID gegenüber ASK:**

```python
# BID = Kurs, zu dem Sie VERKAUFEN (long schließen, short eröffnen)
bid = await sugar.get_bid("EURUSD")

# ASK = Kurs, zu dem Sie KAUFEN (long eröffnen, short schließen)
ask = await sugar.get_ask("EURUSD")

# Spread = Provision des Brokers
spread = ask - bid
```

---

## Typische Fehler

### 1) BID verwenden, wenn ASK benötigt wird

```python
# FALSCH - BID zum Eröffnen einer Long-Position verwenden
bid = await sugar.get_bid("EURUSD")
# Long-Positionen werden zum ASK eröffnet, nicht zum BID!

# RICHTIG - ASK zum Eröffnen von Longs verwenden
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Symbol nicht angeben

```python
# FALSCH - kein Standardsymbol gesetzt
sugar = MT5Sugar(service)  # Kein default_symbol
bid = await sugar.get_bid()  # ValueError!

# RICHTIG - geben Sie das Symbol an oder setzen Sie ein Standardsymbol
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Funktioniert
# ODER
bid = await sugar.get_bid("EURUSD")  # Funktioniert immer
```

---

## Profi-Tipps

1. **BID zum Schließen von Longs** - Sie verkaufen zum BID-Kurs

2. **BID zum Eröffnen von Shorts** - Short-Einstieg zum BID

3. **Immer niedriger als ASK** - BID + Spread = ASK

4. **Verwenden Sie get_price_info()** - BID, ASK, Spread auf einmal abrufen

5. **Aktualisiert in Echtzeit** - der Kurs ändert sich mit jedem Tick

---

## 📚 Siehe auch

- [get_ask](get_ask.md) - ASK-Kurs abrufen
- [get_spread](get_spread.md) - Bid-Ask-Spread abrufen
- [get_price_info](get_price_info.md) - BID, ASK und Spread zusammen abrufen
