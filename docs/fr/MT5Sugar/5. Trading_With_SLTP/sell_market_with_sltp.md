# Ouvrir une position SELL avec SL/TP (`sell_market_with_sltp`)

> **Méthode Sugar :** ouvre une position SELL au marché avec Stop Loss et Take Profit en un seul appel.

**Informations sur l'API :**

* **Méthode :** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Retourne :** le numéro de ticket de la position (`int`)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `sl` | `Optional[float]` | Non | `None` | Prix du Stop Loss (prix absolu) |
| `tp` | `Optional[float]` | Non | `None` | Prix du Take Profit (prix absolu) |
| `sl_pips` | `Optional[float]` | Non | `None` | Stop Loss en pips (alternative à sl) |
| `tp_pips` | `Optional[float]` | Non | `None` | Take Profit en pips (alternative à tp) |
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

- Ouvre une position SELL au prix BID actuel
- Définit automatiquement le Stop Loss et le Take Profit
- Prend en charge à la fois les prix absolus et la notation en pips
- Calcule le SL/TP depuis les pips à l'aide de la valeur du point du symbole

**Comportements clés :**

- SELL : SL au-dessus de l'entrée, TP sous l'entrée
- Peut utiliser des prix absolus (sl, tp) OU des pips (sl_pips, tp_pips)
- Calcul des pips : SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Récupère les infos du symbole si des pips sont utilisés
- Slippage par défaut : 10 points

---

## ⚡ Sous le capot

```
MT5Sugar.sell_market_with_sltp()
    ↓ récupère le prix
MT5Service.get_symbol_tick()
    ↓ si des pips sont fournis, récupère
MT5Sugar.get_symbol_info()
    ↓ calcule les prix SL/TP
    ↓ construit OrderSendRequest avec SL/TP
MT5Service.place_order()
    ↓ appelle
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**Chaîne d'appels :**

1. Sugar récupère le tick actuel (prix BID)
2. Si sl_pips ou tp_pips sont fournis, récupère les infos du symbole pour la valeur du point
3. Calcule les prix SL/TP : SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Construit OrderSendRequest avec les champs stop_loss et take_profit
5. Envoie l'ordre via Service → Account → gRPC
6. Retourne le numéro de ticket en cas de succès

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quand l'utiliser

**Utilisez `sell_market_with_sltp()` lorsque :**

- Vous avez besoin de gestion du risque dès l'entrée (SL/TP requis)
- Vous voulez définir le SL/TP en pips (plus simple que de calculer les prix)
- Vous mettez en œuvre des stratégies automatisées à risque/rendement fixe
- Vous vous attendez à une baisse du prix avec un risque défini

**Ne l'utilisez pas lorsque :**

- Vous voulez ajouter le SL/TP plus tard (utilisez `sell_market()` puis `modify_position_sltp()`)
- Vous avez besoin d'une logique de modification d'ordre complexe
- Le SL/TP n'est pas requis initialement

---

## 🔗 Exemples

### Exemple 1 : Utilisation des pips (recommandé)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir un SELL avec SL de 50 pips et TP de 100 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips au-dessus de l'entrée
        tp_pips=100,  # Take Profit 100 pips sous l'entrée
        comment="1:2 risk/reward"
    )

    print(f"Position SELL ouverte : #{ticket}")
    print(f"SL : 50 pips, TP : 100 pips (R/R 1:2)")

# Sortie :
# Position SELL ouverte : #123456796
# SL : 50 pips, TP : 100 pips (R/R 1:2)
```

### Exemple 2 : Utilisation des prix absolus

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtenir le prix actuel
    bid = await sugar.get_bid()  # 1.0850

    # Ouvrir un SELL avec des prix SL/TP précis
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss à 1.0900 (au-dessus de l'entrée)
        tp=1.0750,  # Take Profit à 1.0750 (sous l'entrée)
        comment="Resistance/Support levels"
    )

    print(f"SELL à {bid}")
    print(f"SL : 1.0900, TP : 1.0750")
```

### Exemple 3 : Stratégie de tendance baissière

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Vérifier si en tendance baissière (simplifié)
    bid = await sugar.get_bid()

    # Ouvrir un SELL en anticipant la continuation
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Stop serré
        tp_pips=120,  # 3x le rendement
        comment="Downtrend continuation"
    )

    print(f"Position SELL : #{ticket}")
    print(f"Risque/Rendement : 1:3")

    # Surveiller la position
    floating_profit = await sugar.get_floating_profit()
    print(f"P&L actuel : ${floating_profit:.2f}")
```

---

## Pièges courants

**Piège 1 : Mauvais sens du SL/TP pour un SELL**
```python
# ERREUR : SL sous l'entrée, TP au-dessus de l'entrée (à l'envers !)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # FAUX : SL sous l'entrée
    tp=1.0900   # FAUX : TP au-dessus de l'entrée
)
# L'ordre échouera probablement ou se déclenchera immédiatement
```

**Solution :** rappelez-vous SELL : SL au-dessus, TP en dessous
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Correct : SL au-dessus de l'entrée (50 pips)
    tp=1.0750   # Correct : TP sous l'entrée (100 pips)
)
```

**Piège 2 : Confondre la logique SL/TP du BUY et du SELL**
```python
# BUY : SL en dessous, TP au-dessus
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips SOUS l'entrée
    tp_pips=100  # 100 pips AU-DESSUS de l'entrée
)

# SELL : SL au-dessus, TP en dessous (l'inverse !)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips AU-DESSUS de l'entrée
    tp_pips=100  # 100 pips SOUS l'entrée
)
```

**Piège 3 : Utiliser les mêmes prix absolus pour plusieurs trades**
```python
# ERREUR : le marché a bougé, les anciens prix SL/TP sont invalides
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 heure plus tard, prix à 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Toujours valide mais très loin (100 pips !)
    tp=1.0750   # Déjà atteint ! L'ordre échoue
)
```

**Solution :** utilisez les pips pour un comportement cohérent
```python
# Fonctionne quel que soit le prix actuel
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Plus tard, fonctionne toujours correctement
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Astuces de pro

**Astuce 1 : SELL suiveur avec amélioration de l'entrée**
```python
# Si le prix baisse, attendre une meilleure entrée
initial_bid = await sugar.get_bid()  # 1.0850

# Attendre 60 secondes
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Meilleure entrée (le prix a baissé)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Astuce 2 : Combiner avec les niveaux de résistance**
```python
# Vendre à la résistance avec SL au-dessus de la résistance
resistance = 1.0900
bid = await sugar.get_bid()

# Ne trader que si proche de la résistance
if abs(bid - resistance) < 0.0010:  # À moins de 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips au-dessus de la résistance
        tp=resistance - 0.0100,  # TP 100 pips en dessous
        comment="Sell at resistance"
    )
```

**Astuce 3 : Entrée progressive avec plusieurs positions**
```python
# Ouvrir plusieurs positions SELL avec différents niveaux de TP
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # TP de 50, 75, 100 pips

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"{len(tickets)} positions progressives ouvertes")
```

---

## 📚 Voir aussi

- [buy_market_with_sltp](buy_market_with_sltp.md) - Ouvrir un BUY avec SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT avec SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Ouvrir un SELL sans SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifier le SL/TP après ouverture
