## order_close — Sådan virker det

---

## 📌 Overblik

Dette eksempel viser, hvordan man bruger lav-niveau-metoden `order_close()` til **faktisk at lukke en allerede åben handelsposition**.

I modsætning til beregnings- og valideringsmetoderne igangsætter `order_close()` en **faktisk handelsoperation**, der:

* ændrer kontoens state
* lukker positionen
* fastlåser det finansielle resultat

Metoden bruges, når en position allerede findes, og dens `ticket` er kendt.

---

## Metodesignatur

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Nøglepunkter:

* metoden er asynkron
* udfører en handelsoperation
* arbejder med et specifikt ticket
* returnerer udførelsesresultatet

---

## 🧩 Kodeeksempel — Lukning af hele positionen

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = luk positionen helt
    slippage=20      # maksimal acceptabel slippage
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Position lukket")
else:
    print(f"[FAILED] Kode: {result.returned_code}")
    print(f"Beskrivelse: {result.returned_code_description}")
```

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Angivelse af positionens ticket

```python
ticket=123456
```

Et ticket identificerer positionen entydigt:

* metoden søger ikke automatisk efter positionen
* tjekker ikke dens eksistens på forhånd
* ansvaret for ticketets korrekthed ligger hos brugeren

Hvis ticketet er forkert — returnerer serveren en fejl.

---

### 2️⃣ Fuld lukning af positionen via `volume = 0`

```python
volume=0
```

Parameterens egenskab:

* `0` betyder **luk positionen helt**
* serveren bestemmer selv det aktuelle positionsvolumen
* der er ikke brug for at kende den faktiske størrelse

Hvis du angiver `volume > 0`, udføres en **delvis lukning**.

---

### 3️⃣ Styring af slippage

```python
slippage=20
```

Denne parameter angiver:

* den maksimale acceptable prisafvigelse
* beskyttelse mod ugunstig udførelse
* en handelsbegrænsning, ikke API-logik

Hvis prisen har bevæget sig ud over det acceptable interval — kan lukningen blive afvist.

---

### 4️⃣ Udførelse af handelsoperationen

```python
result = await account.order_close(request)
```

På dette trin:

* sendes en handelskommando til serveren
* der sker et forsøg på at lukke positionen til markedspris
* kontoens state kan ændre sig

Dette er en **usikker operation** i den forstand, at den påvirker handelsresultatet.

---

### 5️⃣ Tjek af udførelsesresultatet

```python
result.returned_code
```

Returkoden bestemmer operationens udfald:

* `10009` — vellykket udførelse
* enhver anden værdi — afvisning

Derudover returneres en tekstbeskrivelse af årsagen til afvisningen.

At tjekke resultatet er en obligatorisk del af korrekt brug af metoden.

---

## Lav-niveau-metodens rolle

Klar ansvarsgrænse:

**`order_close()`**:

* sender kommandoen til at lukke positionen
* forsøger at udføre den på serveren
* returnerer det tekniske resultat

**Brugerkode**:

* vælger den position, der skal lukkes
* bestemmer lukkevolumenet
* sætter den acceptable slippage
* analyserer resultatet
* træffer yderligere beslutninger

---

## Opsummering

Metoden `order_close()` bruges til **eksplicit og kontrolleret lukning af positioner**.

Korrekt brugsmønster:

> **dan anmodning → send → tjek resultat → handl videre**

Dette er en grundlæggende byggesten til automatiserede handelssystemer, risikostyring og markeds-exit-strategier.
