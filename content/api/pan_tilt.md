# Pan-tilt da câmera

Dois servos movem a câmera do Rover, ligados a um PCA9685 (I²C):

| Eixo | Servo | Controle | Métodos |
|---|---|---|---|
| **PAN** (horizontal) | 360°, rotação contínua | velocidade e tempo | `pan()`, `pan_left()`, `pan_right()`, `pan_to()`, `pan_degrees()`, `stop_pan()` |
| **TILT** (vertical) | 180°, posição | ângulo | `tilt_to()`, `tilt_up()`, `tilt_down()`, `tilt_angle` |

Pelo `Rover`, é acessado como `rover.pan_tilt` (seção `pan_tilt:` do [config.yaml](../configuracao.md#pan_tilt)). Fora da Raspberry Pi, os servos são simulados.

```python
from roverlib import Rover

with Rover.from_config("config.yaml") as rover:
    rover.pan_tilt.tilt_to(60, smooth=True)       # inclina suavemente para 60°
    rover.pan_tilt.pan_to(30)                     # gira até ~30° à direita (posição estimada)
    rover.pan_tilt.pan_left(20, duration=0.3)     # gira para a esquerda por 0,3 s
    rover.pan_tilt.center()
```

O exemplo `examples/cameraTracking` usa o pan-tilt para a câmera acompanhar um objeto vermelho.

::: roverlib.modules.pan_tilt.pan_tilt.PanTilt

## Ligação

| PCA9685 | Raspberry Pi 5 |
|---|---|
| VCC | 3,3 V (lógica) |
| GND | GND |
| SDA | GPIO 2 (pino 3) |
| SCL | GPIO 3 (pino 5) |
| V+ | fonte externa de 5 a 6 V para os servos; não os alimente pela Raspberry Pi |

O servo PAN vai no canal 0 e o TILT, no canal 1. Para ativar e conferir o I²C, veja [Instalação](../instalacao.md).

## Drivers de servo

Usados internamente pelo `PanTilt`. Use-os diretamente para controlar outros servos ligados à placa:

```python
from roverlib.plugins.PCAServos import PCAServos, Servo, ContinuousServo

with PCAServos() as pca:
    garra = Servo(pca, channel=2)              # servo de posição
    garra.angle = 60                           # 0 a 180 graus

    esteira = ContinuousServo(pca, channel=3)  # servo de rotação contínua
    esteira.throttle = 0.3                     # -1.0 a 1.0
    esteira.stop()
```

No PC, use `VirtualServo(channel=2)` e `VirtualContinuousServo(channel=3)`, que não precisam da placa.

::: roverlib.plugins.PCAServos.interface.ServoInterface

::: roverlib.plugins.PCAServos.interface.ContinuousServoInterface

::: roverlib.plugins.PCAServos.servos.PCAServos

::: roverlib.plugins.PCAServos.servos.Servo

::: roverlib.plugins.PCAServos.servos.ContinuousServo
