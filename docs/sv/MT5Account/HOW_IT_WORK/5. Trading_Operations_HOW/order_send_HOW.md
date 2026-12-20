## order_send — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur man använder lågnivåmetoden `order_send()` för att **faktiskt skicka en handelsorder** till servern med hantering av resultat och logik för nya försök.

Metoden `order_send()` är den centrala punkten i hela handelskedjan:

* beräkningar och kontroller utförs före den
* kontots tillstånd kan ändras efter den

Det är här som handelsbeslutet blir till handling.

---

## Metodsignatur

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Viktiga punkter:

* metoden är asynkron
* utför en verklig handelsoperation
* skickar ordern till servern
* returnerar utföranderesultatet

---

## 🧩 Kodexempel — Order med logik för nya försök

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order med återförsök",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[FÖRSÖK {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Order utförd vid försök {attempt}")
        print(f"Affär: #{result.deal}, Pris: {result.price}")
        break
    else:
        print(f"[FAILED] Code: {result.returned_code}")
        print(f"Orsak: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Skapa handelsbegäran

```python
request = OrderSendRequest(...)
```

I detta stadium:

* skapas en komplett handelsorder
* anges alla nödvändiga parametrar
* beskriver begäran fullständigt den framtida affären

Detta är samma objekt som används vid verklig handel.

---

### 2️⃣ Skicka ordern till servern

```python
result = await account.order_send(request)
```

Vid varje anrop:

* skickas begäran till handelsservern
* försöker servern utföra ordern
* returneras utföranderesultatet

Viktigt: frånvaron av ett exception **innebär inte att det lyckades**.

---

### 3️⃣ Kontrollera utföranderesultatet

```python
result.returned_code
```

Returkoden avgör operationens utfall:

* `10009` — ordern utfördes framgångsrikt
* vilket annat värde som helst — avvisande

Dessutom returnerar servern:

* affärsnummer (`deal`)
* utförandepris (`price`)
* textbeskrivning av orsaken till avvisandet

---

### 4️⃣ Logik för nya försök

```python
for attempt in range(...)
```

Logiken för nya försök implementeras **helt och hållet i användarkoden**:

* API:et gör inga automatiska nya försök
* användaren avgör hur många gånger det ska försökas
* en paus hålls mellan försöken

Detta gör det möjligt att anpassa sig till föränderliga marknadsvillkor.

---

### 5️⃣ Slutförande av loopen

Loopen avslutas:

* vid ett lyckat utförande av ordern
* eller efter att alla försök är uttömda

I båda fallen vet användarkoden exakt operationens utfall.

---

## Lågnivåmetodens roll

Tydlig ansvarsfördelning:

**`order_send()`**:

* skickar handelsordern
* försöker utföra den på servern
* returnerar det tekniska resultatet
* garanterar ingen framgång
* gör inga nya försök

**Användarkoden**:

* formar handelsbeslutet
* definierar strategin för nya försök
* analyserar resultatet
* hanterar risken med upprepade insändningar

---

## Sammanfattning

Metoden `order_send()` är det sista steget i handelskedjan:

> **beräkning → validering → insändning → resultat**

Korrekt användning innebär alltid:

* att kontrollera `returned_code`
* att hantera avvisanden
* medveten hantering av nya försök

Detta tillvägagångssätt gör handelssystem robusta och förutsägbara under verkliga marknadsförhållanden.
