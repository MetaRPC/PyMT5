# Čekání na aktualizaci ceny (`wait_for_price`)

> **Pomocná metoda Sugar:** Čeká na platnou aktualizaci ceny s konfigurovatelným timeoutem.

**Informace o API:**

* **Metoda:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Vrací:** dataclass `PriceInfo`, jakmile je cena přijata
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Ne | `None` | Název symbolu (pokud není uveden, použije výchozí) |
| `timeout` | `float` | Ne | `5.0` | Maximální doba čekání v sekundách |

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

- Pokouší se načíst cenu v rámci časového limitu (timeout)
- Používá asyncio.timeout pro časově omezenou operaci
- Vyvolá TimeoutError, pokud cena není přijata včas
- Při úspěchu vrací PriceInfo

**Klíčové chování:**

- Vyvolá `ValueError`, pokud není uveden symbol ani nastaven výchozí
- Vyvolá `TimeoutError`, pokud timeout vyprší dříve, než je cena přijata
- Výchozí timeout je 5 sekund
- Interně volá `get_price_info()`

---

## ⚡ Pod kapotou

```
MT5Sugar.wait_for_price()
    ↓ wraps with timeout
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

1. Sugar obaluje get_price_info() kontextem asyncio.timeout
2. Pokud je cena přijata v rámci timeoutu, vrátí PriceInfo
3. Pokud timeout vyprší, vyvolá TimeoutError s popisnou zprávou
4. Mechanismus timeoutu zabraňuje nekonečnému zablokování

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Interní volání get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Kdy to použít

**Použijte `wait_for_price()`, když:**

- Startujete a potřebujete zajistit připojení k trhu
- Ověřujete, že symbol má živé kotace
- Potřebujete cenu se zárukou timeoutu
- Budujete robustní startovací sekvence

**Nepoužívejte, když:**

- Víte, že je trh otevřený (použijte `get_price_info()`)
- Potřebujete streamované aktualizace (použijte streaming zisku pozic)
- Timeout není důležitý (použijte `get_price_info()`)

---

## 🔗 Příklady

### Příklad 1: Bezpečné spuštění připojení

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Čekání až 10 sekund na platnou cenu
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Připojení ověřeno! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Nepodařilo se získat cenu: {e}")
        await sugar.disconnect()
        return

    # Pokračujte s obchodní logikou
    await sugar.disconnect()
```

### Příklad 2: Validace více symbolů

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Žádné kotace nejsou k dispozici")

    await sugar.disconnect()
```

### Příklad 3: Opakování s exponenciálním backoffem

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Úspěch na pokus {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Pokus {attempt + 1} selhal, opakuji...")
            timeout *= 2  # Exponenciální backoff

            if attempt == max_attempts - 1:
                print("Všechny pokusy selhaly")

    await sugar.disconnect()
```

---

## Časté chyby

**Chyba 1: Příliš krátký timeout**
```python
# CHYBA: Timeout příliš krátký pro pomalá připojení
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Selže i při platném připojení
    pass
```

**Řešení:** Použijte rozumný timeout (5–10 sekund)
```python
# Dejte dostatek času síti a terminálu
price = await sugar.wait_for_price(timeout=10.0)
```

**Chyba 2: Použití během zavřeného trhu**
```python
# Trh je zavřený, vždy nastane timeout
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Očekávané o víkendech/svátcích
    pass
```

**Řešení:** Nejprve zkontrolujte obchodní hodiny nebo timeout ošetřete elegantně
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("Trh může být zavřený nebo symbol není dostupný")
```

**Chyba 3: Neošetření TimeoutError**
```python
# CHYBA: Neošetřená výjimka shodí program
price = await sugar.wait_for_price(timeout=3.0)  # Může vyvolat výjimku!
```

**Řešení:** Vždy obalte do try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Ošetřete timeout elegantně
    logger.error(f"Timeout ceny: {e}")
```

---

## Rady pro pokročilé

**Tip 1: Ověření připojení po připojení**
```python
await sugar.quick_connect("YourBroker-Demo")

# Zajistěte, že připojení je plně funkční
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Připojení připraveno")
except TimeoutError:
    print("Připojení navázáno, ale žádná tržní data")
```

**Tip 2: Použití pro detekci obchodních hodin**
```python
# Rychlá kontrola dostupnosti trhu
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Trh {'otevřený' if market_open else 'zavřený'}")
```

**Tip 3: Kombinace s výběrem symbolu**
```python
# Zajistěte, že symbol je vybrán a má kotace
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Čekání na cenu pro potvrzení, že výběr zafungoval
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} vybrán a přijímá kotace")
except TimeoutError:
    print(f"{symbol} výběr selhal nebo žádné kotace")
```

---

## 📚 Viz také

- [get_price_info](get_price_info.md) – získání ceny bez timeoutu
- [get_bid](get_bid.md) – získání pouze ceny BID
- [get_ask](get_ask.md) – získání pouze ceny ASK
- [get_spread](get_spread.md) – získání pouze spreadu
