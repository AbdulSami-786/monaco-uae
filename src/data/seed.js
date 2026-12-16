// Built-in sample content. It has exactly the same shape as the Google Sheet tabs,
// so it is used (1) as the fallback when no sheet is connected, and
// (2) to generate the CSV files you import into Google Sheets (npm run export-csv).
//
// EVERYTHING here is placeholder copy: replace it in the Google Sheet.

const c = (key, en, ar) => ({ key, en, ar });

export const SEED = {
  // ───────────────────────── settings: company-wide values
  settings: [
    { key: 'site_name', value_en: 'NASCO Aluminium Factory', value_ar: 'مصنع ناسكو للألمنيوم' },
    { key: 'short_name', value_en: 'NASCO', value_ar: 'ناسكو' },
    { key: 'logo', value_en: '', value_ar: '' }, // blank = the built-in logo (public/logo.png)
    { key: 'phone1', value_en: '+971 00 000 0000', value_ar: '+971 00 000 0000' },
    { key: 'phone2', value_en: '+971 00 000 0001', value_ar: '+971 00 000 0001' },
    { key: 'email', value_en: 'info@example.com', value_ar: 'info@example.com' },
    { key: 'address', value_en: 'Your street, Your city, United Arab Emirates', value_ar: 'شارعك، مدينتك، الإمارات العربية المتحدة' },
    { key: 'whatsapp', value_en: '971000000000', value_ar: '971000000000' },
    { key: 'facebook', value_en: 'https://www.facebook.com/', value_ar: '' },
    { key: 'linkedin', value_en: 'https://www.linkedin.com/', value_ar: '' },
    { key: 'instagram', value_en: 'https://www.instagram.com/', value_ar: '' },
    { key: 'brochure_url', value_en: '', value_ar: '' },
    { key: 'prequalification_url', value_en: '', value_ar: '' },
    { key: 'hero_image', value_en: '', value_ar: '' },
    { key: 'map_embed', value_en: '', value_ar: '' },
    { key: 'stat_years', value_en: '10+', value_ar: '+10' },
    { key: 'stat_done', value_en: '100+', value_ar: '+100' },
    { key: 'stat_ongoing', value_en: '10', value_ar: '10' },
    { key: 'stat_employees', value_en: '100+', value_ar: '+100' },
  ],

  // ───────────────────────── nav: header menu (order is row order)
  nav: [
    { path: '/', label_en: 'Home', label_ar: 'الرئيسية' },
    { path: '/about/', label_en: 'About Us', label_ar: 'من نحن' },
    { path: '/services/', label_en: 'Services', label_ar: 'خدماتنا' },
    { path: '/projects/', label_en: 'Projects', label_ar: 'مشاريعنا' },
    { path: '/consultants/', label_en: 'Consultants & Clients', label_ar: 'الاستشاريون والعملاء' },
    { path: '/contact/', label_en: 'Contact', label_ar: 'اتصل بنا' },
  ],

  // ───────────────────────── content: every text block on the site
  content: [
    // buttons & shared
    c('btn.learn_more', 'Learn More', 'اعرف المزيد'),
    c('btn.discuss', 'Discuss Your Project', 'ناقش مشروعك'),
    c('btn.view_projects', 'View Projects', 'عرض المشاريع'),
    c('btn.brochure', 'Download Brochure', 'تحميل الكتيّب'),
    c('btn.profile', 'Download Company Profile', 'تحميل ملف الشركة'),
    c('btn.contact_now', 'Contact Us Now!', 'اتصل بنا الآن!'),
    c('btn.contact_team', 'Contact Our Team', 'تواصل مع فريقنا'),
    c('btn.contact_experts', 'Contact Our Experts', 'تواصل مع خبرائنا'),
    c('btn.view_details', 'View Details', 'عرض التفاصيل'),
    c('btn.click_more', 'Click to know more', 'اضغط لمعرفة المزيد'),
    c('btn.prev', 'Previous', 'السابق'),
    c('btn.next', 'Next', 'التالي'),
    c('btn.back_projects', '← Back to projects', 'العودة إلى المشاريع ←'),
    c('btn.back_blog', '← Back to blog', 'العودة إلى المدونة ←'),
    c('btn.read_more', 'Read more', 'اقرأ المزيد'),
    c('lang.switch', 'العربية', 'English'),
    c('loading', 'Loading…', 'جارٍ التحميل…'),
    c('notfound.title', 'Page not found', 'الصفحة غير موجودة'),
    c('notfound.text', 'The page you are looking for does not exist.', 'الصفحة التي تبحث عنها غير موجودة.'),
    c('notfound.btn', 'Back to home', 'العودة إلى الرئيسية'),

    // footer
    c('footer.about', 'A specialized façade contractor covering design, engineering, fabrication and installation of glazing and architectural metal systems.', 'مقاول واجهات متخصص يغطي التصميم والهندسة والتصنيع وتركيب أنظمة الزجاج والمعادن المعمارية.'),
    c('footer.pages', 'Pages', 'الصفحات'),
    c('footer.useful', 'Useful links', 'روابط مفيدة'),
    c('footer.contact', 'Contact', 'تواصل معنا'),
    c('footer.blog', 'Our Blog', 'مدونتنا'),
    c('footer.privacy', 'Privacy Policy', 'سياسة الخصوصية'),
    c('footer.faq', 'FAQ', 'الأسئلة الشائعة'),
    c('footer.connect', 'Get connected with us on social networks:', 'تواصل معنا عبر شبكات التواصل الاجتماعي:'),
    c('footer.rights', 'All Rights Reserved', 'جميع الحقوق محفوظة'),

    // shared sections
    c('cta.title', 'Ready To Discuss Your Project?', 'هل أنت مستعد لمناقشة مشروعك؟'),
    c('cta.text', "Contact us now and let's get started on your next project!", 'تواصل معنا الآن ولنبدأ مشروعك القادم!'),
    c('customers.title', 'Why Customers Choose Us?', 'لماذا يختارنا العملاء؟'),
    c('customers.text', 'Clients rely on us as a single-source partner for the whole façade process: design, engineering, fabrication and installation, for better quality and lower risk.', 'يعتمد العملاء علينا كشريك واحد لكامل عملية الواجهات: التصميم والهندسة والتصنيع والتركيب، لجودة أعلى ومخاطر أقل.'),

    // home
    c('home.hero.eyebrow', 'Aluminium Factory', 'مصنع الألمنيوم'),
    c('home.hero.title', 'Specialized Façade Contractor for Curtain Wall, Glazing & Architectural Metal Systems', 'مقاول واجهات متخصص في أنظمة الواجهات الزجاجية والزجاج والمعادن المعمارية'),
    c('home.hero.text', 'We design, engineer, fabricate and install curtain wall, glazing and architectural metal systems for commercial, residential, hospitality and healthcare developments.', 'نصمّم ونهندس ونصنّع ونركّب أنظمة الواجهات الزجاجية والزجاج والمعادن المعمارية للمشاريع التجارية والسكنية والفندقية والصحية.'),
    c('home.stats.title', 'Your Reliable Partner', 'شريكك الموثوق'),
    c('stat.years', 'Years of experience', 'سنوات الخبرة'),
    c('stat.done', 'Projects completed', 'مشاريع منجزة'),
    c('stat.ongoing', 'Ongoing projects', 'مشاريع قيد التنفيذ'),
    c('stat.employees', 'Skilled employees', 'موظف ماهر'),
    c('home.featured.title', 'Featured Projects', 'مشاريع مميزة'),
    c('home.featured.text', 'End-to-end façade contracting: design coordination, engineering, fabrication, installation and completion.', 'مقاولات واجهات متكاملة: تنسيق التصميم والهندسة والتصنيع والتركيب والتسليم.'),
    c('home.innovate.title', 'Ready to innovate!', 'مستعدون للابتكار!'),
    c('home.innovate.text', 'We offer full services from concept development to project completion for glass, aluminium, steel and other product systems for urban developments.', 'نقدّم خدمات متكاملة من تطوير الفكرة حتى تسليم المشروع لأنظمة الزجاج والألمنيوم والحديد وغيرها للمشاريع العمرانية.'),
    c('home.why.title', 'Why Developers, Consultants and Main Contractors Work With Us', 'لماذا يعمل معنا المطورون والاستشاريون والمقاولون الرئيسيون'),
    c('home.why.tagline', 'Excellence in craftsmanship, delivered on programme.', 'التميّز في الحرفية، والالتزام بالجدول الزمني.'),
    c('home.e2e.title', 'End-to-End Façade Delivery', 'تنفيذ الواجهات من البداية إلى النهاية'),
    c('home.e2e.text', 'One accountable team covering design coordination, shop drawings, fabrication, delivery and installation.', 'فريق واحد مسؤول يغطي تنسيق التصميم والمخططات التنفيذية والتصنيع والتوريد والتركيب.'),

    // about
    c('about.hero.title', 'About NASCO', 'عن ناسكو'),
    c('about.hero.sub', 'Specialized Façade Contractor for Curtain Wall, Glazing & Architectural Metal Systems', 'مقاول واجهات متخصص في أنظمة الواجهات الزجاجية والزجاج والمعادن المعمارية'),
    c('about.hero.text', 'A specialized façade contractor covering design, engineering, fabrication and installation of curtain wall, glazing and architectural metal systems for commercial, hospitality, residential, healthcare and mixed-use developments.', 'مقاول واجهات متخصص يغطي التصميم والهندسة والتصنيع وتركيب أنظمة الواجهات الزجاجية والزجاج والمعادن المعمارية للمشاريع التجارية والفندقية والسكنية والصحية ومتعددة الاستخدامات.'),
    c('about.sectors_btn', 'Know more about our Sectors', 'تعرّف على قطاعاتنا'),
    c('about.glance.title', 'At a Glance', 'نظرة سريعة'),
    c('about.values.title', 'Our Core Values', 'قيمنا الأساسية'),
    c('about.values.text', 'We aim to strengthen our position in specialized façade, aluminium and architectural metal works through quality-driven solutions and long-term client trust.', 'نسعى إلى تعزيز مكانتنا في أعمال الواجهات المتخصصة والألمنيوم والمعادن المعمارية من خلال حلول تركز على الجودة وثقة العملاء على المدى الطويل.'),
    c('about.vision.title', 'Vision', 'الرؤية'),
    c('about.vision.text', 'To deliver high-quality façade solutions through honesty, reliability, responsive communication and disciplined execution, and to build partnerships that last beyond completion.', 'تقديم حلول واجهات عالية الجودة بالأمانة والموثوقية وسرعة التواصل والتنفيذ المنضبط، وبناء شراكات تدوم بعد التسليم.'),
    c('about.mission.title', 'Mission', 'الرسالة'),
    c('about.mission.text', 'Quality, Safety & Compliance', 'الجودة والسلامة والامتثال'),
    c('about.iso.title', 'Company ISO Certificates', 'شهادات الأيزو للشركة'),
    c('about.iso.text', 'We operate to internationally recognised management standards covering quality assurance, safe operations and disciplined execution across engineering, fabrication and installation.', 'نعمل وفق معايير إدارية معترف بها دولياً تشمل ضمان الجودة والتشغيل الآمن والتنفيذ المنضبط في الهندسة والتصنيع والتركيب.'),
    c('about.factory.title', 'Company HQ & Manufacturing Area', 'المقر الرئيسي ومنطقة التصنيع'),
    c('about.factory.line', 'Our Production Line', 'خط الإنتاج لدينا'),
    c('about.factory.text', 'A dedicated quality-assurance lab where materials are tested, verified and certified before installation, reflecting our commitment to excellence.', 'مختبر مخصص لضمان الجودة تُختبر فيه المواد وتُعتمد قبل التركيب، تعبيراً عن التزامنا بالتميّز.'),
    c('about.services.title', 'Our Services', 'خدماتنا'),
    c('about.custom.title', 'Custom Project Requirements?', 'لديك متطلبات خاصة بمشروعك؟'),
    c('about.custom.text', 'Our engineering team specialises in bespoke façade solutions. Contact us to discuss your specifications and timeline.', 'يتخصص فريقنا الهندسي في حلول الواجهات المصمّمة حسب الطلب. تواصل معنا لمناقشة مواصفاتك وجدولك الزمني.'),

    // services
    c('services.hero.title', 'Our Services', 'خدماتنا'),
    c('services.hero.text', 'A comprehensive suite of façade and glazing solutions covering the whole architectural envelope.', 'مجموعة متكاملة من حلول الواجهات والزجاج تغطي كامل غلاف المبنى.'),
    c('services.cta.title', 'Ready To Discuss Your Project?', 'هل أنت مستعد لمناقشة مشروعك؟'),
    c('services.cta.text', 'Our team is ready to support you at tender, technical review or execution stage.', 'فريقنا جاهز لدعمك في مرحلة المناقصة أو المراجعة الفنية أو التنفيذ.'),
    c('services.sectors.eyebrow', 'Sectors', 'القطاعات'),
    c('services.sectors.title', 'Specialized Façade Sectors', 'قطاعات الواجهات المتخصصة'),
    c('services.sectors.text', 'End-to-end façade contracting in glass, aluminium and steel, from concept to completion.', 'مقاولات واجهات متكاملة بالزجاج والألمنيوم والحديد، من الفكرة حتى التسليم.'),
    c('services.sectors.btn', 'Know More About Our Projects', 'تعرّف على مشاريعنا'),
    c('services.process.title', 'How We Work?', 'كيف نعمل؟'),

    // projects
    c('projects.hero.title', 'Engineering & Architecture Excellence.', 'التميّز في الهندسة والعمارة.'),
    c('projects.hero.text', 'Selected façade projects across commercial, hospitality, residential, healthcare and mixed-use developments.', 'مشاريع واجهات مختارة في القطاعات التجارية والفندقية والسكنية والصحية ومتعددة الاستخدامات.'),
    c('projects.hero.btn', 'Explore Our Projects', 'استكشف مشاريعنا'),
    c('projects.tag1', 'Residential & Office Towers', 'أبراج سكنية ومكتبية'),
    c('projects.tag2', 'Design, Fabrication & Installation', 'التصميم والتصنيع والتركيب'),
    c('projects.tag3', 'Mixed-Use Projects', 'مشاريع متعددة الاستخدامات'),
    c('projects.eyebrow', 'Our Portfolio', 'أعمالنا'),
    c('projects.title', 'Featured Work', 'أعمال مميزة'),
    c('projects.text', 'Discover the high-performance façade projects we have built for our clients.', 'اكتشف مشاريع الواجهات عالية الأداء التي نفّذناها لعملائنا.'),
    c('label.client', 'Client', 'العميل'),
    c('label.status', 'Project Status', 'حالة المشروع'),
    c('label.scope', 'Scope of Work', 'نطاق العمل'),
    c('label.location', 'Location', 'الموقع'),
    c('label.aluminium', 'Aluminium', 'الألمنيوم'),
    c('label.glass', 'Glass', 'الزجاج'),

    // consultants & clients
    c('consultants.title', 'Consultants / Designers We Have Worked With', 'الاستشاريون / المصممون الذين عملنا معهم'),
    c('consultants.partners', 'Success Partners', 'شركاء النجاح'),
    c('clients.title', 'Our Clients', 'عملاؤنا'),
    c('clients.text', 'The trust and relationships we have built with our clients have helped us deliver projects across the region.', 'ساعدتنا الثقة والعلاقات التي بنيناها مع عملائنا على تنفيذ مشاريع في مختلف أنحاء المنطقة.'),

    // contact
    c('contact.title', 'Contact Our Team', 'تواصل مع فريقنا'),
    c('contact.text', 'Reach out to discuss a project, request a quotation or arrange a meeting.', 'تواصل معنا لمناقشة مشروع أو طلب عرض سعر أو ترتيب اجتماع.'),
    c('form.name', 'Full name', 'الاسم الكامل'),
    c('form.email', 'Email', 'البريد الإلكتروني'),
    c('form.phone', 'Phone', 'رقم الهاتف'),
    c('form.company', 'Company', 'الشركة'),
    c('form.message', 'Message', 'الرسالة'),
    c('form.send', 'Send message', 'إرسال الرسالة'),
    c('form.sending', 'Sending…', 'جارٍ الإرسال…'),
    c('form.sent', 'Thank you! Your message has been sent. We will get back to you shortly.', 'شكراً لك! تم إرسال رسالتك وسنعاود التواصل معك قريباً.'),
    c('form.error', 'Sorry, something went wrong. Please try again or contact us by phone.', 'عذراً، حدث خطأ ما. يرجى المحاولة مرة أخرى أو التواصل معنا هاتفياً.'),
    c('form.required', 'Please fill in your name, email and message.', 'يرجى إدخال الاسم والبريد الإلكتروني والرسالة.'),
    c('contact.address', 'Address', 'العنوان'),
    c('contact.phone', 'Phone', 'الهاتف'),
    c('contact.email', 'Email', 'البريد الإلكتروني'),
    c('contact.whatsapp', 'Chat on WhatsApp', 'تواصل عبر واتساب'),
    c('contact.map', 'Find our main office location on the map above.', 'اعثر على موقع مكتبنا الرئيسي على الخريطة أعلاه.'),

    // blog
    c('blog.eyebrow', 'Latest Insights', 'أحدث المقالات'),
    c('blog.title', 'Our Blog', 'مدونتنا'),
    c('blog.text', 'Stay updated with our latest projects, industry insights and company news.', 'ابقَ على اطلاع بأحدث مشاريعنا ومقالاتنا الصناعية وأخبار الشركة.'),
    c('blog.empty', 'No posts yet. Please check back soon.', 'لا توجد مقالات بعد. يرجى العودة قريباً.'),
    c('blog.subscribe.title', 'Subscribe to Our Newsletter', 'اشترك في نشرتنا البريدية'),
    c('blog.subscribe.placeholder', 'Your email address', 'بريدك الإلكتروني'),
    c('blog.subscribe.btn', 'Subscribe', 'اشترك'),
    c('blog.subscribe.ok', 'Thank you for subscribing!', 'شكراً لاشتراكك!'),

    // faq / privacy
    c('faq.eyebrow', 'F.A.Q', 'الأسئلة الشائعة'),
    c('faq.title', 'Frequently Asked Questions', 'الأسئلة المتكررة'),
    c('faq.text', 'Answers about façade contracting, architectural systems, our engineering approach and project process.', 'إجابات حول مقاولات الواجهات والأنظمة المعمارية ونهجنا الهندسي وآلية العمل في المشاريع.'),
    c('privacy.title', 'Privacy Policy', 'سياسة الخصوصية'),
    c('privacy.updated', 'Last Updated: January 2026', 'آخر تحديث: يناير 2026'),
    c('privacy.intro', 'This policy explains how we handle information collected through this website.', 'توضح هذه السياسة كيفية تعاملنا مع المعلومات التي يتم جمعها عبر هذا الموقع.'),
  ],

  // ───────────────────────── services (14 cards + louvers)
  services: [
    ['unitized', 'Unitized Curtain Wall Glazing System', 'نظام الواجهات الزجاجية الجاهزة (Unitized)', 'Prefabricated cladding with large glass panels assembled in the factory into units, for rapid and precise installation on tall buildings.', 'كسوة مسبقة التصنيع بألواح زجاجية كبيرة تُجمَّع في المصنع على شكل وحدات لتركيب سريع ودقيق في المباني العالية.'],
    ['stick', 'Conventional Stick Curtain Wall Glazing System', 'نظام الواجهات الزجاجية التقليدي (Stick)', 'Frames and glass assembled piece by piece on site, offering flexibility for complex façades.', 'هياكل وزجاج تُجمَّع قطعة قطعة في الموقع، مما يمنح مرونة للواجهات المعقدة.'],
    ['glass-canopy', 'Glass Canopy', 'مظلات زجاجية', 'Overhead glazed structures that give shelter and a modern look while letting daylight through at entrances and walkways.', 'هياكل زجاجية علوية توفر الحماية ومظهراً عصرياً مع السماح بدخول ضوء النهار عند المداخل والممرات.'],
    ['skylights', 'Roof Skylights Glazing System', 'نظام زجاج الأسقف والإضاءة العلوية', 'Structural roof glazing for weatherproof overhead daylighting with durability and thermal performance.', 'زجاج إنشائي للأسقف يوفر إضاءة طبيعية علوية مقاومة للعوامل الجوية مع متانة وأداء حراري.'],
    ['al-pergola', 'Aluminium Pergola', 'برجولات ألمنيوم', 'Lightweight, low-maintenance outdoor features with corrosion-resistant shading.', 'عناصر خارجية خفيفة الوزن قليلة الصيانة توفر تظليلاً مقاوماً للتآكل.'],
    ['glass-railing', 'Glass Railing', 'درابزين زجاجي', 'Transparent safety barriers for balconies, staircases and terraces.', 'حواجز أمان شفافة للشرفات والسلالم والتراسات.'],
    ['metal-railing', 'Metal Railing', 'درابزين معدني', 'Classic, robust safety barriers for interior and exterior use.', 'حواجز أمان كلاسيكية متينة للاستخدام الداخلي والخارجي.'],
    ['metal-canopy', 'Metal Canopy', 'مظلات معدنية', 'Durable overhead shelter for entrances and exterior areas.', 'مظلات علوية متينة للمداخل والمناطق الخارجية.'],
    ['windows', 'Thermal & Non-Thermal Windows', 'نوافذ حرارية وغير حرارية', 'Thermal-break windows for energy efficiency and standard windows for controlled indoor areas.', 'نوافذ بكسر حراري لكفاءة الطاقة ونوافذ عادية للمساحات الداخلية.'],
    ['doors', 'Thermal & Non-Thermal Doors', 'أبواب حرارية وغير حرارية', 'Thermal doors for insulation and standard doors for interior spaces.', 'أبواب حرارية للعزل وأبواب عادية للمساحات الداخلية.'],
    ['entrance', 'Entrance Façade Glazing System', 'نظام زجاج واجهات المداخل', 'Large glazed entrance systems that create a welcoming first impression.', 'أنظمة مداخل زجاجية واسعة تصنع انطباعاً أولاً مرحباً.'],
    ['decorative-panel', 'Architectural Aluminium Decorative Metal Panel', 'ألواح ألمنيوم معمارية زخرفية', 'Cladding and decorative aluminium panels for interiors and exteriors.', 'كسوات وألواح ألمنيوم زخرفية للاستخدام الداخلي والخارجي.'],
    ['steel-pergola', 'Steel Pergola', 'برجولات حديد', 'Robust outdoor steel structures that shade gardens, patios and walkways.', 'هياكل حديدية خارجية قوية لتظليل الحدائق والباحات والممرات.'],
    ['spider', 'Point Fixed Spider Glazing System', 'نظام الزجاج المثبّت بالنقاط (سبايدر)', 'A minimalist system with spider fittings that secure glass for all-glass façades and canopies.', 'نظام بسيط بوصلات سبايدر تثبّت الزجاج للواجهات والمظلات الزجاجية بالكامل.'],
    ['louvers', 'Architectural Aluminium Metal Louvers', 'شرائح ألمنيوم معمارية (لوفر)', 'Sun-shading elements that control light and heat.', 'عناصر تظليل تتحكم في الضوء والحرارة.'],
  ].map(([id, title_en, title_ar, desc_en, desc_ar]) => ({ id, title_en, title_ar, desc_en, desc_ar, image: '', hidden: '' })),

  // ───────────────────────── sectors
  sectors: [
    ['Residential & Office Towers', 'أبراج سكنية ومكتبية', 'Large-scale façades for commercial hubs that maximise daylight and kerb appeal, with durability and energy efficiency.', 'واجهات واسعة النطاق للمراكز التجارية تعظّم الإضاءة الطبيعية والمظهر الجمالي مع المتانة وكفاءة الطاقة.'],
    ['Mixed-Use & Commercial Developments', 'مشاريع تجارية ومتعددة الاستخدامات', 'Weather-resistant, attractive glazing for multi-unit residential and commercial complexes: cost-effective with long-term performance.', 'زجاج جذاب ومقاوم للعوامل الجوية للمجمعات السكنية والتجارية، اقتصادي وبأداء طويل الأمد.'],
    ['Hospitality & Hotels', 'الضيافة والفنادق', 'Signature entrances, curtain walls and balcony railings that create a luxury atmosphere.', 'مداخل مميزة وواجهات زجاجية ودرابزين شرفات تصنع أجواء فاخرة.'],
    ['Healthcare Facilities', 'المنشآت الصحية', 'Systems that meet requirements for hygiene, noise reduction and thermal performance, supporting patient well-being.', 'أنظمة تلبي متطلبات النظافة وعزل الضوضاء والأداء الحراري بما يدعم راحة المرضى.'],
    ['Industrial / Specialized Buildings', 'المباني الصناعية والمتخصصة', 'Large-span glazing and metal structures for stadiums and complexes, engineered for significant environmental and structural loads.', 'زجاج ومنشآت معدنية بفتحات واسعة للملاعب والمجمعات، مصمّمة لتحمّل الأحمال البيئية والإنشائية الكبيرة.'],
  ].map(([title_en, title_ar, desc_en, desc_ar]) => ({ title_en, title_ar, desc_en, desc_ar })),

  // ───────────────────────── process steps ("How we work")
  process: [
    ['Tender Review & Scope Definition', 'مراجعة المناقصة وتحديد النطاق', 'We review drawings, specifications, interfaces, exclusions and commercial assumptions.', 'نراجع المخططات والمواصفات ونقاط الالتقاء والاستثناءات والافتراضات التجارية.'],
    ['System Engineering & Technical Coordination', 'هندسة الأنظمة والتنسيق الفني', 'We optimise system selection, prepare shop drawings and coordinate structural and architectural interfaces.', 'نختار النظام الأمثل ونعدّ المخططات التنفيذية وننسّق التقاطعات الإنشائية والمعمارية.'],
    ['Material Procurement & Factory Planning', 'توريد المواد وتخطيط المصنع', 'We align approved systems, long-lead materials, production sequencing and quality checkpoints.', 'نوائم بين الأنظمة المعتمدة والمواد طويلة التوريد وتسلسل الإنتاج ونقاط فحص الجودة.'],
    ['Fabrication & Quality Control', 'التصنيع ومراقبة الجودة', 'Controlled fabrication with documented inspections and tolerance management.', 'تصنيع مضبوط مع فحوصات موثقة وإدارة للتفاوتات.'],
    ['Site Installation & Interface Management', 'التركيب في الموقع وإدارة التقاطعات', 'Sequenced delivery, installation supervision, snag resolution and handover support.', 'توريد متسلسل وإشراف على التركيب ومعالجة الملاحظات ودعم التسليم.'],
  ].map(([title_en, title_ar, desc_en, desc_ar]) => ({ title_en, title_ar, desc_en, desc_ar })),

  // ───────────────────────── home "why work with us" cards
  why: [
    ['Reliable and Committed to Programme', 'موثوقون وملتزمون بالجدول الزمني', 'Careful deadline planning and coordination on every project.', 'تخطيط دقيق للمواعيد وتنسيق في كل مشروع.'],
    ['Strong Technical Capability', 'قدرة فنية قوية', 'Standard and custom façade work: curtain wall, glazing, aluminium and architectural metal.', 'أعمال واجهات قياسية وخاصة: واجهات زجاجية وزجاج وألمنيوم ومعادن معمارية.'],
    ['Responsive During Tender and Execution', 'سرعة استجابة أثناء المناقصة والتنفيذ', 'Quick answers on technical queries, alternatives, value engineering, submittals and consultant comments.', 'ردود سريعة على الاستفسارات الفنية والبدائل والهندسة القيمية والمستندات وملاحظات الاستشاري.'],
    ['Quality-Focused Fabrication and Installation', 'تصنيع وتركيب يركّزان على الجودة', 'Quality checks from engineering review through factory fabrication to site supervision.', 'فحوصات جودة من المراجعة الهندسية مروراً بالتصنيع وحتى الإشراف في الموقع.'],
    ['Trusted Through Repeat Business', 'ثقة تتجدد بتكرار التعامل', 'Much of our work comes from clients who return to us.', 'جزء كبير من أعمالنا يأتي من عملاء يعودون إلينا.'],
    ['Experience Across Major Development Sectors', 'خبرة في أبرز قطاعات التطوير', 'Experience across commercial, residential, hospitality, healthcare and mixed-use projects.', 'خبرة في المشاريع التجارية والسكنية والفندقية والصحية ومتعددة الاستخدامات.'],
  ].map(([title_en, title_ar, desc_en, desc_ar]) => ({ title_en, title_ar, desc_en, desc_ar })),

  // ───────────────────────── about: "at a glance" bullets
  glance: [
    ['Years of façade contracting experience across many building types', 'سنوات من الخبرة في مقاولات الواجهات لمختلف أنواع المباني'],
    ['Strong technical capability: façade design coordination, engineering, shop drawings, system detailing and buildability support', 'قدرة فنية قوية: تنسيق تصميم الواجهات والهندسة والمخططات التنفيذية وتفاصيل الأنظمة ودعم قابلية التنفيذ'],
    ['Integrated delivery model: design development, engineering, fabrication, quality control and site installation', 'نموذج تنفيذ متكامل: تطوير التصميم والهندسة والتصنيع ومراقبة الجودة والتركيب في الموقع'],
    ['Specialized scope: curtain wall, glazing, windows and doors, skylights, canopies, internal glass systems and architectural metal works', 'نطاق متخصص: واجهات زجاجية وزجاج ونوافذ وأبواب وإضاءة علوية ومظلات وأنظمة زجاج داخلية وأعمال معدنية معمارية'],
    ['Reliable and committed to programme and milestones', 'موثوقية والتزام بالجدول الزمني والمراحل'],
    ['Quality-focused delivery with responsive communication from award through handover', 'تنفيذ يركّز على الجودة مع تواصل سريع من الترسية حتى التسليم'],
    ['Sector experience across commercial, hospitality, residential, healthcare and mixed-use', 'خبرة قطاعية في المشاريع التجارية والفندقية والسكنية والصحية ومتعددة الاستخدامات'],
  ].map(([text_en, text_ar]) => ({ text_en, text_ar })),

  // ───────────────────────── about: core values
  values: [
    ['Quality in Execution', 'الجودة في التنفيذ', 'We deliver to specification, every time.', 'نلتزم بالمواصفات في كل مرة.'],
    ['Integrity & Accountability', 'النزاهة والمساءلة', 'We do what we say and own our results.', 'نفعل ما نقول ونتحمل مسؤولية نتائجنا.'],
    ['Client Partnership', 'شراكة العملاء', 'We work as an extension of your project team.', 'نعمل كامتداد لفريق مشروعك.'],
  ].map(([title_en, title_ar, desc_en, desc_ar]) => ({ title_en, title_ar, desc_en, desc_ar })),

  // ───────────────────────── about: ISO certificates (image = URL of the certificate image)
  certs: [1, 2, 3].map((n) => ({ title_en: `ISO Certificate ${n}`, title_ar: `شهادة أيزو ${n}`, image: '' })),

  // ───────────────────────── about: factory photos
  factory: Array.from({ length: 10 }, (_, i) => ({ title_en: `Factory photo ${i + 1}`, title_ar: `صورة المصنع ${i + 1}`, image: '' })),

  // ───────────────────────── projects (sample entries: replace)
  projects: [
    ['business-park', 'Sample Project: Business Park', 'مشروع تجريبي: مجمع أعمال', 'Handover', 'تم التسليم', 'Curtain wall, aluminium doors and windows, skylight, handrail', 'واجهات زجاجية، أبواب ونوافذ ألمنيوم، إضاءة علوية، درابزين'],
    ['waterfront-circle', 'Sample Project: Waterfront Circle', 'مشروع تجريبي: الدائرة البحرية', 'In progress (80%)', 'قيد التنفيذ (80%)', 'Curtain wall, doors and windows, ACP cladding, louvers', 'واجهات زجاجية، أبواب ونوافذ، كسوة ACP، شرائح لوفر'],
    ['mixed-use-hotel', 'Sample Project: Mixed-Use & Hotel', 'مشروع تجريبي: مشروع متعدد الاستخدامات وفندق', 'In progress (80%)', 'قيد التنفيذ (80%)', 'Curtain wall, doors and windows, ACP cladding, decorative tubes', 'واجهات زجاجية، أبواب ونوافذ، كسوة ACP، أنابيب زخرفية'],
    ['hotel-tower', 'Sample Project: Hotel Tower', 'مشروع تجريبي: برج فندقي', 'In progress (90%)', 'قيد التنفيذ (90%)', 'Curtain wall, doors and windows, handrail, steel structure', 'واجهات زجاجية، أبواب ونوافذ، درابزين، هيكل حديدي'],
    ['oval-tower', 'Sample Project: Residential Tower', 'مشروع تجريبي: برج سكني', 'Completed', 'مكتمل', 'Curtain wall, doors and windows, ACP cladding, louvers', 'واجهات زجاجية، أبواب ونوافذ، كسوة ACP، شرائح لوفر'],
    ['office-tower', 'Sample Project: Office Tower', 'مشروع تجريبي: برج مكاتب', 'In progress (60%)', 'قيد التنفيذ (60%)', 'Curtain wall, doors and windows, ACP cladding, handrail', 'واجهات زجاجية، أبواب ونوافذ، كسوة ACP، درابزين'],
  ].map(([id, title_en, title_ar, status_en, status_ar, scope_en, scope_ar]) => ({
    id, title_en, title_ar,
    client_en: 'Client name', client_ar: 'اسم العميل',
    status_en, status_ar, scope_en, scope_ar,
    location_en: 'City, Country', location_ar: 'المدينة، الدولة',
    location_url: '', aluminium: 'Supplier name', glass: 'Supplier name',
    desc_en: 'Project description goes here.', desc_ar: 'وصف المشروع هنا.',
    image: '', hidden: '',
  })),

  // ───────────────────────── consultants / clients / customer logos (logo = image URL; blank shows the name)
  consultants: Array.from({ length: 12 }, (_, i) => ({ name_en: `Consultant ${i + 1}`, name_ar: `استشاري ${i + 1}`, logo: '' })),
  clients: Array.from({ length: 12 }, (_, i) => ({ name_en: `Client ${i + 1}`, name_ar: `عميل ${i + 1}`, logo: '' })),
  customers: Array.from({ length: 8 }, (_, i) => ({ name_en: `Client ${i + 1}`, name_ar: `عميل ${i + 1}`, logo: '' })),

  // ───────────────────────── faq
  faq: [
    ['Company & Scope', 'الشركة ونطاق العمل', 'What does NASCO specialise in?', 'في ماذا تتخصص ناسكو؟', 'Façade contracting and architectural building solutions in aluminium, glass and steel.', 'مقاولات الواجهات والحلول المعمارية للمباني بالألمنيوم والزجاج والحديد.'],
    ['Company & Scope', 'الشركة ونطاق العمل', 'Which sectors do you serve?', 'ما القطاعات التي تخدمونها؟', 'Commercial buildings and malls, residential and industrial projects, hotels, hospitals, sports complexes and villas.', 'المباني التجارية والمجمعات، والمشاريع السكنية والصناعية، والفنادق، والمستشفيات، والمجمعات الرياضية، والفلل.'],
    ['Company & Scope', 'الشركة ونطاق العمل', 'Do you handle large-scale projects?', 'هل تنفذون مشاريع كبيرة؟', 'Yes, across commercial, mall, hotel, hospital and residential projects.', 'نعم، في المشاريع التجارية والمجمعات والفنادق والمستشفيات والمشاريع السكنية.'],
    ['Company & Scope', 'الشركة ونطاق العمل', 'Where are you located?', 'أين يقع مقركم؟', 'Please see the contact page for our address and the regions we serve.', 'يرجى الاطلاع على صفحة التواصل لمعرفة عنواننا والمناطق التي نخدمها.'],
    ['Company & Scope', 'الشركة ونطاق العمل', 'Why choose us?', 'لماذا تختارنا؟', 'Integrated design, fabrication and installation across sectors, delivered by one accountable team.', 'تصميم وتصنيع وتركيب متكامل في مختلف القطاعات يقدمه فريق واحد مسؤول.'],
    ['Products & Systems', 'المنتجات والأنظمة', 'Which façade systems do you offer?', 'ما أنظمة الواجهات التي تقدمونها؟', 'Unitized curtain wall, stick curtain wall, entrance glazing, roof skylights, point-fixed spider glazing, decorative aluminium panels and louvers.', 'واجهات زجاجية جاهزة وتقليدية، زجاج المداخل، الإضاءة العلوية، زجاج سبايدر، ألواح ألمنيوم زخرفية، وشرائح لوفر.'],
    ['Products & Systems', 'المنتجات والأنظمة', 'Do you supply doors and windows?', 'هل توفرون الأبواب والنوافذ؟', 'Yes, both thermal-break and standard aluminium doors and windows.', 'نعم، أبواب ونوافذ ألمنيوم بكسر حراري وعادية.'],
    ['Products & Systems', 'المنتجات والأنظمة', 'Do you also do steel work?', 'هل تنفذون أعمال الحديد أيضاً؟', 'Yes: pergolas, metal canopies and railings.', 'نعم: برجولات ومظلات معدنية ودرابزين.'],
    ['Products & Systems', 'المنتجات والأنظمة', 'Do you install skylights and canopies?', 'هل تركبون الإضاءة العلوية والمظلات؟', 'Yes, skylights and glass or metal canopies.', 'نعم، الإضاءة العلوية والمظلات الزجاجية والمعدنية.'],
    ['Products & Systems', 'المنتجات والأنظمة', 'Do you supply glass railings and partitions?', 'هل توفرون الدرابزين والقواطع الزجاجية؟', 'Yes, glass railings and internal glass partitions.', 'نعم، درابزين زجاجي وقواطع زجاجية داخلية.'],
    ['Engineering & Technical', 'الهندسة والجوانب الفنية', 'What design and engineering services do you provide?', 'ما خدمات التصميم والهندسة التي تقدمونها؟', 'Integrated services from concept through to installation.', 'خدمات متكاملة من الفكرة حتى التركيب.'],
    ['Engineering & Technical', 'الهندسة والجوانب الفنية', 'Can façades be customised?', 'هل يمكن تخصيص الواجهات؟', 'Yes, we develop customised solutions to your project specifications.', 'نعم، نطوّر حلولاً مخصصة وفق مواصفات مشروعك.'],
    ['Engineering & Technical', 'الهندسة والجوانب الفنية', 'What is a unitized curtain wall?', 'ما هي الواجهة الزجاجية الجاهزة (Unitized)؟', 'A system prefabricated in the factory and assembled into units before installation. It suits large and high-rise projects.', 'نظام يُصنَّع مسبقاً في المصنع ويُجمَّع على شكل وحدات قبل التركيب، ويناسب المشاريع الكبيرة والأبراج.'],
    ['Engineering & Technical', 'الهندسة والجوانب الفنية', 'Unitized vs stick: what is the difference?', 'ما الفرق بين النظام الجاهز والتقليدي؟', 'Unitized is pre-assembled into units; stick is assembled piece by piece on site. The choice depends on height, design, schedule and logistics.', 'الجاهز يُجمَّع مسبقاً على شكل وحدات، أما التقليدي فيُجمَّع قطعة قطعة في الموقع. ويعتمد الاختيار على الارتفاع والتصميم والجدول واللوجستيات.'],
  ].map(([group_en, group_ar, q_en, q_ar, a_en, a_ar]) => ({ group_en, group_ar, q_en, q_ar, a_en, a_ar })),

  // ───────────────────────── privacy policy sections
  privacy: [
    ['Information We Collect', 'المعلومات التي نجمعها', 'When you use our contact forms we collect your name, email, phone number and company name. We may also collect usage data such as IP address, device and activity on the site.', 'عند استخدام نماذج التواصل نجمع اسمك وبريدك الإلكتروني ورقم هاتفك واسم شركتك. وقد نجمع أيضاً بيانات الاستخدام مثل عنوان IP والجهاز والنشاط على الموقع.'],
    ['How We Use Your Information', 'كيف نستخدم معلوماتك', 'To provide and improve our services, respond to your enquiries and, where you agree, send marketing materials.', 'لتقديم خدماتنا وتحسينها والرد على استفساراتك، وإرسال المواد التسويقية عند موافقتك.'],
    ['Cookies and Similar Technologies', 'ملفات تعريف الارتباط', 'We may use cookies to personalise and understand how the site is used. You can disable cookies in your browser settings.', 'قد نستخدم ملفات تعريف الارتباط لتخصيص الموقع وفهم كيفية استخدامه. يمكنك تعطيلها من إعدادات المتصفح.'],
    ['Data Security', 'أمن البيانات', 'We take appropriate measures to protect against unauthorised access, disclosure or alteration of your data.', 'نتخذ التدابير المناسبة للحماية من الوصول غير المصرّح به إلى بياناتك أو الكشف عنها أو تعديلها.'],
    ['Your Choices', 'خياراتك', 'You may request access to, correction of or deletion of your data, and unsubscribe from our mailing list at any time.', 'يمكنك طلب الاطلاع على بياناتك أو تصحيحها أو حذفها، وإلغاء الاشتراك في قائمتنا البريدية في أي وقت.'],
    ['Changes to This Privacy Policy', 'التغييرات على سياسة الخصوصية', 'Updates to this policy will be posted on this page.', 'ستُنشر أي تحديثات على هذه السياسة في هذه الصفحة.'],
    ['Contact Us', 'اتصل بنا', 'For questions about this policy, please contact us using the details on the contact page.', 'للاستفسار عن هذه السياسة يرجى التواصل معنا عبر البيانات الموجودة في صفحة التواصل.'],
  ].map(([title_en, title_ar, body_en, body_ar]) => ({ title_en, title_ar, body_en, body_ar })),

  // ───────────────────────── blog posts (empty by default)
  blog: [],
};

// Column order for every tab (used for empty tabs and by the CSV export)
export const SCHEMA = {
  settings: ['key', 'value_en', 'value_ar'],
  nav: ['path', 'label_en', 'label_ar'],
  content: ['key', 'en', 'ar'],
  services: ['id', 'title_en', 'title_ar', 'desc_en', 'desc_ar', 'image', 'hidden'],
  sectors: ['title_en', 'title_ar', 'desc_en', 'desc_ar'],
  process: ['title_en', 'title_ar', 'desc_en', 'desc_ar'],
  why: ['title_en', 'title_ar', 'desc_en', 'desc_ar'],
  glance: ['text_en', 'text_ar'],
  values: ['title_en', 'title_ar', 'desc_en', 'desc_ar'],
  certs: ['title_en', 'title_ar', 'image'],
  factory: ['title_en', 'title_ar', 'image'],
  projects: ['id', 'title_en', 'title_ar', 'client_en', 'client_ar', 'status_en', 'status_ar', 'scope_en', 'scope_ar', 'location_en', 'location_ar', 'location_url', 'aluminium', 'glass', 'desc_en', 'desc_ar', 'image', 'hidden'],
  consultants: ['name_en', 'name_ar', 'logo'],
  clients: ['name_en', 'name_ar', 'logo'],
  customers: ['name_en', 'name_ar', 'logo'],
  faq: ['group_en', 'group_ar', 'q_en', 'q_ar', 'a_en', 'a_ar'],
  privacy: ['title_en', 'title_ar', 'body_en', 'body_ar'],
  blog: ['id', 'title_en', 'title_ar', 'date', 'excerpt_en', 'excerpt_ar', 'body_en', 'body_ar', 'image', 'hidden'],
};
