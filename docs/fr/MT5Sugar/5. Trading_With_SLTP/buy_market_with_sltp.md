# Ouvrir une position BUY avec SL/TP (`buy_market_with_sltp`)

> **Méthode Sugar :** ouvre une position BUY au marché avec Stop Loss et Take Profit en un seul appel.

**Informations sur l'API :**

* **Méthode :** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Retourne :** le numéro de ticket de la position (`int`)
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def buy_market_with_sltp(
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

- Ouvre une position BUY au prix ASK actuel
- Définit automatiquement le Stop Loss et le Take Profit
- Prend en charge à la fois les prix absolus et la notation en pips
- Calcule le SL/TP depuis les pips à l'aide de la valeur du point du symbole

**Comportements clés :**

- BUY : SL sous l'entrée, TP au-dessus de l'entrée
- Peut utiliser des prix absolus (sl, tp) OU des pips (sl_pips, tp_pips)
- Calcul des pips : `price ± (pips × point × 10)`
- Récupère les infos du symbole si des pips sont utilisés
- Slippage par défaut : 10 points

---

## ⚡ Sous le capot

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar récupère le tick actuel (prix ASK)
2. Si sl_pips ou tp_pips sont fournis, récupère les infos du symbole pour la valeur du point
3. Calcule les prix SL/TP : SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Construit OrderSendRequest avec les champs stop_loss et take_profit
5. Envoie l'ordre via Service → Account → gRPC
6. Retourne le numéro de ticket en cas de succès

**Fichiers associés :**

- Sugar: `src/pymt5/mt5_sugar.py:824`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quand l'utiliser

**Utilisez `buy_market_with_sltp()` lorsque :**

- Vous avez besoin de gestion du risque dès l'entrée (SL/TP requis)
- Vous voulez définir le SL/TP en pips (plus simple que de calculer les prix)
- Vous mettez en œuvre des stratégies automatisées à risque/rendement fixe
- Vous avez besoin d'ouvrir une position protégée immédiatement

**Ne l'utilisez pas lorsque :**

- Vous voulez ajouter le SL/TP plus tard (utilisez `buy_market()` puis `modify_position_sltp()`)
- Vous avez besoin d'une logique de modification d'ordre complexe
- Le SL/TP n'est pas requis initialement

---

## 🔗 Exemples

### Exemple 1 : Utilisation des pips (recommandé)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Ouvrir un BUY avec SL de 50 pips et TP de 100 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips sous l'entrée
        tp_pips=100,  # Take Profit 100 pips au-dessus de l'entrée
        comment="1:2 risk/reward"
    )

    print(f"Position BUY ouverte : #{ticket}")
    print(f"SL : 50 pips, TP : 100 pips (R/R 1:2)")

# Sortie :
# Position BUY ouverte : #123456795
# SL : 50 pips, TP : 100 pips (R/R 1:2)
```

### Exemple 2 : Utilisation des prix absolus

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Obtenir le prix actuel
    ask = await sugar.get_ask()  # 1.0850

    # Ouvrir un BUY avec des prix SL/TP précis
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss à 1.0800
        tp=1.0950,  # Take Profit à 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY à {ask}")
    print(f"SL : 1.0800, TP : 1.0950")
```

### Exemple 3 : Stratégie de gestion du risque

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Risque fixe : 1 % du balance du compte
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # Risque de 1 %

    # Calculer le volume en fonction d'un SL de 50 pips
    # Pour EURUSD : 1 pip = 1 $ par 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Simplifié

    # Ouvrir avec un risque/rendement 1:2
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x le rendement
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Position : #{ticket}")
    print(f"Risque : ${risk_amount:.2f} (1 % de ${balance})")
    print(f"Volume : {volume:.2f} lots")
```

---

## Pièges courants

**Piège 1 : Mélanger pips et prix**
```python
# ERREUR : ne mélangez pas sl/tp avec sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Prix absolu
    tp_pips=100     # Pips
)
# Les deux seront utilisés, tp_pips écrase tp
```

**Solution :** utilisez soit l'absolu, soit les pips, pas les deux
```python
# Option 1 : tout en pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Option 2 : tout en absolu
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**Piège 2 : Mauvais sens du SL/TP pour un BUY**
```python
# ERREUR : SL au-dessus de l'entrée, TP sous l'entrée (à l'envers !)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # FAUX : SL au-dessus de l'entrée
    tp=1.0800   # FAUX : TP sous l'entrée
)
# L'ordre échouera probablement ou se déclenchera immédiatement
```

**Solution :** rappelez-vous BUY : SL en dessous, TP au-dessus
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Correct : SL sous l'entrée (50 pips)
    tp=1.0950   # Correct : TP au-dessus de l'entrée (100 pips)
)
```

**Piège 3 : SL/TP trop proche de l'entrée**
```python
# ERREUR : niveau de stop minimal du courtier non respecté
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Trop proche (le minimum du courtier est de 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**Solution :** vérifiez le niveau de stop minimal du courtier
```python
# Utilisez des distances SL/TP raisonnables
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Au-dessus du minimum du courtier
    tp_pips=40
)
```

---

## Astuces de pro

**Astuce 1 : Ratio risque/rendement rapide 1:2**
```python
# Définir le TP à 2x le SL pour un R/R 1:2
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**Astuce 2 : Utilisez les pips pour un risque cohérent entre symboles**
```python
# Les mêmes valeurs de pips fonctionnent sur différents symboles
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"Position {symbol} : #{ticket}")
```

**Astuce 3 : Calculez le montant de risque réel**
```python
# Vérifier le risque réel en dollars avant de trader
sl_pips = 50
volume = 0.1

# Pour EURUSD : 1 pip ≈ 1 $ par 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Risque : ${risk_dollars} pour {volume} lots avec SL de {sl_pips} pips")

if risk_dollars <= 100:  # Vérification du risque max
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 Voir aussi

- [sell_market_with_sltp](sell_market_with_sltp.md) - Ouvrir un SELL avec SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT avec SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - Ouvrir un BUY sans SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modifier le SL/TP après ouverture
