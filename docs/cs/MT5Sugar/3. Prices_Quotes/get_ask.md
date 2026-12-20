# Získání ceny ASK (`get_ask`)

> **Pomocná metoda Sugar:** Vrací aktuální cenu ASK pro symbol.

**Informace o API:**

* **Metoda:** `sugar.get_ask(symbol)`
* **Vrací:** cenu ASK jako `float`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_ask(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Vstup / Výstup

| Vstup | Typ | Popis |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Obchodní symbol (např. „EURUSD"). Pokud je None, použije default_symbol |

| Výstup | Typ | Popis |
|--------|------|-------------|
| `ask` | `float` | Aktuální cena ASK |

---

## 🏛️ Základy

* **Co to je:** cena ASK – cena, za kterou můžete NAKUPOVAT (otevřít long / zavřít short).
* **K čemu to je:** otevírání long pozic, zavírání short pozic, kontrola realizační ceny.
* **Pamatujte:** ASK > BID vždy (platíte spread)

---

## ⚡ Pod kapotou

```
MT5Sugar.get_ask(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:502`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Kdy to použít

**Otevírání long pozic** – nákup za cenu ASK

**Zavírání short pozic** – výstupní cena pro shorty

**Výpočet vstupní ceny** – ASK + spread

**Sledování spreadu** – ASK - BID

**Validace pokynu** – ověření výhodné ceny

---

## 🔗 Příklady použití

### 1) Otevření long pozice za aktuální ASK

```python
ask = await sugar.get_ask("EURUSD")
print(f"Otevírám long za ASK: {ask:.5f}")

ticket = await sugar.buy_market("EURUSD", 0.1)
# Pozice se otevře za cenu ASK
```

---

### 2) Výpočet celkové vstupní ceny včetně spreadu

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.5f}")
print(f"Cena:   ASK + spread = {ask:.5f}")
```

---

### 3) Čekání na výhodnou cenu ASK

```python
max_ask = 1.09000

while True:
    ask = await sugar.get_ask("EURUSD")
    if ask <= max_ask:
        print(f"Dobrá cena! ASK: {ask:.5f}")
        ticket = await sugar.buy_market("EURUSD", 0.1)
        break
    await asyncio.sleep(1)
```

---

## Související metody

**Cenové metody:**

* `get_bid()` – cena BID (prodejní cena)
* `get_spread()` – spread v points
* `get_price_info()` – kompletní cenová data
* `wait_for_price()` – čekání na aktualizaci ceny

**Cenové vztahy:**
```python
# ASK = cena, za kterou NAKUPUJETE
ask = await sugar.get_ask("EURUSD")

# BID = cena, za kterou PRODÁVÁTE
bid = await sugar.get_bid("EURUSD")

# Vždy platí:
assert ask > bid
```

---

## Časté chyby

### 1) Použití ASK, když potřebujete BID

```python
# ŠPATNĚ – použití ASK k zavření long pozice
ask = await sugar.get_ask("EURUSD")
# Long pozice se zavírají za BID, ne za ASK!

# SPRÁVNĚ – zavírejte long pozice za BID
bid = await sugar.get_bid("EURUSD")
ticket = await sugar.close_position(position_ticket)
```

### 2) Zapomenutí na náklady spreadu

```python
# ŠPATNĚ – nezapočítání spreadu
ask = await sugar.get_ask("EURUSD")
# K dosažení nuly se cena musí pohnout o velikost spreadu!

# SPRÁVNĚ – započítejte spread
ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
spread_pips = (ask - bid) * 10000
print(f"Pro samotné vyrovnání je potřeba {spread_pips:.1f} pips")
```

---

## Rady pro pokročilé

1. **ASK pro otevírání longů** – nakupujete za cenu ASK

2. **ASK pro zavírání shortů** – výstup ze shortu za ASK

3. **Vždy vyšší než BID** – ASK = BID + spread

4. **Spread je váš náklad** – pro dosažení zisku musíte překonat spread

5. **Použijte get_price_info()** – získáte BID i ASK najednou

---

## 📚 Viz také

- [get_bid](get_bid.md) – získání ceny BID
- [get_spread](get_spread.md) – získání spreadu bid-ask
- [get_price_info](get_price_info.md) – získání BID, ASK a spreadu najednou
