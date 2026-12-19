/* Traduções para o visitante. O português é o texto original da página;
   aqui ficam só as versões em inglês. Para ajustar um texto em inglês, edite o valor abaixo. */
const I18N_EN = {
    "ent_nome": "Your name or company (optional)",
    "ent_aviso": "When you enter the profile, I record the date, the device type and the name you provide, only to know who visited the portfolio.",
    "papel": "Full Stack Developer and Data Analyst",
    "nav_quem": "About me",
    "nav_form": "Education",
    "nav_exp": "Experience",
    "nav_idi": "Languages",
    "nav_proj": "Projects",
    "destaque_p": "I currently work as a corporate telecom technician and I am looking for my next role in Full Stack development, SQL data analysis or front-end. I am happy to talk whenever you are.",
    "btn_email": "Send e-mail",
    "btn_cv": "Download résumé (Portuguese)",
    "btn_proj": "View projects",
    "sobre1": "I am a Full Stack developer and data analyst on the rise, with a degree in Computer Networks and currently studying Computer Science, expected to graduate in 2027.",
    "sobre2": "I build web applications with HTML, CSS, JavaScript and Supabase, and I work with SQL and relational and non-relational data modeling. I also build Python automations running on virtual machines, and I have learned TypeScript and Node.js.",
    "sobre3": "My background in infrastructure and telecommunications helps me think about the whole system, from the database to the interface.",
    "d1_t": "Full Stack with Supabase",
    "d1_p": "Four live projects, from the database to the interface: Lista de Presença (attendance list), Agrofrut, Wuool Nerd and Bloco de Notas Online (online notepad).",
    "d2_t": "Data and SQL",
    "d2_p": "SQL queries, relational and non-relational modeling, and Microsoft SQL Server. SQL data analyst internship in 2026.",
    "d3_t": "Automation",
    "d3_p": "Python scripts running on a virtual machine, plus TypeScript and Node.js.",
    "d4_t": "Infrastructure and telecom",
    "d4_p": "Since 2017 in networking, fiber optics (GPON), technical support, Docker and Active Directory.",
    "g_ling": "Languages and web",
    "g_bd": "Databases and tools",
    "c_java": "Java (basic)",
    "c_php": "PHP (basic)",
    "c_vm": "Virtual machines",
    "f1_t": "Computer Science",
    "f1_s": "Bachelor's degree, Universidade Estácio de Sá",
    "f1_d": "In progress, expected 2027",
    "f2_t": "Computer Networks",
    "f2_s": "Undergraduate degree, Universidade Estácio de Sá",
    "f2_d": "Completed in 2021",
    "f3_t": "Telecommunications",
    "f3_s": "Technical course, Escola Electra",
    "f3_d": "Completed in 2017",
    "cursos_t": "Courses and certifications",
    "k1_t": "ChatGPT Work: data organization and productivity with AI",
    "k2_t": "Practicing Java: Object-Oriented Programming with classes, attributes and methods",
    "k3_t": "Python for Data: first steps",
    "k4_t": "Product Design: product metrics",
    "k5_t": "Working with data: data analysis fundamentals",
    "k6_t": "HTML and CSS: the beginning (with 5 projects)",
    "k_a1": "Alura, 6 hours, Nov/2026",
    "k_a2": "Alura, 4 hours, Oct/2026",
    "k_a3": "Alura, 10 hours, Oct/2026",
    "k_a4": "Alura, 6 hours, Sep/2026",
    "k_u1": "Udemy, Apr/2023",
    "ver_cert": "View certificate",
    "x_atual": "Currently",
    "x0_t": "Corporate Telecom Technician",
    "x0_p": "I currently work as a corporate telecom technician and I am open to new job offers.",
    "pe1": "07/2026 to 09/2026",
    "pe2": "04/2026 to 07/2026",
    "pe3": "12/2021 to 06/2026",
    "pe4": "06/2024 to 06/2025",
    "pe5": "11/2017 to 12/2021",
    "x1_t": "SQL Data Analyst Intern",
    "x1_a": "Handling, processing, modeling and automation of relational and non-relational data in a corporate environment.",
    "x1_b": "Building SQL queries to extract reports and support decision-making.",
    "x2_t": "Developer Intern",
    "x2_a": "Creation, maintenance and optimization of institutional websites.",
    "x2_b": "Container management with Docker and Active Directory administration.",
    "x3_t": "Technical Assistant",
    "x3_a": "Technical support for network infrastructure, hardware and administrative tasks.",
    "x3_b": "Support for corporate systems and creation of web automations to improve team metrics.",
    "x4_t": "Technical Support Analyst (contractor)",
    "x4_s": "GMUD Tecnologia, client Itaú",
    "x4_a": "Installation and support of software and operating systems, and cloud infrastructure administration.",
    "x5_t": "Installation Assistant",
    "x5_a": "Installation and maintenance of fiber-optic (GPON) telecommunications services.",
    "i_en": "English",
    "i_en_s": "Advanced, with conversation practice (Speak&Habla, completed Dec/2024)",
    "i_es": "Spanish",
    "i_basico": "Basic",
    "proj_intro": "On each project, the “View code” button shows the source code. API keys and hosting addresses are hidden.",
    "fechar": "Close",
    "aviso_visor": "API keys and hosting addresses are hidden",
    "tela_inicial": "Home screen",
    "aberto": "Open to new opportunities",
    "btn_perfil": "View my profile",
    "titulo": "Max Ferreira da Silva — Full Stack Developer and Data Analyst",
    "descricao": "Portfolio of Max Ferreira da Silva, Full Stack developer and data analyst in Rio de Janeiro, Brazil. Open to new opportunities. Projects with HTML, CSS, JavaScript, SQL and Supabase.",
    "abrir_projeto": "Open project",
    "ver_codigo": "View code",
    "codigo_indisp": "Code unavailable",
    "t_arq": "role.txt",
    "aberto_min": "open to new opportunities",
    "term_aria": "Terminal: Max Ferreira da Silva, Full Stack Developer and Data Analyst, Rio de Janeiro"
};

const PROJ_EN = {
    "lista-presenca": "Full stack web application that calculates absenteeism and tracks operational metrics (D-1) by team.",
    "agrofrut": "Inventory system (freelance) to control the checkout, return and loan of corporate uniforms.",
    "wuool-nerd": "Pop-culture content portal with a continuously used database and Google Ads integration.",
    "bloco-de-notas": "Corporate system with authentication to share texts and media securely over the web."
};

let IDIOMA = 'pt';
const tr = (chave, pt) => (IDIOMA === 'en' && I18N_EN[chave]) ? I18N_EN[chave] : pt;
const descProj = p => IDIOMA === 'en' ? (p.descricao_en || PROJ_EN[p.slug] || p.descricao) : p.descricao;

function idiomaInicial() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'en' || q === 'pt') return q;
    try { const s = localStorage.getItem('idioma'); if (s === 'en' || s === 'pt') return s; } catch (e) { /* sem armazenamento */ }
    return /^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en';
}
function aplicarIdioma(l, inicial) {
    IDIOMA = l;
    document.documentElement.lang = l === 'en' ? 'en' : 'pt-BR';
    document.querySelectorAll('[data-i18n]').forEach(e => {
        if (e.dataset.pt === undefined) e.dataset.pt = e.textContent;
        e.textContent = (l === 'en' && I18N_EN[e.dataset.i18n]) ? I18N_EN[e.dataset.i18n] : e.dataset.pt;
    });
    document.querySelectorAll('[data-idioma]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.idioma === l)));
    const meta = document.querySelector('meta[name="description"]');
    if (!aplicarIdioma.t) aplicarIdioma.t = { titulo: document.title, desc: meta ? meta.content : '' };
    document.title = l === 'en' ? I18N_EN.titulo : aplicarIdioma.t.titulo;
    if (meta) meta.content = l === 'en' ? I18N_EN.descricao : aplicarIdioma.t.desc;
    try { localStorage.setItem('idioma', l); } catch (e) { /* sem armazenamento */ }
    document.dispatchEvent(new CustomEvent('idioma', { detail: { inicial: !!inicial } }));
}