---
layout: default
title: Home
description: "Duy-Kiet (Keir) Bui - Aspiring I/O psychologist and MASc student at the University of Waterloo. Studying human sexuality, DEI, and psychometrics using Data Science tools."
---

<!-- Hero -->
<section id="intro">
    <div class="intro-text">
        <p class="eyebrow">Industrial &amp; Organizational Psychology</p>
        <h1>Duy-Kiet (Keir) Bui</h1>
        <p class="lede">An aspiring I/O psychologist born in Vietnam, currently pursuing a MASc at the University of Waterloo. I use data science to study psychometrics, human sexuality, and the structures that shape who gets included.</p>
        <div class="button-group">
            <a href="#research" class="button primary">Research focus</a>
            <a href="{{ '/about/' | relative_url }}" class="button">About me</a>
        </div>
    </div>
    <div class="portrait">
        <img src="{{ '/images/avatar.jpg' | relative_url }}" alt="Portrait of Duy-Kiet (Keir) Bui at a lakeside at sunset" />
    </div>
</section>

<!-- Research Interests -->
<section id="research">
    <h2 class="section-title">Research focus</h2>
    <ol class="focus-list">
        <li class="focus-item">
            <span class="num">01</span>
            <h3>Psychometrics &amp; quantitative analysis</h3>
            <p>Statistical programming in R and Python to model human traits, validate scales, and explore complex behavioural patterns.</p>
        </li>
        <li class="focus-item">
            <span class="num">02</span>
            <h3>Human sexuality</h3>
            <p>Intimacy, adult attachment styles, and development, approached from a developmental and quantitative perspective.</p>
        </li>
        <li class="focus-item">
            <span class="num">03</span>
            <h3>Diversity, equity &amp; inclusion</h3>
            <p>Systemic inequality, regional barriers, and marginalization in academic, professional, and societal structures.</p>
        </li>
    </ol>
</section>

<!-- Interactive Resume Section -->
<section id="resume">
    <h2 class="section-title">Profile</h2>
    <div class="resume-container">
        <div class="resume-grid">
            <div class="resume-column">
                <h3>Education</h3>
                <div class="resume-item">
                    <h4>MASc, University of Waterloo</h4>
                    <div class="meta">Currently in progress</div>
                </div>
                <div class="resume-item">
                    <h4>BSc in Psychology (Honours)</h4>
                    <div class="meta">Minor in Data Science</div>
                    <p>Rigorous training in quantitative research methodologies, data analysis, and advanced psychological principles.</p>
                </div>
                <div class="resume-item">
                    <h4>Directed Studies &amp; Research</h4>
                    <div class="meta">I/O Psychology &amp; Behavioral Science</div>
                    <p>Focusing on statistical modeling, survey design, and practical interventions to address income and knowledge disparities.</p>
                </div>
            </div>
            <div class="resume-column">
                <h3>Toolbox</h3>
                <p class="resume-intro">
                    Combining psychological theories with data analysis methods to unlock data-driven insights.
                </p>
                <div class="skills-tags">
                    <span class="skill-tag">R Programming</span>
                    <span class="skill-tag">Python</span>
                    <span class="skill-tag">Data Visualization</span>
                    <span class="skill-tag">Survey Design</span>
                    <span class="skill-tag">Psychometrics</span>
                    <span class="skill-tag">Statistical Modeling</span>
                    <span class="skill-tag">Experimental Design</span>
                    <span class="skill-tag">Git Version Control</span>
                </div>
            </div>
        </div>
        
        <div class="resume-actions">
            <a href="{{ '/assets/pdf/cv.pdf' | relative_url }}" class="button primary" download>Download CV (PDF)</a>
        </div>
    </div>
</section>

<!-- Public Posts Section -->
<section class="posts">
    <h2 class="section-title">Notes</h2>
    <div class="posts-grid">
        {% assign public_posts = site.posts | where_exp: "item", "item.path contains 'public/'" %}
        {% if public_posts.size > 0 %}
            {% for post in public_posts %}
            <article class="blog-post-item">
                {% if post.image %}
                <a href="{{ post.url | relative_url }}" class="image-fit">
                    <img src="{{ post.image | relative_url }}" alt="{{ post.title }}" />
                </a>
                {% endif %}
                <div class="post-content">
                    <span class="date">{{ post.date | date_to_string }}</span>
                    <h3><a href="{{ post.url | relative_url }}">{{ post.title }}</a></h3>
                    <p>{{ post.excerpt | strip_html | truncatewords: 25 }}</p>
                    <div class="actions">
                        <a href="{{ post.url | relative_url }}" class="button">Read Entry</a>
                    </div>
                </div>
            </article>
            {% endfor %}
        {% else %}
            <p class="empty-note">No public notes yet. Check back soon.</p>
        {% endif %}
    </div>
</section>