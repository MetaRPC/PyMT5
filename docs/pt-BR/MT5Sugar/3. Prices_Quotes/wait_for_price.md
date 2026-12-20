# Aguardar atualização de preço (`wait_for_price`)

> **Método Sugar:** Aguarda uma atualização de preço válida com timeout configurável.

**Informações da API:**

* **Método:** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **Retorna:** dataclass `PriceInfo` quando o preço é recebido
* **Camada:** HIGH (MT5Sugar)

---

## Assinatura do método

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 Parâmetros de entrada

| Parâmetro | Tipo | Obrigatório | Padrão | Descrição |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | Não | `None` | Nome do símbolo (usa o padrão se não especificado) |
| `timeout` | `float` | Não | `5.0` | Tempo máximo de espera em segundos |

---

## Valor de retorno

| Campo | Tipo | Descrição |
|-------|------|-------------|
| `symbol` | `str` | Nome do símbolo |
| `bid` | `float` | Preço BID atual (preço de venda) |
| `ask` | `float` | Preço ASK atual (preço de compra) |
| `spread` | `float` | Spread atual (ask - bid) |
| `time` | `datetime` | Timestamp do preço |

---

## 🏛️ Essencial

**O que faz:**

- Tenta buscar o preço dentro do período de timeout
- Usa asyncio.timeout para uma operação com tempo limitado
- Lança TimeoutError se nenhum preço for recebido a tempo
- Retorna PriceInfo em caso de sucesso

**Comportamentos principais:**

- Lança `ValueError` se nenhum símbolo for especificado e nenhum padrão estiver definido
- Lança `TimeoutError` se o timeout expirar antes de o preço ser recebido
- O timeout padrão é de 5 segundos
- Internamente chama `get_price_info()`

---

## ⚡ Nos bastidores

```
MT5Sugar.wait_for_price()
    ↓ envolve com timeout
MT5Sugar.get_price_info()
    ↓ chama
MT5Service.get_symbol_tick()
    ↓ chama
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**Cadeia de chamadas:**

1. O Sugar envolve get_price_info() com o contexto asyncio.timeout
2. Se o preço for recebido dentro do timeout, retorna PriceInfo
3. Se o timeout expirar, lança TimeoutError com uma mensagem descritiva
4. O mecanismo de timeout evita o travamento indefinido

**Arquivos relacionados:**

- Sugar: `src/pymt5/mt5_sugar.py:545`
- Chamada interna para get_price_info: `src/pymt5/mt5_sugar.py:530`

---

## Quando usar

**Use `wait_for_price()` quando:**

- Estiver inicializando e precisar garantir a conexão com o mercado
- Estiver validando se o símbolo tem cotações ao vivo
- Precisar de um preço com garantia de timeout
- Estiver construindo sequências de inicialização robustas

**Não use quando:**

- Você souber que o mercado está aberto (use `get_price_info()`)
- Precisar de atualizações via streaming (use o streaming de lucro de posição)
- O timeout não for importante (use `get_price_info()`)

---

## 🔗 Exemplos

### Exemplo 1: Inicialização segura da conexão

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Aguardar até 10 segundos por um preço válido
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"Conexão validada! BID: {price.bid}")

    except TimeoutError as e:
        print(f"Falha ao obter o preço: {e}")
        await sugar.disconnect()
        return

    # Continuar com a lógica de trading
    await sugar.disconnect()
```

### Exemplo 2: Validação de vários símbolos

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}: OK (BID: {price.bid})")

        except TimeoutError:
            print(f"{symbol}: Nenhuma cotação disponível")

    await sugar.disconnect()
```

### Exemplo 3: Retry com backoff exponencial

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"Sucesso na tentativa {attempt + 1}")
            print(f"BID: {price.bid}, ASK: {price.ask}")
            break

        except TimeoutError:
            print(f"Tentativa {attempt + 1} falhou, tentando novamente...")
            timeout *= 2  # Backoff exponencial

            if attempt == max_attempts - 1:
                print("Todas as tentativas falharam")

    await sugar.disconnect()
```

---

## Armadilhas comuns

**Armadilha 1: Timeout curto demais**
```python
# ERRO: Timeout curto demais para conexões lentas
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # Falha mesmo com uma conexão válida
    pass
```

**Solução:** Use um timeout razoável (5-10 segundos)
```python
# Dê tempo suficiente para a rede e o terminal
price = await sugar.wait_for_price(timeout=10.0)
```

**Armadilha 2: Usar durante o mercado fechado**
```python
# Mercado fechado, sempre vai dar timeout
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # Esperado durante fins de semana/feriados
    pass
```

**Solução:** Verifique o horário do mercado primeiro ou trate o timeout de forma elegante
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("O mercado pode estar fechado ou o símbolo indisponível")
```

**Armadilha 3: Não tratar o TimeoutError**
```python
# ERRO: Exceção não tratada derruba o programa
price = await sugar.wait_for_price(timeout=3.0)  # Pode lançar!
```

**Solução:** Sempre envolva em try-except
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # Trate o timeout de forma elegante
    logger.error(f"Timeout de preço: {e}")
```

---

## Dicas de especialista

**Dica 1: Valide a conexão após conectar**
```python
await sugar.quick_connect("YourBroker-Demo")

# Garanta que a conexão esteja totalmente operacional
try:
    await sugar.wait_for_price(timeout=10.0)
    print("Conexão pronta")
except TimeoutError:
    print("Conexão estabelecida, mas sem dados de mercado")
```

**Dica 2: Use para detectar o horário do mercado**
```python
# Verificação rápida de disponibilidade do mercado
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"Mercado {'aberto' if market_open else 'fechado'}")
```

**Dica 3: Combine com a seleção de símbolo**
```python
# Garanta que o símbolo esteja selecionado e tenha cotações
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# Aguarde o preço para confirmar que a seleção funcionou
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} selecionado e recebendo cotações")
except TimeoutError:
    print(f"Falha na seleção de {symbol} ou sem cotações")
```

---

## 📚 Veja também

- [get_price_info](get_price_info.md) - Obter o preço sem timeout
- [get_bid](get_bid.md) - Obter apenas o preço BID
- [get_ask](get_ask.md) - Obter apenas o preço ASK
- [get_spread](get_spread.md) - Obter apenas o spread
