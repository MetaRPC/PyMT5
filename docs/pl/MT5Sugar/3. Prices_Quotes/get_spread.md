# Pobranie spreadu (`get_spread`)

> **Metoda Sugar:** Zwraca bieżący spread (ASK - BID) w jednostkach ceny.

**Informacje o API:**

* **Metoda:** `sugar.get_spread(symbol)`
* **Zwraca:** Spread jako `float` (w jednostkach ceny, nie w pips)
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Wejście / Wyjście

| Wejście | Typ | Opis |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Symbol handlowy (np. "EURUSD"). Używa default_symbol, jeśli None |

| Wyjście | Typ | Opis |
|--------|------|-------------|
| `spread` | `float` | Bieżący spread (ASK - BID) w jednostkach ceny |

---

## 🏛️ Podstawy

* **Czym jest:** Spread = ASK - BID, opłata brokera za transakcję.
* **Dlaczego jest potrzebne:** Ocena kosztów handlu, wybór momentów z niskim spreadem.
* **Wzór:** Spread (pips) = (ASK - BID) × 10000 (dla EURUSD)

---

## ⚡ Pod maską

```
MT5Sugar.get_spread(symbol)
    ↓ wywołuje
MT5Service.get_symbol_tick(symbol)
    ↓ wywołuje
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Terminal MT5
```

**Obliczenie:** Warstwa Sugar oblicza `tick.ask - tick.bid`

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Kiedy używać

**Analiza kosztów** - Zrozumienie opłat handlowych

**Wybór momentu transakcji** - Wybór okresów z niskim spreadem

**Porównanie brokerów** - Porównanie kosztów realizacji

**Scalping** - Krytyczne dla strategii krótkoterminowych

**Obliczanie ryzyka** - Uwzględnienie spreadu w P/L

---

## 🔗 Przykłady użycia

### 1) Sprawdzenie bieżącego spreadu

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Konwersja na pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Output: Spread (pips): 1.2
```

---

### 2) Oczekiwanie na niski spread przed handlem

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Dobry spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread zbyt wysoki: {spread_pips:.1f} pips - oczekiwanie")
```

---

### 3) Obliczenie ceny wyjścia na zero

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Po kupnie po ASK cena musi wzrosnąć o spread, aby wyjść na zero
breakeven = ask + spread

print(f"Wejście (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Wyjście na zero:   {breakeven:.5f}")
print(f"Musi przesunąć się:    {spread * 10000:.1f} pips, aby zyskać")
```

---

## Powiązane metody

**Metody cenowe:**

* `get_bid()` - Cena BID
* `get_ask()` - Cena ASK
* `get_price_info()` - Kompletne dane cenowe włącznie ze spreadem
* `get_symbol_info()` - Parametry symbolu włącznie z typowym spreadem

**Ręczne obliczenie:**

```python
# Metoda zwraca to automatycznie:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Lub użyj get_spread() bezpośrednio:
spread = await sugar.get_spread("EURUSD")
```

---

## Częste pułapki

### 1) Mylenie jednostek ceny z pips

```python
# ŹLE - spread jest w jednostkach ceny, nie w pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Źle! Pokazuje 0.00012, nie 1.2

# POPRAWNIE - konwersja na pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Nieuwzględnienie spreadu w obliczeniach zysku

```python
# ŹLE - ignorowanie spreadu
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Nie uwzględnia spreadu!

# POPRAWNIE - spread już uwzględniony
# Gdy kupujesz po ASK i sprzedajesz po BID, spread to automatyczny koszt
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Zawiera koszt spreadu
```

---

## Wskazówki od profesjonalistów

1. **Zmienia się w czasie** - Spread rośnie przy niskiej płynności (newsy, otwarcie/zamknięcie rynku)

2. **Niższy jest lepszy** - Typowy spread EURUSD: 0.5-2 pips

3. **Ukryty koszt** - Spread płaci się przy każdej transakcji, zarówno przy wejściu, jak i wyjściu

4. **Zabójca scalpingu** - Wysoki spread sprawia, że handel krótkoterminowy jest nieopłacalny

5. **Użyj get_price_info()** - Pobierz BID, ASK i spread w jednym wywołaniu

---

## 📚 Zobacz także

- [get_bid](get_bid.md) - Pobranie ceny BID
- [get_ask](get_ask.md) - Pobranie ceny ASK
- [get_price_info](get_price_info.md) - Pobranie BID, ASK i spreadu razem
