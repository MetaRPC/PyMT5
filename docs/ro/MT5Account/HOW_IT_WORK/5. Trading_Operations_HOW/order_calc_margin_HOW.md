## order_calc_margin — Cum funcționează

---

## 📌 Prezentare generală

Exemplul folosește metoda de nivel jos `order_calc_margin()` pentru a afla **ce volume se încadrează într-un plafon de marjă exprimat ca procent din sold**.

Calculul este orientativ și nu generează o operațiune de tranzacționare.

Întrebarea la care răspunde exemplul:

> Ce volum poate fi deschis fără a depăși plafonul de marjă ales?

---

## Semnătura metodei

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Caracteristici:

* metoda este asincronă
* nu deschide poziții
* nu blochează fonduri
* nu modifică starea contului
* returnează marja calculată

---

## 🧩 Exemplu de cod — Alegerea volumului după plafonul de marjă

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Compară marja necesară cu plafonul procentual ales."""

    # Citește datele sintetice ale contului
    summary = await account.account_summary()

    # Exprimă plafonul de marjă în moneda contului
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Estimarea volumului pentru {symbol}:")
    print(f"  Soldul contului: ${summary.account_balance:,.2f}")
    print(f"  Plafon de marjă: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Verifică mai multe volume posibile
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volum':<10} {'Marjă':<15} {'% din sold':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # Preț ipotetic folosit la calcul
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[DEPĂȘIT]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Explicație pas cu pas

---

### 1️⃣ Citirea soldului contului

```python
summary = await account.account_summary()
```

La acest pas:

* se citește soldul curent al contului
* soldul servește drept bază pentru calculul plafonului

Citirea soldului furnizează datele de intrare pentru estimare.

---

### 2️⃣ Transformarea procentului într-o sumă

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Exemplu:

* sold de 10.000 USD
* plafon de 2%
* sumă maximă alocată marjei de 200 USD

Plafonul se calculează în aplicația client.

---

### 3️⃣ Pregătirea unei operațiuni ipotetice

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Datele din cerere sunt orientative:

* poziția rămâne nedeschisă
* parametrii servesc doar la calcul
* `open_price` poate fi un preț ipotetic

Cererea descrie operațiunea pe care vrei să o evaluezi.

---

### 4️⃣ Calcularea marjei necesare

```python
result = await account.order_calc_margin(request)
```

La acest pas:

* serverul calculează marja
* ia în calcul setările contului, simbolul și tipul ordinului
* returnează valoarea în `result.margin`

Starea contului rămâne aceeași după calcul.

---

### 5️⃣ Compararea marjei cu plafonul ales

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Codul clientului:

* compară marja calculată cu plafonul
* indică dacă volumul se încadrează

Pentru a estima pierderea potențială, calculează separat rezultatul la prețul de ieșire ales.

---

## Rolul metodei de nivel jos

Calculul și evaluarea au loc în două etape:

**`order_calc_margin()`**:

* calculează marja pe server
* folosește parametrii unei operațiuni ipotetice
* returnează rezultatul calculului

**Codul clientului**:

* stabilește plafonul de marjă
* alege volumele de verificat
* interpretează rezultatul
* decide dacă va trimite ordinul

---

## Rezumat

Poți evalua mai multe volume înainte de a trimite un ordin:

> **planifică operațiunea → calculează marja → compară cu plafonul → ia o decizie**

Folosește `order_calc_margin()` în etapa de planificare, înainte de deschiderea poziției.

Astfel poți compara necesarul de marjă pentru mai multe volume fără a iniția tranzacții.
