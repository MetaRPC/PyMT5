## account_info_integer — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja, hogyan kérhetsz le **egész számú számlatulajdonságokat** az alacsony szintű aszinkron `account_info_integer()` metódussal.

A metódus olyan értékekhez használatos, amelyek MetaTraderben egészként jelennek meg: engedélyezett-e a kereskedés, tőkeáttétel mértéke, számla login, kereskedési mód és egyéb flag-ek vagy paraméterek.

Az `account_info_double()`-től eltérően ez a metódus mindig **egész számot (`int`)** ad vissza.

---

## Metódus szignatúra

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Fontos:**

* A metódus aszinkron, `await`-tel hívandó.
* A `property_id` határozza meg, **melyik egész tulajdonságot** kéred.
* A `deadline` és `cancellation_event` a hívás időzítését szabályozza.
* Az eredmény sima Python `int`.

---

## 🧩 Kódpélda — számla előzetes validálása kereskedés előtt

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Ellenőrzés: engedélyezett-e a kereskedés a számlán
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Trading is disabled on this account")
        return False

    # Ellenőrzés: helyesen van-e beállítva a tőkeáttétel
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Invalid leverage setting")
        return False

    print(f"[OK] Account ready to trade (Leverage: 1:{leverage})")
    return True
```

Ebben a példában az `account_info_integer()` **flag-ek és paraméterek** forrása a számla kereskedésre való alapvető ellenőrzéséhez.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Kereskedési engedély ellenőrzése

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Itt egy egész számú számlatulajdonságot kérsz — egy flag-et, amely jelzi, engedélyezett-e a kereskedés.

* a metódus aszinkron hívást végez
* a visszatérési érték egész szám (`int`)

Gyakorlatban ezt az értéket logikai flag-ként használod:

* `0` — kereskedés tiltva
* nem nulla — kereskedés engedélyezve

A metódus **nem értelmezi** ezt az értéket — csak számot ad vissza.

---

### 2️⃣ Az érték használata az alkalmazáslogikában

```python
if not trade_allowed:
    print("[ERROR] Trading is disabled on this account")
    return False
```

Itt kezdődik a felhasználói logika:

* az `account_info_integer()` által visszaadott érték kerül feltételbe
* ha a kereskedés tiltva van, a függvény leáll

Ez a döntés teljes mértékben **kívül esik az alacsony szintű API felelősségén**.

---

### 3️⃣ Tőkeáttétel ellenőrzése

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Itt a metódust másodjára hívod, más `property_id`-vel.

Fontos:

* minden hívás **pontosan egy** tulajdonságot kér
* a metódus nem cache-el értékeket
* minden érték külön kerül lekérésre

---

### 4️⃣ Az ellenőrzés alkalmazása

```python
if leverage < 1:
    print("[ERROR] Invalid leverage setting")
    return False
```

A kapott érték közvetlenül használatos:

* összevetés a várt küszöbbel
* helytelen érték esetén megszakítás

Mint az előző esetben:

* a metódus nem tudja, melyik tőkeáttétel elfogadható
* az érték értelmezése a hívó kód felelőssége

---

## Összefoglalás

Ebben a példában az `account_info_integer()` egyszerű forrása az egész számú számlaparamétereknek.

A metódust többször hívod különböző `property_id`-vel, és minden döntési logika a visszaadott értékekre épül.

Ez lehetővé teszi:

* az adatlekérés és értelmezés szétválasztását
* az alacsony szintű API újrafelhasználását különböző stratégiákban
* a kereskedési logika viselkedésének explicit vezérlését