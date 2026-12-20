## order_close — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű `order_close()` használatát **már nyitott kereskedési pozíció tényleges lezárására**.

Ellentétben a számítási és validációs metódusokkal, az `order_close()` **valós kereskedési műveletet** indít, amely:

* megváltoztatja a számlaállapotot
* lezárja a pozíciót
* rögzíti a pénzügyi eredményt

Akkor használod, amikor a pozíció már létezik és ismert a `ticket`je.

---

## Metódus szignatúra

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Fontos:

* a metódus aszinkron
* kereskedési műveletet hajt végre
* konkrét tickettel dolgozik
* visszaadja a végrehajtás eredményét

---

## 🧩 Kódpélda — teljes pozíció lezárása

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = close position completely
    slippage=20      # maximum acceptable slippage
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Position closed")
else:
    print(f"[FAILED] Code: {result.returned_code}")
    print(f"Description: {result.returned_code_description}")
```

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Pozíció ticket megadása

```python
ticket=123456
```

A ticket egyértelműen azonosítja a pozíciót:

* a metódus nem keresi automatikusan a pozíciót
* nem ellenőrzi előre a létezését
* a ticket helyességéért a felhasználó felel

Hibás ticket esetén a szerver hibát ad.

---

### 2️⃣ Teljes lezárás `volume = 0`-val

```python
volume=0
```

A paraméter jelentése:

* `0` — **teljes pozíció lezárása**
* a szerver maga határozza meg az aktuális volumet
* nem kell ismerni a tényleges méretet

Ha `volume > 0`, **részleges zárás** történik.

---

### 3️⃣ Slippage ellenőrzés

```python
slippage=20
```

Ez a paraméter:

* maximális elfogadható áreltérést ad meg
* védelem kedvezőtlen végrehajtás ellen
* kereskedési korlát, nem API logika

Ha az ár túllépi a megengedett tartományt — a zárás elutasítható.

---

### 4️⃣ Kereskedési művelet végrehajtása

```python
result = await account.order_close(request)
```

Ebben a szakaszban:

* kereskedési parancs megy a szervernek
* piaci zárásra törekszik
* a számlaállapot változhat

Ez **nem biztonságos művelet** abban az értelemben, hogy befolyásolja a kereskedési eredményt.

---

### 5️⃣ Végrehajtási eredmény ellenőrzése

```python
result.returned_code
```

A visszatérési kód határozza meg a kimenetelt:

* `10009` — sikeres végrehajtás
* bármilyen más érték — elutasítás

Továbbá szöveges leírás jön az elutasítás okáról.

Az eredmény ellenőrzése kötelező a helyes használathoz.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`order_close()`**:

* pozíciózárási parancsot küld
* megpróbálja végrehajtani a szerveren
* technikai eredményt ad vissza

**Felhasználói kód**:

* kiválasztja a zárni kívánt pozíciót
* meghatározza a zárási volumet
* beállítja az elfogadható slippage-et
* elemzi az eredményt
* további döntéseket hoz

---

## Összefoglalás

Az `order_close()` **explicit és kontrollált pozíciózárásra** szolgál.

Helyes minta:

> **kérés összeállítása → küldés → eredmény ellenőrzése → további lépés**

Alapépítőelem automatizált kereskedési rendszerekhez, kockázatkezeléshez és piaci kilépési stratégiákhoz.