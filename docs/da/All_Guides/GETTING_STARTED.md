# Kom godt i gang med PyMT5

> **Hurtig opsætning og overblik** - Begynd at automatisere din handel med PyMT5 (Python til MetaTrader 5) på få minutter.

---

## 🎯 Hvad er PyMT5?

**PyMT5** er et industrielt, type-sikkert Python-klientbibliotek til at interagere med **MetaTrader 5**-terminaler via højtydende **gRPC**. Det eliminerer komplekse C++ DLL-wrappers og tilbyder direkte, pålidelig programmatisk handel.

Det er organiseret i **tre lag**, som du frit kan kombinere:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — rå gRPC, protobuf ind/ud, fuld kontrol.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — typede objekter, almindelige argumenter.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — hjælpemetoder på én linje.

Se [Project Map](PROJECT_MAP.md) for at se, hvordan de passer sammen.

### 🌟 Vigtigste fordele

-  **Høj gennemstrømning**: Native gRPC-streaming til pris-ticks og handelsudførelse på under et millisekund.
-  **Trelagsarkitektur**: Lav-niveau gRPC (`MT5Account`), typede wrapper-metoder (`MT5Service`) og høj-niveau bekvemmelighed (`MT5Sugar`).
-  **Robust forbindelse**: Auto-genopkobling, eksponentiel backoff og transparent kanalheling.
-  **Fuld dækning**: Hele MT5-terminalens API — konto, markedsdata, handel og realtids-streaming — på tværs af tre lag.

---

## 📦 Installation og downloads

To måder at bruge PyMT5 på — tag **vores færdige projekt**, eller tag **kun protobuf-stubbene** og byg din egen klient.

### 1 · Tag vores projekt (anbefales)

Det komplette, vi har bygget: de tre lag (`MT5Sugar` / `MT5Service` / `MT5Account`), de typede wrappers og de genererede stubbe — alt sammen koblet sammen. Trelags-SDK'et leveres **sammen med repositoriet**, så klon det og installer lav-niveau-klienten fra `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # installerer MetaRpcMT5 (MT5Account + protobuf-stubbe)
python examples/read_account.py     # første kørsel, kun læsning
```

Dette giver dig `MT5Account` (lav-niveau) fra den installerede `MetaRpcMT5`-pakke, **plus** `MT5Service` og `MT5Sugar` (mellem-/høj-lagene i `src/pymt5/`) og de kørbare `examples/`.

> 🎓 **Ny her? Start med det fulde repo (`git clone` ovenfor).** Det er den bedste vej ind: du får alle **tre lag** side om side (`MT5Account` → `MT5Service` → `MT5Sugar`) og færdige **eksempler skrevet på hvert af dem**, som du kan køre og læse. Lær SDK'et på denne måde først — først når du er fortrolig med det, bør du overveje at bygge dit eget ud fra de rå protos (mulighed 2 nedenfor).

> Begge import-stavemåder virker: `from MetaRpcMT5 import MT5Account` og `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Tag kun protos og byg det selv (rå gRPC)

**Til avanceret brug — efter at du kender SDK'et.** Spring vores lag over og tal med gatewayen direkte ud fra de genererede stubbe. Stubbene leveres i mappen **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` og hjælperne).

**Download kun `package/`-mappen** (ikke hele repoet) — for eksempel:

```bash
# A) hurtigst — hent kun undermappen (ingen git-historik)
npx degit MetaRPC/PyMT5/package package

# B) ren git — sparse-checkout kun package/
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Installer derefter gRPC + protobuf-runtime ved siden af det:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

De rå **`.proto`**-kilder (til at regenerere stubbe til et andet sprog eller en anden version) findes på **[MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client)** → *Download MT5 Protos*.

> ⚠️ **Stubbene er ikke selvstændige — tag hele `package/MetaRpcMT5/`-mappen, ikke enkelte filer.** Hver `*_pb2.py` kryds-importerer sine søskende og undermappen `helpers/`. Denne vej giver dig **rå gRPC uden 3-lags-SDK** — se [Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 API-nøgle og godkendelse

Tilslutning til MetaRPC-produktionsendpoints (`mt5.mrpc.pro:443`) kræver en API-nøgle:

1. **Tilmeld dig**: Opret en konto gratis på [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Generer API-nøgle**: I dit MetaRPC Portal-dashboard på [https://mrpc.pro/my](https://mrpc.pro/my) skal du gå til **API Keys** for at generere og kopiere din personlige API-token.
3. **Konfigurer forbindelse**: Angiv din API-nøgle / token sammen med serveradressen (`mt5.mrpc.pro:443`) i dine forbindelsesindstillinger — eller sæt miljøvariablen `MRPC_API_KEY` i stedet for at hardkode den.

> 💡 **`TRIAL` / uden nøgle.** Ingen konto endnu? Angiv den bogstavelige værdi `TRIAL` som nøgle for at oprette forbindelse til et første kig. Din egen nøgle — gratis ved tilmelding — er til normal brug.

Du får også brug for en MT5-**demo**konto (login / password / server, f.eks. `MetaQuotes-Demo`) — se [MT5 for Beginners](MT5_For_Beginners.md) for at oprette en (ét klik for $1, eller gratis via MT5-terminalen).

### 🆔 Sessions-ID er automatisk

Du kalder aldrig `GetId` eller angiver en `id`-header. Ved `Connect` / `ConnectEx` genererer serveren en terminal-sessions-GUID (`terminalInstanceGuid`), og SDK'et vedhæfter den — sammen med din `APIKey` — til hver efterfølgende anmodning og stream automatisk.

---

## 🔌 Opret forbindelse og læs kontoen

Lav-niveau-klienten er alt, hvad du behøver for at oprette forbindelse og læse:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Saldo: {summary.account_balance}, Egenkapital: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 En første handel (demo)

Pak kontoen ind i **Sugar** for handel på én linje på din demokonto:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # lille demoposition
print("åbnede #", ticket)
await sugar.close_position(ticket)
```

Handels-hjælpemetoder kaster en fejl ved en afvisning fra brokeren — pak dem ind i `try/except`. Se [Return Codes & the error model](RETURN_CODES_REFERENCE.md).

---

## 🪜 Et lag ned

Sugar wrapper Service, og Service wrapper Account — grib fat i et lavere lag, når du har brug for noget, som det højere ikke eksponerer:

```python
service = sugar.service          # MT5Service — typede objekter
account = service.get_account()  # MT5Account — rå protobuf

quote = await service.get_symbol_tick("EURUSD")   # typet tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # rå protobuf *Data
```

---

## 🗺️ Dokumentations-vejkort

For at få mest muligt ud af PyMT5 skal du følge denne foreslåede læserækkefølge:

1.  **[Your First Project](Your_First_Project.md)** - Byg og kør et fungerende projekt på 10 minutter.
2.  **[Project Map](PROJECT_MAP.md)** - Forstå de 3 arkitektoniske lag og interaktionsflowet.
3.  **[Glossary](GLOSSARY.md)** - Væsentlig terminologi for MetaTrader 5 og algoritmisk handel.
4.  **[MT5 for Beginners](MT5_For_Beginners.md)** - Trin-for-trin-guide til terminalopsætning og demokonto.
5.  **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)** - Abonner på ticks, handler, DOM og positionsopdateringer.
6.  **[Return Codes](RETURN_CODES_REFERENCE.md)** - Komplet reference over broker- og gateway-returkoder.
7.  **[SDK Ecosystem](SDK_Ecosystem.md)** - Hvordan PyMT5 kombineres med **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) for at spejle handler på tværs af konti.
