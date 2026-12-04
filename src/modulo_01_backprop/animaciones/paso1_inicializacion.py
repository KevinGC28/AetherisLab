"""
Aetheris — Semillero de Investigación en Machine Learning
Piloto Manim · Sesión 1A · Paso 1: Inicialización de Pesos (Ruptura de Simetría)

Render local o Colab:
    manim -qm src/modulo_01_backprop/animaciones/paso1_inicializacion.py Paso1Inicializacion
"""

from manim import *

BG_COLOR = "#09090b"
SURFACE = "#141418"
BORDER = "#27272a"
TEXT_MAIN = "#f4f4f5"
TEXT_MUTED = "#a1a1aa"
FWD = "#38bdf8"
PRM = "#34d399"
BWD = "#fb7185"
ACCENT = "#e2a8f8"


class Paso1Inicializacion(Scene):
    def construct(self):
        self.camera.background_color = BG_COLOR

        title = Text("Paso 1 · Inicialización de Pesos", font_size=34, color=TEXT_MAIN, weight=BOLD)
        subtitle = Text("¿Por qué no inicializamos todo en cero?", font_size=20, color=ACCENT)
        header = VGroup(title, subtitle).arrange(DOWN, buff=0.14).to_edge(UP, buff=0.45)

        self.play(FadeIn(header, shift=DOWN * 0.2), run_time=0.8)

        # Paneles izquierdo (malo: ceros) y derecho (bueno: aleatorios pequeños)
        left_box = RoundedRectangle(corner_radius=0.2, width=5.9, height=4.7, color=BORDER, fill_color=SURFACE, fill_opacity=1, stroke_width=1.5)
        right_box = RoundedRectangle(corner_radius=0.2, width=5.9, height=4.7, color=BORDER, fill_color=SURFACE, fill_opacity=1, stroke_width=1.5)
        panels = VGroup(left_box, right_box).arrange(RIGHT, buff=0.45).shift(DOWN * 0.45)

        left_lbl = Text("Pesos en cero (w = 0)", font_size=20, color=BWD, weight=BOLD).next_to(left_box.get_top(), DOWN, buff=0.25)
        right_lbl = Text("Aleatorios pequeños (w ~ N(0, σ²))", font_size=20, color=PRM, weight=BOLD).next_to(right_box.get_top(), DOWN, buff=0.25)

        self.play(FadeIn(panels), Write(left_lbl), Write(right_lbl), run_time=0.9)

        def build_mini_net(center, w_vals, w_color):
            x_node = Circle(radius=0.35, color=FWD, fill_color=BG_COLOR, fill_opacity=1, stroke_width=2.5).move_to(center + LEFT * 1.9)
            x_txt = Text("x", font_size=26, color=FWD, slant=ITALIC, weight=BOLD).move_to(x_node)

            h1 = Circle(radius=0.38, color=TEXT_MUTED, fill_color=BG_COLOR, fill_opacity=1, stroke_width=2.2).move_to(center + RIGHT * 0.7 + UP * 0.85)
            h2 = Circle(radius=0.38, color=TEXT_MUTED, fill_color=BG_COLOR, fill_opacity=1, stroke_width=2.2).move_to(center + RIGHT * 0.7 + DOWN * 0.85)

            e1 = Line(x_node.get_right(), h1.get_left(), color=w_color, stroke_width=2.5)
            e2 = Line(x_node.get_right(), h2.get_left(), color=w_color, stroke_width=2.5)

            wt1 = Text(w_vals[0], font_size=18, color=w_color).next_to(e1.get_center(), UP, buff=0.14)
            wt2 = Text(w_vals[1], font_size=18, color=w_color).next_to(e2.get_center(), DOWN, buff=0.14)

            return x_node, x_txt, h1, h2, e1, e2, wt1, wt2

        lx, lxt, lh1, lh2, le1, le2, lwt1, lwt2 = build_mini_net(left_box.get_center() + DOWN * 0.1, ["0.00", "0.00"], BWD)
        rx, rxt, rh1, rh2, re1, re2, rwt1, rwt2 = build_mini_net(right_box.get_center() + DOWN * 0.1, ["+0.42", "-0.31"], PRM)

        self.play(
            Create(lx), Write(lxt), Create(lh1), Create(lh2), Create(le1), Create(le2), Write(lwt1), Write(lwt2),
            Create(rx), Write(rxt), Create(rh1), Create(rh2), Create(re1), Create(re2), Write(rwt1), Write(rwt2),
            run_time=1.3,
        )

        # Pulsos viajando en ambos lados
        lp1 = Dot(lx.get_right(), color=FWD, radius=0.08)
        lp2 = Dot(lx.get_right(), color=FWD, radius=0.08)
        rp1 = Dot(rx.get_right(), color=FWD, radius=0.08)
        rp2 = Dot(rx.get_right(), color=FWD, radius=0.08)

        self.play(
            MoveAlongPath(lp1, le1), MoveAlongPath(lp2, le2),
            MoveAlongPath(rp1, re1), MoveAlongPath(rp2, re2),
            run_time=1.1,
        )
        self.play(FadeOut(lp1, lp2, rp1, rp2), run_time=0.2)

        # Activaciones resultantes
        la1 = Text("0.50", font_size=19, color=BWD).move_to(lh1)
        la2 = Text("0.50", font_size=19, color=BWD).move_to(lh2)
        ra1 = Text("0.60", font_size=19, color=PRM).move_to(rh1)
        ra2 = Text("0.42", font_size=19, color=PRM).move_to(rh2)

        self.play(
            lh1.animate.set_stroke(BWD, 3), lh2.animate.set_stroke(BWD, 3),
            rh1.animate.set_stroke(PRM, 3), rh2.animate.set_stroke(PRM, 3),
            Write(la1), Write(la2), Write(ra1), Write(ra2),
            run_time=0.9,
        )

        # Conclusiones al pie de cada tarjeta
        left_note = Text("Misma salida y mismo gradiente\n(Trampa de simetría)", font_size=16, color=BWD, line_spacing=1.2).next_to(left_box.get_bottom(), UP, buff=0.28)
        right_note = Text("Cada neurona aprende un rasgo\ndistinto (Simetría rota)", font_size=16, color=PRM, line_spacing=1.2).next_to(right_box.get_bottom(), UP, buff=0.28)

        self.play(FadeIn(left_note, shift=UP * 0.15), FadeIn(right_note, shift=UP * 0.15), run_time=0.8)
        self.wait(2.4)
