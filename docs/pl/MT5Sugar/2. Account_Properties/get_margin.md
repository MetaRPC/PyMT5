# Pobranie wykorzystanego depozytu (`get_margin`)

> **Metoda Sugar:** Zwraca aktualnie wykorzystany depozyt (zablokowane środki) w jednej linii.

**Informacje o API:**

* **Metoda:** `sugar.get_margin()`
* **Zwraca:** Wykorzystany depozyt jako `float`
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def get_margin(self) -> float
```

---

## ℹ️ Wejście / Wyjście

| Wejście | Typ | Opis |
|-------|------|-------------|
| *Brak* | - | Brak wymaganych parametrów |

| Wyjście | Typ | Opis |
|--------|------|-------------|
| `margin` | `float` | Aktualnie wykorzystany depozyt |

---

## 🏛️ Podstawy

* **Czym jest:** Suma depozytu zablokowanego przez wszystkie Twoje otwarte pozycje.
* **Dlaczego jest potrzebne:** Sprawdzenie dostępnego depozytu przed otwarciem nowych transakcji, obliczenie poziomu depozytu.
* **Wzór:** Całkowity depozyt wymagany do utrzymania bieżących otwartych pozycji.

---

## ⚡ Pod maską

```
MT5Sugar.get_margin()
    ↓ wywołuje
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ wywołuje
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ Terminal MT5
```

**Co się dzieje:**

1. **Warstwa Sugar:** Wywołuje usługę ze stałą ACCOUNT_MARGIN
2. **Warstwa Service:** Wywołuje konto z property_id dla depozytu
3. **Warstwa Account:** Wywołanie gRPC z konkretnym enumem właściwości
4. **Wynik:** Wykorzystany depozyt jako float

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kiedy używać

**Przed handlem** - Sprawdzenie, czy masz wolny depozyt dla nowych pozycji

**Zarządzanie ryzykiem** - Monitorowanie wykorzystania depozytu względem wielkości konta

**Obliczanie poziomu depozytu** - Obliczenie (Equity / Margin) * 100

**Dobór wielkości pozycji** - Zapewnienie, że nie przekroczysz limitów depozytu

**Wiele pozycji** - Śledzenie całkowitego zaangażowania depozytu

---

## 🔗 Przykłady użycia

### 1) Podstawowe użycie

```python
margin = await sugar.get_margin()
print(f"Wykorzystany depozyt: ${margin:.2f}")
# Output: Wykorzystany depozyt: $500.00
```

---

### 2) Sprawdzenie dostępnego depozytu przed handlem

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"Equity:        ${equity:.2f}")
print(f"Wykorzystany depozyt:   ${margin:.2f}")
print(f"Wolny depozyt:   ${free_margin:.2f}")

if free_margin < 100:
    print("Za mało wolnego depozytu do handlu")
```

---

### 3) Obliczenie poziomu depozytu

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Poziom depozytu: {margin_level:.2f}%")

    if margin_level < 200:
        print("OSTRZEŻENIE: Niski poziom depozytu")
    elif margin_level < 100:
        print("NIEBEZPIECZEŃSTWO: Ryzyko stop-out!")
else:
    print("Brak otwartych pozycji")
```

---

## Powiązane metody

**Metody związane z depozytem:**

* `get_free_margin()` - Depozyt dostępny do handlu
* `get_margin_level()` - Procentowy poziom depozytu
* `get_equity()` - Bieżąca wartość konta
* `calculate_required_margin()` - Obliczenie depozytu dla planowanej transakcji
* `get_account_info()` - Wszystkie dane konta włącznie z depozytem

**Obliczanie depozytu:**

```python
# Ręczne obliczenie
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# Lub użyj dedykowanych metod
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## Częste pułapki

### 1) Mylenie depozytu z saldem

```python
# ŹLE - depozyt to nie saldo
margin = await sugar.get_margin()
print(f"Mam ${margin:.2f}")  # To jest zablokowane, nie dostępne!

# POPRAWNIE - użyj salda lub equity
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
```

### 2) Niesprawdzenie depozytu przed handlem

```python
# ŹLE - otwieranie transakcji bez kontroli depozytu
ticket = await sugar.buy_market("EURUSD", 1.0)  # Może zawieść!

# POPRAWNIE - najpierw zweryfikuj wolny depozyt
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("Niewystarczający depozyt")
```

---

## Wskazówki od profesjonalistów

1. **Zerowy depozyt = Brak pozycji** - Depozyt wynosi 0, gdy nie masz otwartych pozycji

2. **Depozyt rośnie wraz z dźwignią** - Niższa dźwignia = wymagany większy depozyt

3. **Obserwuj poziom depozytu** - Utrzymuj poziom depozytu powyżej 200% dla bezpieczeństwa

4. **Użyj get_free_margin()** - Prostsze niż obliczenie equity - depozyt

5. **Obliczaj przed handlem** - Użyj `calculate_required_margin()` do planowania transakcji

---

## 📚 Zobacz także

- [get_free_margin](get_free_margin.md) - Pobranie depozytu dostępnego do handlu
- [get_margin_level](get_margin_level.md) - Pobranie procentowego poziomu depozytu
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - Obliczenie wymaganego depozytu dla transakcji
