# Citirea spreadului (`get_spread`)

> **Metodă MT5Sugar:** calculează diferența Ask − Bid în unități de preț, pe baza ultimului tick disponibil.

**Informații despre API**

* **Metodă:** `sugar.get_spread(symbol)`
* **Rezultat:** Spreadul curent în unități de preț ca `float`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Parametri și rezultat

| Parametru | Tip | Descriere |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Numele simbolului, de exemplu `EURUSD`. Cu `None`, se folosește `default_symbol`. |

| Rezultat | Tip | Descriere |
|--------|------|-------------|
| `spread` | `float` | Spreadul curent în unități de preț. |

---

## 🏛️ Comportament

* **Ce reprezintă:** diferența dintre prețurile Ask și Bid din aceeași cotație.
* **La ce folosește:** estimarea diferenței dintre prețul de cumpărare și cel de vânzare.
* **Conversie:** pentru EURUSD, înmulțește spreadul în unități de preț cu 10.000 pentru a-l exprima în pips.

---

## ⚡ Implementare

```
MT5Sugar.get_spread(symbol)
    ↓ apelează
MT5Service.get_symbol_tick(symbol)
    ↓ apelează
MT5Account.symbol_info_tick(symbol)
    ↓ trimite cererea gRPC
MarketInfoService.SymbolInfoTick()
    ↓ terminalul MT5
```

**Calcul:** MT5Sugar calculează `tick.ask - tick.bid`.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:515`
- MT5Service: `src/pymt5/mt5_service.py:560`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1165`

---

## Când se folosește

**Estimarea costurilor** — măsoară diferența între cotațiile de cumpărare și vânzare.

**Filtrarea cotațiilor** — compară spreadul cu un prag ales în aplicație.

**Compararea cotațiilor** — urmărește ce valori sunt raportate în aceleași condiții.

**Analiza tranzacțiilor scurte** — compară spreadul cu variațiile de preț urmărite.

**Estimarea rezultatului** — folosește cotația corectă pentru fiecare parte a tranzacției.

---

## 🔗 Exemple

### 1. Citirea spreadului curent

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Conversie în pips pentru EURUSD

print(f"Spread EURUSD în unități de preț: {spread:.5f}")
print(f"Spread în pips: {spread_pips:.1f}")
# Exemplu de rezultat: Spread în pips: 1.2
```

---

### 2. Verificarea unui prag de spread înainte de trimiterea ordinului

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Spread în limitele alese: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread peste prag: {spread_pips:.1f} pips. Ordinul nu a fost trimis.")
```

---

### 3. Pragul de rentabilitate pentru o cumpărare ipotetică

```python
price = await sugar.get_price_info("EURUSD")
ask = price.ask
spread = price.spread

# Fără alte costuri, Bid trebuie să atingă prețul de intrare
breakeven = ask

print(f"Preț de intrare ipotetic (Ask): {ask:.5f}")
print(f"Spread la intrare: {spread:.5f}")
print(f"Pragul de rentabilitate exprimat ca Bid: {breakeven:.5f}")
print(f"Distanța dintre Bid curent și prag: {spread * 10000:.1f} pips")
```

---

## Metode conexe

**Metode pentru cotații:**

* `get_bid()` — cotația Bid.
* `get_ask()` — cotația Ask.
* `get_price_info()` — Bid, Ask, spread și ora aceluiași tick.
* `get_symbol_info()` — proprietățile simbolului, inclusiv câmpul `spread` în puncte.

**Calcul direct din aceeași cotație**

```python
# Citește ambele prețuri din același tick
price = await sugar.get_price_info("EURUSD")
bid = price.bid
ask = price.ask
spread = ask - bid

# Sau citește diferența calculată de get_spread()
spread = await sugar.get_spread("EURUSD")
```

---

## Greșeli frecvente

### 1. Confundarea unităților de preț cu pips

```python
# Valoarea este exprimată în unități de preț
spread = await sugar.get_spread("EURUSD")
print(f"Spread în unități de preț: {spread}")  # De exemplu, 0.00012

# Convertește la pips pentru EURUSD
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2. Folosirea cotației nepotrivite pentru estimarea rezultatului

```python
# Două cotații Ask arată variația Ask și omit diferența față de Bid
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_ask("EURUSD")
ask_change_pips = (current - entry) * 10000  # Variația cotației Ask

# Pentru o cumpărare, folosește Bid ca referință de ieșire
# Diferența dintre Ask la intrare și Bid la ieșire include spreadul
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Estimare înainte de alte costuri
```

---

## Recomandări de utilizare

1. **Urmărește variațiile spreadului.** Diferența dintre cotații depinde de condițiile pieței.

2. **Folosește unități comparabile.** Convertește spreadul înainte de a-l compara cu un prag în pips.

3. **Separă spreadul de comisioane.** Spreadul este o diferență între cotații. Comisioanele sunt costuri distincte.

4. **Compară spreadul cu variația de preț urmărită**, mai ales pentru tranzacții de scurtă durată.

5. **Citește cotațiile împreună** cu `get_price_info()`.

---

## 📚 Vezi și

- [get_bid](get_bid.md) — citește prețul Bid.
- [get_ask](get_ask.md) — citește prețul Ask.
- [get_price_info](get_price_info.md) — citește Bid, Ask și spread împreună.
