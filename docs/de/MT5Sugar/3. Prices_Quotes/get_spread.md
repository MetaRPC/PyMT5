# Spread abrufen (`get_spread`)

> **Sugar-Methode:** Gibt den aktuellen Spread (ASK - BID) in Kurseinheiten zurück.

**API-Informationen:**

* **Methode:** `sugar.get_spread(symbol)`
* **Rückgabe:** Spread als `float` (in Kurseinheiten, nicht in Pips)
* **Schicht:** HIGH (MT5Sugar)

---

## Methodensignatur

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Eingabe / Ausgabe

| Eingabe | Typ | Beschreibung |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Handelssymbol (z. B. "EURUSD"). Verwendet default_symbol, wenn None |

| Ausgabe | Typ | Beschreibung |
|--------|------|-------------|
| `spread` | `float` | Aktueller Spread (ASK - BID) in Kurseinheiten |

---

## 🏛️ Grundlagen

* **Was es ist:** Spread = ASK - BID, die Gebühr des Brokers pro Trade.
* **Warum Sie es brauchen:** Handelskosten einschätzen, Zeiten mit niedrigem Spread wählen.
* **Formel:** Spread (Pips) = (ASK - BID) × 10000 (für EURUSD)

---

## ⚡ Unter der Haube

```
MT5Sugar.get_spread(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Berechnung:** Die Sugar-Schicht berechnet `tick.ask - tick.bid`

**Zugehörige Dateien:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Wann verwenden

**Kostenanalyse** - Handelsgebühren verstehen

**Zeitpunktwahl für Trades** - Perioden mit niedrigem Spread wählen

**Broker-Vergleich** - Ausführungskosten vergleichen

**Scalping** - entscheidend für kurzfristige Strategien

**Risikoberechnung** - den Spread im G/V berücksichtigen

---

## 🔗 Anwendungsbeispiele

### 1) Aktuellen Spread prüfen

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Umrechnung in Pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Ausgabe: Spread (pips): 1.2
```

---

### 2) Auf niedrigen Spread vor dem Handel warten

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Guter Spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread zu hoch: {spread_pips:.1f} pips - warte")
```

---

### 3) Break-Even-Kurs berechnen

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Nach dem Kauf zum ASK muss der Kurs um den Spread steigen, um die Gewinnschwelle zu erreichen
breakeven = ask + spread

print(f"Einstieg (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Break-even:   {breakeven:.5f}")
print(f"Muss sich bewegen:    {spread * 10000:.1f} pips bis zum Gewinn")
```

---

## Zugehörige Methoden

**Kurs-Methoden:**

* `get_bid()` - BID-Kurs
* `get_ask()` - ASK-Kurs
* `get_price_info()` - vollständige Kursdaten einschließlich des Spreads
* `get_symbol_info()` - Symbolparameter einschließlich des typischen Spreads

**Manuelle Berechnung:**

```python
# Die Methode gibt dies automatisch zurück:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Oder verwenden Sie get_spread() direkt:
spread = await sugar.get_spread("EURUSD")
```

---

## Typische Fehler

### 1) Verwechslung von Kurseinheiten und Pips

```python
# FALSCH - der Spread ist in Kurseinheiten, nicht in Pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Falsch! Zeigt 0.00012, nicht 1.2

# RICHTIG - in Pips umrechnen
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Den Spread in Gewinnberechnungen nicht berücksichtigen

```python
# FALSCH - den Spread ignorieren
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Berücksichtigt den Spread nicht!

# RICHTIG - der Spread ist bereits eingerechnet
# Wenn Sie zum ASK kaufen und zum BID verkaufen, ist der Spread eine automatische Kostenlast
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Enthält die Spread-Kosten
```

---

## Profi-Tipps

1. **Zeitabhängig** - der Spread steigt bei geringer Liquidität (Nachrichten, Marktöffnung/-schluss)

2. **Niedriger ist besser** - typischer EURUSD-Spread: 0.5-2 Pips

3. **Versteckte Kostenlast** - der Spread wird bei jedem Trade gezahlt, sowohl beim Einstieg als auch beim Ausstieg

4. **Scalping-Killer** - ein hoher Spread macht kurzfristigen Handel unrentabel

5. **Verwenden Sie get_price_info()** - BID, ASK und Spread in einem Aufruf abrufen

---

## 📚 Siehe auch

- [get_bid](get_bid.md) - BID-Kurs abrufen
- [get_ask](get_ask.md) - ASK-Kurs abrufen
- [get_price_info](get_price_info.md) - BID, ASK und Spread zusammen abrufen
