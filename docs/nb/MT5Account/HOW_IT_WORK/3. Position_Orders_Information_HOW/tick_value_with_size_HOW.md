## tick_value_with_size — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du bruker den asynkrone lavnivåmetoden `tick_value_with_size()` til å hente **tick-verdi og tick-størrelse for et instrument** og bruke disse dataene til å **beregne tillatt Stop Loss-avstand** for et gitt maksimalt tap.

Metoden brukes som kilde til instrumentets markedsparametere, mens alle risikoberegninger utføres i brukerkoden.

---

## Metodesignatur

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* metoden er asynkron og kalles med `await`
* tar imot en liste med symboler (selv om bare ett trengs)
* returnerer parametere for tick-verdi og tick-størrelse
* utfører ingen risiko- eller SL-beregninger

---

## 🧩 Kodeeksempel — Beregne Stop Loss-avstand

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Beregn maksimal SL-avstand for gitt maksimalt tap"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbolet {symbol} ble ikke funnet")

    info = data.symbol_tick_size_infos[0]

    # Beregn tillatte pip
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss-beregning for {symbol}:")
    print(f"  Volum: {lots} lot")
    print(f"  Maks. tap: ${max_loss:.2f}")
    print(f"  Gevinst per pip: ${profit_per_pip:.2f}")
    print(f"  Maks. SL-avstand: {max_pips:.1f} pip")

    return max_pips
```

Dette eksempelet viser en komplett beregning av Stop Loss-parametere på brukernivå ut fra markedsdata.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Hente tick-parametere for instrumentet

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

I dette steget:

* utføres én asynkron forespørsel
* serveren returnerer instrumentparametere
* dataene kommer som listen `symbol_tick_size_infos`

Metoden vet ikke hvordan disse verdiene skal brukes.

---

### 2️⃣ Sjekke at symboldata finnes

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbolet {symbol} ble ikke funnet")
```

Dette er beskyttelse på brukernivå:

* sjekker om serveren returnerte data
* stopper beregningen hvis data mangler

---

### 3️⃣ Hente ut symboldata

```python
info = data.symbol_tick_size_infos[0]
```

Hvert element inneholder:

* `TradeTickValue` — verdien av én tick
* tick-størrelse og kontraktsparametere

Brukeren velger hvilke felt som skal brukes.

---

### 4️⃣ Beregne pip-verdi

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Her starter forretningslogikken:

* tick-verdien skaleres
* posisjonsvolumet i lot tas med
* det brukes en antakelse om pip-størrelse

API-et utfører ikke denne beregningen.

---

### 5️⃣ Beregne tillatt Stop Loss-avstand

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

I dette steget:

* maksimalt tillatt tap omregnes til pip
* det legges inn beskyttelse mot divisjon med null

Dette er helt og holdent en beslutning på brukernivå.

---

### 6️⃣ Utskrift og retur av resultat

```python
return max_pips
```

Funksjonen returnerer en allerede tolket verdi, klar til bruk i handelsbeslutninger.

---

## Rollen til lavnivåmetoden

Klar ansvarsgrense:

**`tick_value_with_size()`**:

* returnerer parametere for tick-verdi og tick-størrelse
* kjenner ikke posisjonsvolumet
* kjenner ikke tillatt risiko
* beregner ikke Stop Loss

**Brukerkode**:

* setter volum og risiko
* utfører alle beregninger
* tar handelsbeslutninger

---

## Oppsummering

Dette eksempelet illustrerer et grunnleggende risikomønster:

> **hent markedsparametere → beregn risiko → bestem handelsnivåer**

Metoden `tick_value_with_size()` gir kildedataene, mens all logikk for risikostyring implementeres på brukersiden.
