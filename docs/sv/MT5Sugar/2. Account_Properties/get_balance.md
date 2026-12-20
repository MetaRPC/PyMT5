# Hämta kontosaldo (`get_balance`)

> **Sugar-metod:** Returnerar kontots aktuella saldo på en rad.

**API-information:**

* **Metod:** `sugar.get_balance()`
* **Returnerar:** Aktuellt saldo som `float`
* **Lager:** HÖG (MT5Sugar)

---

## Metodsignatur

```python
async def get_balance(self) -> float
```

---

## ℹ️ Indata/Utdata

| Indata | Typ | Beskrivning |
|-------|------|-------------|
| *Ingen* | - | Inga parametrar krävs |

| Utdata | Typ | Beskrivning |
|--------|------|-------------|
| `balance` | `float` | Kontots aktuella saldo |

---

## 🏛️ Grunderna

* **Vad det är:** Hämtar kontosaldot - pengarna du har innan öppna positioner räknas med.
* **Varför du behöver det:** Kontrollera tillgängliga medel, beräkna riskbelopp, validera före handel.
* **Rimlighetskontroll:** Saldo <= Equity (equity inkluderar flytande P/L).

---

## ⚡ Under huven

Den här metoden visar trelagersarkitekturen i praktiken:

```
MT5Sugar.get_balance()
    ↓ anropar
MT5Service.get_account_summary()
    ↓ anropar
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**Vad som händer:**

1. **Sugar-lagret:** Enkel asynkron metod utan parametrar
2. **Service-lagret:** Anropar `account_summary()` och extraherar fältet `balance` från AccountSummary-dataclass
3. **Account-lagret:** Gör ett gRPC-anrop till MT5-terminalen, returnerar ett protobuf Data-objekt
4. **Resultat:** Ett rent float-värde redo att använda

**Relaterade filer:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## När du ska använda den

**Före handel** - Kontrollera om du har tillräckligt med medel

**Riskberäkning** - Beräkna positionsstorlek baserat på saldot

**Övervakning** - Följ kontovärdet

**Rapportering** - Generera kontorapporter

**Validering** - Säkerställ tillräckliga medel för handel

---

## 🔗 Användningsexempel

### 1) Grundläggande användning

```python
balance = await sugar.get_balance()
print(f"Saldo: ${balance:.2f}")
# Utdata: Saldo: $10000.00
```

---

### 2) Kontrollera före handel

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("Otillräckligt saldo för handel")
    return

print("Tillräckligt saldo - fortsätter med handeln")
```

---

### 3) Beräkna riskbelopp

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"Saldo:      ${balance:.2f}")
print(f"Risk (2%):  ${risk_amount:.2f}")

# Bättre: använd calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"Lotstorlek: {lot_size:.2f}")
```

---

## Relaterade metoder

**Andra saldometoder:**

* `get_equity()` - Saldo + flytande P/L
* `get_margin()` - Använd marginal
* `get_free_margin()` - Tillgänglig marginal för handel
* `get_floating_profit()` - Aktuell flytande vinst/förlust
* `get_account_info()` - Hämta alla kontodata på en gång

**Rekommenderat mönster:**

```python
# I stället för att anropa get_balance, get_equity osv. separat:
account_info = await sugar.get_account_info()
# Nu har du: balance, equity, margin, free_margin, profit, osv.
```

---

## Vanliga fallgropar

### 1) Att förväxla saldo och equity

```python
# FEL - använder saldot när du behöver equity
balance = await sugar.get_balance()  # Inkluderar inte öppna positioner!

# KORREKT - använd equity för kontots totala värde
equity = await sugar.get_equity()  # Inkluderar flytande P/L
```

### 2) Att inte använda await

```python
# FEL - glömmer await
balance = sugar.get_balance()  # Returnerar en coroutine, inte en float!

# KORREKT - använd alltid await med asynkrona metoder
balance = await sugar.get_balance()
```

---

## Proffstips

1. **Använd get_account_info()** - Effektivare än att anropa flera metoder

2. **Saldo för riskberäkning** - Använd saldot (inte equity) för positionsstorlek

3. **Kontrollera före handel** - Verifiera alltid tillräckligt saldo

4. **Följ förändringar** - Övervaka saldot för att mäta resultat

5. **Equity är verkligheten** - Saldot är historiskt, Equity är aktuellt

---

## 📚 Se även

- [get_equity](get_equity.md) - Hämta equity (saldo + flytande P/L)
- [get_account_info](get_account_info.md) - Hämta alla kontodata på en gång
