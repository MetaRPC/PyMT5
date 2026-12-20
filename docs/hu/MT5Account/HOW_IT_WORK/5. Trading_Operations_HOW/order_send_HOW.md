## order_send — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű `order_send()` használatát **kereskedési rendelés tényleges küldésére** a szerverre, eredménykezeléssel és újrapróbálkozási logikával.

Az `order_send()` a teljes kereskedési lánc kulcspontja:

* előtte számítások és ellenőrzések futnak
* utána a számlaállapot változhat

Itt válik a kereskedési döntés cselekvéssé.

---

## Metódus szignatúra

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Fontos:

* a metódus aszinkron
* valós kereskedési műveletet hajt végre
* rendelést küld a szervernek
* visszaadja a végrehajtás eredményét

---

## 🧩 Kódpélda — rendelés újrapróbálkozással

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order with retry",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Order executed on attempt {attempt}")
        print(f"Deal: #{result.deal}, Price: {result.price}")
        break
    else:
        print(f"[FAILED] Code: {result.returned_code}")
        print(f"Reason: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Kereskedési kérés összeállítása

```python
request = OrderSendRequest(...)
```

Ebben a szakaszban:

* teljes kereskedési rendelés készül
* minden kötelező paraméter megvan
* a kérés teljes mértékben leírja a jövőbeli ügyletet

Ez ugyanaz az objektum, mint valódi kereskedésnél.

---

### 2️⃣ Rendelés küldése a szervernek

```python
result = await account.order_send(request)
```

Minden hívásnál:

* a kérés a kereskedési szerverre megy
* a szerver megpróbálja végrehajtani
* visszajön a végrehajtás eredménye

Fontos: a kivétel hiánya **nem jelenti a sikert**.

---

### 3️⃣ Végrehajtási eredmény ellenőrzése

```python
result.returned_code
```

A visszatérési kód határozza meg a kimenetelt:

* `10009` — sikeres végrehajtás
* bármilyen más érték — elutasítás

Továbbá a szerver adja:

* deal szám (`deal`)
* végrehajtási ár (`price`)
* elutasítás okának szöveges leírása

---

### 4️⃣ Újrapróbálkozási logika

```python
for attempt in range(...)
```

Az újrapróbálkozás **teljes egészében felhasználói kódban** van:

* az API nem próbálkozik automatikusan
* te döntöd el, hányszor
* szünet van a próbálkozások között

Így alkalmazkodhatsz a változó piaci feltételekhez.

---

### 5️⃣ Ciklus befejezése

A ciklus akkor áll meg, ha:

* sikerült a rendelés
* vagy elfogytak a próbálkozások

Mindkét esetben a felhasználói kód pontosan tudja a kimenetelt.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`order_send()`**:

* elküldi a kereskedési rendelést
* megpróbálja végrehajtani a szerveren
* technikai eredményt ad vissza
* nem garantál sikert
* nem próbálkozik újra

**Felhasználói kód**:

* összeállítja a kereskedési döntést
* meghatározza az újrapróbálkozási stratégiát
* elemzi az eredményt
* kezeli az ismételt küldés kockázatát

---

## Összefoglalás

Az `order_send()` a kereskedési lánc utolsó lépése:

> **számítás → validáció → küldés → eredmény**

A helyes használat mindig jelenti:

* a `returned_code` ellenőrzését
* az elutasítások kezelését
* az újrapróbálkozások tudatos kezelését

Így a kereskedési rendszerek robusztusak és kiszámíthatók valós piaci körülmények között.