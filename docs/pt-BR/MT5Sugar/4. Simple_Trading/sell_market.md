# Open SELL Position at Market (`sell_market`)

> **Método Sugar:** Abre uma posição SELL ao preço de mercado atual em uma única chamada.

**Informações da API:**

* **Método:** `sugar.sell_market(symbol, volume, comment, magic)`
* **Retorna:** Número do ticket da posição (`int`)
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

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

## 🔽 Parâmetros de Entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Não | `None` | Símbolo de trading (usa o padrão se não especificado) |
| `volume` | `float` | Não | `0.01` | Volume da posição em lots |
| `comment` | `str` | Não | `""` | Comentário da ordem (visível no terminal) |
| `magic` | `int` | Não | `0` | Magic number para identificação da ordem |

---

## Valor de Retorno

| Tipo | Descrição |
|------|-------------|
| `int` | Número do ticket da posição (identificador único) |

**Levanta:**

- `ValueError` se o símbolo não for especificado e nenhum padrão estiver definido
- `RuntimeError` se a execução da ordem falhar (returned_code != 10009)

---

## 🏛️ Essencial

**O que faz:**

- Obtém o preço BID atual do terminal
- Cria uma solicitação de ordem a mercado SELL
- Executa a ordem com tolerância de slippage de 10 points
- Retorna o número do ticket em caso de sucesso

**Comportamentos principais:**

- SELL = lucro quando o preço CAI
- Usa o preço BID (preço mais baixo)
- Slippage padrão: 10 points
- Levanta uma exceção se a ordem falhar
- A posição abre imediatamente a mercado

---

## ⚡ Nos Bastidores

```
MT5Sugar.sell_market()
    ↓ obtém o preço
MT5Service.get_symbol_tick()
    ↓ monta OrderSendRequest
MT5Service.place_order()
    ↓ chama
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ Terminal MT5
```

**Cadeia de chamadas:**

1. O Sugar obtém o tick atual pela camada Service
2. O Sugar monta OrderSendRequest com TMT5_ORDER_TYPE_SELL
3. O Sugar chama Service.place_order() com a solicitação
4. O Service repassa para Account.order_send()
5. O Account envia a solicitação gRPC ao terminal
6. O Sugar valida returned_code == 10009 (TRADE_RETCODE_DONE)
7. Retorna o número do ticket a partir de result.order

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:613`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando Usar

**Use `sell_market()` quando:**

- Você espera que o preço CAIA
- Precisar de execução imediata da posição
- Não precisar de Stop Loss ou Take Profit (entrada simples)
- Construir estratégias de trading básicas

**Não use quando:**

- Precisar de SL/TP na entrada (use `sell_market_with_sltp()`)
- Quiser entrar a um preço específico (use `sell_limit()` ou `sell_stop()`)
- O mercado estiver fechado ou ilíquido
- O preço estiver se movendo rápido demais (considere ordens pendentes)

---

## 🔗 Exemplos

### Exemplo 1: Posição SELL Básica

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

    # Abre uma posição SELL com o volume padrão (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Posição aberta: #{ticket}")

# Saída:
# Posição aberta: #123456790
```

### Exemplo 2: SELL com Parâmetros Personalizados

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

    # Abre uma posição SELL de 0.1 lot em GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### Exemplo 3: Estratégia de Hedge (BUY + SELL)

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
        # Abre posições opostas para fazer hedge
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge aberto: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Monitore e feche o lado lucrativo depois
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")

    except RuntimeError as e:
        print(f"Falha no hedge: {e}")
```

---

## Armadilhas Comuns

**Armadilha 1: Confundir BUY e SELL**
```python
# ERRADO: Achar que SELL significa "vender para fechar" uma posição
# SELL abre uma NOVA posição que lucra com a queda do preço
ticket = await sugar.sell_market()  # Abre uma nova posição SELL

# Para fechar a posição, use close_position() em vez disso
await sugar.close_position(ticket)
```

**Solução:** Lembre-se de que SELL = abrir posição vendida
```python
# Abre uma posição vendida (SELL)
sell_ticket = await sugar.sell_market()  # Lucro se o preço cair

# Fecha essa posição
await sugar.close_position(sell_ticket)
```

**Armadilha 2: Pensar em ASK em vez de BID**
```python
# O SELL usa o preço BID (mais baixo)
# Se os preços atuais forem: BID=1.08430, ASK=1.08445
# O SELL abre em 1.08430 (BID)
# Lucro se o preço cair abaixo de 1.08430
```

**Solução:** Lembre-se: SELL usa BID, BUY usa ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# O SELL abre no BID
sell_ticket = await sugar.sell_market()  # Abre em 1.08430
```

**Armadilha 3: Expectativas erradas sobre a direção do lucro**
```python
# ERRADO: Esperar lucro quando o preço sobe
ticket = await sugar.sell_market()
# O preço vai de 1.0843 → 1.0850
# Resultado: PREJUÍZO (não lucro)

# CORRETO: Lucro quando o preço cai
ticket = await sugar.sell_market()
# O preço vai de 1.0843 → 1.0835
# Resultado: LUCRO
```

---

## Dicas Profissionais

**Dica 1: Verifique a tendência antes do SELL**
```python
# Cruzamento de média móvel simples para a tendência
current_price = await sugar.get_bid()

# SELL quando o preço está abaixo da média móvel (tendência de baixa)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**Dica 2: Combine com o monitoramento de posição**
```python
import asyncio

# Abre o SELL e monitora o lucro
ticket = await sugar.sell_market(volume=0.1)

# Consulta o lucro da posição até o alvo ser atingido
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # a posição não está mais aberta
    print(f"Lucro atual: ${pos.profit:.2f}")

    # Fecha se o alvo de lucro for atingido
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**Dica 3: Verifique o spread antes do SELL**
```python
# Garante um spread apertado antes de vender
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips para EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread largo demais para o SELL: {spread}")
```

---

## 📚 Veja Também

- [buy_market](buy_market.md) - Abrir posição BUY a mercado
- [sell_limit](sell_limit.md) - Colocar ordem pendente SELL LIMIT
- [sell_stop](sell_stop.md) - Colocar ordem pendente SELL STOP
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - Abrir SELL com SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Fechar posição por ticket
