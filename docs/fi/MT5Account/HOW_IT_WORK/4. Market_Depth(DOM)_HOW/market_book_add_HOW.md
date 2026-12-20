## market_book_add / market_book_get / market_book_release — Miten ne toimivat

---

## 📌 Yleiskatsaus

Tämä esimerkki näyttää **täydellisen elinkaaren markkinasyvyyden (DOM) kanssa työskentelyyn**:

1. DOM:n tilaaminen symbolille
2. nykyisen tilauskirjan tilan hakeminen säännöllisesti
3. toimeksiantotasojen näyttäminen
4. tilauksen asianmukainen sulkeminen

Tässä DOM:ia käytetään **elävänä markkinatilana**, joka päivittyy ajan myötä, kun taas matalan tason metodit toimivat datalähteinä ja ohjausoperaatioina.

---

## Käytetyt metodit

Tämä esimerkki käyttää kolmea matalan tason metodia:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Niiden roolit:

* `market_book_add` — avaa DOM:n ja rekisteröi tilauksen
* `market_book_get` — palauttaa tilauskirjan nykyisen tilannevedoksen
* `market_book_release` — sulkee DOM:n ja vapauttaa resurssit

---

## 🧩 Koodiesimerkki — DOM:n tilaaminen ja valvonta

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Tilataan ja valvotaan DOM:ia määritetyn ajan"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. Tilataan DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Tilaus ei onnistunut: {symbol} DOM")
            return

        print(f"[SUBSCRIBED] Seurataan {symbol} DOM {duration} sekuntia\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Luetaan DOM:n tilannevedos säännöllisesti
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # tyhjennä näyttö

            print(f"=== {symbol} Market Depth ===")
            print(f"Tasoja yhteensä: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Tyyppi':<10} {'Hinta':<15} {'Volyymi':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Perutaan DOM-tilaus
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Seuranta lopetettu: {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Yksityiskohtainen selitys

---

### 1️⃣ DOM:n tilaaminen

```python
result = await account.market_book_add(symbol)
```

Tässä vaiheessa:

* terminaali avaa symbolin tilauskirjan
* palvelin alkaa ylläpitää DOM:n tilaa
* palautetaan operaation onnistumislippu

Ilman tätä vaihetta `market_book_get` ei toimi.

---

### 2️⃣ Valvontasilmukka

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

Silmukka:

* suoritetaan määritetyn ajan
* pyytää säännöllisesti DOM:n nykyistä tilaa
* ei tallenna historiaa — vain nykyisen tilannevedoksen

---

### 3️⃣ Tilauskirjan nykyisen tilan hakeminen

```python
dom_data = await account.market_book_get(symbol)
```

Metodi palauttaa:

* toimeksiantotasojen listan
* jokainen taso sisältää hinnan, volyymin ja tyypin

Tämä on **markkinatilan tilannevedos nykyisellä ajanhetkellä**.

---

### 4️⃣ Tasojen näyttäminen

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

Käyttäjäkoodi:

* valitsee, kuinka monta tasoa näytetään
* tulkitsee toimeksiannon tyypin (BUY / SELL)
* muotoilee tulosteen

API ei osallistu visualisointiin.

---

### 5️⃣ Tilauksen sulkeminen

```python
await account.market_book_release(symbol)
```

Tärkeää:

* DOM on suljettava nimenomaisesti
* tämä vapauttaa resurssit palvelimella ja terminaalissa
* ilman tätä tilaus pysyy aktiivisena

---

## Matalan tason metodien rooli

Selkeä vastuun raja:

**`market_book_add`**:

* avaa DOM:n
* rekisteröi tilauksen

**`market_book_get`**:

* palauttaa tilauskirjan nykyisen tilannevedoksen
* ei suoratoista dataa

**`market_book_release`**:

* sulkee DOM:n
* vapauttaa resurssit

**Käyttäjäkoodi**:

* määrittää kyselytiheyden
* muotoilee datan
* päättää, kuinka kauan markkinaa valvotaan

---

## Yhteenveto

Tämä esimerkki havainnollistaa DOM:n vakiomallin:

> **tilaa → hae tila säännöllisesti → käsittele → peru tilaus asianmukaisesti**

Matalan tason metodit ohjaavat DOM:n käyttöä, kun taas kaikki valvonta- ja datankäyttölogiikka jää käyttäjän puolelle.
