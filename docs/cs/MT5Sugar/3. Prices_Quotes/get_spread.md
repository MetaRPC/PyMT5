# Získání spreadu (`get_spread`)

> **Pomocná metoda Sugar:** Vrací aktuální spread (ASK - BID) v cenových jednotkách.

**Informace o API:**

* **Metoda:** `sugar.get_spread(symbol)`
* **Vrací:** spread jako `float` (v cenových jednotkách, ne v pips)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_spread(self, symbol: Optional[str] = None) -> float
```

---

## ℹ️ Vstup / Výstup

| Vstup | Typ | Popis |
|-------|------|-------------|
| `symbol` | `Optional[str]` | Obchodní symbol (např. „EURUSD"). Pokud je None, použije default_symbol |

| Výstup | Typ | Popis |
|--------|------|-------------|
| `spread` | `float` | Aktuální spread (ASK - BID) v cenových jednotkách |

---

## 🏛️ Základy

* **Co to je:** spread = ASK - BID, poplatek brokera za obchod.
* **K čemu to je:** posouzení nákladů na obchodování, výběr období s nízkým spreadem.
* **Vzorec:** spread (pips) = (ASK - BID) × 10000 (pro EURUSD)

---

## ⚡ Pod kapotou

```
MT5Sugar.get_spread(symbol)
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ calls
MT5Account.symbol_info_tick(symbol)
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Výpočet:** Vrstva Sugar počítá `tick.ask - tick.bid`

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:516`
- Service: `src/pymt5/mt5_service.py:680`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1095`

---

## Kdy to použít

**Analýza nákladů** – pochopení poplatků za obchodování

**Načasování obchodů** – výběr období s nízkým spreadem

**Porovnání brokerů** – srovnání realizačních nákladů

**Scalping** – kritické pro krátkodobé strategie

**Výpočet rizika** – započítání spreadu do P/L

---

## 🔗 Příklady použití

### 1) Kontrola aktuálního spreadu

```python
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000  # Převod na pips

print(f"EURUSD Spread: {spread:.5f}")
print(f"Spread (pips): {spread_pips:.1f}")
# Výstup: Spread (pips): 1.2
```

---

### 2) Čekání na nízký spread před obchodem

```python
max_spread_pips = 2.0

spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000

if spread_pips <= max_spread_pips:
    print(f"Dobrý spread: {spread_pips:.1f} pips")
    ticket = await sugar.buy_market("EURUSD", 0.1)
else:
    print(f"Spread příliš vysoký: {spread_pips:.1f} pips - čekání")
```

---

### 3) Výpočet ceny pro vyrovnání (break-even)

```python
ask = await sugar.get_ask("EURUSD")
spread = await sugar.get_spread("EURUSD")

# Po nákupu za ASK musí cena vzrůst o spread, aby se obchod vyrovnal
breakeven = ask + spread

print(f"Vstup (ASK):  {ask:.5f}")
print(f"Spread:       {spread:.5f}")
print(f"Break-even:   {breakeven:.5f}")
print(f"Musí se pohnout: {spread * 10000:.1f} pips pro zisk")
```

---

## Související metody

**Cenové metody:**

* `get_bid()` – cena BID
* `get_ask()` – cena ASK
* `get_price_info()` – kompletní cenová data včetně spreadu
* `get_symbol_info()` – parametry symbolu včetně typického spreadu

**Ruční výpočet:**

```python
# Metoda vrací toto automaticky:
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
spread = ask - bid

# Nebo použijte get_spread() přímo:
spread = await sugar.get_spread("EURUSD")
```

---

## Časté chyby

### 1) Záměna cenových jednotek za pips

```python
# ŠPATNĚ – spread je v cenových jednotkách, ne v pips
spread = await sugar.get_spread("EURUSD")
print(f"Spread: {spread} pips")  # Špatně! Zobrazí 0.00012, ne 1.2

# SPRÁVNĚ – převeďte na pips
spread = await sugar.get_spread("EURUSD")
spread_pips = spread * 10000
print(f"Spread: {spread_pips:.1f} pips")
```

### 2) Nezapočítání spreadu do výpočtu zisku

```python
# ŠPATNĚ – ignorování spreadu
entry = await sugar.get_ask("EURUSD")
current = await sugar.get_bid("EURUSD")
profit_pips = (current - entry) * 10000  # Nezapočítává spread!

# SPRÁVNĚ – spread je již započítán
# Když nakupujete za ASK a prodáváte za BID, spread je automatický náklad
entry_ask = await sugar.get_ask("EURUSD")
current_bid = await sugar.get_bid("EURUSD")
profit_pips = (current_bid - entry_ask) * 10000  # Zahrnuje náklad spreadu
```

---

## Rady pro pokročilé

1. **Mění se podle času** – spread roste při nízké likviditě (zprávy, otevření/zavření trhu)

2. **Nižší je lepší** – typický spread EURUSD: 0,5–2 pips

3. **Skrytý náklad** – spread se platí při každém obchodu, při vstupu i výstupu

4. **Zabiják scalpingu** – vysoký spread činí krátkodobé obchodování nevýnosným

5. **Použijte get_price_info()** – získáte BID, ASK i spread jedním voláním

---

## 📚 Viz také

- [get_bid](get_bid.md) – získání ceny BID
- [get_ask](get_ask.md) – získání ceny ASK
- [get_price_info](get_price_info.md) – získání BID, ASK a spreadu najednou
