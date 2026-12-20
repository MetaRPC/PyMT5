## order_check — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű `order_check()` használatát a **kereskedési kérés végrehajthatóságának ellenőrzésére** a tényleges szerverre küldés előtt.

A metódus a *pre-trade validáció* szakaszában használatos, és egy kulcsfontosságú kérdésre válaszol:

> „Elfogadná-e a szerver ilyen ügyletet most, a jelenlegi feltételek mellett?”

Fontos: az `order_check()` **nem nyit ügyletet** és **nem változtat számlaállapotot**. Kizárólag ellenőrzésre szolgál.

---

## Metódus szignatúra

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Fontos:

* a metódus aszinkron
* majdnem teljes kereskedési kérést fogad
* szerver oldali validációt végez
* nem hoz létre rendelést és nem foglal le forrást

---

## 🧩 Kódpélda — több volumen ellenőrzése

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Checking volumes for EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Lehetséges volumenek bejárása

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Itt a felhasználói kód:

* megadja a lehetséges pozícióméreteket
* előre nem tudja, melyik elfogadható
* az `order_check()`-et ellenőrző eszközként használja

---

### 2️⃣ Kereskedési kérés összeállítása

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Fontos:

* a kérés szerkezete megegyezik egy valós rendeléssel
* minden kritikus paraméter be van állítva
* ez *tervezett*, nem tényleges ügylet

---

### 3️⃣ Szerver oldali rendelés-validáció

```python
result = await account.order_check(request)
```

Ebben a szakaszban a szerver ellenőrzi:

* paraméterek helyességét
* fedezet elegendőségét
* bróker kereskedési korlátait
* aktuális piaci feltételeket
* végrehajtási lehetőséget (filling, deviation)

A számlaállapot nem változik.

---

### 4️⃣ Validációs eredmény elemzése

```python
result.mql_trade_check_result.returned_code
```

Értelmezés:

* `0` — a rendelés végrehajtható
* nem nulla — elutasítás

Továbbá visszajön:

* kiszámolt margin
* szabad margin az ügylet után
* szöveges komment az elutasítás okáról

---

### 5️⃣ Elfogadható volumentartomány meghatározása

A volumenek bejárásával a felhasználói kód:

* megtalálja a maximális elfogadható volumet
* látja, hol kezdődik az elutasítás
* pontos okot kap a korlátra

Ez az utolsó biztonságos lépés a tényleges kereskedés előtt.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`order_check()`**:

* validálja a kereskedési kérést a szerveren
* technikai validációs eredményt ad vissza
* nem hoz kereskedési döntést

**Felhasználói kód**:

* összeállítja a kereskedési paramétereket
* bejárja a volumeneket
* értelmezi az eredményt
* eldönti, küldi-e a rendelést

---

## Összefoglalás

Ez a példa az utolsó biztonságos lépést mutatja kereskedés előtt:

> **végrehajthatóság ellenőrzése → eredmény elemzése → döntés**

Az `order_check()` szigorú pre-trade validációra készült, és **az `order_send()` előtt** használd, különösen dinamikus volumenválasztásnál és automatizált kereskedésnél.