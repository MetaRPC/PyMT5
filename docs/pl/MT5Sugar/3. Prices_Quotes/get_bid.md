# Pobranie ceny BID (`get_bid`)

> **Metoda Sugar:** Zwraca bieżącą cenę BID dla symbolu.

**Informacje o API:**

* **Metoda:** `sugar.get_bid(symbol)`
* **Zwraca:** Cenę BID jako `float`
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Wejście / Wyjście

| Wejście | Typ | Opis |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Symbol handlowy (np. "EURUSD"). Używa default_symbol, jeśli None |

| Wyjście | Typ | Opis |
|--------|------|-------------|
| `bid` | `float` | Bieżąca cena BID |

---

## 🏛️ Podstawy

* **Czym jest:** Cena BID - cena, po której możesz SPRZEDAĆ (zamknąć long / otworzyć short).
* **Dlaczego jest potrzebne:** Sprawdzanie bieżącej ceny rynkowej, obliczanie punktów wejścia/wyjścia.
* **Pamiętaj:** BID < ASK zawsze (spread = ASK - BID)

---

## ⚡ Pod maską

```
MT5Sugar.get_bid(symbol)
    ↓ wywołuje
MT5Service.get_symbol_tick(symbol)
    ↓ wywołuje
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ Terminal MT5
```

**Co się dzieje:**

1. **Warstwa Sugar:** Waliduje symbol, wyodrębnia pole bid z ticku
2. **Warstwa Service:** Zwraca dataclass SymbolTick
3. **Warstwa Account:** Wywołanie gRPC, aby pobrać ostatni tick
4. **Wynik:** Bieżąca cena BID

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Kiedy używać

**Zamykanie pozycji long** - Sprzedaż po cenie BID

**Otwieranie pozycji short** - Cena wejścia dla shortów

**Monitorowanie ceny** - Śledzenie bieżącej ceny rynkowej

**Obliczanie spreadu** - Porównanie BID z ASK

**Walidacja zlecenia** - Sprawdzenie, czy cena jest korzystna

---

## 🔗 Przykłady użycia

### 1) Pobranie bieżącej ceny BID

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Output: EURUSD BID: 1.08530
```

---

### 2) Sprawdzenie, czy cena jest korzystna przed zamknięciem long

```python
# Masz pozycję long na 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Cel osiągnięty! Zysk: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Oczekiwanie... Bieżący zysk: {profit_pips:.1f} pips")
```

---

### 3) Obliczenie spreadu

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Konwersja na pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Powiązane metody

**Metody cenowe:**

* `get_ask()` - Cena ASK (cena kupna)
* `get_spread()` - Spread w punktach
* `get_price_info()` - Kompletne dane cenowe (BID, ASK, spread, time)
* `wait_for_price()` - Oczekiwanie na aktualizację ceny

**BID vs ASK:**

```python
# BID = cena, po której SPRZEDAJESZ (zamknięcie long, otwarcie short)
bid = await sugar.get_bid("EURUSD")

# ASK = cena, po której KUPUJESZ (otwarcie long, zamknięcie short)
ask = await sugar.get_ask("EURUSD")

# Spread = prowizja brokera
spread = ask - bid
```

---

## Częste pułapki

### 1) Używanie BID, gdy potrzebujesz ASK

```python
# ŹLE - używanie BID do otwarcia pozycji long
bid = await sugar.get_bid("EURUSD")
# Pozycje long otwierają się po ASK, nie BID!

# POPRAWNIE - użyj ASK do otwierania longów
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Niepodanie symbolu

```python
# ŹLE - brak ustawionego domyślnego symbolu
sugar = MT5Sugar(service)  # Brak default_symbol
bid = await sugar.get_bid()  # ValueError!

# POPRAWNIE - podaj symbol lub ustaw domyślny
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Działa
# LUB
bid = await sugar.get_bid("EURUSD")  # Zawsze działa
```

---

## Wskazówki od profesjonalistów

1. **BID do zamykania longów** - Sprzedajesz po cenie BID

2. **BID do otwierania shortów** - Wejście w short po BID

3. **Zawsze niższa niż ASK** - BID + spread = ASK

4. **Użyj get_price_info()** - Pobierz BID, ASK, spread naraz

5. **Aktualizuje się w czasie rzeczywistym** - Cena zmienia się przy każdym ticku

---

## 📚 Zobacz także

- [get_ask](get_ask.md) - Pobranie ceny ASK
- [get_spread](get_spread.md) - Pobranie spreadu bid-ask
- [get_price_info](get_price_info.md) - Pobranie BID, ASK i spreadu razem
