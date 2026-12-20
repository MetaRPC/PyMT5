# Pobranie salda konta (`get_balance`)

> **Metoda Sugar:** Zwraca bieżące saldo konta w jednej linii.

**Informacje o API:**

* **Metoda:** `sugar.get_balance()`
* **Zwraca:** Bieżące saldo jako `float`
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def get_balance(self) -> float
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

* **Czym jest:** Pobiera saldo Twojego konta - środki, które masz, zanim uwzględnisz otwarte pozycje.
* **Dlaczego jest potrzebne:** Sprawdzenie dostępnych środków, obliczenie kwot ryzyka, walidacja przed handlem.
* **Kontrola poprawności:** Saldo <= Equity (equity zawiera pływający P/L).

---

## ⚡ Pod maską

Ta metoda pokazuje architekturę trójwarstwową w działaniu:

```
MT5Sugar.get_balance()
    ↓ wywołuje
MT5Service.get_account_summary()
    ↓ wywołuje
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ Terminal MT5
```

**Co się dzieje:**

1. **Warstwa Sugar:** Prosta metoda asynchroniczna bez parametrów
2. **Warstwa Service:** Wywołuje `account_summary()` i wyodrębnia pole `balance` z dataclass AccountSummary
3. **Warstwa Account:** Wykonuje wywołanie gRPC do terminala MT5, zwraca obiekt protobuf Data
4. **Wynik:** Czysta wartość float gotowa do użycia

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Kiedy używać

**Przed handlem** - Sprawdzenie, czy masz wystarczające środki

**Obliczanie ryzyka** - Obliczenie wielkości pozycji na podstawie salda

**Monitorowanie** - Śledzenie wartości konta

**Raportowanie** - Generowanie raportów konta

**Walidacja** - Zapewnienie wystarczających środków do handlu

---

## 🔗 Przykłady użycia

### 1) Podstawowe użycie

```python
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
# Output: Saldo: $10000.00
```

---

### 2) Sprawdzenie przed handlem

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Niewystarczające saldo do handlu")
    return

print("Saldo wystarczające - kontynuacja transakcji")
```

---

### 3) Obliczenie kwoty ryzyka

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Saldo:     ${balance:.2f}")
print(f"Ryzyko (2%):   ${risk_amount:.2f}")

# Lepiej: użyj calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Wielkość lota:    {lot_size:.2f}")
```

---

## Powiązane metody

**Inne metody salda:**

* `get_equity()` - Saldo + pływający P/L
* `get_margin()` - Wykorzystany depozyt
* `get_free_margin()` - Depozyt dostępny do handlu
* `get_floating_profit()` - Bieżący pływający zysk/strata
* `get_account_info()` - Pobranie wszystkich danych konta naraz

**Zalecany wzorzec:**

```python
# Zamiast wywoływać get_balance, get_equity itd. osobno:
account_info = await sugar.get_account_info()
# Teraz masz: balance, equity, margin, free_margin, profit itd.
```

---

## Częste pułapki

### 1) Mylenie Balance z Equity

```python
# ŹLE - używanie Balance, gdy potrzebujesz Equity
balance = await sugar.get_balance()  # Nie uwzględnia otwartych pozycji!

# POPRAWNIE - użyj Equity dla całkowitej wartości konta
equity = await sugar.get_equity()  # Uwzględnia pływający P/L
```

### 2) Nieużywanie await

```python
# ŹLE - pominięcie await
balance = sugar.get_balance()  # Zwraca korutynę, nie float!

# POPRAWNIE - zawsze await przy metodach asynchronicznych
balance = await sugar.get_balance()
```

---

## Wskazówki od profesjonalistów

1. **Użyj get_account_info()** - Bardziej wydajne niż wywoływanie wielu metod

2. **Saldo do obliczania ryzyka** - Użyj salda (nie equity) do doboru wielkości pozycji

3. **Sprawdź przed handlem** - Zawsze weryfikuj wystarczające saldo

4. **Śledź zmiany** - Monitoruj saldo, aby mierzyć wyniki

5. **Equity to rzeczywistość** - Saldo jest historyczne, Equity jest bieżące

---

## 📚 Zobacz także

- [get_equity](get_equity.md) - Pobranie equity (saldo + pływający P/L)
- [get_account_info](get_account_info.md) - Pobranie wszystkich danych konta naraz
