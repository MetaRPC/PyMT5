# Výpočet požadované marže (`calculate_required_margin`)

> **Sugar metoda:** Vypočítá marži potřebnou k otevření pozice se zadanými parametry.

**Informace o API:**

* **Metoda:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Vrací:** Požadovaná marže v měně účtu (float)
* **Vrstva:** HIGH (MT5Sugar)

---

## Signatura metody

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Vstupní parametry

| Parametr | Typ | Povinný | Výchozí | Popis |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Ano | - | Obchodní symbol (např. "EURUSD") |
| `volume` | `float` | Ano | - | Objem pozice v lots |
| `order_type` | `Optional[int]` | Ne | `None` | Enum typu pokynu (výchozí je BUY) |

---

## Návratová hodnota

| Typ | Popis |
|------|-------------|
| `float` | Požadovaná marže v měně účtu (např. USD) |

---

## 🏛️ Základy

**Co dělá:**

- Vypočítá marži potřebnou k otevření pozice
- Používá vestavěný výpočet marže MT5
- Zohledňuje páku a specifikace symbolu
- Vrátí částku v měně účtu

**Klíčové chování:**

- Pokud není typ zadán, výchozí je pokyn BUY
- Používá aktuální tržní cenu (ASK pro BUY, BID pro SELL)
- Výpočet: `margin = (volume × contract_size × price) / leverage`
- Obchází vrstvu Service, volá přímo Account
- Vrátí skutečný požadavek na marži z MT5

**Vzorec:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Pod kapotou

```
MT5Sugar.calculate_required_margin()
    ↓ volá
MT5Service.get_symbol_tick(symbol)
    ↓ vytvoří OrderCalcMarginRequest
    ↓ volá
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal vypočítá marži
    ↓ vrátí result.margin
```

**Řetězec volání:**

1. Sugar volá Service.get_symbol_tick() pro aktuální cenu
2. Sugar určí cenu na základě order_type (ASK pro BUY, BID pro SELL)
3. Sugar vytvoří OrderCalcMarginRequest se symbolem, typem, objemem, cenou
4. Sugar získá instanci Account ze Service
5. Sugar volá přímo Account.order_calc_margin()
6. Account odešle gRPC požadavek na výpočet marže
7. Terminal vypočítá přesný požadavek na marži
8. Vrátí hodnotu marže jako float

**Související soubory:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Kdy použít

**Použijte `calculate_required_margin()`, když:**

- Kontrolujete dostatečnou marži před obchodováním
- Počítáte maximální dostupnou velikost pozice
- Provádíte výpočty řízení rizika
- Provádíte validaci před obchodem
- Sledujete margin level

**Nepoužívejte, když:**

- Nepotřebujete přesnou marži (použijte odhad)
- Již znáte přibližnou marži
- Nejste omezeni marží
- Výkon je kritický

---

## 🔗 Příklady

### Příklad 1: Kontrola marže před obchodováním

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Výpočet požadované marže
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Získání dostupné marže
    free_margin = await sugar.get_free_margin()

    print(f"Požadovaná marže: ${margin_needed:.2f}")
    print(f"Dostupná marže: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Dostatečná marže - otevírám pozici")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Pokyn otevřen: {ticket}")
    else:
        print("Nedostatečná marže")
        shortage = margin_needed - free_margin
        print(f"Chybí: ${shortage:.2f}")

# Výstup:
# Požadovaná marže: $1084.32
# Dostupná marže: $5000.00
# Dostatečná marže - otevírám pozici
# Pokyn otevřen: 123456789
```

### Příklad 2: Výpočet maximálního dostupného objemu

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Získání dostupné marže
    free_margin = await sugar.get_free_margin()

    print(f"Dostupná marže: ${free_margin:.2f}")

    # Binární vyhledávání maximálního objemu
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Zaokrouhlení na krok symbolu
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Maximální dostupný objem: {best_volume} lots")
    print(f"Požadovaná marže: ${margin_for_best:.2f}")

# Výstup:
# Dostupná marže: $5000.00
# Maximální dostupný objem: 4.61 lots
# Požadovaná marže: $4998.23
```

### Příklad 3: Porovnání marže pro různé symboly

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Požadovaná marže pro {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Získání dostupné marže
    free_margin = await sugar.get_free_margin()
    print(f"\nDostupná marže: ${free_margin:.2f}")

    # Nalezení nejlevnějšího symbolu
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nNejlevnější k obchodování: {cheapest} (${margins[cheapest]:.2f})")

# Výstup:
# Požadovaná marže pro 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Dostupná marže: $5000.00
#
# Nejlevnější k obchodování: EURUSD ($1084.32)
```

---

## Časté chyby

**Chyba 1: Nezohlednění stávajících pozic**
```python
# CHYBA: Volná marže již zohledňuje otevřené pozice
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# Toto je správně - free_margin je již snížena o otevřené pozice
if margin_needed <= free_margin:
    # Bezpečné otevřít
```

**Chyba 2: Použití starého výpočtu marže**
```python
# CHYBA: Cena se mění, marže se mění
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Výpočet marže je nyní zastaralý
if margin <= free_margin:  # Stará hodnota marže
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Řešení:** Počítejte těsně před obchodem
```python
# Vypočítejte čerstvou marži těsně před obchodem
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Okamžitě proveďte
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Chyba 3: Ignorování parametru order_type**
```python
# Ve většině případů je marže BUY/SELL stejná
# Ale některé symboly mohou mít směrové rozdíly v marži

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Výchozí je BUY
```

**Řešení:** V případě potřeby zadejte typ pokynu
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# Pro BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# Pro SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Pro tipy

**Tip 1: Pomocník pro kontrolu marže**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Kontrola dostatečné marže pro pozici."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Nedostatečná marže: potřeba ${margin_needed:.2f}, "
            f"k dispozici ${free_margin:.2f}, chybí ${shortage:.2f}"
        )

    return True

# Použití
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Nelze otevřít: {e}")
```

**Tip 2: Výpočet margin level po obchodu**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Zobrazí, jak by se změnil margin level po obchodu."""
    # Aktuální stav
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Výpočet dodatečně potřebné marže
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Simulovaný stav po obchodu
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Aktuální stav:")
    print(f"  Marže: ${margin:.2f}")
    print(f"  Volná marže: ${free_margin:.2f}")
    print(f"  Margin level: {margin_level:.2f}%")

    print(f"\nPo otevření {volume} lots {symbol}:")
    print(f"  Marže: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Volná marže: ${new_free_margin:.2f}")
    print(f"  Margin level: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nUPOZORNĚNÍ: Margin level by klesl pod 100 %!")

# Použití
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Tip 3: Nalezení optimálního objemu pro cílový margin level**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Výpočet objemu, který udrží cílový margin level."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Výpočet maximální povolené dodatečné marže
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Již pod cílovým margin level")
        return 0.0

    # Binární vyhledávání objemu
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Zaokrouhlení na krok symbolu
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Použití
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Bezpečný objem pro udržení 200% margin level: {volume} lots")
```

---

## 📚 Viz také

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - Získání dostupné marže
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - Získání margin level v procentech
- [can_open_position](can_open_position.md) - Ověření, zda lze pozici otevřít
- [calculate_position_size](calculate_position_size.md) - Výpočet velikosti pozice podle rizika
