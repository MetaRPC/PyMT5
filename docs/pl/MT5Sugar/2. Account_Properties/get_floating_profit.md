# Pobranie pływającego zysku (`get_floating_profit`)

> **Metoda Sugar:** Zwraca łączny niezrealizowany P/L ze wszystkich otwartych pozycji.

**Informacje o API:**

* **Metoda:** `sugar.get_floating_profit()`
* **Zwraca:** Pływający zysk/strata jako `float`
* **Warstwa:** WYSOKA (MT5Sugar)

---

## Sygnatura metody

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ Wejście / Wyjście

| Wejście | Typ | Opis |
|-------|------|-------------|
| *Brak* | - | Brak wymaganych parametrów |

| Wyjście | Typ | Opis |
|--------|------|-------------|
| `profit` | `float` | Łączny pływający zysk (dodatni) lub strata (ujemna) |

---

## 🏛️ Podstawy

* **Czym jest:** Suma niezrealizowanego zysku/straty ze wszystkich otwartych pozycji.
* **Dlaczego jest potrzebne:** Śledzenie wyników w czasie rzeczywistym bez zamykania pozycji.
* **Wzór:** Pływający P/L = Equity - Saldo

---

## ⚡ Pod maską

```
MT5Sugar.get_floating_profit()
    ↓ wywołuje
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ wywołuje
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ Terminal MT5
```

**Co się dzieje:**

1. **Warstwa Sugar:** Wywołuje usługę ze stałą ACCOUNT_PROFIT
2. **Warstwa Service:** Żąda właściwości profit z konta
3. **Warstwa Account:** Wywołanie gRPC do terminala
4. **Wynik:** Suma P/L wszystkich otwartych pozycji, aktualizowana przy każdym ticku

**Powiązane pliki:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## Kiedy używać

**Śledzenie wyników** - Monitorowanie zysków bez zamykania

**Zarządzanie ryzykiem** - Sprawdzenie, czy straty przekraczają limity

**Decyzje take profit** - Decydowanie, kiedy zamknąć zyskowne pozycje

**Monitorowanie stop loss** - Śledzenie, czy straty są akceptowalne

**Wyświetlanie na panelu** - Pokazanie P/L konta w czasie rzeczywistym

---

## 🔗 Przykłady użycia

### 1) Podstawowe sprawdzenie pływającego P/L

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"Zysk: +${profit:.2f}")
else:
    print(f"Strata: ${profit:.2f}")

# Output: Zysk: +$125.50
```

---

### 2) Śledzenie wyników względem salda

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# Weryfikacja: equity powinno równać się balance + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"Saldo początkowe: ${balance:.2f}")
print(f"Pływający P/L:     ${floating_pl:+.2f}")
print(f"Bieżące equity:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"Zwrot:           {profit_percent:+.2f}%")
```

---

### 3) Zarządzanie ryzykiem - zamknięcie po przekroczeniu limitu straty

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"Saldo:      ${balance:.2f}")
print(f"Pływający P/L: ${floating_pl:+.2f}")
print(f"Maks. strata:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("Przekroczono limit straty - zamykanie wszystkich pozycji")
    await sugar.close_all_positions()
```

---

## Powiązane metody

**Metody śledzenia P/L:**

* `get_balance()` - Kapitał początkowy + zamknięte transakcje
* `get_equity()` - Saldo + pływający P/L
* `get_total_profit()` - Alias dla get_floating_profit()
* `get_profit_by_symbol()` - P/L dla konkretnego symbolu
* `get_profit()` - Historyczny zysk za okres

**Zależności P/L:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# Te są równoważne:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## Częste pułapki

### 1) Mylenie zysku pływającego ze zrealizowanym

```python
# ŹLE - zysk pływający NIE jest zrealizowany
floating_pl = await sugar.get_floating_profit()
print(f"Zarobiłem ${floating_pl:.2f}")  # Jeszcze nie!

# POPRAWNIE - dopiero po zamknięciu pozycji
balance_before = await sugar.get_balance()
# ... zamknięcie pozycji ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"Zrealizowany zysk: ${realized_profit:.2f}")
```

### 2) Nieobsłużenie wartości ujemnych

```python
# ŹLE - zakładanie, że zysk jest zawsze dodatni
profit = await sugar.get_floating_profit()
print(f"Zysk: ${profit:.2f}")  # Mylące, jeśli ujemny!

# POPRAWNIE - pokaż znak jawnie
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"Zysk: +${profit:.2f}")
else:
    print(f"Strata: ${profit:.2f}")
```

---

## Wskazówki od profesjonalistów

1. **Aktualizuje się w czasie rzeczywistym** - Pływający P/L zmienia się przy każdym ticku ceny

2. **Niezrealizowany do czasu zamknięcia** - Pływający zysk może zniknąć przed zamknięciem

3. **Używaj do monitorowania** - Śledź, ale nie opieraj na nim decyzji

4. **Wzór equity** - Equity = Saldo + Pływający P/L (zawsze)

5. **Śledzenie per symbol** - Użyj `get_profit_by_symbol()` dla poszczególnych symboli

---

## 📚 Zobacz także

- [get_equity](get_equity.md) - Pobranie equity (saldo + pływający P/L)
- [get_balance](get_balance.md) - Pobranie bieżącego salda konta
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - Pobranie zysku dla konkretnego symbolu
