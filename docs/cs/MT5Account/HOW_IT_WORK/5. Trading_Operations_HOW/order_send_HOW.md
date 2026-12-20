## order_send — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak pomocí nízkoúrovňové metody `order_send()` **skutečně odeslat obchodní pokyn** na server s obsluhou výsledku a logikou opakování.

Metoda `order_send()` je klíčovým bodem celého obchodního řetězce:

* výpočty a kontroly se provádějí před ní
* stav účtu se po ní může změnit

Právě zde se obchodní rozhodnutí mění v akci.

---

## Signatura metody

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Klíčové body:

* metoda je asynchronní
* provádí reálnou obchodní operaci
* odesílá pokyn na server
* vrací výsledek provedení

---

## 🧩 Příklad kódu — Pokyn s logikou opakování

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
        print(f"[SUCCESS] Pokyn proveden na pokus {attempt}")
        print(f"Deal: #{result.deal}, Cena: {result.price}")
        break
    else:
        print(f"[FAILED] Kód: {result.returned_code}")
        print(f"Důvod: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Sestavení obchodního požadavku

```python
request = OrderSendRequest(...)
```

V této fázi:

* se sestaví kompletní obchodní pokyn
* se zadají všechny požadované parametry
* požadavek plně popisuje budoucí obchod

Jde o tentýž objekt, který se používá při skutečném obchodování.

---

### 2️⃣ Odeslání pokynu na server

```python
result = await account.order_send(request)
```

Při každém volání:

* se požadavek odešle na obchodní server
* server se pokusí pokyn provést
* vrátí se výsledek provedení

Důležité: absence výjimky **neznamená úspěch**.

---

### 3️⃣ Kontrola výsledku provedení

```python
result.returned_code
```

Návratový kód určuje výsledek operace:

* `10009` — pokyn úspěšně proveden
* jakákoli jiná hodnota — zamítnutí

Dodatečně server vrací:

* číslo obchodu (`deal`)
* cenu provedení (`price`)
* textový popis důvodu zamítnutí

---

### 4️⃣ Logika opakování

```python
for attempt in range(...)
```

Logika opakování je implementována **výhradně v uživatelském kódu**:

* API neopakuje automaticky
* uživatel rozhoduje, kolikrát se pokusit
* mezi pokusy se udržuje pauza

To umožňuje přizpůsobení měnícím se tržním podmínkám.

---

### 5️⃣ Ukončení smyčky

Smyčka se ukončí:

* při úspěšném provedení pokynu
* nebo po vyčerpání všech pokusů

V obou případech uživatelský kód přesně zná výsledek operace.

---

## Role nízkoúrovňové metody

Jasná hranice odpovědnosti:

**`order_send()`**:

* odesílá obchodní pokyn
* pokouší se jej provést na serveru
* vrací technický výsledek
* nezaručuje úspěch
* neopakuje pokusy

**Uživatelský kód**:

* formuluje obchodní rozhodnutí
* definuje strategii opakování
* analyzuje výsledek
* řídí riziko opakovaných odeslání

---

## Shrnutí

Metoda `order_send()` je posledním krokem obchodního řetězce:

> **výpočet → validace → odeslání → výsledek**

Správné použití vždy znamená:

* kontrolu `returned_code`
* obsluhu zamítnutí
* vědomé řízení opakovaných pokusů

Tento přístup činí obchodní systémy robustními a předvídatelnými v reálných tržních podmínkách.
