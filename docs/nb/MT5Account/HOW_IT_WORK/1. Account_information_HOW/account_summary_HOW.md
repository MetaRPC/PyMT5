## account_summary — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser hvordan du henter et **sammendrag av handelskontoen** med den asynkrone lavnivåmetoden `account_summary()`.

I motsetning til `account_info_*`-metodene, som returnerer én bestemt verdi, brukes `account_summary()` når du trenger **flere relaterte kontoparametere samtidig**.

Metoden utfører **én forespørsel** og returnerer et objekt med forhåndsinnsamlede data om kontotilstanden.

---

## Metodesignatur

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktige punkter:

* Metoden er asynkron og må kalles med `await`
* Parametrene `deadline` og `cancellation_event` styrer kjøretiden
* Metoden tar ikke imot `property_id` fordi den returnerer **et sett med verdier**, ikke ett enkelt felt

---

## 🧩 Kodeeksempel — Vurdere handelsrisiko

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Beregn risikofaktorer
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Risikopoeng
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Sjekk gjeldende tap
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risikovurdering: {risk}")
    print(f"  Leverage: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Egenkapital: ${equity:.2f}")

    return risk
```

I dette eksempelet brukes `account_summary()` til å hente gjeldende kontotilstand og deretter vurdere nivået på handelsrisikoen.

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Hente sammendragsdata for kontoen

```python
summary = await account.account_summary()
```

I dette steget utføres ett asynkront kall.

* Metoden ber om hele kontotilstanden
* Resultatet er et `summary`-objekt
* Det trengs ingen gjentatte API-kall for å lese enkeltfelt

Etter denne linjen er alle nødvendige data allerede tilgjengelige lokalt.

---

### 2️⃣ Hente ut verdier fra sammendraget

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Her skjer ingen kommunikasjon med serveren.

* `summary` er et vanlig Python-objekt
* Verdiene er tilgjengelige som attributter
* Å lese felt er en lokal operasjon

Hver linje henter bare den nødvendige parameteren fra det allerede hentede øyeblikksbildet av kontotilstanden.

---

### 3️⃣ Innledende risikovurdering etter leverage

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Applikasjonslogikken for risikovurdering starter.

* Bare leverage-verdien brukes
* Terskelverdier er definert
* Et grunnleggende risikonivå velges

Disse tersklene er en del av brukerlogikken og har ingenting med API-ets virkemåte å gjøre.

---

### 4️⃣ Ekstra sjekk av gjeldende tap

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

En ny sjekk utfyller den innledende vurderingen.

* Gjeldende egenkapital sammenlignes med saldo
* Hvis tapene overstiger den angitte terskelen, heves risikoen

Her brukes vanlig aritmetisk sammenligning uten spesielle regler.

---

### 5️⃣ Utskrift og retur av resultat

```python
print(f"Risikovurdering: {risk}")
...
return risk
```

På slutten av funksjonen:

* Den endelige risikovurderingen skrives ut
* En strengverdi for risikonivået returneres

Hva som skal gjøres med dette resultatet videre, er opp til den kallende koden.

---

## Oppsummering

I dette eksempelet brukes `account_summary()` som kilde til et **øyeblikksbilde av kontotilstanden**.

Ett API-kall returnerer et sett med relaterte parametere, og deretter kjører all analyse- og beslutningslogikk lokalt, uten ekstra serverforespørsler.
