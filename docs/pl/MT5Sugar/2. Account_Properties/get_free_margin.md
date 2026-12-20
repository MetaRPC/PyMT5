# Pobranie wolnego depozytu (`get_free_margin`)

> **Metoda Sugar:** Zwraca depozyt dostępny dla nowych pozycji w jednej linii.

**Informacje o API:**

* **Metoda:** `sugar.get_free_margin()`
* **Zwraca:** Wolny depozyt jako `float`
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ Wejście / Wyjście

| Wejście | Typ | Opis |
|-------|------|-------------|
| *Brak* | - | Brak wymaganych parametrów |

| Wyjście | Typ | Opis |
|--------|------|-------------|
| `free_margin` | `float` | Depozyt dostępny do handlu |

---

## 🏛️ Podstawy

* **Czym jest:** Equity minus wykorzystany depozyt - środki dostępne do otwierania nowych pozycji.
* **Dlaczego jest potrzebne:** Weryfikacja, czy masz wystarczający depozyt przed otwarciem transakcji.
* **Wzór:** Wolny depozyt = Equity - Wykorzystany depozyt

---

## ⚡ Pod maską

```
MT5Sugar.get_free_margin()
    ↓ wywołuje
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ wywołuje
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ Terminal MT5
```

**Co się dzieje:**

1. **Warstwa Sugar:** Wywołuje usługę ze stałą ACCOUNT_MARGIN_FREE
2. **Warstwa Service:** Żąda konkretnej właściwości z konta
3. **Warstwa Account:** Wywołanie gRPC z enumem właściwości
4. **Wynik:** Dostępny depozyt obliczony przez MT5

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kiedy używać

**Przed handlem** - Zawsze sprawdzaj przed otwarciem nowych pozycji

**Dobór wielkości pozycji** - Obliczenie maksymalnego bezpiecznego wolumenu

**Zarządzanie ryzykiem** - Zapewnienie wystarczającego bufora depozytu

**Wiele zleceń** - Weryfikacja depozytu dla planowanych transakcji

**Zapobieganie niepowodzeniom** - Unikanie błędów "not enough money"

---

## 🔗 Przykłady użycia

### 1) Sprawdzenie przed otwarciem pozycji

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("Niewystarczający depozyt do handlu")
    return

# Bezpiecznie kontynuować
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) Obliczenie maksymalnej wielkości pozycji

```python
free_margin = await sugar.get_free_margin()
# Załóżmy, że 1 lot wymaga ~1000 depozytu
max_lots = free_margin / 1000

print(f"Wolny depozyt:  ${free_margin:.2f}")
print(f"Maks. loty:     {max_lots:.2f}")

# Lepiej: użyj calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) Monitorowanie kondycji depozytu

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"Equity:       ${equity:.2f}")
print(f"Wykorzystany depozyt:  ${margin:.2f}")
print(f"Wolny depozyt:  ${free_margin:.2f}")
print(f"Poziom depozytu: {margin_level:.0f}%")

if free_margin < 500:
    print("OSTRZEŻENIE: Niski wolny depozyt!")
```

---

## Powiązane metody

**Metody związane z depozytem:**

* `get_margin()` - Aktualnie wykorzystany depozyt
* `get_equity()` - Całkowita wartość konta
* `get_margin_level()` - Procentowy poziom depozytu
* `calculate_required_margin()` - Obliczenie depozytu dla planowanej transakcji
* `can_open_position()` - Walidacja, czy transakcja jest możliwa

**Wzorzec kontroli depozytu:**
```python
# Ręczna kontrola
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # Bezpiecznie handlować
    pass

# Lub użyj metody pomocniczej
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## Częste pułapki

### 1) Niesprawdzenie depozytu przed handlem

```python
# ŹLE - handel bez kontroli depozytu
ticket = await sugar.buy_market("EURUSD", 1.0)  # Może zawieść!

# POPRAWNIE - najpierw zweryfikuj wolny depozyt
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # Przybliżony szacunek
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) Używanie nieaktualnej wartości depozytu

```python
# ŹLE - sprawdzenie raz i ponowne użycie
free_margin = await sugar.get_free_margin()
# ... później ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # Depozyt mógł się zmienić!

# POPRAWNIE - sprawdzaj przed każdą transakcją
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## Wskazówki od profesjonalistów

1. **Zawsze sprawdzaj** - Nigdy nie handluj bez weryfikacji wolnego depozytu

2. **Użyj calculate_required_margin()** - Dokładniejsze niż przybliżone szacunki

3. **Zachowaj bufor** - Nie wykorzystuj 100% wolnego depozytu (zachowaj 20-30% zapasu)

4. **Zmiany depozytu** - Wolny depozyt aktualizuje się przy każdym ticku ceny

5. **Użyj can_open_position()** - Łączy kontrolę depozytu z innymi walidacjami

---

## 📚 Zobacz także

- [get_margin](get_margin.md) - Pobranie wykorzystanego depozytu
- [get_margin_level](get_margin_level.md) - Pobranie procentowego poziomu depozytu
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Obliczenie wymaganego depozytu dla transakcji
