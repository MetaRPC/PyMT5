## account_info_double — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja, hogyan kérhetsz le **egy konkrét numerikus számlatulajdonságot** az alacsony szintű aszinkron `account_info_double()` metódussal.

A metódus **pontosan egy** lebegőpontos számként tárolt számlaértéket kér (pl. egyenleg, equity, margin szint).

**Egy** kérést indít, és **egy** `float` típusú értéket ad vissza.

Nem végez aggregálást, validálást vagy kereskedési logikát.

Egyszerűen:

> A metódus azt kéri: *„add meg ezt a numerikus számlatulajdonságot”*,
> és az eredményt sima Python `float`-ként adja vissza.

---

## Metódus szignatúra

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Fontos:**

* A metódus **aszinkron**, `await`-tel kell hívni.
* A `property_id` határozza meg, **melyik számlatulajdonságot** kéred.
* A `deadline` és `cancellation_event` a **hívás időzítését** szabályozza.
* A visszatérési érték sima Python **`float`**.

---

## 🧩 Kódpélda — margin szint ellenőrzése kereskedés előtt

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Margin Level: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% is below minimum {min_level:.2f}%"
        )

    return True
```

Ebben a példában az `account_info_double()` egyszerű **biztonsági ellenőrzés** építőeleme kereskedés nyitása előtt.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Metódushívás

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Ez a sor **egy** numerikus számlatulajdonságot kér.

* Az `ACCOUNT_MARGIN_LEVEL` határozza meg, **melyik értéket** kapod
* a metódus aszinkron módon vár a terminál válaszára
* siker esetén `float` érkezik vissza

Ebben a lépésben:

* nincs validálás
* nincs értelmezés
* a szám pontosan úgy jön vissza, ahogy a terminál adja

---

### 2️⃣ A visszatérési érték használata

```python
print(f"Margin Level: {margin_level:.2f}%")
```

A visszatérési érték **sima Python szám**.

* nincs protobuf objektum
* nincs beágyazott struktúra
* nincs extra adatfeldolgozás

Az érték azonnal használható számításokban, naplózásban vagy feltételekben.

---

### 3️⃣ Üzleti logika alkalmazása

```python
if margin_level < min_level:
    raise ValueError(...)
```

A numerikus érték után kezdődik a **saját alkalmazáslogika**.

Ebben a példában:

* `margin_level` az `account_info_double()` által visszaadott érték
* `min_level` a stratégia vagy kockázatkezelés által meghatározott küszöb

A kód két számot hasonlít össze és dönt:

* ha a margin szint a megengedett alatt van — megszakítja a végrehajtást
* ha a feltétel teljesül — a függvény sikeresen befejeződik

Fontos a felelősség határa:

* az `account_info_double()` **csak számot ad vissza**
* az összehasonlítás, értelmezés és reakció **nem része az API-nak**

Így használhatók az alacsony szintű metódusok — adatforrásként, amire a saját stratégia logikád épül.

---

## Mit csinál ez a metódus

* **Egy** numerikus számlatulajdonságot kér
* **Egy** aszinkron hívást végez
* **Egy** `float` típusú értéket ad vissza

Tipikus használat:

* egyenleg ellenőrzése
* equity monitorozása
* margin és szabad margin figyelése
* kockázatkezelési feltételek

---

## Összefoglalás

* Az `account_info_double()` **alacsony szintű getter** numerikus számlatulajdonságokhoz.
* Hívásonként **pontosan egy** tulajdonságot kér le.
* **Tiszta Python `float`-ot** ad vissza, azonnal használható formában.
* Minden döntési logika a hívó kód oldalán marad.