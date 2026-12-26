from manim import *
config.background_color = "#0a1422"
Text.set_default(font="Inter")
class Pressure(Scene):
    def construct(self):
        ax = Axes(x_range=[0, 36000, 6000], y_range=[0, 1200, 200], x_length=10.5, y_length=5.2,
                  axis_config={"color": GREY_B},
                  tips=False).shift(DOWN*0.3+RIGHT*0.3)
        xl = Text("depth (feet)", font_size=24, color=GREY_A).next_to(ax.x_axis, DOWN, buff=0.45)
        yl = Text("pressure (bar)", font_size=24, color=GREY_A).rotate(PI/2).next_to(ax.y_axis, LEFT, buff=0.55)
        nums = VGroup(*[Text(f"{v:,}", font_size=20, color=GREY_B).next_to(ax.c2p(v,0), DOWN, buff=0.15) for v in range(0,36001,6000)],
                      *[Text(f"{v:,}", font_size=20, color=GREY_B).next_to(ax.c2p(0,v), LEFT, buff=0.15) for v in range(200,1201,200)])
        title = Text("The deeper you go, the heavier the water", font_size=34, color=WHITE).to_edge(UP, buff=0.4)
        self.play(FadeIn(title, shift=DOWN*0.2), Create(ax), FadeIn(xl), FadeIn(yl), FadeIn(nums), run_time=1.2)
        f = lambda d: d*0.3048*0.0993
        t = ValueTracker(0)
        curve = always_redraw(lambda: ax.plot(f, x_range=[0, max(t.get_value(), 1)], color="#ffd27a", stroke_width=5))
        dot = always_redraw(lambda: Dot(ax.c2p(t.get_value(), f(t.get_value())), color=WHITE, radius=0.09))
        num = always_redraw(lambda: Text(f"{f(t.get_value()):,.0f} bar", font_size=30, color=WHITE).next_to(dot, UL, buff=0.15))
        self.add(curve, dot, num)
        self.play(t.animate.set_value(35876), run_time=3.2, rate_func=smooth)
        rule = Text("about +1 bar for every 33 feet", font_size=26, color="#9fd3ff").move_to(ax.c2p(11000, 1080))
        tag = Text("Challenger Deep", font_size=26, color="#ffd27a").move_to(ax.c2p(30500, 760))
        self.play(FadeIn(rule), FadeIn(tag), run_time=0.8)
        self.wait(1.2)
