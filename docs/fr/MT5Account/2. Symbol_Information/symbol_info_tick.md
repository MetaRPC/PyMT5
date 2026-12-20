# Obtenir le tick actuel d'un symbole

> **Requête :** récupérer les données du tick actuel d'un symbole (bid, ask, last, volume, time).

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbol_info_tick(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `SymbolInfoTick` (défini dans `mt5-term-api-market-info.proto`)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Récupérer l'instantané du dernier tick d'un symbole avec les prix bid/ask, le volume et les horodatages.
* **Pourquoi en avez-vous besoin.** Obtenir des données de prix en temps réel pour les cotations, le calcul du spread et les vérifications d'actualité avant de trader.
* **Quand l'utiliser.** Pour des requêtes de tick unique. Pour des mises à jour continues, utilisez la méthode de streaming `on_symbol_tick()`.

---

## 🎯 Objectif

Utilisez-le pour obtenir les données actuelles du marché :

* Afficher les prix bid/ask en direct dans l'interface utilisateur
* Calculer le spread actuel
* Vérifier l'actualité des cotations (âge du tick)
* Obtenir le prix de la dernière transaction et les volumes
* Valider les données de marché avant le placement d'un ordre
* Surveiller les horodatages des ticks pour mesurer la latence

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbol_info_tick - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## Signature de la méthode

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**Message de requête :**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**Message de réponse :**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 Entrée

| Paramètre   | Type                    | Description          |
| ----------- | ----------------------- | -------------------- |
| `symbol`    | `str` (obligatoire)     | Nom du symbole       |
| `deadline`    | `datetime` (optionnel)             | Date limite de l'appel gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération |

---

## ⬆️ Sortie

| Champ         | Type     | Type Python | Description                                      |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time`        | `int64`  | `int`       | Heure du tick, horodatage Unix dans le fuseau horaire du serveur du broker (secondes)           |
| `time_utc`    | `int64`  | `int`       | `time` exprimé en UTC (même instant)    |
| `bid`         | `double` | `float`     | Meilleur prix bid actuel                         |
| `ask`         | `double` | `float`     | Meilleur prix ask actuel                         |
| `last`        | `double` | `float`     | Prix de la dernière transaction (si applicable)                  |
| `volume`      | `uint64` | `int`       | Volume de ticks (nombre de ticks)                    |
| `time_msc`    | `int64`  | `int`       | Heure du tick dans le fuseau horaire du serveur du broker (millisecondes)      |
| `time_msc_utc`| `int64`  | `int`       | `time_msc` exprimé en UTC (même instant)|
| `flags`       | `uint32` | `int`       | Masque de bits des flags du tick (flags de tick MT5)              |
| `volume_real` | `double` | `float`     | Volume réel (si fourni par le broker)              |

**Valeur de retour :** la méthode renvoie un objet `MrpcMqlTick` avec tous les champs de données du tick.

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Synchronisation du symbole :** le symbole doit être sélectionné et synchronisé pour que les données soient valides. Si bid/ask valent zéro, appelez d'abord `symbol_select()` et `symbol_is_synchronized()`.
* **Champs de temps :** `time` (secondes) et `time_msc` (millisecondes) sont des horodatages Unix dans le fuseau horaire du serveur du broker. Utilisez `time_utc` / `time_msc_utc` pour les mêmes instants en UTC.
* **Calcul du spread :** Spread = `ask - bid`. Prix médian = `(ask + bid) / 2`.
* **Champs de volume :** `volume` est le nombre de ticks (uint64), `volume_real` est le volume réellement échangé (double).
* **Champ flags :** masque de bits indiquant les propriétés du tick (changement de bid, changement de ask, changement de last, changement de volume).
* **Vérification d'actualité :** comparez `time` avec l'horodatage actuel pour détecter des données obsolètes.
* **Valeurs à zéro :** si les données du tick sont à zéro, le symbole n'est peut-être pas synchronisé ou sélectionné.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir le bid/ask actuel et le spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir le tick actuel
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Symbole : EURUSD")
print(f"  Bid : {tick.bid}")
print(f"  Ask : {tick.ask}")
print(f"  Spread : {tick.ask - tick.bid}")
print(f"  Médian : {(tick.bid + tick.ask) / 2}")
```

### 2) Vérifier l'actualité du tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Obtenir le tick et vérifier son âge
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Âge du tick : {age_seconds} secondes")

    if age_seconds > 5:
        print("Avertissement : les données du tick peuvent être obsolètes !")
    else:
        print("Les données du tick sont à jour")
else:
    print("Aucune heure de tick disponible")
```

### 3) S'assurer que le symbole est synchronisé avant d'obtenir le tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# Vérifier si le symbole est synchronisé
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"Le symbole {symbol} n'est pas synchronisé, sélection en cours...")

    # Sélectionner le symbole
    await account.symbol_select(symbol, True)

    # Attendre la synchronisation
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"Synchronisé : {sync_status.is_synchronized}")

# Maintenant obtenir le tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol} - Bid : {tick.bid}, Ask : {tick.ask}")
```

### 4) Afficher les informations de volume

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir le tick avec les données de volume
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"Informations de volume :")
print(f"  Volume de ticks (nombre) : {tick.volume}")
print(f"  Volume réel : {tick.volume_real}")
print(f"  Prix de la dernière transaction : {tick.last}")
```

### 5) Convertir les horodatages en format lisible

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# Obtenir le tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# Convertir les horodatages
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Heure du tick : {time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Heure du tick (ms) : {time_msc_dt.isoformat()}")
    print(f"Précision en millisecondes : {tick.time_msc_utc % 1000}ms")
```

### 6) Obtenir le tick avec un timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Créer l'événement d'annulation
cancel_event = asyncio.Event()

# Définir la date limite
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"Tick obtenu : Bid={tick.bid}, Ask={tick.ask}")
except Exception as e:
    print(f"Timeout ou erreur : {e}")
```

### 7) Valider les données du tick avant de trader

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """Valide que les données du tick sont à jour et valides pour trader"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # Vérifier que bid/ask ne sont pas nuls
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Prix non valides : bid={tick.bid}, ask={tick.ask}")
            return False

        # Vérifier que le spread est raisonnable (ni nul, ni trop large)
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Spread non valide : {spread}")
            return False

        # Vérifier l'actualité du tick (moins de 10 secondes)
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick trop ancien : {age} secondes")
                return False

        print(f"Validation du tick réussie")
        return True

    except Exception as e:
        print(f"Erreur de validation : {e}")
        return False

# Utilisation
if await validate_tick(account, "EURUSD"):
    print("Prêt à passer l'ordre")
else:
    print("La validation du tick a échoué, impossible de trader")
```

---

## 📚 Voir aussi

* [symbol_is_synchronized](./symbol_is_synchronized.md) - Vérifier l'état de synchronisation du symbole
* [symbol_select](./symbol_select.md) - Sélectionner/désélectionner un symbole dans le Market Watch
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - S'abonner aux mises à jour de ticks en temps réel
* [symbol_info_double](./symbol_info_double.md) - Obtenir les propriétés double du symbole
