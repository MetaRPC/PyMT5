# Pobranie equity konta (`get_equity`)

> **Metoda Sugar:** Zwraca bieżące equity (saldo + pływający P/L) w jednej linii.

**Informacje o API:**

* **Metoda:** `sugar.get_equity()`
* **Zwraca:** Bieżące equity jako `float`
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def get_equity(self) -> float
```

---

## ℹ️ Wejście / Wyjście

| Wejście | Typ | Opis |
|-------|------|-------------|
| *Brak* | - | Brak wymaganych parametrów |

| Wyjście | Typ | Opis |
|--------|------|-------------|
| `equity` | `float` | Bieżące equity (saldo + pływający zysk) |

---

## 🏛️ Podstawy

* **Czym jest:** Bieżąca wartość konta uwzględniająca pływający zysk/stratę z otwartych pozycji.
* **Dlaczego jest potrzebne:** Wartość konta w czasie rzeczywistym, obliczanie poziomu depozytu, zarządzanie ryzykiem.
* **Wzór:** Equity = Saldo + Pływający zysk - Pływająca strata

---

## ⚡ Pod maską

```
MT5Sugar.get_equity()
    ↓ wywołuje
MT5Service.get_account_summary()
    ↓ wywołuje
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ Terminal MT5
```

**Co się dzieje:**

1. **Warstwa Sugar:** Prosta metoda asynchroniczna wyodrębnia pole equity
2. **Warstwa Service:** Zwraca dataclass AccountSummary
3. **Warstwa Account:** Wywołanie gRPC do terminala
4. **Wynik:** Saldo + P/L wszystkich otwartych pozycji

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## Kiedy używać

**Zarządzanie ryzykiem** - Obliczanie poziomu depozytu i dostępnych środków

**Monitorowanie pozycji** - Śledzenie wartości konta w czasie rzeczywistym

**Zapobieganie stop-out** - Monitorowanie equity, aby uniknąć wezwań do uzupełnienia depozytu

**Śledzenie wyników** - Zobacz całkowitą wartość konta włącznie z otwartymi transakcjami

**Przed handlem** - Weryfikacja wystarczającego equity dla nowych pozycji

---

## 🔗 Przykłady użycia

### 1) Podstawowe użycie

```python
equity = await sugar.get_equity()
print(f"Equity: ${equity:.2f}")
# Output: Equity: $10250.50
```

---

### 2) Porównanie salda z equity

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"Saldo:      ${balance:.2f}")
print(f"Equity:       ${equity:.2f}")
print(f"Pływający P/L: ${floating_pl:+.2f}")

# Output:
# Saldo:      $10000.00
# Equity:       $10250.50
# Pływający P/L: +$250.50
```

---

### 3) Monitorowanie poziomu depozytu

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"Equity:        ${equity:.2f}")
    print(f"Depozyt:        ${margin:.2f}")
    print(f"Poziom depozytu:  {margin_level:.2f}%")

    if margin_level < 100:
        print("OSTRZEŻENIE: Niski poziom depozytu!")
```

---

## Powiązane metody

**Metody wartości konta:**

* `get_balance()` - Saldo bez otwartych pozycji
* `get_floating_profit()` - Tylko P/L z otwartych pozycji
* `get_margin()` - Wykorzystany depozyt
* `get_margin_level()` - Procentowy poziom depozytu
* `get_account_info()` - Wszystkie dane konta naraz

**Kluczowa różnica:**
```python
# Saldo: To, z czym zacząłeś + zamknięte transakcje
balance = await sugar.get_balance()

# Equity: Saldo + pływający P/L (sprawdzenie rzeczywistości)
equity = await sugar.get_equity()

# Różnicą jest P/L Twoich otwartych pozycji
floating = equity - balance
```

---

## Częste pułapki

### 1) Używanie salda zamiast equity do kontroli depozytu

```python
# ŹLE - saldo nie odzwierciedla otwartych pozycji
balance = await sugar.get_balance()
if balance < 1000:
    print("Niskie środki")  # Może być błędne!

# POPRAWNIE - equity pokazuje rzeczywistą wartość konta
equity = await sugar.get_equity()
if equity < 1000:
    print("Niskie środki")  # Dokładne sprawdzenie
```

### 2) Nieuwzględnienie pływających strat

```python
# ŹLE - sprawdzanie tylko salda
balance = await sugar.get_balance()
print(f"Mam ${balance:.2f}")  # Mylące, jeśli pozycje są stratne

# POPRAWNIE - sprawdź equity dla rzeczywistości
equity = await sugar.get_equity()
print(f"Rzeczywista wartość: ${equity:.2f}")  # Pokazuje prawdziwą sytuację
```

---

## Wskazówki od profesjonalistów

1. **Equity to rzeczywistość** - Zawsze używaj equity dla bieżącej wartości konta

2. **Wzór poziomu depozytu** - (Equity / Margin) * 100

3. **Uwaga na stop-out** - Brokerzy zamykają pozycje, gdy poziom depozytu spada poniżej progu (zwykle 20-50%)

4. **Użyj get_account_info()** - Pobierz equity, saldo, depozyt naraz

5. **Śledź zmiany equity** - Monitoruj equity w czasie, aby mierzyć wyniki

---

## 📚 Zobacz także

- [get_balance](get_balance.md) - Pobranie bieżącego salda konta
- [get_floating_profit](get_floating_profit.md) - Pobranie bieżącego pływającego zysku/straty
- [get_margin_level](get_margin_level.md) - Pobranie procentowego poziomu depozytu
