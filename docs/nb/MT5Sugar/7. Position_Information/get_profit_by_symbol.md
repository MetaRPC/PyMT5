# Hent resultat per symbol (`get_profit_by_symbol`)

> **Sugar-metode:** returnerer totalt urealisert resultat for et bestemt symbol.

**API-informasjon:**

* **Metode:** `sugar.get_profit_by_symbol(symbol)`
* **Returverdi:** totalt flytende resultat for symbolet som float
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_profit_by_symbol(self, symbol: str) -> float
```

---

## 🔽 Inndataparametere

| Parameter | Type | Påkrevd | Standard | Beskrivelse |
|-----------|------|---------|----------|-------------|
| `symbol` | `str` | Ja | - | Handelssymbol (f.eks. "EURUSD") |

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Totalt flytende resultat for symbolet i kontovaluta (positiv = gevinst, negativ = tap) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Summerer gevinst/tap for alle posisjoner i det angitte symbolet
- Returnerer totalt urealisert resultat for det symbolet
- Returnerer 0.0 hvis det ikke finnes posisjoner for symbolet
- Beregnes i kontovaluta

**Viktig oppførsel:**

- Symbolsammenligningen skiller mellom store og små bokstaver
- Inkluderer både BUY- og SELL-posisjoner
- Returnerer 0.0 hvis ingen posisjoner treffer
- Bare flytende (urealisert) resultat

---

## ⚡ Under panseret

```
MT5Sugar.get_profit_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters by symbol
    ↓ sums pos.profit where pos.symbol == symbol
    ↓ returns total
```

**Kallkjede:**

1. Sugar kaller Service.get_opened_orders()
2. Sugar filtrerer position_infos etter symbol
3. Summerer pos.profit for treffende posisjoner
4. Returnerer totalsummen (0.0 hvis ingen treff)

**Relaterte filer:**
- Sugar: `src/pymt5/mt5_sugar.py:1383`
- Service: `src/pymt5/mt5_service.py:742`

---

## Når du bruker den

**Bruk `get_profit_by_symbol()` når:**

- du følger ytelsen for ett bestemt symbol
- du styrer risiko per symbol
- du sammenligner lønnsomhet mellom symboler
- du bygger strategier rundt ett symbol

**Ikke bruk den når:**

- du trenger totalt resultat for alle symboler (bruk `get_total_profit()`)
- du trenger resultat for én bestemt posisjon (bruk position.profit)
- du trenger realisert resultat (bruk historikkmetoder)

---

## 🔗 Eksempler

### Eksempel 1: enkelt resultat per symbol

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hent resultat for EURUSD
    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"EURUSD-gevinst: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"EURUSD-tap: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD i null eller ingen posisjoner")
```

### Eksempel 2: sammenlign ytelse mellom symboler

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("Symbolytelse:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "gevinst" if profit > 0 else "tap"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: ingen posisjoner")
```

### Eksempel 3: stop loss per symbol

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0  # Lukk EURUSD hvis tapet overstiger $50

    # Åpne EURUSD-posisjoner
    await sugar.buy_market(symbol, volume=0.1)

    print(f"Overvåker {symbol} for maks tap ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"{symbol}-resultat: ${profit:.2f}")

        if profit <= max_loss:
            print(f"Maks tap nådd, lukker alle {symbol}-posisjoner")

            # Lukk alle posisjoner for symbolet
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Lukket {closed} {symbol}-posisjoner")
            break

        await asyncio.sleep(5)
```

---

## Vanlige feil

**Feil 1: store og små bokstaver i symbolet**
```python
# FEIL: Store og små bokstaver i symbolet betyr noe
profit = await sugar.get_profit_by_symbol("eurusd")
# Returnerer 0.0 hvis posisjonene er "EURUSD"
```

**Løsning:** bruk symboler med store bokstaver
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**Feil 2: forventer None i stedet for 0**
```python
# Returnerer 0.0 hvis ingen posisjoner, ikke None
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit:  # 0.0 er falsy
    print("Har gevinst/tap")
```

**Løsning:** sammenlign eksplisitt
```python
profit = await sugar.get_profit_by_symbol("EURUSD")

if profit != 0.0:
    print(f"EURUSD-resultat: ${profit:.2f}")
else:
    print("EURUSD flat eller ingen posisjoner")
```

**Feil 3: sjekker ikke om posisjoner finnes**
```python
# Henter resultat for et symbol uten posisjoner
profit = await sugar.get_profit_by_symbol("XAUUSD")
# Returnerer 0.0, og du kan ikke skille mellom:
# 1. Ingen posisjoner
# 2. Posisjoner i null
```

**Løsning:** sjekk antall posisjoner først
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} posisjoner: ${profit:.2f}")
else:
    print("Ingen XAUUSD-posisjoner")
```

---

## Tips

**Tips 1: finn beste og dårligste symbol**
```python
# Hent alle handlede symboler
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

# Finn det beste symbolet
profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"Beste: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"Dårligst: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**Tips 2: symboleksponering med resultat**
```python
async def symbol_exposure(sugar, symbol):
    """Hent full eksponeringsinfo for symbolet."""
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)

    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }

# Bruk
exposure = await symbol_exposure(sugar, "EURUSD")
print(f"{exposure['symbol']}: {exposure['count']} pos, "
      f"{exposure['volume']} lot, ${exposure['profit']:.2f}")
```

**Tips 3: lukk symbolet hvis det går i tap**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    """Lukk posisjoner for symboler med tap over terskelen."""
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"Lukket {closed} {symbol}-posisjoner (tap: ${profit:.2f})")
```

---

## 📚 Se også

- [get_total_profit](get_total_profit.md) — totalt resultat for alle symboler
- [get_positions_by_symbol](get_positions_by_symbol.md) — hent posisjoner for symbolet
- [count_open_positions](count_open_positions.md) — tell etter symbol
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — lukk alle for symbolet
