"""
Aetheris — Semillero de Investigación en Machine Learning
Piloto Manim · Sesión 1A · Paso 2: Forward Pass en Red 1 -> 1 -> 1

Render local (sin dependencia de LaTeX):
    manim -qm --format=mp4 -o paso2_forward_pass.mp4 src/modulo_01_backprop/animaciones/paso2_forward_pass.py Paso2ForwardPass
"""

from manim import *

BG_COLOR = "#09090b"
SURFACE = "#141418"
BORDER = "#27272a"
TEXT_MAIN = "#f4f4f5"
TEXT_MUTED = "#a1a1aa"
FWD = "#38bdf8"
PRM = "#34d399"
ACCENT = "#e2a8f8"


class Paso2ForwardPass(Scene):
    def construct(self):
        self.camera.background_color = BG_COLOR

        title = Text("Paso 2 · Forward Pass (Red 1 → 1 → 1)", font_size=34, color=TEXT_MAIN, weight=BOLD)
        subtitle = Text("Propagamos la entrada hacia adelante y guardamos cada activación", font_size=19, color=TEXT_MUTED)
        header = VGroup(title, subtitle).arrange(DOWN, buff=0.14).to_edge(UP, buff=0.4)
        self.play(FadeIn(header, shift=DOWN * 0.2), run_time=0.8)

        # Nodos de la red 1 -> 1 -> 1
        positions = [LEFT * 4.5, LEFT * 1.5, RIGHT * 1.5, RIGHT * 4.5]
        node_labels = ["x", "a₁", "a₂", "ŷ"]
        nodes = VGroup()
        labels = VGroup()

        for pos, lbl in zip(positions, node_labels):
            c = Circle(radius=0.52, color=BORDER, fill_color=SURFACE, fill_opacity=1, stroke_width=2.5).move_to(pos + UP * 0.7)
            t = Text(lbl, font_size=28, color=TEXT_MUTED, weight=BOLD).move_to(c)
            nodes.add(c)
            labels.add(t)

        # Aristas y etiquetas de pesos
        edges = VGroup()
        w_labels = VGroup()
        w_texts = ["w₁, b₁", "w₂, b₂", "w₃, b₃"]
        for i in range(3):
            arr = Arrow(nodes[i].get_right(), nodes[i + 1].get_left(), buff=0.1, color=BORDER, stroke_width=3, max_tip_length_to_length_ratio=0.14)
            wt = Text(w_texts[i], font_size=20, color=PRM, weight=BOLD).next_to(arr, UP, buff=0.16)
            edges.add(arr)
            w_labels.add(wt)

        self.play(Create(nodes), Write(labels), Create(edges), Write(w_labels), run_time=1.2)

        # Iluminar entrada x
        self.play(nodes[0].animate.set_stroke(FWD, 3.5), labels[0].animate.set_color(FWD), run_time=0.5)

        # Caja de ecuación activa (centro inferior)
        eq_box = RoundedRectangle(corner_radius=0.18, width=10.6, height=1.35, color=BORDER, fill_color=SURFACE, fill_opacity=1, stroke_width=1.5).shift(DOWN * 1.25)
        self.play(FadeIn(eq_box), run_time=0.4)

        def make_layer_eq(layer_name, z_sym, w_sym, in_sym, b_sym, out_sym, out_col):
            tag = Text(layer_name, font_size=20, color=ACCENT, weight=BOLD)
            eq1 = MarkupText(
                f'<span fgcolor="{FWD}">{z_sym}</span> = '
                f'<span fgcolor="{PRM}">{w_sym}</span>·'
                f'<span fgcolor="{FWD}">{in_sym}</span> + '
                f'<span fgcolor="{PRM}">{b_sym}</span>',
                font_size=28,
            )
            sep = Text("→", font_size=28, color=TEXT_MUTED)
            eq2 = MarkupText(
                f'<span fgcolor="{out_col}">{out_sym}</span> = σ(<span fgcolor="{FWD}">{z_sym}</span>)',
                font_size=28,
            )
            return VGroup(tag, eq1, sep, eq2).arrange(RIGHT, buff=0.42).move_to(eq_box)

        # Caja de memoria para Backward (abajo)
        mem_label = Text("Memoria para Backward:", font_size=18, color=TEXT_MUTED).to_edge(DOWN, buff=0.72).shift(LEFT * 3.5)
        mem_items = VGroup()
        self.play(FadeIn(mem_label), run_time=0.4)

        layers_spec = [
            ("Capa 1", "z₁", "w₁", "x",  "b₁", "a₁", FWD,    "(z₁, a₁)"),
            ("Capa 2", "z₂", "w₂", "a₁", "b₂", "a₂", FWD,    "(z₂, a₂)"),
            ("Capa 3", "z₃", "w₃", "a₂", "b₃", "ŷ",  ACCENT, "(z₃, ŷ)"),
        ]

        current_eq = None
        for idx, (lname, z_s, w_s, in_s, b_s, out_s, col, mem_tex) in enumerate(layers_spec):
            pulse = Dot(edges[idx].get_start(), color=FWD, radius=0.1)
            self.play(
                edges[idx].animate.set_color(FWD),
                MoveAlongPath(pulse, Line(edges[idx].get_start(), edges[idx].get_end())),
                run_time=0.9,
            )
            self.play(
                FadeOut(pulse),
                nodes[idx + 1].animate.set_stroke(col, 3.5),
                labels[idx + 1].animate.set_color(col),
                run_time=0.4,
            )

            next_eq = make_layer_eq(lname, z_s, w_s, in_s, b_s, out_s, col)
            if current_eq is None:
                self.play(Write(next_eq), run_time=1.0)
            else:
                self.play(ReplacementTransform(current_eq, next_eq), run_time=0.85)
            current_eq = next_eq

            pill_txt = Text(mem_tex, font_size=18, color=col, weight=BOLD)
            pill_bg = RoundedRectangle(corner_radius=0.12, width=1.65, height=0.48, color=col, fill_color=SURFACE, fill_opacity=1, stroke_width=1.4)
            pill = VGroup(pill_bg, pill_txt)
            pill.next_to(mem_label, RIGHT, buff=0.35 + idx * 1.9)
            mem_items.add(pill)
            self.play(FadeIn(pill, shift=UP * 0.15), run_time=0.5)
            self.wait(0.8)

        self.wait(1.8)
