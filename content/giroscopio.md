# Giroscópio

O Rover não sabe sozinho quanto girou: `turn_degrees()` liga as rodas por um tempo calculado, e o resultado muda com a bateria e o piso. O giroscópio **MPU6050** mede o giro de verdade.

```python
from roverlib import Rover

with Rover.from_config("config.yaml") as rover:    # deixe o Rover parado: calibra por 1 s
    print(rover.imu.get_yaw())                     # graus girados (positivo = direita)
```

Para isso, o `config.yaml` precisa da seção `imu:`. Vazia, ela usa os valores padrão. No PC, o giroscópio é simulado.

## Ligação

O MPU6050 usa o mesmo barramento I²C da placa dos servos (PCA9685). Ligue-o aos pinos dela:

| MPU6050 | PCA9685 | Raspberry Pi 5 |
|---|---|---|
| VCC | VCC | 3,3 V |
| GND | GND | GND |
| SCL | SCL | GPIO 3 (pino 5) |
| SDA | SDA | GPIO 2 (pino 3) |
| AD0 | — | deixe solto (endereço `0x68`) |

!!! warning "VCC, e não V+"
    O PCA9685 tem dois pinos de alimentação. O **VCC** é o de 3,3 V da Raspberry Pi. O **V+** alimenta os servos, com 5 a 6 V, e pode danificar o sensor. Faça a ligação com o Rover desligado.

Prenda a placa **firme e deitada** no chassi, longe dos motores. Se ela puder balançar, o giro medido será o dela.

Confira se os dois dispositivos aparecem, com o I²C já ativado ([Instalação](instalacao.md)):

```bash
i2cdetect -y 1     # 40 = servos, 68 = giroscópio (70 também é da placa dos servos)
```

Depois, rode o exemplo que mostra as leituras sem mover o Rover, na raiz do repositório RoverLib:

```bash
python src/roverlib/plugins/imu/examples/ler_giroscopio.py
```

Gire o Rover com a mão um quarto de volta para a direita. O ângulo deve ir a cerca de **+90**. Se for a -90, a placa está de cabeça para baixo: use `invert: true`.

## Configuração

```yaml
imu:
  address: 0x68
  invert: false
```

As outras opções estão em [Configuração](configuracao.md#imu).

## As leituras

| Método | Devolve |
|---|---|
| `get_yaw()` | quanto o Rover girou, em graus; positivo para a direita. Duas voltas dão 720 |
| `reset_yaw()` | nada: a direção atual passa a ser o 0 |
| `get_turn_rate()` | velocidade de giro, em graus por segundo; positiva para a direita |
| `get_gyro()` | giro nos três eixos do sensor, `(x, y, z)`, em graus por segundo |
| `get_acceleration()` | aceleração nos três eixos, em g. Parado e nivelado: cerca de `(0, 0, 1)` |
| `get_temperature()` | temperatura do chip, em °C |
| `is_responding()` | `True` se há leitura recente |
| `calibrate()` | nada: refaz a calibração, com o Rover parado |

Sem leitura recente (um fio solto, por exemplo), os métodos `get_...` devolvem `None`.

!!! note "Atenção ao sentido em `get_gyro()`"
    Ele mostra os eixos como o sensor os mede: com a placa deitada, `z` é positivo para a **esquerda**. Para o giro do Rover, use `get_turn_rate()`.

## Girando até um ângulo

```python
import time
from roverlib import Rover

def girar_direita(rover, graus, limite=10):
    """Gira até o ângulo pedido. Devolve False se não conseguiu."""
    rover.imu.reset_yaw()
    fim = time.monotonic() + limite
    while time.monotonic() < fim:
        angulo = rover.imu.get_yaw()
        if angulo is None:                    # sem leitura: não dá para continuar
            break
        if angulo >= graus:
            rover.move.stop()
            return True
        rover.move.turn_right(30)
        time.sleep(0.01)
    rover.move.stop()
    return False

with Rover.from_config("config.yaml") as rover:
    girar_direita(rover, 90)
```

O Rover ainda gira um pouco depois do `stop()`, pela inércia. Meça essa sobra e pare antes, ou diminua a velocidade perto do final.

O limite de tempo é importante: sem ele, uma roda travada deixaria o programa girando para sempre. É também o que encerra este programa no PC, porque o giroscópio simulado não acompanha os motores simulados.

## Sem o Rover

No PC, você diz ao giroscópio simulado o que medir:

```python
rover.imu.set_turn_rate(45)     # girando a 45 graus por segundo para a direita
rover.imu.set_yaw(90)           # ou define o ângulo direto
```

## O que esperar do sensor

- **O ângulo desvia com o tempo.** Um erro pequeno na velocidade vai se somando. Chame `reset_yaw()` antes de cada movimento, em vez de usar um ângulo contado desde o início do programa.
- **Ele não sabe onde é o norte.** O 0 é a direção em que o Rover estava no último `reset_yaw()`.
- **Ele não mede distância.** O acelerômetro serve para inclinação e batidas; calcular posição com ele acumula erro depressa demais.

## Problemas comuns

"O Rover se mexeu durante a calibração do giroscópio"
:   O programa começou com o Rover em movimento, na mão ou balançando. Apoie-o e rode de novo.

"não respondeu"
:   Confira os fios e o `i2cdetect -y 1`. Se aparecer `69` no lugar de `68`, use `address: 0x69`.

"não é um MPU6050"
:   Há outro dispositivo nesse endereço. Confira o modelo da placa.

`get_yaw()` devolve `None`, mas `get_turn_rate()` funciona
:   As leituras falharam por um tempo, e não dá para saber quanto o Rover girou nele. Chame `reset_yaw()`. Se acontecer sempre que um servo se move, a alimentação está caindo: confira a fonte dos servos e o GND comum.

O ângulo anda sozinho com o Rover parado
:   Alguns graus por minuto são normais. Se for mais, chame `rover.imu.calibrate()` com o Rover parado: o erro muda quando o sensor esquenta.

## Para saber mais

- [Sensores](api/sensores.md), na referência da API.
- [Sensores e estados](aprender/aula2-sensores.md), na trilha de aulas.
