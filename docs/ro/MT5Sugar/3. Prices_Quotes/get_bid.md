# Citirea prețului Bid (`get_bid`)

> **Metodă MT5Sugar:** citește prețul Bid din ultima cotație disponibilă pentru simbol.

**Informații despre API**

* **Metodă:** `sugar.get_bid(symbol)`
* **Rezultat:** Prețul Bid ca `float`.
* **Nivel:** înalt (MT5Sugar).

---

## Semnătura metodei

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Parametri și rezultat

| Parametru | Tip | Descriere |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Numele simbolului, de exemplu `EURUSD`. Cu `None`, se folosește `default_symbol`. |

| Rezultat | Tip | Descriere |
|--------|------|-------------|
| `bid` | `float` | Prețul Bid. |

---

## 🏛️ Comportament

* **Ce reprezintă:** cotația de vânzare, folosită ca referință când închizi o poziție de cumpărare sau deschizi una de vânzare.
* **La ce folosește:** urmărirea cotațiilor și estimarea prețului de intrare sau ieșire.
* **Relația cu Ask:** spreadul este diferența `Ask − Bid`.

---

## ⚡ Implementare

```
MT5Sugar.get_bid(symbol)
    ↓ apelează
MT5Service.get_symbol_tick(symbol)
    ↓ apelează
MT5Account.symbol_info_tick(symbol)
    ↓ trimite cererea gRPC
MarketInfoService.SymbolInfoTick()
    ↓ terminalul MT5
```

**Ordinea apelurilor:**

1. MT5Sugar stabilește simbolul și extrage câmpul `bid` din tick.
2. MT5Service returnează un obiect `SymbolTick`.
3. MT5Account cere ultimul tick prin gRPC.
4. Apelul returnează prețul Bid ca `float`.

**Fișiere relevante**

- MT5Sugar: `src/pymt5/mt5_sugar.py:487`
- MT5Service: `src/pymt5/mt5_service.py:560`
- MT5Account: `package/MetaRpcMT5/helpers/mt5_account.py:1165`

---

## Când se folosește

**Închiderea pozițiilor de cumpărare** — Bid este cotația de referință pentru vânzare.

**Deschiderea pozițiilor de vânzare** — folosește Bid ca referință de intrare.

**Monitorizarea prețului** — citește ultima cotație disponibilă.

**Calcularea spreadului** — compară Bid și Ask din același tick.

**Verificarea unui prag de preț** — compară cotația cu nivelul stabilit de aplicație.

---

## 🔗 Exemple

### 1. Citirea prețului Bid

```python
bid = await sugar.get_bid("EURUSD")
print(f"Preț Bid EURUSD: {bid:.5f}")
# Exemplu de rezultat: Preț Bid EURUSD: 1.08530
```

---

### 2. Verificarea unui prag înainte de închiderea unei poziții de cumpărare

```python
# Prețul de deschidere al poziției de cumpărare
entry_price = 1.08000
target_profit = 50  # Pragul în pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Prag atins. Diferență față de intrare: {profit_pips:.1f} pips")
    closed = await sugar.close_position(position_ticket)
else:
    print(f"Prag neatins. Diferență față de intrare: {profit_pips:.1f} pips")
```

---

### 3. Calcularea spreadului

```python
price = await sugar.get_price_info("EURUSD")
bid = price.bid
ask = price.ask
spread = (ask - bid) * 10000  # Conversie în pips pentru EURUSD

print(f"Preț Bid: {bid:.5f}")
print(f"Preț Ask: {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Metode conexe

**Metode pentru cotații:**

* `get_ask()` — cotația Ask pentru cumpărare.
* `get_spread()` — spreadul în unități de preț.
* `get_price_info()` — Bid, Ask, spread și ora aceluiași tick.
* `wait_for_price()` — citește o cotație cu termen de așteptare configurabil.

**Relația dintre Bid și Ask**

```python
# Bid este cotația de referință la vânzare
price = await sugar.get_price_info("EURUSD")
bid = price.bid

# Ask este cotația de referință la cumpărare
ask = price.ask

# Spreadul este diferența dintre cele două cotații
spread = ask - bid
```

---

## Greșeli frecvente

### 1. Folosirea cotației Bid ca preț de referință la cumpărare

```python
# Citirea Bid oferă cotația de vânzare
bid = await sugar.get_bid("EURUSD")
# Pentru o cumpărare, cotația de referință este Ask

# Citește Ask înainte de a trimite ordinul la piață
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2. Omiterea simbolului

```python
# Apel fără simbol și fără valoare implicită
sugar = MT5Sugar(service)  # Simbolul implicit lipsește
bid = await sugar.get_bid()  # Ridică ValueError

# Configurează simbolul implicit sau transmite-l explicit
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Folosește simbolul implicit
# Sau transmite simbolul la apel
bid = await sugar.get_bid("EURUSD")  # Folosește simbolul indicat
```

---

## Recomandări de utilizare

1. **Închiderea unei poziții de cumpărare.** Folosește Bid ca referință la vânzare.

2. **Deschiderea unei poziții de vânzare.** Folosește Bid ca referință de intrare.

3. **Spreadul în unități de preț.** Adună spreadul la Bid pentru a obține Ask din același tick.

4. **Cotații simultane.** Citește Bid și Ask prin `get_price_info()`.

5. **Prețul se poate schimba până la executare.** Metoda citește ultima cotație disponibilă.

---

## 📚 Vezi și

- [get_ask](get_ask.md) — citește prețul Ask.
- [get_spread](get_spread.md) — citește diferența dintre Ask și Bid.
- [get_price_info](get_price_info.md) — citește Bid, Ask și spread împreună.
