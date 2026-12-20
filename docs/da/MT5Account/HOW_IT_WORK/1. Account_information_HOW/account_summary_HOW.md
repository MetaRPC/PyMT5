## account_summary — Sådan virker det

---

## 📌 Overblik

Dette eksempel demonstrerer, hvordan man henter en **oversigt over en handelskonto** ved hjælp af den lav-niveau asynkrone metode `account_summary()`.

I modsætning til `account_info_*`-metoderne, der returnerer én specifik værdi, bruges `account_summary()`, når man har brug for **flere relaterede konto-parametre på én gang**.

Metoden udfører **én anmodning** og returnerer et objekt med forudindsamlede data om kontoens tilstand.

---

## Metodesignatur

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Vigtige punkter:

* Metoden er asynkron og skal kaldes med `await`
* Parametrene `deadline` og `cancellation_event` styrer udførelsestiden
* Metoden tager ikke imod `property_id`, fordi den returnerer **et sæt af værdier**, ikke et enkelt felt

---

## 🧩 Kodeeksempel — Vurdering af handelsrisiko

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Beregn risikofaktorer
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Risikoscore
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Tjek aktuelle tab
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Risikovurdering: {risk}")
    print(f"  Gearing: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Egenkapital: ${equity:.2f}")

    return risk
```

I dette eksempel bruges `account_summary()` til at hente kontoens aktuelle tilstand og efterfølgende vurdere handelsrisikoens niveau.

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Hentning af oversigtsdata for kontoen

```python
summary = await account.account_summary()
```

I dette trin udføres ét asynkront kald.

* Metoden anmoder om hele kontoens tilstand
* Resultatet er et `summary`-objekt
* Ingen gentagne API-kald er nødvendige for at læse de enkelte felter

Efter denne linje er alle nødvendige data allerede tilgængelige lokalt.

---

### 2️⃣ Udtrækning af værdier fra oversigten

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Ingen serverkommunikation sker her.

* `summary` er et almindeligt Python-objekt
* Værdierne er tilgængelige som attributter
* Læsning af felter er en lokal operation

Hver linje udtrækker blot den nødvendige parameter fra det allerede hentede snapshot af kontoens tilstand.

---

### 3️⃣ Indledende risikovurdering ud fra gearing

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

Applikationslogikken for risikovurdering begynder.

* Kun gearingsværdien bruges
* Tærskelværdier defineres
* Et grundlæggende risikoniveau vælges

Disse tærskler er en del af brugerlogikken og er ikke relateret til API'ets funktion.

---

### 4️⃣ Yderligere tjek for aktuelle tab

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

Et andet tjek supplerer den indledende vurdering.

* Den aktuelle egenkapital sammenlignes med saldoen
* Hvis tabene overstiger den angivne tærskel, hæves risikoen

Her bruges almindelig aritmetisk sammenligning uden nogen særlige regler.

---

### 5️⃣ Output og returnering af resultat

```python
print(f"Risikovurdering: {risk}")
...
return risk
```

Til sidst i funktionen:

* Den endelige risikovurdering udskrives
* En strengværdi for risikoniveauet returneres

Hvad der derefter skal gøres med dette resultat, er op til den kaldende kode.

---

## Opsummering

I dette eksempel bruges `account_summary()` som kilde til et **snapshot af kontoens tilstand**.

Ét API-kald returnerer et sæt af relaterede parametre, hvorefter al analyse- og beslutningslogik udføres lokalt, uden yderligere serveranmodninger.
