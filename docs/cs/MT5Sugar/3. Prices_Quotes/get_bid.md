# Získání ceny BID (`get_bid`)

> **Pomocná metoda Sugar:** Vrací aktuální cenu BID pro symbol.

**Informace o API:**

* **Metoda:** `sugar.get_bid(symbol)`
* **Vrací:** cenu BID jako `float`
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_bid(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Vstup / Výstup

| Vstup | Typ | Popis |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Obchodní symbol (např. „EURUSD"). Pokud je None, použije default_symbol |

| Výstup | Typ | Popis |
|--------|------|-------------|
| `bid` | `float` | Aktuální cena BID |

---

## 🏛️ Základy

* **Co to je:** cena BID – cena, za kterou můžete PRODÁVAT (zavřít long / otevřít short).
* **K čemu to je:** kontrola aktuální tržní ceny, výpočet vstupních/výstupních bodů.
* **Pamatujte:** BID < ASK vždy (spread = ASK - BID)

---

## ⚡ Pod kapotou

```
MT5Sugar.get_bid(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Co se děje:**

1. **Vrstva Sugar:** Validuje symbol, extrahuje pole bid z ticku
2. **Vrstva Service:** Vrací dataclass SymbolTick
3. **Vrstva Account:** gRPC volání pro získání posledního ticku
4. **Výsledek:** Aktuální cena BID

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:488`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Kdy to použít

**Zavírání long pozic** – prodej za cenu BID

**Otevírání short pozic** – vstupní cena pro shorty

**Sledování ceny** – sledování aktuální tržní ceny

**Výpočet spreadu** – porovnání BID vs ASK

**Validace pokynu** – kontrola, zda je cena výhodná

---

## 🔗 Příklady použití

### 1) Získání aktuální ceny BID

```python
bid = await sugar.get_bid("EURUSD")
print(f"EURUSD BID: {bid:.5f}")
# Výstup: EURUSD BID: 1.08530
```

---

### 2) Kontrola, zda je cena výhodná před zavřením long pozice

```python
# Máte long pozici na 1.08000
entry_price = 1.08000
target_profit = 50  # pips

bid = await sugar.get_bid("EURUSD")
profit_pips = (bid - entry_price) * 10000

if profit_pips >= target_profit:
    print(f"Cíl dosažen! Zisk: {profit_pips:.1f} pips")
    ticket = await sugar.close_position(position_ticket)
else:
    print(f"Čekání... Aktuální zisk: {profit_pips:.1f} pips")
```

---

### 3) Výpočet spreadu

```python
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = (ask - bid) * 10000  # Převod na pips

print(f"BID:    {bid:.5f}")
print(f"ASK:    {ask:.5f}")
print(f"Spread: {spread:.1f} pips")
```

---

## Související metody

**Cenové metody:**

* `get_ask()` – cena ASK (nákupní cena)
* `get_spread()` – spread v points
* `get_price_info()` – kompletní cenová data (BID, ASK, spread, čas)
* `wait_for_price()` – čekání na aktualizaci ceny

**BID vs ASK:**

```python
# BID = cena, za kterou PRODÁVÁTE (zavření long, otevření short)
bid = await sugar.get_bid("EURUSD")

# ASK = cena, za kterou NAKUPUJETE (otevření long, zavření short)
ask = await sugar.get_ask("EURUSD")

# Spread = provize brokera
spread = ask - bid
```

---

## Časté chyby

### 1) Použití BID, když potřebujete ASK

```python
# ŠPATNĚ – použití BID k otevření long pozice
bid = await sugar.get_bid("EURUSD")
# Long pozice se otevírají za ASK, ne za BID!

# SPRÁVNĚ – použijte ASK pro otevírání longů
ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_market("EURUSD", 0.1)
```

### 2) Neuvedení symbolu

```python
# ŠPATNĚ – není nastaven výchozí symbol
sugar = MT5Sugar(service)  # Žádný default_symbol
bid = await sugar.get_bid()  # ValueError!

# SPRÁVNĚ – uveďte symbol nebo nastavte výchozí
sugar = MT5Sugar(service, default_symbol="EURUSD")
bid = await sugar.get_bid()  # Funguje
# NEBO
bid = await sugar.get_bid("EURUSD")  # Vždy funguje
```

---

## Rady pro pokročilé

1. **BID pro zavírání longů** – prodáváte za cenu BID

2. **BID pro otevírání shortů** – vstup do shortu za BID

3. **Vždy nižší než ASK** – BID + spread = ASK

4. **Použijte get_price_info()** – získáte BID, ASK i spread najednou

5. **Aktualizuje se v reálném čase** – cena se mění každým tickem

---

## 📚 Viz také

- [get_ask](get_ask.md) – získání ceny ASK
- [get_spread](get_spread.md) – získání spreadu bid-ask
- [get_price_info](get_price_info.md) – získání BID, ASK a spreadu najednou
