# Open BUY Position at Market (`buy_market`)

> **Método Sugar:** Abre uma posição BUY ao preço de mercado atual em uma única chamada.

**Informações da API:**

* **Método:** `sugar.buy_market(symbol, volume, comment, magic)`
* **Retorna:** Número do ticket da posição (`int`)
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do Método

```python
async def buy_market(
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

- Obtém o preço ASK atual do terminal
- Cria uma solicitação de ordem a mercado BUY
- Executa a ordem com tolerância de slippage de 10 points
- Retorna o número do ticket em caso de sucesso

**Comportamentos principais:**

- BUY = lucro quando o preço SOBE
- Usa o preço ASK (preço mais alto)
- Slippage padrão: 10 points
- Levanta uma exceção se a ordem falhar
- A posição abre imediatamente a mercado

---

## ⚡ Nos Bastidores

```
MT5Sugar.buy_market()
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
2. O Sugar monta OrderSendRequest com TMT5_ORDER_TYPE_BUY
3. O Sugar chama Service.place_order() com a solicitação
4. O Service repassa para Account.order_send()
5. O Account envia a solicitação gRPC ao terminal
6. O Sugar valida returned_code == 10009 (TRADE_RETCODE_DONE)
7. Retorna o número do ticket a partir de result.order

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:568`
- Service: `src/pymt5/mt5_service.py:929`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## Quando Usar

**Use `buy_market()` quando:**

- Você espera que o preço SUBA
- Precisar de execução imediata da posição
- Não precisar de Stop Loss ou Take Profit (entrada simples)
- Construir estratégias de trading básicas

**Não use quando:**

- Precisar de SL/TP na entrada (use `buy_market_with_sltp()`)
- Quiser entrar a um preço específico (use `buy_limit()` ou `buy_stop()`)
- O mercado estiver fechado ou ilíquido
- O preço estiver se movendo rápido demais (considere ordens pendentes)

---

## 🔗 Exemplos

### Exemplo 1: Posição BUY Básica

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Abre uma posição BUY com o volume padrão (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Posição aberta: #{ticket}")

# Saída:
# Posição aberta: #123456789
```

### Exemplo 2: BUY com Parâmetros Personalizados

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Abre uma posição BUY de 0.1 lot em GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### Exemplo 3: Tratamento de Erros

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Sucesso! Ticket: {ticket}")

        # Obtém o saldo atual após o trade
        balance = await sugar.get_balance()
        print(f"Novo saldo: ${balance}")

    except RuntimeError as e:
        print(f"Falha na ordem: {e}")
        # Trata a falha (ex.: margem insuficiente, mercado fechado)
```

---

## Armadilhas Comuns

**Armadilha 1: Nenhum símbolo especificado**
```python
# ERRO: Nenhum símbolo padrão definido
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Levanta ValueError
```

**Solução:** Sempre defina um padrão ou passe o símbolo explicitamente
```python
# Opção 1: Definir o padrão
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Opção 2: Passar explicitamente
ticket = await sugar.buy_market(symbol="EURUSD")
```

**Armadilha 2: Margem insuficiente**
```python
# ERRO: Tentando abrir uma posição maior do que a margem da conta permite
try:
    ticket = await sugar.buy_market(volume=10.0)  # Grande demais
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**Solução:** Verifique a margem livre antes de operar
```python
free_margin = await sugar.get_free_margin()
# Calcula um volume seguro com base na margem livre
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**Armadilha 3: Mercado fechado**
```python
# ERRO: Tentando operar durante o fim de semana ou feriados
try:
    ticket = await sugar.buy_market()  # Mercado fechado
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**Solução:** Verifique o horário de mercado ou trate com elegância
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Mercado fechado, tentará novamente mais tarde")
    else:
        raise
```

---

## Dicas Profissionais

**Dica 1: Salve o ticket para operações posteriores**
```python
# Abre a posição e salva o ticket
ticket = await sugar.buy_market(volume=0.1)

# Depois: fecha esta posição específica
await sugar.close_position(ticket)
```

**Dica 2: Use magic numbers para agrupar trades**
```python
# Os trades da Estratégia 1 usam magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Os trades da Estratégia 2 usam magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Fecha apenas os trades da estratégia 1 filtrando pelo magic number
```

**Dica 3: Verifique o preço antes de abrir**
```python
# Valida se o preço de entrada é razoável
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Só opera se o spread for razoável
if spread < 0.0005:  # 5 pips para EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread largo demais: {spread}")
```

---

## 📚 Veja Também

- [sell_market](sell_market.md) - Abrir posição SELL a mercado
- [buy_limit](buy_limit.md) - Colocar ordem pendente BUY LIMIT
- [buy_stop](buy_stop.md) - Colocar ordem pendente BUY STOP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - Abrir BUY com SL/TP
- [close_position](../6.%20Position_Management/close_position.md) - Fechar posição por ticket
