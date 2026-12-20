# Pobranie ceny ASK (`get_ask`)

> **Metoda Sugar:** Zwraca bieżącą cenę ASK dla symbolu.

**Informacje o API:**

* **Metoda:** `sugar.get_ask(symbol)`
* **Zwraca:** Cenę ASK jako `float`
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Wejście / Wyjście

| Wejście | Typ | Opis |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Symbol handlowy (np. "EURUSD"). Używa default_symbol, jeśli None |

| Wyjście | Typ | Opis |
|--------|------|-------------|
| `ask` | `float` | Bieżąca cena ASK |

---

## 🏛️ Podstawy

* **Czym jest:** Cena ASK - cena, po której możesz KUPIĆ (otworzyć long / zamknąć short).
* **Dlaczego jest potrzebne:** Otwieranie pozycji long, zamykanie pozycji short, sprawdzanie ceny realizacji.
* **Pamiętaj:** ASK > BID zawsze (płacisz Spread)

---

## ⚡ Pod maską

```
MT5Sugar.get_ask(symbol)
    ↓ wywołuje
MT5Service.get_symbol_tick(symbol)
    ↓ wywołuje
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Terminal MT5
```

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Kiedy używać

**Otwieranie pozycji long** - Kupno po cenie ASK

**Zamykanie pozycji short** - Cena wyjścia dla shortów

**Obliczanie kosztu wejścia** - ASK + spread

**Monitorowanie spreadu** - ASK - BID

**Walidacja zlecenia** - Weryfikacja korzystnej ceny

---

## 🔗 Przykłady użycia

### 1) Otwarcie pozycji long po bieżącym ASK

```python
ask = await sugar.get_ask("EURUSD")
print(f"Otwieranie long po ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Pozycja otwiera się po cenie ASK
```

---

### 2) Obliczenie całkowitego kosztu wejścia ze spreadem

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Koszt:   ASK + spread = {ask:.5f}")
```

---

### 3) Oczekiwanie na korzystną cenę ASK

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Dobra cena! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Powiązane metody

**Metody cenowe:**

* `get_bid()` - Cena BID (cena sprzedaży)
* `get_spread()` - Spread w punktach
* `get_price_info()` - Kompletne dane cenowe
* `wait_for_price()` - Oczekiwanie na aktualizację ceny

**Zależności cenowe:**
```python
# ASK = cena, po której KUPUJESZ
ask = await sugar.get_ask("EURUSD")

# BID = cena, po której SPRZEDAJESZ
bid = await sugar.get_bid("EURUSD")

# Zawsze prawdziwe:
assert ask > bid
```

---

## Częste pułapki

### 1) Używanie ASK, gdy potrzebujesz BID

```python
# ŹLE - używanie ASK do zamknięcia long
ask = await sugar.get_ask("EURUSD")
# Pozycje long zamykają się po BID, nie ASK!

# POPRAWNIE - zamykaj longi po BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Pominięcie kosztu spreadu

```python
# ŹLE - nieuwzględnienie spreadu
ask = await sugar.get_ask("EURUSD")
# Aby wyjść na zero, cena musi przesunąć się o wartość spreadu!

# POPRAWNIE - uwzględnij spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Potrzeba {spread_pips:.1f} pips, aby tylko wyjść na zero")
```

---

## Wskazówki od profesjonalistów

1. **ASK do otwierania longów** - Kupujesz po cenie ASK

2. **ASK do zamykania shortów** - Wyjście z shorta po ASK

3. **Zawsze wyższa niż BID** - ASK = BID + spread

4. **Spread to Twój koszt** - Musisz pokonać spread, aby zarobić

5. **Użyj get_price_info()** - Pobierz BID i ASK razem

---

## 📚 Zobacz także

- [get_bid](get_bid.md) - Pobranie ceny BID
- [get_spread](get_spread.md) - Pobranie spreadu bid-ask
- [get_price_info](get_price_info.md) - Pobranie BID, ASK i spreadu razem
