# Získání kompletních cenových informací (`get_price_info`)

> **Pomocná metoda Sugar:** Vrací kompletní cenová data (BID, ASK, spread, časové razítko) jediným voláním.

**Informace o API:**

* **Metoda:** `sugar.get_price_info(symbol: Optional[str] = None)`
* **Vrací:** dataclass `PriceInfo` s bid, ask, spread, time, symbol
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ne | `None` | Název symbolu (pokud není uveden, použije výchozí) |

---

## Návratová hodnota

| Pole | Typ | Popis |
|-------|------|-------------|
| `symbol` | `str` | Název symbolu |
| `bid` | `float` | Aktuální cena BID (prodejní cena) |
| `ask` | `float` | Aktuální cena ASK (nákupní cena) |
| `spread` | `float` | Aktuální spread (ask - bid) |
| `time` | `datetime` | Časové razítko ceny |

---

## 🏛️ Základy

**Co to dělá:**

- Načítá kompletní data ticku z terminálu MT5
- Automaticky počítá spread
- Vrací strukturovaný dataclass PriceInfo
- Pokud není uveden symbol, použije výchozí

**Klíčové chování:**

- Vyvolá `ValueError`, pokud není uveden symbol ani nastaven výchozí
- Vrací tržní data v reálném čase
- Spread je počítán (ne z pole spread z terminálu)

---

## ⚡ Pod kapotou

```
MT5Sugar.get_price_info()
    ↓ calls
MT5Service.get_symbol_tick()
    ↓ calls
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Řetězec volání:**

1. Sugar validuje symbol (použije výchozí nebo vyvolá chybu)
2. Service načte tick přes vrstvu Account
3. Account odešle gRPC požadavek do terminálu
4. Sugar zabalí výsledek do dataclass PriceInfo s vypočítaným spreadem

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:530`
- Service: `src/pymt5/mt5_service.py:1145`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## Kdy to použít

**Použijte `get_price_info()`, když:**

- Potřebujete kompletní cenový snímek s časovým razítkem
- Budujete systémy pro sledování cen
- Potřebujete logovat cenová data s přesným časem
- Chcete strukturovaná data místo samostatných volání

**Nepoužívejte, když:**

- Potřebujete pouze BID nebo ASK (použijte `get_bid()` nebo `get_ask()`)
- Potřebujete pouze spread (použijte `get_spread()`)
- Potřebujete streamované aktualizace (místo toho použijte streaming zisku pozic)

---

## 🔗 Příklady

### Příklad 1: Základní cenové informace

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Získání kompletních cenových informací
    price = await sugar.get_price_info()

    print(f"Symbol: {price.symbol}")
    print(f"BID: {price.bid}")
    print(f"ASK: {price.ask}")
    print(f"Spread: {price.spread}")
    print(f"Čas: {price.time}")

    await sugar.disconnect()

# Výstup:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Čas: 2026-02-03 14:23:15
```

### Příklad 2: Cena pro konkrétní symbol

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Získání cen pro více symbolů
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD spread: {eurusd.spread:.5f}")
    print(f"GBPUSD spread: {gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### Příklad 3: Systém logování cen

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Logování cen každých 5 sekund
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID: {price.bid} | "
            f"ASK: {price.ask} | "
            f"Spread: {price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## Časté chyby

**Chyba 1: Není nastaven výchozí symbol**
```python
# CHYBA: Není uveden symbol
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # Vyvolá ValueError
```

**Řešení:** Vždy uveďte symbol nebo nastavte výchozí
```python
# Varianta 1: Nastavte výchozí
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# Varianta 2: Předejte explicitně
price = await sugar.get_price_info("EURUSD")
```

**Chyba 2: Použití zastaralých cenových dat**
```python
# Cena je snímek, neaktualizuje se v reálném čase
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # Zobrazí starou cenu z doby před 60 sekundami
```

**Řešení:** Před použitím vždy načtěte čerstvá data
```python
# Získejte nový snímek, když je potřeba
price = await sugar.get_price_info()
print(price.bid)  # Aktuální cena
```

---

## Rady pro pokročilé

**Tip 1: Strukturovaná data pro snadný přístup**

```python
price = await sugar.get_price_info()

# Přehledný přístup ke všem polím
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**Tip 2: Použití pro validaci ceny**

```python
price = await sugar.get_price_info()

# Kontrola, zda není spread příliš široký
if price.spread > 0.0005:  # 5 pips pro EURUSD
    print(f"Varování: Zjištěn široký spread ({price.spread})")
```

**Tip 3: Kombinace s informacemi o symbolu**

```python
# Získání ceny a výpočet v měně účtu
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# Použití ceny s počtem desetinných míst symbolu pro správné formátování
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 Viz také

- [get_bid](get_bid.md) – získání pouze ceny BID
- [get_ask](get_ask.md) – získání pouze ceny ASK
- [get_spread](get_spread.md) – získání pouze spreadu
- [wait_for_price](wait_for_price.md) – čekání na aktualizaci ceny s timeoutem
