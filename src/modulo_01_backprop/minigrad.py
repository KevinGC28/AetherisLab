"""
Aetheris — Semillero de Investigación en Machine Learning
Módulo 1 · Clase 1B: Motor de Diferenciación Automática (micrograd propio)

Este archivo se implementará paso a paso durante la Sesión 1B en 4 retos:
  1. Contenedor Value (__add__, __mul__)
  2. Memoria del grafo (_prev, _op)
  3. Gradiente manual (.grad)
  4. Automatización (.backward() con ordenamiento topológico inverso)
"""


class Value:
    """Escalar con soporte para diferenciación automática en modo reverso."""

    def __init__(self, data: float, _children=(), _op: str = ""):
        self.data = float(data)
        self.grad = 0.0
        self._backward = lambda: None
        self._prev = set(_children)
        self._op = _op

    def __repr__(self) -> str:
        return f"Value(data={self.data:.4f}, grad={self.grad:.4f})"
