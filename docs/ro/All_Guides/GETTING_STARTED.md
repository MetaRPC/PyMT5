# Primii pași cu PyMT5

> **Instalare rapidă și prezentare generală** — În câteva minute poți începe să automatizezi tranzacțiile în MetaTrader 5 cu PyMT5.

---

## 🎯 Ce este PyMT5?

**PyMT5** este o bibliotecă client Python cu tipuri explicite, concepută pentru aplicații de producție. Comunică cu terminalele **MetaTrader 5** prin **gRPC**, astfel încât poți tranzacționa direct din cod fără adaptoare complicate pentru DLL-uri C++.

SDK-ul are trei straturi, pe care le poți combina după nevoie:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — apeluri gRPC directe, cereri și răspunsuri protobuf, control complet.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — obiecte cu tipuri explicite și argumente simple.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — operații uzuale într-un singur apel.

În [harta proiectului](PROJECT_MAP.md) vezi cum lucrează împreună aceste straturi.

### 🌟 Caracteristici principale

- **Performanță:** fluxuri gRPC native pentru actualizări de cotații și execuția tranzacțiilor cu latență sub o milisecundă.
- **Trei straturi:** acces direct prin `MT5Account`, metode cu tipuri explicite prin `MT5Service` și operații uzuale prin `MT5Sugar`.
- **Reconectare automată:** SDK-ul reface conexiunea când este posibil și mărește progresiv timpul de așteptare între încercări.
- **Acoperirea API-ului:** informații despre cont, date de piață, tranzacționare și fluxuri în timp real.

---

## 📦 Instalare și descărcări

Poți folosi proiectul complet sau poți prelua definițiile protobuf și modulele generate pentru a scrie propriul client.

### 1 · Pornește de la proiectul complet (recomandat)

Depozitul Git conține cele trei straturi (`MT5Sugar` / `MT5Service` / `MT5Account`), adaptoarele cu tipuri explicite și modulele generate. Clonează depozitul și instalează clientul de bază din `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # Instalează MetaRpcMT5 (MT5Account și modulele protobuf generate).
python examples/read_account.py     # Primul test citește doar datele contului.
```

Pachetul instalat, `MetaRpcMT5`, furnizează `MT5Account`. În depozit găsești și `MT5Service` și `MT5Sugar`, în `src/pymt5/`, precum și exemplele executabile din `examples/`.

> 🎓 **Dacă e prima dată când folosești PyMT5, clonează proiectul complet.** Poți rula și citi exemplele pentru fiecare strat. După ce te familiarizezi cu SDK-ul, poți construi propriul client pornind de la fișierele `.proto`, conform opțiunii de mai jos.

> Poți importa clasele în ambele moduri: `from MetaRpcMT5 import MT5Account` și `from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · Construiește propriul client gRPC

Dacă ai nevoie de acces direct la gateway, poți folosi modulele generate din `package/MetaRpcMT5/`: `mt5_term_api_*_pb2.py`, `*_pb2_grpc.py` și modulele auxiliare.

Poți descărca doar directorul **`package/`**:

```bash
# A) Descarcă subdirectorul fără istoricul Git.
npx degit MetaRPC/PyMT5/package package

# B) Folosește Git pentru a prelua doar directorul package/.
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

Instalează apoi dependențele gRPC și protobuf:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

Pentru a regenera modulele pentru alt limbaj sau altă versiune, descarcă sursele **`.proto`** din [MT5 Client API Explorer](https://mrpc.pro/explorer/mt5-client), folosind opțiunea *Download MT5 Protos*.

> ⚠️ **Preia întregul director `package/MetaRpcMT5/`.** Fișierele `*_pb2.py` importă alte module din același director și din `helpers/`. Cu această opțiune lucrezi direct cu gRPC. Vezi [ghidul Protobuf Inspector](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 Cheia API și autentificarea

Pentru a te conecta la serverul MetaRPC de producție (`mt5.mrpc.pro:443`), ai nevoie de o cheie API:

1. **Creează un cont.** Înregistrează-te gratuit pe [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **Generează cheia.** În portalul MetaRPC de la [https://mrpc.pro/my](https://mrpc.pro/my), deschide secțiunea **API Keys**, generează tokenul și copiază-l.
3. **Configurează conexiunea.** Furnizează cheia împreună cu adresa serverului (`mt5.mrpc.pro:443)). Poți seta variabila de mediu `MRPC_API_KEY` pentru a evita scrierea cheii direct în cod.

> 💡 **Prima încercare cu `TRIAL`.** Dacă încă nu ai cont, poți folosi valoarea literală `TRIAL` drept cheie. Pentru utilizarea obișnuită, generează propria cheie după înregistrarea gratuită.

Ai nevoie și de un **cont demonstrativ MT5** cu număr de cont, parolă și server, de exemplu `MetaQuotes-Demo`. Ghidul [MT5 pentru începători](MT5_For_Beginners.md) arată cum îl creezi cu un clic pentru 1 USD sau gratuit din terminalul MT5.

### 🆔 ID-ul sesiunii se atribuie automat

La apelarea `Connect` sau `ConnectEx`, serverul generează GUID-ul sesiunii terminalului și îl returnează în `terminalInstanceGuid`. SDK-ul îl adaugă automat, împreună cu `APIKey`, la cererile și fluxurile ulterioare. Nu trebuie să apelezi `GetId` sau să trimiți manual antetul `id`.

---

## 🔌 Conectează-te și citește datele contului

Pentru conectare și citirea datelor este suficient clientul de bază:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"Sold: {summary.account_balance}, capital propriu: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 Prima tranzacție pe contul demonstrativ

Folosește contul conectat prin **Sugar** pentru a plasa un ordin într-un singur apel:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # Poziție mică pe contul demonstrativ.
print("Poziție deschisă, ticket:", ticket)
await sugar.close_position(ticket)
```

Dacă brokerul respinge ordinul, metodele de tranzacționare ridică o excepție. Gestioneaz-o cu `try/except`. Vezi [codurile de rezultat și tratarea erorilor](RETURN_CODES_REFERENCE.md).

---

## 🪜 Acces la un strat inferior

Sugar folosește Service, iar Service folosește Account. Dacă ai nevoie de o operație pe care stratul curent nu o oferă, apelează direct stratul inferior:

```python
service = sugar.service          # MT5Service — obiecte cu tipuri explicite.
account = service.get_account()  # MT5Account — date protobuf brute.

quote = await service.get_symbol_tick("EURUSD")   # Actualizare cu câmpurile .bid și .ask.
tick = await account.symbol_info_tick("EURUSD")   # Obiect protobuf *Data.
```

---

## 🗺️ Traseu de lectură

1. **[Primul tău proiect](Your_First_Project.md)** — Creează și rulează un proiect în 10 minute.
2. **[Harta proiectului](PROJECT_MAP.md)** — Vezi cum circulă apelurile între cele trei straturi.
3. **[Glosar](GLOSSARY.md)** — Termenii esențiali din MetaTrader 5 și tranzacționarea algoritmică.
4. **[MT5 pentru începători](MT5_For_Beginners.md)** — Configurează terminalul și creează un cont demonstrativ.
5. **[Fluxuri gRPC](GRPC_STREAM_MANAGEMENT.md)** — Abonează-te la actualizări de cotații, tranzacții, adâncimea pieței și poziții.
6. **[Coduri de rezultat](RETURN_CODES_REFERENCE.md)** — Referință pentru codurile brokerului și ale gateway-ului.
7. **[Ecosistemul SDK](SDK_Ecosystem.md)** — Află cum funcționează PyMT5 împreună cu **Trade Copier** ([PyCopier](https://github.com/MetaRPC/PyCopier)) pentru a copia tranzacții între conturi.
