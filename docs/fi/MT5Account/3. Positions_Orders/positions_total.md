# Hae avoimien positioiden kokonaismäärä

> **Pyyntö:** tällä hetkellä kaupankäyntitilillä avoinna olevien positioiden kokonaismäärä.

**API-tiedot:**

* **Matalan tason API:** `MT5Account.positions_total(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.TradeFunctions`
* **Proto-määritelmä:** `PositionsTotal` (määritelty tiedostossa `mt5-term-api-trade-functions.proto`)
* **Tämän metodin enumit:** 0 enumia (vain yksinkertainen lukumäärä)

### RPC

* **Palvelu:** `mt5_term_api.TradeFunctions`
* **Metodi:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Matalan tason asiakas (generoitu):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Vain olennainen

* **Mikä se on.** Hae avoimien positioiden kokonaismäärä hakematta yksityiskohtaisia positiotietoja.
* **Miksi tarvitset sitä.** Nopea tarkistus avoimille positioille. Hyödyllinen riskienhallinnassa ja kaupankäyntilogiikassa.
* **Milloin käyttää.** Käytä tätä, kun tarvitset vain lukumäärän. Käytä `opened_orders()`-metodia täysiin positiotietoihin.

---

## 🎯 Tarkoitus

Käytä sitä avoimien positioiden yksinkertaisen lukumäärän hakemiseen:

* Tarkista, onko avoimia positioita
* Seuraa positioiden lukumäärää ennen uusien kauppojen tekemistä
* Toteuta positiorajat (enintään samanaikaisia positioita)
* Nopea tilatarkistus lataamatta täysiä positiotietoja
* Tehokas - minimaalinen tiedonsiirto

---

## 📚 Opetusohjelma

Yksityiskohtaisen rivi riviltä -selityksen ja esimerkkien osalta katso:
**-> [positions_total - Näin se toimii](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Metodin signatuuri

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Pyyntöviesti:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Vastausviesti:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Syöte

| Parametri     | Tyyppi                  | Kuvaus                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (valinnainen)   | Määräaika gRPC-kutsulle (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (valinnainen) | Tapahtuma operaation peruuttamiseksi             |

**Ei lisäparametreja** - tämä metodi palauttaa vain kokonaismäärän.

**Määräaikavaihtoehdot:**

```python
from datetime import datetime, timedelta, timezone

# 1. Määräajan kanssa (suositeltu)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Peruutustapahtuman kanssa
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Ilman määräaikaa (käyttää oletus-timeoutia, jos määritetty)
result = await account.positions_total()
```

---

## ⬆️ Tuloste - `PositionsTotalData`

| Kenttä            | Tyyppi  | Python-tyyppi | Kuvaus                                           |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Tällä hetkellä avoinna olevien positioiden kokonaismäärä |

**Paluuarvo:** Metodi palauttaa `PositionsTotalData`-olion, jonka `total_positions`-kenttä on käytettävissä attribuuttina.

**Lukumäärän lukeminen:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Avoimia positioita: {count}")
```

---

## 🧩 Huomioita ja vinkkejä

* **Automaattinen uudelleenyhdistäminen:** Kaikilla `MT5Account`-metodeilla on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_with_reconnect`-funktion kautta.
* **Oletus-timeout:** Jos `deadline` on `None`, metodi odottaa loputtomiin (tai palvelimen timeoutiin asti).
* **Kevyt:** Tämä metodi palauttaa vain lukumäärän - käytä `opened_orders()`-metodia täysien positiotietojen hakemiseen.
* **Yhteys vaaditaan:** Sinun on kutsuttava `connect_by_host_port()` tai `connect_by_server_name()` ennen tämän metodin käyttöä.
* **Reaaliaikainen lukumäärä:** Lukumäärä kuvastaa nykyistä tilaa kutsun hetkellä.
* **Säieturvallisuus:** Kaikkia async-metodeja voi kutsua turvallisesti samanaikaisesti useista asyncio-tehtävistä.
* **UUID:n käsittely:** Palvelin generoi terminaali-instanssin UUID:n automaattisesti, jos sitä ei anneta. Eksplisiittistä hallintaa varten (esim. streaming-skenaarioissa) välitä `id_=uuid4()` konstruktorille.

---

## 🔗 Käyttöesimerkit

### 1) Hae avoimien positioiden kokonaismäärä

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Luo tili-instanssi
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Yhdistä ensin
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Aseta määräaika
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Hae positioiden kokonaismäärä
        data = await account.positions_total(deadline=deadline)

        print(f"Avoimia positioita yhteensä: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Tarkista, onko positioita avoinna

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Tarkista, onko avoimia positioita.

    Returns:
        True, jos avoimia positioita on
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} positio(ta) avoinna")
    else:
        print("[OK] Ei avoimia positioita")

    return has_positions

# Käyttö:
if await has_open_positions(account):
    print("Tilillä on aktiivisia positioita")
else:
    print("Tilillä ei ole positioita")
```

### 3) Positiorajan tarkistaja

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Tarkista, onko nykyinen positioiden lukumäärä rajan alapuolella.

    Args:
        account: MT5Account-instanssi
        max_positions: Suurin sallittu avoimien positioiden määrä

    Returns:
        True, jos lisää positioita voi avata
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Positioraja saavutettu: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Voidaan avata {remaining} positio(ta) lisää")
    return True

# Käyttö:
if await check_position_limit(account, max_positions=5):
    # Tee uusi toimeksianto
    pass
else:
    print("Uutta positiota ei voi avata - raja saavutettu")
```

### 4) Seuraa positioiden lukumäärää

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Seuraa positioiden lukumäärää N sekunnin välein.

    Args:
        account: MT5Account-instanssi
        interval: Päivitysväli sekunteina
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Positio avattu: {count} yhteensä")
                else:
                    print(f"[-] Positio suljettu: {count} yhteensä")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Positioita: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Käyttö:
# await monitor_positions(account, interval=5.0)  # Päivitä 5 sekunnin välein
```

### 5) Kaupankäyntiä edeltävä validointi

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Validoi, voiko tili hyväksyä uusia positioita.

    Args:
        account: MT5Account-instanssi
        max_positions: Suurin sallittu samanaikaisten positioiden määrä

    Returns:
        True, jos kaupankäynti on sallittu
    """
    # Hae positioiden lukumäärä
    data = await account.positions_total()
    count = data.total_positions

    # Tarkista positioraja
    if count >= max_positions:
        print(f"[ERROR] Positioraja ylitetty: {count}/{max_positions}")
        return False

    print(f"[OK] Nykyiset positiot: {count}/{max_positions}")
    return True

# Käyttö:
if await validate_can_trade(account, max_positions=10):
    # Tee toimeksianto
    pass
else:
    print("Kaupankäynti estetty - liikaa positioita")
```

### 6) Odota positioiden sulkeutumista

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Odota, kunnes kaikki positiot on suljettu.

    Args:
        account: MT5Account-instanssi
        timeout_seconds: Enimmäisaika odotukselle
        check_interval: Kuinka usein tarkistetaan

    Raises:
        TimeoutError: Jos positiot eivät sulkeudu timeoutin sisällä
    """
    import time
    start_time = time.time()

    print("Odotetaan, että kaikki positiot sulkeutuvat...")

    while True:
        # Tarkista timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} positio(ta) edelleen avoinna {timeout_seconds}s jälkeen"
            )

        # Hae positioiden lukumäärä
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Kaikki positiot suljettu")
            return

        print(f"[INFO] Odotetaan... {count} positio(ta) edelleen avoinna")
        await asyncio.sleep(check_interval)

# Käyttö:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) Positioiden lukumäärän hälytysjärjestelmä

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Hälytä, kun positioiden lukumäärä saavuttaa kynnysarvot.

    Args:
        account: MT5Account-instanssi
        warning_threshold: Varoita tällä lukumäärällä
        critical_threshold: Kriittinen tällä lukumäärällä
        interval: Tarkistusväli sekunteina
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} positiota - rajalla!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} positiota - lähestyy rajaa")
            else:
                print(f"[OK] {count} positiota")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Käyttö:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Vertaa positioiden lukumäärää tavoitteeseen

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Vertaa nykyisiä positioita tavoitteeseen.

    Args:
        account: MT5Account-instanssi
        target_positions: Positioiden tavoitemäärä

    Returns:
        Sanakirja vertailutiedoilla
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Täsmälleen tavoitteessa: {current} positiota")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} yli tavoitteen ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} alle tavoitteen ({current}/{target_positions})")

    return result

# Käyttö:
result = await compare_with_target(account, target_positions=5)
print(f"Tila: {result['status']}")
```

---

## Yleiset mallit

### Nopea positiotarkistus

```python
async def is_flat(account: MT5Account) -> bool:
    """Tarkista, ettei tilillä ole avoimia positioita"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Positiorajan vartija

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Tarkista, voiko avata toisen position"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Riskitarkistus ennen kaupankäyntiä

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Kattava riskitarkistus ennen kaupankäyntiä"""
    data = await account.positions_total()

    # Enintään 10 samanaikaista positiota
    if data.total_positions >= 10:
        print("[ERROR] Liikaa avoimia positioita")
        return False

    print(f"[OK] Riskitarkistus läpäisty ({data.total_positions} positiota)")
    return True
```

---

## 📚 Katso myös

* [opened_orders](./opened_orders.md) - Hae kaikkien avoimien toimeksiantojen ja positioiden täydet tiedot
* [opened_orders_tickets](./opened_orders_tickets.md) - Hae vain ticket-tunnukset (kevyempi kuin opened_orders)
* [positions_history](./positions_history.md) - Hae historialliset suljetut positiot
