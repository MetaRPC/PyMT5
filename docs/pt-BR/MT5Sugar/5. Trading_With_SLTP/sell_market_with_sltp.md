# Abrir posição SELL com SL/TP (`sell_market_with_sltp`)

> **Método Sugar:** Abre uma posição SELL a mercado com Stop Loss e Take Profit em uma única chamada.

**Informações da API:**

* **Método:** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **Retorna:** Número do ticket da posição (`int`)
* **Camada:** ALTA (MT5Sugar)

---

## Assinatura do método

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

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Não | `None` | Símbolo de trading (usa o padrão se não especificado) |
| `volume` | `float` | Não | `0.01` | Volume da posição em lots |
| `sl` | `Optional[float]` | Não | `None` | Preço do Stop Loss (preço absoluto) |
| `tp` | `Optional[float]` | Não | `None` | Preço do Take Profit (preço absoluto) |
| `sl_pips` | `Optional[float]` | Não | `None` | Stop Loss em pips (alternativa ao sl) |
| `tp_pips` | `Optional[float]` | Não | `None` | Take Profit em pips (alternativa ao tp) |
| `comment` | `str` | Não | `""` | Comentário da ordem (visível no terminal) |
| `magic` | `int` | Não | `0` | Magic number para identificação da ordem |

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `int` | Número do ticket da posição (identificador único) |

**Lança:**

- `ValueError` se o símbolo não for especificado e não houver padrão definido
- `RuntimeError` se a execução da ordem falhar (returned_code != 10009)

---

## 🏛️ Essencial

**O que faz:**

- Abre uma posição SELL ao preço BID atual
- Define Stop Loss e Take Profit automaticamente
- Suporta tanto preços absolutos quanto notação em pips
- Calcula SL/TP a partir dos pips usando o valor do point do símbolo

**Comportamentos-chave:**

- SELL: SL acima da entrada, TP abaixo da entrada
- Pode usar preços absolutos (sl, tp) OU pips (sl_pips, tp_pips)
- Cálculo de pips: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- Busca as informações do símbolo se pips forem usados
- Slippage padrão: 10 points

---

## ⚡ Nos bastidores

```
MT5Sugar.sell_market_with_sltp()
    ↓ busca o preço
MT5Service.get_symbol_tick()
    ↓ se pips forem fornecidos, busca
MT5Sugar.get_symbol_info()
    ↓ calcula os preços de SL/TP
    ↓ monta OrderSendRequest com SL/TP
MT5Service.place_order()
    ↓ chama
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar busca o tick atual (preço BID)
2. Se sl_pips ou tp_pips forem fornecidos, busca as informações do símbolo para o valor do point
3. Calcula os preços de SL/TP: SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. Monta OrderSendRequest com os campos stop_loss e take_profit
5. Envia a ordem por Service → Account → gRPC
6. Retorna o número do ticket em caso de sucesso

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:903`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando usar

**Use `sell_market_with_sltp()` quando:**

- Precisar de gerenciamento de risco desde a entrada (SL/TP obrigatórios)
- Quiser definir SL/TP em pips (mais fácil do que calcular preços)
- Implementar estratégias automatizadas com risk/reward fixo
- Esperar que o preço caia com risco definido

**Não use quando:**

- Quiser adicionar SL/TP depois (use `sell_market()` e então `modify_position_sltp()`)
- Precisar de lógica complexa de modificação de ordem
- SL/TP não forem necessários inicialmente

---

## 🔗 Exemplos

### Exemplo 1: Usando Pips (Recomendado)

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

    # Abre SELL com 50 pips de SL e 100 pips de TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips acima da entrada
        tp_pips=100,  # Take Profit 100 pips abaixo da entrada
        comment="1:2 risk/reward"
    )

    print(f"Posição SELL aberta: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Saída:
# Posição SELL aberta: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### Exemplo 2: Usando Preços Absolutos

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

    # Obtém o preço atual
    bid = await sugar.get_bid()  # 1.0850

    # Abre SELL com preços específicos de SL/TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss em 1.0900 (acima da entrada)
        tp=1.0750,  # Take Profit em 1.0750 (abaixo da entrada)
        comment="Resistance/Support levels"
    )

    print(f"SELL em {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### Exemplo 3: Estratégia de Tendência de Baixa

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

    # Verifica se está em tendência de baixa (simplificado)
    bid = await sugar.get_bid()

    # Abre SELL esperando continuação
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Stop apertado
        tp_pips=120,  # 3x de reward
        comment="Downtrend continuation"
    )

    print(f"Posição SELL: #{ticket}")
    print(f"Risk/Reward: 1:3")

    # Monitora a posição
    floating_profit = await sugar.get_floating_profit()
    print(f"P&L atual: ${floating_profit:.2f}")
```

---

## Armadilhas comuns

**Armadilha 1: Direção errada de SL/TP para SELL**
```python
# ERRO: SL abaixo da entrada, TP acima da entrada (invertido!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # ERRADO: SL abaixo da entrada
    tp=1.0900   # ERRADO: TP acima da entrada
)
# A ordem provavelmente falhará ou será acionada imediatamente
```

**Solução:** Lembre-se SELL: SL acima, TP abaixo
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Correto: SL acima da entrada (50 pips)
    tp=1.0750   # Correto: TP abaixo da entrada (100 pips)
)
```

**Armadilha 2: Confundir a lógica de SL/TP de BUY e SELL**
```python
# BUY: SL abaixo, TP acima
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips ABAIXO da entrada
    tp_pips=100  # 100 pips ACIMA da entrada
)

# SELL: SL acima, TP abaixo (oposto!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips ACIMA da entrada
    tp_pips=100  # 100 pips ABAIXO da entrada
)
```

**Armadilha 3: Usar os mesmos preços absolutos para múltiplos trades**
```python
# ERRO: O mercado se moveu, os preços antigos de SL/TP ficaram inválidos
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 hora depois, preço em 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Ainda válido, mas muito distante (100 pips!)
    tp=1.0750   # Já atingido! A ordem falha
)
```

**Solução:** Use pips para comportamento consistente
```python
# Funciona independentemente do preço atual
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Mais tarde, ainda funciona corretamente
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## Dicas profissionais

**Dica 1: SELL com trailing e entrada melhorada**
```python
# Se o preço estiver caindo, aguarde uma entrada melhor
initial_bid = await sugar.get_bid()  # 1.0850

# Aguarda 60 segundos
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Entrada melhor (preço caiu)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**Dica 2: Combine com níveis de resistência**
```python
# Vende na resistência com SL acima da resistência
resistance = 1.0900
bid = await sugar.get_bid()

# Só opera se estiver perto da resistência
if abs(bid - resistance) < 0.0010:  # Dentro de 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips acima da resistência
        tp=resistance - 0.0100,  # TP 100 pips abaixo
        comment="Sell at resistance"
    )
```

**Dica 3: Entre em escala com múltiplas posições**
```python
# Abre múltiplas posições SELL com diferentes níveis de TP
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

print(f"Abertas {len(tickets)} posições escalonadas")
```

---

## 📚 Veja também

- [buy_market_with_sltp](buy_market_with_sltp.md) - Abrir BUY com SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - SELL LIMIT com SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) - Abrir SELL sem SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modificar SL/TP após a abertura
