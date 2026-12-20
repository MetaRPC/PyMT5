# Verificar o status da conexão (`is_connected`)

> **Método Sugar:** Verifica se a conexão gRPC com o servidor MT5 está ativa.

**Informações da API:**

* **Método:** `sugar.is_connected()`
* **Retorna:** `True` se estiver conectado, `False` caso contrário
* **Camada:** ALTA (MT5Sugar)
* **Tipo:** Método síncrono (sem async/await)

---

## Assinatura do método

```python
def is_connected(self) -> bool
```

---

## 🔽 Parâmetros de entrada

Nenhum

---

## Valor de retorno

| Tipo | Descrição |
|------|-------------|
| `bool` | `True` se o canal gRPC estiver READY ou IDLE, `False` caso contrário |

---

## 🏛️ O essencial

**O que faz:**

- Verifica o estado de conectividade do canal gRPC
- Retorna True para os estados READY ou IDLE
- Retorna False se o canal estiver indisponível ou em estado de erro
- Não tenta conectar (verificação não bloqueante)

**Comportamentos-chave:**

- Método síncrono (não precisa de await)
- Seguro de chamar a qualquer momento (captura exceções)
- Não modifica o estado da conexão
- Retorna False em qualquer exceção

---

## ⚡ Nos bastidores

```
MT5Sugar.is_connected()
    ↓ acessa
MT5Service.get_account()
    ↓ verifica o estado do canal
grpc.Channel.get_state(try_to_connect=False)
    ↓ retorna
ChannelConnectivity enum (READY/IDLE/...)
```

**Cadeia de chamadas:**

1. O Sugar acessa o MT5Account subjacente a partir do service
2. Verifica se a conta tem o atributo channel
3. Chama channel.get_state() com try_to_connect=False
4. Compara o estado com READY ou IDLE
5. Retorna True se estiver conectado, False caso contrário
6. Captura todas as exceções e retorna False

**Arquivos relacionados:**
- Sugar: `src/pymt5/mt5_sugar.py:291`

---

## Quando usar

**Use `is_connected()` quando:**

- Estiver verificando a conexão antes de operações
- Estiver implementando monitoramento de saúde da conexão
- Estiver validando o estado antes de operações críticas
- Estiver construindo lógica de nova tentativa de conexão

**Não use quando:**

- Quiser fazer ping no servidor (use `ping()`)
- Precisar testar a responsividade real do servidor
- Quiser estabelecer a conexão (use quick_connect())

---

## 🔗 Exemplos

### Exemplo 1: Verificação básica de conexão

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# Cria a instância do MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# Verifica a conexão (não precisa de await - síncrono)
if sugar.is_connected():
    print("Conectado ao servidor MT5")
else:
    print("Não conectado")

# Saída:
# Conectado ao servidor MT5
```

### Exemplo 2: Operações condicionais

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Conecta primeiro
    await sugar.quick_connect("FxPro-MT5 Demo")

    # Verifica antes da operação
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"Saldo: ${balance}")
    else:
        print("Não é possível obter o saldo - não conectado")
```

### Exemplo 3: Loop de monitoramento da conexão

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Monitora a conexão a cada 10 segundos
    while True:
        if sugar.is_connected():
            print("Conexão OK")
        else:
            print("Conexão perdida - reconectando...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## Armadilhas comuns

**Armadilha 1: Confundir com ping**
```python
# is_connected() verifica apenas o estado do canal, não a saúde do servidor
if sugar.is_connected():
    # O canal está aberto, mas o servidor pode não responder
    pass
```

**Solução:** Use ping() para uma verificação real da saúde do servidor
```python
# Verifica o estado do canal
channel_ok = sugar.is_connected()

# Verifica a responsividade do servidor
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("Totalmente conectado e respondendo")
```

**Armadilha 2: Usar await (é síncrono)**
```python
# ERRO: is_connected() NÃO é async
connected = await sugar.is_connected()  # SyntaxError
```

**Solução:** Chame sem await
```python
# Correto: chamada síncrona
connected = sugar.is_connected()
```

**Armadilha 3: Supor que False significa falha permanente**
```python
if not sugar.is_connected():
    print("Conexão perdida permanentemente")
    # Não necessariamente verdade - pode estar apenas inicializando
```

**Solução:** Combine com lógica de nova tentativa
```python
if not sugar.is_connected():
    print("Não conectado - tentando conectar")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## Dicas profissionais

**Dica 1: Verificação rápida pré-voo**
```python
# Verifique antes de operações críticas
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# Prossiga com as operações
balance = await sugar.get_balance()
```

**Dica 2: Use em uma asserção para depuração**
```python
# Garante a conexão nos testes
assert sugar.is_connected(), "Must be connected before test"

# Executa as operações de teste
await sugar.buy_market(volume=0.01)
```

**Dica 3: Registre as mudanças de estado da conexão**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("Conexão restaurada")
        else:
            print("Conexão perdida")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 Veja também

- [ping](ping.md) - Testar a responsividade do servidor
- [quick_connect](quick_connect.md) - Conectar ao cluster MT5
