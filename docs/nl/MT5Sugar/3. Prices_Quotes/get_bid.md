# De BID-prijs ophalen (`get_bid`)

> **Sugar-methode:** geeft de huidige BID-prijs voor een symbool terug.

**API-informatie:**

* **Methode:** `sugar.get_bid(symbol)`
* **Geeft terug:** BID-prijs als `float`
* **Laag:** HOOG (MT5Sugar)

---

## Methodesignatuur

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Invoer / uitvoer

| Invoer | Type | Beschrijving |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Handelssymbool (bijv. "EURUSD"). Gebruikt default_symbol als None |

| Uitvoer | Type | Beschrijving |
|--------|------|-------------|
| `bid` | `float` | Huidige BID-prijs |

---

## 🏛️ Essentie

* **Wat het is:** BID-prijs - de prijs waartegen je kunt verkopen (lange positie sluiten / korte positie openen).
* **Waarom je het nodig hebt:** controleer de huidige marktprijs, bereken in-/uitstappunten.
* **Onthoud:** BID < ASK altijd (spread = ASK - BID)

---

## ⚡ Onder de motorkap

```
MT5Sugar.get_bid(symbol)
    ↓ roept aan
MT5Service.get_symbol_tick(symbol)
    ↓ roept aan
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC-protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5-terminal
```

**Wat er gebeurt:**

1. **Sugar-laag:** valideert het symbool, haalt het bid-veld uit de tick
2. **Service-laag:** geeft de SymbolTick-dataclass terug
3. **Account-laag:** gRPC-aanroep om de laatste tick op te halen
4. **Resultaat:** huidige BID-prijs

**Gerelateerde bestanden:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Wanneer te gebruiken

**Lange posities sluiten** - verkoop tegen BID-prijs

**Korte posities openen** - instapprijs voor korte posities

**Prijsbewaking** - volg de huidige marktprijs

**Spreadberekening** - vergelijk BID vs ASK

**Ordervalidatie** - controleer of de prijs gunstig is

---

## 🔗 Gebruiksvoorbeelden

### 1) Huidige BID-prijs ophalen

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Uitvoer: EURUSD BID: 1.08530
```

---

### 2) Controleren of de prijs gunstig is vóór het sluiten van een lange positie

```python
# Je hebt een lange positie op 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Doel bereikt! Winst: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Wachten... Huidige winst: {profit_pips:.1f} pips")
```

---

### 3) Spread berekenen

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Omrekenen naar pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Gerelateerde methoden

**Prijsmethoden:**

* `get_ask()` - ASK-prijs (koopprijs)
* `get_spread()` - spread in points
* `get_price_info()` - volledige prijsgegevens (BID, ASK, spread, tijd)
* `wait_for_price()` - wacht op een prijsupdate

**BID vs ASK:**

```python
# BID = prijs waartegen je verkoopt (lange positie sluiten, korte positie openen)
bid = await sugar.get_bid("EURUSD")

# ASK = prijs waartegen je koopt (lange positie openen, korte positie sluiten)
ask = await sugar.get_ask("EURUSD")

# Spread = commissie van de broker
spread = ask - bid
```

---

## Veelvoorkomende valkuilen

### 1) BID gebruiken terwijl je ASK nodig hebt

```python
# FOUT - BID gebruiken om een lange positie te openen
bid = await sugar.get_bid("EURUSD")
# Lange posities openen tegen ASK, niet BID!

# CORRECT - gebruik ASK voor het openen van lange posities
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Geen symbool opgeven

```python
# FOUT - geen standaardsymbool ingesteld
sugar = MT5Sugar(service)  # Geen default_symbol
bid = await sugar.get_bid()  # ValueError!

# CORRECT - geef een symbool op of stel een standaard in
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Werkt
# OF
bid = await sugar.get_bid("EURUSD")  # Werkt altijd
```

---

## Pro-tips

1. **BID voor het sluiten van lange posities** - je verkoopt tegen BID-prijs

2. **BID voor het openen van korte posities** - short-instap tegen BID

3. **Altijd lager dan ASK** - BID + spread = ASK

4. **Gebruik get_price_info()** - haal BID, ASK, spread in één keer op

5. **Realtime bijgewerkt** - de prijs verandert bij elke tick

---

## 📚 Zie ook

- [get_ask](get_ask.md) - haal de ASK-prijs op
- [get_spread](get_spread.md) - haal de bid-ask-spread op
- [get_price_info](get_price_info.md) - haal BID, ASK en spread samen op
