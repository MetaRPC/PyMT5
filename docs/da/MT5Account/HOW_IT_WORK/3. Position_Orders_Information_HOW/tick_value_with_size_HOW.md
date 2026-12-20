## tick_value_with_size — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel viser, hvordan du bruger den lav-niveau asynkrone metode `tick_value_with_size()` til at få **et instruments tick value og tick size** og bruge disse data til at **beregne den acceptable Stop Loss-afstand** for et givet maksimalt tab.

Metoden bruges som en kilde til instrumentets markedsparametre, mens alle risikoberegninger udføres på brugerkodens side.

---

## Metodesignatur

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige pointer:

* metoden er asynkron og kaldes med `await`
* accepterer en liste af symboler (også selvom kun ét er nødvendigt)
* returnerer tick value- og tick size-parametre
* udfører ingen risiko- eller SL-beregninger

---

## 🧩 Kodeeksempel — Beregning af Stop Loss-afstand

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Beregn maksimal SL-afstand for et givet maksimalt tab"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} ikke fundet")

    info = data.symbol_tick_size_infos[0]

    # Beregn tilladte pips
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss-beregning for {symbol}:")
    print(f"  Volumen: {lots} lots")
    print(f"  Maks. tab: ${max_loss:.2f}")
    print(f"  Profit pr. pip: ${profit_per_pip:.2f}")
    print(f"  Maks. SL-afstand: {max_pips:.1f} pips")

    return max_pips
```

Dette eksempel demonstrerer en komplet beregning af Stop Loss-parametre på brugerniveau baseret på markedsdata.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Hent instrumentets tick-parametre

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

I dette trin:

* udføres én asynkron anmodning
* serveren returnerer instrumentets parametre
* data ankommer som en `symbol_tick_size_infos`-liste

Metoden ved ikke, hvordan disse værdier vil blive brugt.

---

### 2️⃣ Kontrol af, om der findes symboldata

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} ikke fundet")
```

Dette er beskyttelse på brugerniveau:

* kontrollerer, om serveren returnerede data
* stopper beregningen, hvis data mangler

---

### 3️⃣ Udtrækning af symboldata

```python
info = data.symbol_tick_size_infos[0]
```

Hvert element indeholder:

* `TradeTickValue` — værdien af én tick
* tick size og kontraktparametre

Brugeren vælger, hvilke felter der skal bruges.

---

### 4️⃣ Beregning af pip-værdi

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Forretningslogikken begynder her:

* tick value skaleres
* positionsvolumen i lots tages i betragtning
* en antagelse om pip-størrelse anvendes

API'et udfører ikke denne beregning.

---

### 5️⃣ Beregning af acceptabel Stop Loss-afstand

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

I dette trin:

* konverteres det maksimalt acceptable tab til pips
* tilføjes beskyttelse mod division med nul

Dette er fuldstændig en beslutning på brugerniveau.

---

### 6️⃣ Output og returnering af resultat

```python
return max_pips
```

Funktionen returnerer en allerede fortolket værdi, klar til brug i handelsbeslutninger.

---

## Den lav-niveau metodes rolle

Klar ansvarsgrænse:

**`tick_value_with_size()`**:

* returnerer tick value- og size-parametre
* kender ikke positionsvolumen
* kender ikke den acceptable risiko
* beregner ikke Stop Loss

**Brugerkode**:

* fastsætter volumen og risiko
* udfører alle beregninger
* træffer handelsbeslutninger

---

## Opsummering

Dette eksempel illustrerer et grundlæggende risikomønster:

> **hent markedsparametre → beregn risiko → fastlæg handelsniveauer**

Metoden `tick_value_with_size()` leverer kildedata, mens al risikostyringslogik implementeres på brugersiden.
