## order_close — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur man använder lågnivåmetoden `order_close()` för att **faktiskt stänga en redan öppen handelsposition**.

Till skillnad från metoder för beräkning och validering inleder `order_close()` en **verklig handelsoperation** som:

* ändrar kontots tillstånd
* stänger positionen
* låser in det finansiella resultatet

Metoden används när en position redan finns och dess `ticket` är känd.

---

## Metodsignatur

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Viktiga punkter:

* metoden är asynkron
* utför en handelsoperation
* arbetar med en specifik ticket
* returnerar utföranderesultatet

---

## 🧩 Kodexempel — Stänga hela positionen

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = stäng positionen helt
    slippage=20      # högsta acceptabla slippage
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Position stängd")
else:
    print(f"[FAILED] Code: {result.returned_code}")
    print(f"Beskrivning: {result.returned_code_description}")
```

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Ange positionens ticket

```python
ticket=123456
```

Ticketen identifierar positionen entydigt:

* metoden söker inte efter positionen automatiskt
* kontrollerar inte i förväg att den existerar
* ansvaret för att ticketen är korrekt ligger hos användaren

Om ticketen är felaktig returnerar servern ett error.

---

### 2️⃣ Full stängning av positionen via `volume = 0`

```python
volume=0
```

Parameterns funktion:

* `0` innebär **stäng positionen helt**
* servern avgör själv den aktuella positionsvolymen
* ingen anledning att känna till den verkliga storleken

Om du anger `volume > 0` utförs en **partiell stängning**.

---

### 3️⃣ Kontroll av slippage

```python
slippage=20
```

Denna parameter anger:

* den högsta acceptabla prisavvikelsen
* skydd mot ogynnsamt utförande
* en handelsbegränsning, inte API-logik

Om priset rörde sig bortom det acceptabla intervallet kan stängningen avvisas.

---

### 4️⃣ Utföra handelsoperationen

```python
result = await account.order_close(request)
```

I detta stadium:

* skickas ett handelskommando till servern
* görs ett försök att stänga positionen till marknadspris
* kontots tillstånd kan ändras

Detta är en **osäker operation** i den meningen att den påverkar handelsresultatet.

---

### 5️⃣ Kontrollera utföranderesultatet

```python
result.returned_code
```

Returkoden avgör operationens utfall:

* `10009` — lyckat utförande
* vilket annat värde som helst — avvisande

Dessutom returneras en textbeskrivning av orsaken till avvisandet.

Att kontrollera resultatet är en obligatorisk del av korrekt användning av metoden.

---

## Lågnivåmetodens roll

Tydlig ansvarsfördelning:

**`order_close()`**:

* skickar kommandot att stänga positionen
* försöker utföra det på servern
* returnerar det tekniska resultatet

**Användarkoden**:

* väljer vilken position som ska stängas
* bestämmer stängningsvolymen
* anger acceptabel slippage
* analyserar resultatet
* fattar vidare beslut

---

## Sammanfattning

Metoden `order_close()` används för **uttrycklig och kontrollerad stängning av positioner**.

Korrekt användningsmönster:

> **skapa begäran → skicka → kontrollera resultatet → agera vidare**

Detta är en grundläggande byggsten för automatiserade handelssystem, riskhantering och strategier för att gå ur marknaden.
