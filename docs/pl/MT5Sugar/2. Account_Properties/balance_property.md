# Właściwość balance (`balance`)

> **Właściwość asynchroniczna:** Alternatywna składnia dla `get_balance()`.

**Informacje o API:**

* **Właściwość:** `await sugar.balance`
* **Zwraca:** Bieżące saldo jako `float`
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura właściwości

```python
@property
async def balance(self) -> float
```

---

## ℹ️ Wejście / Wyjście

| Wejście | Typ | Opis |
|-------|------|-------------|
| *Brak* | - | Brak wymaganych parametrów |

| Wyjście | Typ | Opis |
|--------|------|-------------|
| `balance` | `float` | Bieżące saldo konta |

---

## 🏛️ Podstawy

* **Czym jest:** Składnia właściwości Pythona do pobierania salda.
* **Dlaczego używać:** Czystsza, bardziej pythonowa składnia niż `get_balance()`.
* **Różnica:** `await sugar.balance` vs `await sugar.get_balance()` - obie są identyczne.

---

## ⚡ Pod maską

```
await sugar.balance
    ↓ wewnętrznie wywołuje
sugar.get_balance()
    ↓ wywołuje
MT5Service.get_account_summary()
    ↓ wywołuje
MT5Account.account_summary()
    ↓ gRPC protobuf
Terminal MT5
```

**Co się dzieje:**

1. **Właściwość:** Przekazuje do metody `get_balance()`
2. **Ten sam łańcuch:** Identyczny z bezpośrednim wywołaniem `get_balance()`

**Powiązane pliki:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## Kiedy używać

**Czystsza składnia** - Gdy preferujesz styl właściwości

**Szybki dostęp** - Krótszy kod do sprawdzania salda

**Pythonowy kod** - Bardziej naturalna składnia Pythona

---

## 🔗 Przykłady użycia

### 1) Składnia właściwości vs metody

```python
# Użycie właściwości (czystsze)
balance = await sugar.balance
print(f"Saldo: ${balance:.2f}")

# Użycie metody (tradycyjne)
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")

# Obie są IDENTYCZNE
```

---

### 2) Użycie w wyrażeniach

```python
# Składnia właściwości wygląda czyściej
if await sugar.balance < 1000:
    print("Niskie saldo")

# vs składnia metody
if await sugar.get_balance() < 1000:
    print("Niskie saldo")
```

---

### 3) Wiele właściwości razem

```python
# Bardzo czysto przy właściwościach
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"Saldo: ${balance:.2f}")
print(f"Equity:  ${equity:.2f}")
print(f"Zysk:  ${profit:+.2f}")
```

---

## Powiązane właściwości

**Inne właściwości asynchroniczne:**

* `equity` - Bieżące equity
* `margin` - Wykorzystany depozyt
* `free_margin` - Wolny depozyt
* `margin_level` - Poziom depozytu %
* `profit` - Pływający zysk/strata

**Równoważne metody:**

* `get_balance()` - Ten sam wynik, inna składnia
* `get_account_info()` - Pobranie wszystkich danych konta naraz

---

## Częste pułapki

### 1) Pominięcie await

```python
# ŹLE - brak await
balance = sugar.balance  # Zwraca korutynę!

# POPRAWNIE - zawsze await przy właściwościach
balance = await sugar.balance
```

### 2) Próba ustawienia właściwości

```python
# ŹLE - właściwości są tylko do odczytu
sugar.balance = 10000  # Niedozwolone!

# Właściwości służą TYLKO do ODCZYTU
balance = await sugar.balance  # Poprawnie
```

---

## Wskazówki od profesjonalistów

1. **Wybierz swój styl** - Właściwości vs metody - obie działają identycznie

2. **Nadal asynchroniczne** - Musisz await właściwości tak jak metody

3. **Tylko do odczytu** - Nie można ustawiać wartości przez właściwości

4. **Wsparcie IDE** - Właściwości pojawiają się w autouzupełnianiu

5. **Użyj get_account_info()** - Bardziej wydajne dla wielu wartości

---

## 📚 Zobacz także

- [get_balance](get_balance.md) - Dostęp do salda w stylu metody
- [get_equity](get_equity.md) - Pobranie equity (saldo + pływający P/L)
