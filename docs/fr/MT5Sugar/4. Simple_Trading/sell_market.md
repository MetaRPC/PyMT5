# Ouvrir une position SELL au marché (`sell_market`)

> **Méthode Sugar :** ouvre une position SELL au prix de marché actuel en un seul appel.

**Informations sur l'API :**

* **Méthode :** `sugar.sell_market(symbol, volume, comment, magic)`
* **Retourne :** le numéro de ticket de la position (`int`)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|--------|------------|-------------|
| `symbol` | `Optional[str]` | Non | `None` | Symbole de trading (utilise le défaut si non spécifié) |
| `volume` | `float` | Non | `0.01` | Volume de la position en lots |
| `comment` | `str` | Non | `""` | Commentaire de l'ordre (visible dans le terminal) |
| `magic` | `int` | Non | `0` | Magic number pour l'identification de l'ordre |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `int` | Numéro de ticket de la position (identifiant unique) |

**Lève :**

- `ValueError` si le symbole n'est pas spécifié et qu'aucun défaut n'est défini
- `RuntimeError` si l'exécution de l'ordre échoue (returned_code != 10009)

---

## 🏛️ Essentiels

**Ce qu'elle fait :**

- Récupère le prix BID actuel depuis le terminal
- Crée une requête d'ordre SELL au marché
- Exécute l'ordre avec une tolérance de slippage de 10 points
- Retourne le numéro de ticket en cas de succès

**Comportements clés :**

- SELL = profit lorsque le prix BAISSE
- Utilise le prix BID (prix plus bas)
- Slippage par défaut : 10 points
- Lève une exception si l'ordre échoue
- La position s'ouvre immédiatement au marché

---

## ⚡ Sous le capot

```
MT5Sugar.sell_market()
    ↓ récupère le prix
MT5Service.get_symbol_tick()
    ↓ construit OrderSendRequest
MT5Service.place_order()
    ↓ appelle
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chaîne d'appels :**

1. Sugar récupère le tick actuel via la couche Service
2. Sugar construit OrderSendRequest avec TMT5_ORDER_TYPE_SELL
3. Sugar appelle Service.place_order() avec la requête
4. Le service transmet à Account.order_send()
5. Le compte envoie la requête gRPC au terminal
6. Sugar valide returned_code == 10009 (TRADE_RETCODE_DONE)
7. Retourne le numéro de ticket depuis result.order

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quand l'utiliser

**Utilisez `sell_market()` lorsque :**

- Vous vous attendez à ce que le prix BAISSE
- Vous avez besoin d'une exécution immédiate de la position
- Vous n'avez pas besoin de Stop Loss ni de Take Profit (entrée simple)
- Vous construisez des stratégies de trading de base

**Ne l'utilisez pas lorsque :**

- Vous avez besoin de SL/TP à l'entrée (utilisez `sell_market_with_sltp()`)
- Vous voulez entrer à un prix précis (utilisez `sell_limit()` ou `sell_stop()`)
- Le marché est fermé ou illiquide
- Le prix bouge trop vite (envisagez des ordres en attente)

---

## 🔗 Exemples

### Exemple 1 : Position SELL de base

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position SELL avec le volume par défaut (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Position ouverte : #{ticket}")

# Sortie :
# Position ouverte : #123456790
```

### Exemple 2 : SELL avec des paramètres personnalisés

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir une position SELL de 0.1 lot sur GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL : ticket #{ticket}")
```

### Exemple 3 : Stratégie de couverture (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Ouvrir des positions opposées pour couvrir
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Couverture ouverte : BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Surveiller et fermer le côté gagnant plus tard
        balance = await sugar.get_balance()
        print(f"Solde : ${balance}")

    except RuntimeError as e:
        print(f"Échec de la couverture : {e}")
```

---

## Pièges courants

**Piège 1 : Confondre BUY et SELL**
```python
# FAUX : penser que SELL signifie « vendre pour fermer » une position
# SELL ouvre une NOUVELLE position qui profite de la baisse du prix
ticket = await sugar.sell_market()  # Ouvre une nouvelle position SELL

# Pour fermer une position, utilisez plutôt close_position()
await sugar.close_position(ticket)
```

**Solution :** rappelez-vous que SELL = ouvrir une position short
```python
# Ouvrir une position short (SELL)
sell_ticket = await sugar.sell_market()  # Profit si le prix baisse

# Fermer cette position
await sugar.close_position(sell_ticket)
```

**Piège 2 : Penser à ASK au lieu de BID**
```python
# SELL utilise le prix BID (plus bas)
# Si les prix actuels : BID=1.08430, ASK=1.08445
# SELL s'ouvre à 1.08430 (BID)
# Profit si le prix tombe sous 1.08430
```

**Solution :** rappelez-vous : SELL utilise BID, BUY utilise ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL s'ouvre au BID
sell_ticket = await sugar.sell_market()  # S'ouvre à 1.08430
```

**Piège 3 : Mauvaises attentes sur le sens du profit**
```python
# FAUX : attendre un profit quand le prix monte
ticket = await sugar.sell_market()
# Le prix passe de 1.0843 → 1.0850
# Résultat : PERTE (et non profit)

# CORRECT : profit quand le prix baisse
ticket = await sugar.sell_market()
# Le prix passe de 1.0843 → 1.0835
# Résultat : PROFIT
```

---

## Astuces de pro

**Astuce 1 : Vérifiez la tendance avant un SELL**
```python
# Croisement de moyenne mobile simple pour la tendance
current_price = await sugar.get_bid()

# SELL quand le prix est sous la moyenne mobile (tendance baissière)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Astuce 2 : Combiner avec la surveillance des positions**
```python
import asyncio

# Ouvrir un SELL et surveiller le profit
ticket = await sugar.sell_market(volume=0.1)

# Interroger le profit de la position jusqu'à ce que l'objectif soit atteint
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # position plus ouverte
    print(f"Profit actuel : ${pos.profit:.2f}")

    # Fermer si l'objectif de profit est atteint
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Astuce 3 : Vérifiez le spread avant un SELL**
```python
# Garantir un spread serré avant de vendre
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips pour EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread trop large pour un SELL : {spread}")
```

---

## 📚 Voir aussi

- [buy_market](buy_market.md) - Ouvrir une position BUY au marché
- [sell_limit](sell_limit.md) - Placer un ordre en attente SELL LIMIT
- [sell_stop](sell_stop.md) - Placer un ordre en attente SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Ouvrir un SELL avec SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Fermer une position par ticket
