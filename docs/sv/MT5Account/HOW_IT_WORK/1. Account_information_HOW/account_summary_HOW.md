## account_summary — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du hämtar en **sammanfattning av ett trading-konto** med den asynkrona lågnivåmetoden `account_summary()`.

Till skillnad från `account_info_*`-metoderna som returnerar ett specifikt värde, används `account_summary()` när du behöver **flera relaterade kontoparametrar samtidigt**.

Metoden utför **en begäran** och returnerar ett objekt med förinsamlad data om kontots tillstånd.

---

## Metodsignatur

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* Metoden är asynkron och måste anropas med `await`
* Parametrarna `deadline` och `cancellation_event` styr exekveringstiden
* Metoden tar inte emot `property_id` eftersom den returnerar **en uppsättning värden**, inte ett enda fält

---

## 🧩 Kodexempel — Bedöma trading-risk

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Beräkna riskfaktorer
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Riskpoäng
    if leverage > 200:
        risk = "HÖG"
    elif leverage > 100:
        risk = "MEDEL"
    else:
        risk = "LÅG"

    # Kontrollera aktuella förluster
    if equity < balance * 0.9:
        risk = "HÖG"

    print(f"Riskbedömning: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

I detta exempel används `account_summary()` för att hämta kontots aktuella tillstånd och därefter bedöma trading-risknivån.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Hämta sammanfattningsdata för kontot

```python
summary = await account.account_summary()
```

I detta steg utförs ett asynkront anrop.

* Metoden begär hela kontots tillstånd
* Resultatet är ett `summary`-objekt
* Inga upprepade API-anrop krävs för att läsa enskilda fält

Efter denna rad är all nödvändig data redan tillgänglig lokalt.

---

### 2️⃣ Extrahera värden från sammanfattningen

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Ingen kommunikation med servern sker här.

* `summary` är ett vanligt Python-objekt
* Värdena är tillgängliga som attribut
* Att läsa fält är en lokal operation

Varje rad extraherar helt enkelt den parameter som behövs från den redan hämtade ögonblicksbilden av kontots tillstånd.

---

### 3️⃣ Inledande riskbedömning utifrån hävstång

```python
if leverage > 200:
    risk = "HÖG"
elif leverage > 100:
    risk = "MEDEL"
else:
    risk = "LÅG"
```

Applikationslogiken för riskbedömning börjar.

* Endast hävstångsvärdet används
* Tröskelvärden definieras
* En grundläggande risknivå väljs

Dessa tröskelvärden är en del av användarlogiken och är inte relaterade till hur API:et fungerar.

---

### 4️⃣ Ytterligare kontroll av aktuella förluster

```python
if equity < balance * 0.9:
    risk = "HÖG"
```

En andra kontroll kompletterar den inledande bedömningen.

* Aktuell equity jämförs med saldo
* Om förlusterna överskrider det angivna tröskelvärdet höjs risken

Här används en vanlig aritmetisk jämförelse utan några särskilda regler.

---

### 5️⃣ Utskrift och returnering av resultat

```python
print(f"Riskbedömning: {risk}")
...
return risk
```

I slutet av funktionen:

* Den slutliga riskbedömningen skrivs ut
* Ett strängvärde för risknivån returneras

Vad som ska göras med detta resultat därefter är upp till den anropande koden.

---

## Sammanfattning

I detta exempel används `account_summary()` som en källa för en **ögonblicksbild av kontots tillstånd**.

Ett API-anrop returnerar en uppsättning relaterade parametrar, varefter all analys och beslutslogik körs lokalt, utan ytterligare serverbegäranden.
