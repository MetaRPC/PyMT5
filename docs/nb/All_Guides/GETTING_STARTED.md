# Kom i gang med PyMT5

> **Hurtig oppsett og oversikt** — automatiser handelen med PyMT5 (Python for MetaTrader 5) på noen minutter.

---

## 🎯 Hva er PyMT5?

**PyMT5** er et typesikkert Python-bibliotek for å snakke med **MetaTrader 5**-terminaler via rask **gRPC**. Du slipper tunge C++ DLL-wrappere og får direkte, pålitelig programmert handel.

Det er delt i **tre lag** du kan blande fritt:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — rå gRPC, protobuf inn og ut, full kontroll.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — typede objekter, enkle argumenter.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — hjelpere på én linje.

Se [Prosjektkartet](PROJECT_MAP.md) for hvordan de henger sammen.

### 🌟 Viktige fordeler

-  **Høy kapasitet**: innebygd gRPC-strøm for tick og ordreutførelse på under et millisekund.
-  **Tre lag**: lavnivå gRPC (`MT5Account`), typede wrappere (`MT5Service`) og enkle hjelpere (`MT5Sugar`).
-  **Robust tilkobling**: automatisk ny tilkobling, eksponentiell backoff og en kanal som reparerer seg selv.
-  **Full dekning**: hele API-et til MT5-terminalen — konto, markedsdata, handel og sanntidsstrøm — i alle tre lag.

---

## 📦 Installasjon og nedlasting

To måter å bruke PyMT5 på: ta **det ferdige prosjektet vårt**, eller ta **bare protobuf-stubbene** og bygg din egen klient.

### 1 · Ta prosjektet vårt (anbefalt)

Hele det vi har bygget: de tre lagene (`MT5Sugar` / `MT5Service` / `MT5Account`), de typede wrapperne og de genererte stubbene, koblet sammen. SDK-et med tre lag følger **med repositoriet**, så klon det og installer lavnivåklienten fra `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # installerer MetaRpcMT5 (MT5Account + protobuf-stubber)
python examples/read_account.py     # første kjøring, bare lesing
```

Da får du `MT5Account` (lavnivå) fra den installerte pakken `MetaRpcMT5`, **pluss** `MT5Service` og `MT5Sugar` (mellom- og topplaget i `src/pymt5/`) og kjørbare `examples/`.

> 🎓 **Ny her? Start med hele repoet (`git clone` over).** Det er den beste veien inn: du får alle **tre lag** ved siden av hverandre (`MT5Account` → `MT5Service` → `MT5Sugar`) og ferdige **eksempler skrevet på hvert av dem** som du kan kjøre og lese. Lær SDK-et slik først. Først når du er komfortabel, bør du vurdere å bygge selv fra rå proto (valg 2 under).

> Begge importene virker: `from MetaRpcMT5 import MT5Account` og `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Ta bare proto og bygg selv (rå gRPC)

**For viderekomne, etter at du kjenner SDK-et.** Hopp over lagene våre og snakk med gatewayen direkte fra de genererte stubbene. Stubbene ligger i mappen **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` og helperne).

**Last ned bare mappen `package/`** (ikke hele repoet), for eksempel:

```bash
# A) raskest — hent bare undermappen (ingen git-historikk)
npx degit MetaRPC/PyMT5/package package

# B) ren git — sparse-checkout bare package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Installer deretter gRPC- og protobuf-kjøretiden ved siden av:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

De rå **`.proto`**-kildene (for å generere stubber på nytt for et annet språk eller en annen versjon) ligger på **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Stubbene står ikke alene. Ta hele mappen `package/MetaRpcMT5/`, ikke enkeltfiler.** Hver `*_pb2.py` importerer søskenfilene og undermappen `helpers/`. Denne veien gir deg **rå gRPC uten SDK-et med tre lag**. Se [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API-nøkkel og autentisering

Tilkobling til MetaRPC-endepunktene i produksjon (`mt5.mrpc.pro:443`) krever en API-nøkkel:

1. **Registrer deg**: opprett en konto gratis på [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Lag API-nøkkel**: i MetaRPC-portalen på [https://mrpc.pro/my](https://mrpc.pro/my) går du til **API Keys**, lager og kopierer ditt personlige API-token.
3. **Sett opp tilkoblingen**: send API-nøkkelen / tokenet sammen med serveradressen (`mt5.mrpc.pro:443`) i tilkoblingsinnstillingene, eller sett miljøvariabelen `MRPC_API_KEY` i stedet for å hardkode den.

> 💡 **`TRIAL` / uten nøkkel.** Ingen konto ennå? Send den bokstavelige verdien `TRIAL` som nøkkel for en første titt. Din egen nøkkel, gratis etter registrering, er til vanlig bruk.

Du trenger også en MT5-**demokonto** (login / passord / server, for eksempel `MetaQuotes-Demo`). Se [MT5 for nybegynnere](MT5_For_Beginners.md) for å opprette en (ett klikk for $1, eller gratis via MT5-terminalen).

### 🆔 Session-ID kommer av seg selv

Du kaller aldri `GetId` og sender aldri et `id`-header. Ved `Connect` / `ConnectEx` lager serveren en GUID for terminaløkten (`terminalInstanceGuid`), og SDK-et legger den ved, sammen med `APIKey`, på hver senere forespørsel og strøm.

---

## 🔌 Koble til og les kontoen

Lavnivåklienten er alt du trenger for å koble til og lese:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"saldo: {summary.account_balance}, egenkapital: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 En første handel (demo)

Pakk kontoen inn i **Sugar** for handel på én linje på demokontoen:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # liten demoposisjon
print("åpnet #", ticket)
await sugar.close_position(ticket)
```

Handelshjelperne kaster et unntak når broker avviser. Pakk dem inn i `try/except`. Se [Returkoder og feilmodellen](RETURN_CODES_REFERENCE.md).

---

## 🪜 Gå ned et lag

Sugar pakker inn Service, og Service pakker inn Account. Gå til et lavere lag når du trenger noe det høyere laget ikke viser:

```python
service = sugar.service          # MT5Service — typede objekter
account = service.get_account()  # MT5Account — rå protobuf

quote = await service.get_symbol_tick("EURUSD")   # typet tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # rå protobuf *Data
```

---

## 🗺️ Leserekkefølge

For å få mest ut av PyMT5, følg denne rekkefølgen:

1.  **[Ditt første prosjekt](Your_First_Project.md)** — bygg og kjør et fungerende prosjekt på 10 minutter.
2.  **[Prosjektkart](PROJECT_MAP.md)** — forstå de tre lagene og hvordan kallene går.
3.  **[Ordliste](GLOSSARY.md)** — sentrale ord i MetaTrader 5 og algoritmisk handel.
4.  **[MT5 for nybegynnere](MT5_For_Beginners.md)** — terminaloppsett og demokonto, steg for steg.
5.  **[gRPC-strøm](GRPC_STREAM_MANAGEMENT.md)** — abonner på tick, handler, DOM og posisjonsoppdateringer.
6.  **[Returkoder](RETURN_CODES_REFERENCE.md)** — full oversikt over returkoder fra broker og gateway.
7.  **[SDK-familien](SDK_Ecosystem.md)** — hvordan PyMT5 henger sammen med **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) for å speile handler mellom kontoer.
