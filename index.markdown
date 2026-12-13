---
layout: biome
title: Home
description: "Duy-Kiet (Keir) Bui - Aspiring I/O psychologist and MASc student at the University of Waterloo, studying human-AI interaction, algorithmic decision making, and workplace justice."
---

<!-- ============================================================
     LAYER 01 · STRATOSPHERE — about / career, CV download
     Every sun, moon and bulb plant switches the whole site between day and night.
     ============================================================ -->
<section id="stratosphere" class="layer layer-strat" aria-labelledby="strat-title">
    <div class="backdrop">
    <canvas class="layer-bg" data-scene="strat" data-variant="light" aria-hidden="true"></canvas>
    <canvas class="layer-bg" data-scene="strat" data-variant="dark" aria-hidden="true"></canvas>
    <div class="far-bodies">
        <button type="button" class="body-btn far-sun" data-set-mode="light" aria-label="Sun: switch the site to day">
            <canvas data-sprite="sunFar" aria-hidden="true"></canvas>
        </button>
        <button type="button" class="body-btn far-moon" data-set-mode="dark" aria-label="Moon: switch the site to night">
            <canvas data-sprite="moonFar" aria-hidden="true"></canvas>
        </button>
    </div>
    </div>

    <div class="layer-content">
        <p class="layer-tag">About</p>

        <div class="strat-head">
            <div class="intro">
                <h1 id="strat-title">Duy-Kiet (Keir) Bui</h1>
                <p class="role">Industrial-Organizational Psychology &middot; MASc, University of Waterloo</p>
                <p class="lede">I am an aspiring I/O psychologist born and raised in Vietnam. I combine psychological theory with data science to study how people and algorithms make decisions together at work, and whether those decisions are fair.</p>
            </div>

            <a class="satellite" href="{{ '/assets/pdf/cv.pdf' | relative_url }}" download aria-label="Download my CV (PDF)">
                <span class="sat-art" aria-hidden="true">
                    <canvas data-sprite="satellite"></canvas>
                    <canvas class="wave wave-1" data-sprite="wave1"></canvas>
                    <canvas class="wave wave-2" data-sprite="wave2"></canvas>
                    <canvas class="wave wave-3" data-sprite="wave3"></canvas>
                </span>
                <span class="sat-label">Download CV <small>PDF</small></span>
            </a>
        </div>

        <div class="panel-grid">
            <article class="panel panel-wide">
                <div class="panel-in">
                    <h2>Experience</h2>
                    <ol class="log">
                        <li>
                            <p class="log-when">Sep 2024 &ndash; Apr 2026</p>
                            <h3>Subject Tutor <span>&middot; Student Learning Hub, UBC Okanagan</span></h3>
                            <p>One-on-one coaching in statistics, psychology, and data science for 30+ students, 8+ hours a week.</p>
                        </li>
                        <li>
                            <p class="log-when">May 2024 &ndash; Apr 2026</p>
                            <h3>Research Assistant <span>&middot; Social Interaction &amp; Perception Lab, UBC Okanagan</span></h3>
                            <p>Ran 30+ online speed-dating and first-impression experiments, coded 100+ dyadic conversations, and cut data-cleaning time by 30% with Excel-VBA automation.</p>
                        </li>
                        <li>
                            <p class="log-when">May 2025 &ndash; Jul 2025</p>
                            <h3>Translator <span>&middot; Sleep Health Equity Engagement Project, UBC Okanagan</span></h3>
                            <p>Translated the Sleep Health Equity Survey into Vietnamese under a double-translation and reconciliation protocol.</p>
                        </li>
                        <li>
                            <p class="log-when">Jun 2023 &ndash; Aug 2023</p>
                            <h3>Business Consulting Intern <span>&middot; Ernst &amp; Young, Hanoi</span></h3>
                            <p>Adapted a KSAO career-orientation model to the Vietnamese labour context and built a zero-cost English&ndash;Vietnamese translation tool in Python.</p>
                        </li>
                    </ol>
                </div>
            </article>

            <article class="panel">
                <div class="panel-in">
                    <h2>Awards</h2>
                    <ul class="plain">
                        <li><strong>International Major Entrance Scholarship</strong>, UBC &middot; $80,000</li>
                        <li><strong>Outstanding International Student Award</strong>, UBC &middot; $20,000</li>
                        <li><strong>International Scholar Award</strong>, University of Toronto &middot; $100,000 <em>(declined)</em></li>
                    </ul>
                </div>
            </article>

            <article class="panel">
                <div class="panel-in">
                    <h2>Toolbox</h2>
                    <ul class="chips">
                        <li>R</li><li>Python</li><li>SQL</li><li>Psychometrics</li><li>IRT</li><li>SEM</li>
                        <li>Factor analysis</li><li>GLMs</li><li>Time series</li><li>Machine learning</li><li>Survey design</li><li>Qualtrics</li>
                    </ul>
                    <p class="note">English (proficient) &middot; Vietnamese (native)</p>
                </div>
            </article>
        </div>
    </div>
</section>

<!-- ============================================================
     LAYER 02 · SKY — degree, thesis, interests, links
     Sun (right) -> night; moon (left) -> day. Time-lapse transition.
     ============================================================ -->
<section id="sky" class="layer layer-sky" aria-labelledby="sky-title">
    <div class="backdrop">
    <canvas class="layer-bg sky-canvas" aria-hidden="true"></canvas>
    <button type="button" class="body-btn sky-sun" data-sky="night" aria-label="Sun: fast-forward the site to night">
        <canvas data-sprite="sun" aria-hidden="true"></canvas>
    </button>
    <button type="button" class="body-btn sky-moon" data-sky="day" aria-label="Moon: fast-forward the site to day">
        <canvas data-sprite="moon" aria-hidden="true"></canvas>
    </button>
    </div>

    <div class="layer-content">
        <h2 id="sky-title" class="layer-title">Education &amp; research</h2>

        <div class="panel-grid">
            <article class="panel">
                <div class="panel-in">
                    <h3 class="kicker">Degrees</h3>
                    <ol class="log">
                        <li>
                            <p class="log-when">In progress</p>
                            <h4>MASc &middot; University of Waterloo</h4>
                        </li>
                        <li>
                            <p class="log-when">2026</p>
                            <h4>B.Sc. Honours in Psychology &middot; UBC Okanagan</h4>
                            <p>Minor in Data Science &middot; cumulative average 89.8%</p>
                        </li>
                    </ol>
                </div>
            </article>

            <article class="panel">
                <div class="panel-in">
                    <h3 class="kicker">Current thesis</h3>
                    <p>How people work alongside algorithms when decisions about them are on the line, and what makes those decisions feel just.</p>
                    <ul class="chips">
                        <li>Human-AI interaction</li>
                        <li>Algorithmic decision making</li>
                        <li>Human-in-the-loop</li>
                        <li>Workplace justice</li>
                    </ul>
                </div>
            </article>

            <article class="panel">
                <div class="panel-in">
                    <h3 class="kicker">Honours thesis</h3>
                    <p class="thesis-title">&ldquo;Long-Distance vs. Geographically Close Relationships: Openness Toward Consensual Non-monogamy&rdquo;</p>
                    <p class="note">A quantitative study of how relationship distance predicts openness toward consensual non-monogamy.</p>
                </div>
            </article>

            <article class="panel">
                <div class="panel-in">
                    <h3 class="kicker">Other interests</h3>
                    <ul class="plain">
                        <li><strong>Human sexuality &amp; relationships</strong>: attachment, intimacy, adult development</li>
                        <li><strong>Diversity, equity &amp; inclusion</strong>: regional inequality and institutional barriers</li>
                        <li><strong>Psychometrics</strong>: measurement and latent-variable modelling</li>
                    </ul>
                </div>
            </article>
        </div>

        <ul class="contact-strip" aria-label="Elsewhere">
            <li><a href="https://www.linkedin.com/in/duy-kiet-bui" target="_blank" rel="noopener noreferrer">LinkedIn <span aria-hidden="true">&#8599;</span></a></li>
            <li><a href="https://github.com/Chlorophriend" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">&#8599;</span></a></li>
            <li><a href="mailto:student.duykietbui@gmail.com">student.duykietbui@gmail.com</a></li>
        </ul>
    </div>
</section>

<!-- ============================================================
     LAYER 03 · PARK — empty for now. The old tree hides a nest.
     Bulb plants toggle day / night.
     ============================================================ -->
<section id="park" class="layer layer-park" aria-label="Park">
    <canvas class="layer-bg" data-scene="park" data-variant="light" aria-hidden="true"></canvas>
    <canvas class="layer-bg" data-scene="park" data-variant="dark" aria-hidden="true"></canvas>

    <div class="park-stage">
        <button type="button" class="bulb-plant bp-l1" aria-label="Bulb plant: switch the site between day and night"><canvas data-sprite="bulbPlantTall" aria-hidden="true"></canvas></button>
        <button type="button" class="bulb-plant bp-l2" aria-label="Bulb plant: switch the site between day and night"><canvas data-sprite="bulbPlantShort" aria-hidden="true"></canvas></button>

        <div class="tree">
            <canvas data-sprite="tree" aria-hidden="true"></canvas>
            <div class="nest-spot">
                <div class="nest">
                    <canvas data-sprite="nest" aria-hidden="true"></canvas>
                    <a class="egg" href="{{ '/blog/' | relative_url }}" aria-label="An egg in a nest"><canvas data-sprite="egg" aria-hidden="true"></canvas></a>
                </div>
            </div>
        </div>

        <button type="button" class="bulb-plant bp-r1" aria-label="Bulb plant: switch the site between day and night"><canvas data-sprite="bulbPlantShort" aria-hidden="true"></canvas></button>
        <button type="button" class="bulb-plant bp-r2" aria-label="Bulb plant: switch the site between day and night"><canvas data-sprite="bulbPlantTall" aria-hidden="true"></canvas></button>
    </div>

    <footer class="park-foot">&copy; {{ "now" | date: "%Y" }} {{ site.title }}</footer>
</section>
