## opened_orders_tickets — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové asynchronní metody `opened_orders_tickets()` sledovat **změny stavu obchodního účtu podle identifikátorů (ticket ID)**.

Na rozdíl od `opened_orders()`, která vrací podrobné informace, je tato metoda určena pro **odlehčené monitorování změn**:

* vznik nových pokynů nebo pozic
* uzavření stávajících

Je obzvláště užitečná pro monitorování na pozadí a reaktivní logiku.

---

## Signatura metody

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* metoda je asynchronní a volá se pomocí `await`
* nepřijímá žádné filtrovací parametry
* vrací pouze identifikátory (tickets)
* neobsahuje podrobné informace o pokynech nebo pozicích

---

## 🧩 Příklad kódu — Monitorování změn podle tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Nový ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Uzavřený ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Tento příklad implementuje jednoduchou pozorovací smyčku pro sledování změn obchodního stavu.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Uchování předchozího stavu

```python
previous_tickets = set()
```

* `set` se používá pro rychlé porovnání
* uchovává tickets z předchozí iterace

---

### 2️⃣ Získání aktuálního seznamu tickets

```python
data = await account.opened_orders_tickets()
```

V tomto kroku:

* se provede jedno asynchronní volání
* server vrátí:

  * `opened_orders_tickets`
  * `opened_position_tickets`

Jde o dva nezávislé seznamy číselných identifikátorů.

---

### 3️⃣ Sloučení pokynů a pozic

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Zde:

* se seznamy sloučí
* převedou na `set`
* sestaví se aktuální stav tickets účtu

---

### 4️⃣ Porovnání stavů

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

Používá se standardní logika množinových operací:

* `new` — tickets, které se objevily od posledního dotazu
* `closed` — tickets, které zmizely

---

### 5️⃣ Reakce na změny

```python
for ticket in new:
    print(f"[+] Nový ticket: #{ticket}")
```

Uživatelský kód:

* sám rozhoduje, jak reagovat
* může logovat, aktualizovat UI, spouštět logiku

Metoda API změny neinterpretuje.

---

### 6️⃣ Aktualizace stavu

```python
previous_tickets = current_tickets
```

Aktuální stav se uloží pro další iteraci smyčky.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`opened_orders_tickets()`**:

* vrací pouze identifikátory pokynů a pozic
* neobsahuje ceny, objemy ani zisk
* nesleduje změny v čase

**`monitor_tickets()`**:

* implementuje dotazovací smyčku
* porovnává stavy
* určuje, co se objevilo a co zmizelo
* činí rozhodnutí

---

## Shrnutí

Tento příklad demonstruje vzor **odlehčeného monitorování stavu**:

> **získat identifikátory → porovnat stavy → reagovat na změny**

Metoda `opened_orders_tickets()` poskytuje minimální sadu dat pro sledování změn, zatímco veškerá logika monitorování a interpretace je implementována na straně uživatelského kódu.
