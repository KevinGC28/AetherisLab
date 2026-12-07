# Sesión 1B: Hardware, Implementación y Geometría

!!! info "Próxima sesión del Semillero"
    Esta página resume la hoja de ruta de la **Sesión 1B** (Código, Autograd y Geometría). Su contenido interactivo y notebooks se desplegarán después de completar la [Sesión 1A](sesion-1a-teoria.md).

---

## Temario Planificado para la Sesión 1B

### 1. Bajo el capó: PyTorch, Autograd y CUDA
- **CPU (Orquestador):** Construcción dinámica del Grafo Acíclico Dirigido (DAG) durante el *forward pass* (`grad_fn`) y ejecución de **Diferenciación Automática en Modo Reverso** mediante Productos Vector-Jacobiano (VJP).
- **CUDA (Cómputo paralelo):** Despacho de *kernels* matriciales (`cuBLAS`, `cuDNN`) en *forward* y *backward*.
- **Cuello de botella real:** Ancho de banda y capacidad de la **VRAM**, al tener que retener las activaciones intermedias del *forward*.

### 2. Hoja de Ruta: Motor `micrograd` Propio (4 Retos)
Implementaremos desde cero en `src/modulo_01_backprop/minigrad.py`:

1. **Contenedor (`Value`):** Escalar `self.data` con sobrecarga de suma (`__add__`) y multiplicación (`__mul__`).
2. **Memoria del grafo:** Registro de nodos padres (`self._prev`) y operación (`self._op`).
3. **Gradiente manual:** Atributo `self.grad = 0.0` y verificación en papel sobre $L = (a \cdot b) + c$.
4. **Automatización (`.backward()`):** Acumulación de gradientes (`+=`) en nodos ramificados y ordenamiento topológico inverso.

### 3. Geometría de Capas y Descomposición SVD
Toda capa $h = \sigma(\textcolor{mediumseagreen}{W}\textcolor{dodgerblue}{x} + \textcolor{mediumseagreen}{b})$ ejecuta **5 movimientos geométricos** vía $\textcolor{mediumseagreen}{W} = U \Sigma V^T$:

1. **$V^T$:** Rotación o reflexión en el espacio de entrada.
2. **$\Sigma$:** Escalamiento y proyección/expansión dimensional.
3. **$U$:** Rotación final en el nuevo espacio.
4. **$+ \textcolor{mediumseagreen}{b}$:** Traslación rígida.
5. **$\sigma(\cdot)$:** Deformación no lineal (plegado del espacio).

### 4. Experimento Visual de Cierre
- **Arquitectura recomendada ($2\text{D} \to 3\text{D} \to 1\text{D}$):** Dos círculos concéntricos o espirales en 2D que la red levanta y dobla en 3D para separarlos con un solo plano.
- **Comparativa de proyección ($3\text{D} \to 2\text{D} \to 1\text{D}$):** Esferas concéntricas desenredadas y proyectadas al plano 2D vía $\Sigma$.
