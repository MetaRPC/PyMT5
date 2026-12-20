# Első lépések a PyMT5-tel

> **Gyors beállítás és áttekintés** — perceken belül kezdd el a kereskedés automatizálását a PyMT5-tel (Python for MetaTrader 5).

---

## 🎯 Mi a PyMT5?

A **PyMT5** ipari szintű, típusbiztos Python klienskönyvtár **MetaTrader 5** terminálokhoz nagy teljesítményű **gRPC**-n keresztül. Elhagyja a bonyolult C++ DLL-wrapperöket, és közvetlen, megbízható programozott kereskedést ad.

**Három rétegben** van szervezve, amelyeket szabadon keverhetsz:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — nyers gRPC, protobuf be/ki, teljes kontroll.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — típusos objektumok, egyszerű argumentumok.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — egyetlen soros segédek.

Hogyan illeszkednek: [Projekt-térkép](PROJECT_MAP.md).

### 🌟 Fő előnyök

-  **Nagy áteresztőképesség**: natív gRPC streamelés sub-milliszekundumos ár-tickekhez és végrehajtáshoz.
-  **Háromrétegű architektúra**: alacsony szintű gRPC (`MT5Account`), típusos wrapper metódusok (`MT5Service`), magas szintű kényelem (`MT5Sugar`).
-  **Ellenálló kapcsolat**: automatikus újracsatlakozás, exponenciális backoff, átlátszó csatorna-helyreállítás.
-  **Teljes lefedettség**: a teljes MT5 terminál API — számla, piaci adatok, kereskedés, valós idejű streamelés — mindhárom rétegben.

---

## 📦 Telepítés és letöltések

Két út: vedd **a kész projektünket**, vagy csak a **protobuf stubokat**, és építs saját klienst.

### 1 · Vedd a projektünket (ajánlott)

A teljes csomag: a három réteg (`MT5Sugar` / `MT5Service` / `MT5Account`), a típusos wrapperek és a generált stubok — összekötve. A háromrétegű SDK **a repositoryval jön**; klónozd, és telepítsd az alacsony szintű klienst a `package/`-ből:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # installs MetaRpcMT5 (MT5Account + protobuf stubs)
python examples/read_account.py     # read-only first run
```

Így megkapod az `MT5Account`-ot (alacsony szint) a telepített `MetaRpcMT5` csomagból, **plusz** az `MT5Service`-t és az `MT5Sugar`-t (`src/pymt5/` mid/high rétegek) és a futtatható `examples/`-t.

> 🎓 **Új vagy itt? A teljes repóval kezdj (a fenti `git clone`).** Így kapod a **három réteget** egymás mellett (`MT5Account` → `MT5Service` → `MT5Sugar`) és a kész **példákat minden rétegen** — futtasd és olvasd. Először így tanuld az SDK-t; csak amikor kényelmes, gondolj saját építésre a nyers protokból (2. opció lent).

> Mindkét import működik: `from MetaRpcMT5 import MT5Account` és `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Csak a protokat vedd, és építsd magad (nyers gRPC)

**Haladó használat — miután ismered az SDK-t.** Hagyd ki a rétegeinket, és beszélj a gateway-jel a generált stubokon keresztül. A stubok a **`package/MetaRpcMT5/`** mappában vannak (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` és a helperek).

**Csak a `package/` mappát** töltsd le (nem az egész repót) — például:

```bash
# A) quickest — grab only the subfolder (no git history)
npx degit MetaRPC/PyMT5/package package

# B) pure git — sparse-checkout only package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Majd telepítsd a gRPC + protobuf runtime-ot mellé:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

A nyers **`.proto`** források (stubok újragenerálásához más nyelvhez/verzióhoz): **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **A stubok nem önállóak — az egész `package/MetaRpcMT5/` mappát vedd, ne egyes fájlokat.** Minden `*_pb2.py` a siblingeket és a `helpers/` almappát is importálja. Ez az út **nyers gRPC, háromrétegű SDK nélkül** — lásd [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API-kulcs és hitelesítés

A MetaRPC production végpontokhoz (`mt5.mrpc.pro:443`) API-kulcs kell:

1. **Regisztráció**: ingyenes fiók a [https://mrpc.pro/signup](https://mrpc.pro/signup) oldalon.
2. **API-kulcs létrehozása**: a MetaRPC Portal irányítópulton [https://mrpc.pro/my](https://mrpc.pro/my) menj az **API Keys** részhez, generáld és másold a személyes API-tokent.
3. **Kapcsolat beállítása**: add át a kulcsot / tokent a szervercímmel (`mt5.mrpc.pro:443`) a kapcsolatbeállításokban — vagy állítsd be a `MRPC_API_KEY` környezeti változót hardkódolás helyett.

> 💡 **`TRIAL` / kulcs nélkül.** Még nincs fiókod? Add át a literális `TRIAL` értéket kulcsként az első betekintéshez. A saját kulcsod — ingyen a regisztrációból — a normál használathoz kell.

Szükséged lesz egy MT5 **demo** számlára is (login / jelszó / szerver, pl. `MetaQuotes-Demo`) — lásd [MT5 kezdőknek](MT5_For_Beginners.md) (egy kattintás $1-ért, vagy ingyen az MT5 terminálból).

### 🆔 A session ID automatikus

Soha ne hívd a `GetId`-t, és ne add meg az `id` headert. `Connect` / `ConnectEx` során a szerver terminál session GUID-ot (`terminalInstanceGuid`) generál; az SDK ezt — az `APIKey`-eddel együtt — minden későbbi kéréshez és streamhez automatikusan csatolja.

---

## 🔌 Csatlakozás és számlaolvasás

Az alacsony szintű kliens elég a csatlakozáshoz és olvasáshoz:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Balance: {summary.account_balance}, Equity: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Első trade (demo)

Csomagold a számlát **Sugar**-ba egyetlen soros kereskedéshez a demo számládon:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # tiny demo position
print("opened #", ticket)
await sugar.close_position(ticket)
```

A kereskedési segédek bróker-elutasításkor exceptiont dobnak — csomagold `try/except`-be. Lásd [Visszatérési kódok és a hibamodell](RETURN_CODES_REFERENCE.md).

---

## 🪜 Egy réteggel lejjebb

A Sugar a Service-t, a Service az Accountot csomagolja — nyúlj alacsonyabb réteghez, ha a felső nem adja ki, amire szükséged van:

```python
service = sugar.service          # MT5Service — typed objects
account = service.get_account()  # MT5Account — raw protobuf

quote = await service.get_symbol_tick("EURUSD")   # typed tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # raw protobuf *Data
```

---

## 🗺️ Dokumentációs útiterv

A PyMT5 legjobb kihasználásához kövesd ezt az olvasási sorrendet:

1.  **[Az első projekted](Your_First_Project.md)** — működő projekt 10 perc alatt.
2.  **[Projekt-térkép](PROJECT_MAP.md)** — a 3 architekturális réteg és az interakció.
3.  **[Szójegyzék](GLOSSARY.md)** — lényeges MetaTrader 5 és algoritmikus kereskedési fogalmak.
4.  **[MT5 kezdőknek](MT5_For_Beginners.md)** — terminálbeállítás és demo számla lépésről lépésre.
5.  **[gRPC streamelés](GRPC_STREAM_MANAGEMENT.md)** — tickek, trade-ek, DOM, pozíciófrissítések feliratkozása.
6.  **[Visszatérési kódok](RETURN_CODES_REFERENCE.md)** — bróker- és gateway-kódok teljes referenciája.
7.  **[SDK-ökoszisztéma](SDK_Ecosystem.md)** — hogyan párosul a PyMT5 a **Trade Copier**rel ([PyCopier](https://github.com/MetaRPC/PyCopier)), hogy a trade-ek tükröződjenek a számlák között.
