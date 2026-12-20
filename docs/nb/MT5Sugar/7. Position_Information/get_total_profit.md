# Hent totalt flytende resultat (`get_total_profit`)

> **Sugar-metode:** returnerer totalt urealisert resultat for alle åpne posisjoner.

**API-informasjon:**

* **Metode:** `sugar.get_total_profit()`
* **Returverdi:** totalt flytende resultat som float
* **Lag:** høyt (MT5Sugar)

---

## Metodesignatur

```python
async def get_total_profit(self) -> float
```

---

## 🔽 Inndataparametere

Ingen

---

## Returverdi

| Type | Beskrivelse |
|------|-------------|
| `float` | Totalt flytende gevinst/tap i kontovaluta (positiv = gevinst, negativ = tap) |

---

## 🏛️ Det viktigste

**Hva den gjør:**

- Summerer gevinst/tap fra alle åpne posisjoner
- Returnerer totalt urealisert resultat
- Returnerer 0.0 hvis det ikke finnes posisjoner
- Beregnes i kontovaluta (USD, EUR osv.)

**Viktig oppførsel:**

- Inkluderer ALLE åpne posisjoner
- Positiv = samlet gevinst
- Negativ = samlet tap
- Returnerer 0.0 hvis ingen posisjoner (ikke None)
- Bare flytende (urealisert) resultat

---

## ⚡ Under panseret

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**Kallkjede:**

1. Sugar kaller Service.get_opened_orders()
2. Sugar går gjennom position_infos
3. Summerer pos.profit for hver posisjon
4. Returnerer totalsummen

**Relaterte filer:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## Når du bruker den

**Bruk `get_total_profit()` når:**

- du følger kontoens samlede ytelse
- du styrer risiko (lukk alt hvis tapet er for stort)
- du følger daglig gevinst/tap
- du har resultatgrenser for hele kontoen

**Ikke bruk den når:**

- du trenger resultat for ett bestemt symbol (bruk `get_profit_by_symbol()`)
- du trenger realisert resultat (bruk historikkmetoder)
- du trenger egenskapen for flytende resultat (bruk `get_floating_profit()`)

---

## 🔗 Eksempler

### Eksempel 1: enkel sjekk av resultat

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Hent totalt resultat
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"Total gevinst: ${total:.2f}")
    elif total < 0:
        print(f"Totalt tap: ${abs(total):.2f}")
    else:
        print("I null eller ingen posisjoner")
```

### Eksempel 2: stop loss for alle posisjoner

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # Lukk alt hvis tapet overstiger $100

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"Gjeldende resultat: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"Maks tap nådd (${total_profit:.2f}), lukker alle posisjoner")
            closed = await sugar.close_all_positions()
            print(f"Lukket {closed} posisjoner")
            break

        await asyncio.sleep(5)
```

### Eksempel 3: gevinstmål

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Åpne flere posisjoner
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"Overvåker mot ${target_profit} i samlet gevinst...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"Målet er nådd: ${total:.2f}")

            # Lukk alt og lås inn gevinsten
            await sugar.close_all_positions()
            break

        print(f"Nå: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## Vanlige feil

**Feil 1: forveksler med egenskapen floating_profit**
```python
# Begge gjør det samme, men med ulik syntaks
total1 = await sugar.get_total_profit()      # Metode
total2 = await sugar.get_floating_profit()   # Også metode (Account_Properties)

# Bruk get_floating_profit() fra gruppen Account_Properties
```

**Feil 2: forventer None i stedet for 0**
```python
# Returnerer 0.0 hvis ingen posisjoner, ikke None
profit = await sugar.get_total_profit()

if profit:  # 0.0 er falsy, men gyldig
    print("Har gevinst/tap")
```

**Løsning:** sammenlign eksplisitt
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"Resultat: ${profit:.2f}")
else:
    print("Ingen resultat eller ingen posisjoner")
```

**Feil 3: bruker den til realisert resultat**
```python
# FEIL: get_total_profit() viser bare ÅPNE posisjoner
# Resultat fra lukkede posisjoner er ikke med
profit = await sugar.get_total_profit()
# Dette er bare flytende (urealisert) resultat
```

**Løsning:** bruk historikkmetoder for realisert resultat
```python
# Flytende resultat (åpne posisjoner)
floating = await sugar.get_total_profit()

# Realisert resultat (lukket i dag)
# realized = await sugar.get_profit_today()

print(f"Flytende: ${floating:.2f}")
# print(f"Realisert: ${realized:.2f}")
```

---

## Tips

**Tips 1: beregn resultat i prosent**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"Flytende resultat: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**Tips 2: sammenlign med brukt margin**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"Avkastning på margin: {return_on_margin:+.2f}%")
```

**Tips 3: logg endringer i resultat**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # Logg hvis endringen er >= $1
            print(f"Resultatet endret: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 Se også

- [get_profit_by_symbol](get_profit_by_symbol.md) — resultat for et bestemt symbol
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — samme som get_total_profit
- [get_open_positions](get_open_positions.md) — hent alle posisjoner
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — lukk alle
