/* ============================================================================
   HORENOVA Explore — Guides emploi par ville (FR / EN / AR)
   Contenu éditorial qualitatif : quartiers qui recrutent, types
   d'établissements, saisonnalité, conseils candidats. Aucun chiffre inventé.
   Rendu dans explore-guide.html?city=… ; sans paramètre, affiche l'index
   des 7 villes. La langue suit le réglage du site (hn-lang / mihna-lang).
   ============================================================================ */
(function () {
  "use strict";

  var LABELS = {
    fr: { kicker: "GUIDE EMPLOI · HÔTELLERIE & RESTAURATION", districts: "Quartiers qui recrutent",
          places: "Types d'établissements", season: "Saisonnalité", advice: "Conseils pour candidater",
          jobs: "Voir les offres d'emploi", shifts: "Voir les shifts disponibles",
          indexTitle: "Travailler dans l'hospitalité, ville par ville",
          indexLead: "Sept destinations, sept marchés du travail différents. Choisissez une ville pour découvrir où se recrutent les équipes, quels établissements embauchent et à quel rythme tourne la saison.",
          read: "Lire le guide", other: "Les autres villes" },
    en: { kicker: "JOBS GUIDE · HOSPITALITY & FOOD SERVICE", districts: "Districts that hire",
          places: "Types of establishments", season: "Seasonality", advice: "How to apply",
          jobs: "See job offers", shifts: "See available shifts",
          indexTitle: "Working in hospitality, city by city",
          indexLead: "Seven destinations, seven different job markets. Pick a city to see where teams are hired, which establishments recruit and how the season flows.",
          read: "Read the guide", other: "The other cities" },
    ar: { kicker: "دليل التوظيف · الضيافة والمطاعم", districts: "الأحياء التي توظّف",
          places: "أنواع المؤسسات", season: "الموسمية", advice: "نصائح للترشيح",
          jobs: "عرض عروض الشغل", shifts: "عرض الشيفتات المتاحة",
          indexTitle: "العمل في الضيافة، مدينة بعد مدينة",
          indexLead: "سبع وجهات وسبعة أسواق شغل مختلفة. اختر مدينة لاكتشاف أين تُوظَّف الفرق، وما هي المؤسسات التي تبحث عن موظفين، وكيف يسير الموسم.",
          read: "قراءة الدليل", other: "المدن الأخرى" }
  };

  var CITIES = {
    casablanca: {
      img: "/assets/explore-casablanca.webp", name: { fr: "Casablanca", en: "Casablanca", ar: "الدار البيضاء" },
      tagline: {
        fr: "La capitale économique : l'emploi hospitalité le plus régulier du pays.",
        en: "The economic capital: the steadiest hospitality job market in the country.",
        ar: "العاصمة الاقتصادية: سوق شغل الضيافة الأكثر انتظاماً في البلاد." },
      intro: {
        fr: "Casablanca vit au rythme des affaires autant que des loisirs. Entre hôtels d'affaires, grandes brasseries, cafés de quartier et tables de la Corniche, la ville recrute toute l'année, avec une clientèle mélangée : professionnels en semaine, familles et groupes le week-end.",
        en: "Casablanca runs on business as much as leisure. Between business hotels, large brasseries, neighbourhood cafés and Corniche restaurants, the city hires all year round, serving professionals on weekdays and families and groups at weekends.",
        ar: "تعيش الدار البيضاء على إيقاع الأعمال كما الترفيه. بين فنادق الأعمال والمطاعم الكبيرة ومقاهي الأحياء ومطاعم الكورنيش، توظّف المدينة على مدار السنة، مع زبناء متنوعين: مهنيون خلال الأسبوع وعائلات ومجموعات في عطلة نهاية الأسبوع." },
      districts: {
        fr: "La Corniche d'Aïn Diab concentre restaurants, beach clubs et adresses festives. Maârif et Gauthier alignent cafés et restaurants à fort débit. Le centre-ville et le boulevard Mohammed V portent l'hôtellerie d'affaires, et le secteur de la Marina complète l'offre haut de gamme.",
        en: "The Aïn Diab Corniche concentrates restaurants, beach clubs and nightlife venues. Maârif and Gauthier line up busy cafés and restaurants. The city centre and Boulevard Mohammed V carry business hotels, and the Marina area completes the high-end offer.",
        ar: "تتركّز المطاعم ونوادي الشاطئ والعناوين الاحتفالية على كورنيش عين الدياب. وتصطف المقاهي والمطاعم ذات الإقبال الكبير في المعاريف وغوتييه. ويحتضن وسط المدينة وشارع محمد الخامس فنادق الأعمال، بينما تكمّل منطقة المارينا العرض الراقي." },
      places: {
        fr: "Hôtels d'affaires et chaînes internationales, brasseries, cafés, restauration rapide, traiteurs et événementiel d'entreprise : la palette est la plus large du Maroc, du commis au maître d'hôtel.",
        en: "Business hotels and international chains, brasseries, cafés, fast food, caterers and corporate events: the range is the widest in Morocco, from commis to maître d'hôtel.",
        ar: "فنادق أعمال وسلاسل دولية ومطاعم ومقاهٍ ومطاعم وجبات سريعة ومتعهدو حفلات وفعاليات للشركات: التشكيلة هي الأوسع في المغرب، من المساعد إلى رئيس الخدمة." },
      season: {
        fr: "L'activité est régulière toute l'année grâce au tourisme d'affaires. Les salons, congrès et fêtes de fin d'année créent des pics où les établissements renforcent leurs équipes, souvent en shifts.",
        en: "Activity stays regular all year thanks to business travel. Trade fairs, congresses and the year-end holidays create peaks when establishments reinforce their teams, often with shifts.",
        ar: "يبقى النشاط منتظماً طوال السنة بفضل سياحة الأعمال. وتخلق المعارض والمؤتمرات وأعياد نهاية السنة ذروات تعزّز فيها المؤسسات فرقها، غالباً عبر الشيفتات." },
      advice: {
        fr: "Le français et l'anglais sont attendus dans l'hôtellerie d'affaires. Soignez la présentation et la ponctualité : à Casablanca, les entretiens vont vite et les établissements testent souvent sur un shift d'essai.",
        en: "French and English are expected in business hospitality. Mind your presentation and punctuality: in Casablanca, interviews move fast and establishments often test candidates on a trial shift.",
        ar: "يُنتظر الفرنسية والإنجليزية في فنادق الأعمال. اعتنِ بمظهرك ودقة مواعيدك: في الدار البيضاء تسير المقابلات بسرعة وغالباً ما تختبر المؤسسات المرشحين عبر شيفت تجريبي." }
    },
    marrakech: {
      img: "/assets/explore-marrakech.webp", name: { fr: "Marrakech", en: "Marrakech", ar: "مراكش" },
      tagline: {
        fr: "La première destination touristique du Maroc, du riad de médina au palace.",
        en: "Morocco's top tourist destination, from medina riads to palaces.",
        ar: "الوجهة السياحية الأولى في المغرب، من رياض المدينة القديمة إلى القصور الفندقية." },
      intro: {
        fr: "Marrakech concentre l'hôtellerie la plus variée du pays : riads intimistes de la médina, palaces de l'Hivernage, resorts de la Palmeraie et tables réputées de Guéliz. La clientèle est très internationale, et le niveau d'exigence en service y est le plus élevé.",
        en: "Marrakech concentrates the country's most varied hospitality: intimate medina riads, Hivernage palaces, Palmeraie resorts and renowned Guéliz restaurants. The clientele is highly international, and service standards are the highest.",
        ar: "تتركّز في مراكش الضيافة الأكثر تنوعاً في البلاد: رياض حميمة في المدينة القديمة وقصور في الحي الشتوي ومنتجعات في النخيل ومطاعم مشهورة في كليز. الزبناء دوليون بامتياز ومستوى الخدمة المطلوب هو الأعلى." },
      districts: {
        fr: "La médina emploie dans les riads et restaurants autour de Jemaa el-Fna et des souks. Guéliz concentre restaurants, cafés et enseignes modernes. L'Hivernage et la Palmeraie regroupent palaces, resorts et clubs, et la route de Fès aligne de grands complexes.",
        en: "The medina hires in riads and restaurants around Jemaa el-Fna and the souks. Guéliz concentrates restaurants, cafés and modern brands. Hivernage and the Palmeraie group palaces, resorts and clubs, and the Fès road lines up large complexes.",
        ar: "توظّف المدينة القديمة في الرياض والمطاعم حول جامع الفنا والأسواق. ويتركّز في كليز المطاعم والمقاهي والعلامات الحديثة. ويجمع الحي الشتوي والنخيل القصور والمنتجعات والنوادي، بينما تصطف المجمعات الكبيرة على طريق فاس." },
      places: {
        fr: "Riads, palaces, resorts, restaurants gastronomiques, beach clubs et clubs : tous les métiers sont représentés, de la gouvernante au chef de partie, avec une forte demande en réception et en service en salle.",
        en: "Riads, palaces, resorts, fine-dining restaurants, beach clubs and clubs: every trade is represented, from housekeeping to chef de partie, with strong demand for reception and floor service.",
        ar: "رياض وقصور ومنتجعات ومطاعم راقية ونوادي شاطئ ونوادي ليلية: كل المهن ممثلة، من خدمة الغرف إلى رئيس قسم المطبخ، مع طلب قوي على الاستقبال وخدمة الصالة." },
      season: {
        fr: "La haute saison court d'octobre à avril, avec les fêtes de fin d'année comme sommet. L'été reste actif malgré la chaleur. Les recrutements se préparent dès la fin de l'été pour la saison d'automne.",
        en: "High season runs from October to April, peaking over the year-end holidays. Summer stays active despite the heat. Hiring is prepared from late summer for the autumn season.",
        ar: "يمتد الموسم العالي من أكتوبر إلى أبريل، وتبلغ ذروته في أعياد نهاية السنة. ويبقى الصيف نشيطاً رغم الحرارة. ويبدأ التحضير للتوظيف من نهاية الصيف استعداداً لموسم الخريف." },
      advice: {
        fr: "Les langues font la différence : anglais indispensable dans les grandes maisons, français partout, allemand ou italien appréciés. Une expérience en service haut de gamme, même courte, pèse lourd dans un dossier.",
        en: "Languages make the difference: English is essential in the big houses, French everywhere, German or Italian appreciated. High-end service experience, even short, weighs heavily in an application.",
        ar: "اللغات تصنع الفرق: الإنجليزية ضرورية في المؤسسات الكبيرة والفرنسية في كل مكان، والألمانية أو الإيطالية ميزة إضافية. وتزن تجربة في الخدمة الراقية، ولو قصيرة، ثقلاً كبيراً في ملف الترشيح." }
    },
    rabat: {
      img: "/assets/explore-rabat.webp", name: { fr: "Rabat", en: "Rabat", ar: "الرباط" },
      tagline: {
        fr: "La capitale administrative : un marché stable, institutionnel et soigné.",
        en: "The administrative capital: a stable, institutional, polished market.",
        ar: "العاصمة الإدارية: سوق مستقر ومؤسساتي وأنيق." },
      intro: {
        fr: "Rabat accueille administrations, ambassades et institutions internationales. Son hospitalité est plus mesurée que celle des grandes destinations touristiques, mais régulière : hôtellerie d'affaires et institutionnelle, restauration de qualité et cafés de quartier actifs toute l'année.",
        en: "Rabat hosts administrations, embassies and international institutions. Its hospitality is quieter than in the big tourist destinations but steady: business and institutional hotels, quality restaurants and neighbourhood cafés active all year.",
        ar: "تحتضن الرباط الإدارات والسفارات والمؤسسات الدولية. ضيافتها أهدأ من الوجهات السياحية الكبرى لكنها منتظمة: فنادق أعمال ومؤسسات ومطاعم جيدة ومقاهي أحياء نشيطة طوال السنة." },
      districts: {
        fr: "Agdal concentre cafés et restaurants fréquentés par les actifs et les étudiants. Hassan et le centre-ville portent les hôtels et les institutions. Souissi accueille des adresses haut de gamme, et la marina de Salé, juste en face, ajoute ses restaurants du bord de fleuve.",
        en: "Agdal concentrates cafés and restaurants busy with professionals and students. Hassan and the centre carry hotels and institutions. Souissi hosts high-end addresses, and the Salé marina, just across the river, adds its riverside restaurants.",
        ar: "يتركّز في أكدال المقاهي والمطاعم التي يقصدها المهنيون والطلبة. ويحتضن حسان والوسط الفنادق والمؤسسات. ويستقبل السويسي عناوين راقية، بينما تضيف مارينا سلا، على الضفة المقابلة، مطاعمها على ضفاف النهر." },
      places: {
        fr: "Hôtels d'affaires et institutionnels, restaurants, cafés, clubs privés et restauration liée aux administrations : les équipes y sont souvent plus stables qu'ailleurs, avec des postes durables.",
        en: "Business and institutional hotels, restaurants, cafés, private clubs and administration-linked catering: teams are often more stable than elsewhere, with durable positions.",
        ar: "فنادق أعمال ومؤسسات ومطاعم ومقاهٍ ونوادٍ خاصة وتموين مرتبط بالإدارات: الفرق غالباً أكثر استقراراً من غيرها، مع مناصب دائمة." },
      season: {
        fr: "Le rythme suit l'année institutionnelle : régulier, avec des temps forts lors des événements officiels et des festivals, dont Mawazine qui anime la ville et renforce les besoins en personnel.",
        en: "The pace follows the institutional year: steady, with highlights during official events and festivals, including Mawazine, which livens up the city and boosts staffing needs.",
        ar: "يسير الإيقاع مع السنة المؤسساتية: منتظم، مع لحظات قوية أثناء المناسبات الرسمية والمهرجانات، ومنها موازين الذي ينشّط المدينة ويرفع الحاجة إلى الموظفين." },
      advice: {
        fr: "Présentation soignée et discrétion sont particulièrement appréciées dans la clientèle institutionnelle. Le bilinguisme français-arabe est la norme, l'anglais est un vrai plus.",
        en: "Polished presentation and discretion are especially valued with an institutional clientele. French-Arabic bilingualism is the norm, English a real plus.",
        ar: "تُقدَّر الأناقة في المظهر والتحفظ بشكل خاص مع الزبناء المؤسساتيين. والثنائية الفرنسية-العربية هي القاعدة، والإنجليزية ميزة حقيقية." }
    },
    tanger: {
      img: "/assets/explore-tanger.webp", name: { fr: "Tanger", en: "Tangier", ar: "طنجة" },
      tagline: {
        fr: "La porte du détroit : une ville en plein essor, tournée vers l'Europe.",
        en: "The gateway to the Strait: a booming city facing Europe.",
        ar: "بوابة المضيق: مدينة في ازدهار متواصل، متجهة نحو أوروبا." },
      intro: {
        fr: "Tanger a changé d'échelle avec sa marina, sa corniche réaménagée et l'afflux de visiteurs marocains et européens. Restaurants de la baie, cafés historiques de la médina et nouvelles adresses se partagent une clientèle qui grandit chaque année.",
        en: "Tangier has changed scale with its marina, its renewed corniche and the flow of Moroccan and European visitors. Bay restaurants, historic medina cafés and new addresses share a clientele that grows every year.",
        ar: "تغيّر حجم طنجة مع ماريناها وكورنيشها المجدد وتدفق الزوار المغاربة والأوروبيين. وتتقاسم مطاعم الخليج ومقاهي المدينة القديمة التاريخية والعناوين الجديدة زبناء يتزايدون كل سنة." },
      districts: {
        fr: "La corniche et la marina concentrent restaurants et cafés à fort passage. Le centre-ville et le boulevard Pasteur gardent leurs adresses établies. La Kasbah et la médina vivent des riads et des cafés culturels, et Malabata aligne les hôtels de la baie.",
        en: "The corniche and marina concentrate busy restaurants and cafés. The centre and Boulevard Pasteur keep their established addresses. The Kasbah and medina live on riads and cultural cafés, and Malabata lines up the bay's hotels.",
        ar: "يتركّز على الكورنيش والمارينا مطاعم ومقاهٍ كثيرة الإقبال. ويحتفظ الوسط وشارع باستور بعناوينهما العريقة. وتعيش القصبة والمدينة القديمة على الرياض والمقاهي الثقافية، بينما تصطف فنادق الخليج في مالاباطا." },
      places: {
        fr: "Hôtels et resorts de la baie, restaurants de poisson, cafés historiques, riads et nouvelles tables de la marina : la demande couvre cuisine, service, réception et housekeeping.",
        en: "Bay hotels and resorts, fish restaurants, historic cafés, riads and new marina tables: demand covers kitchen, service, reception and housekeeping.",
        ar: "فنادق ومنتجعات الخليج ومطاعم السمك والمقاهي التاريخية والرياض ومطاعم المارينا الجديدة: الطلب يشمل المطبخ والخدمة والاستقبال وخدمة الغرف." },
      season: {
        fr: "L'été est la très haute saison, porté par les Marocains résidant à l'étranger et les visiteurs espagnols. Les week-ends et les escales de croisière entretiennent l'activité le reste de l'année. Les recrutements démarrent dès le printemps.",
        en: "Summer is peak season, driven by Moroccans living abroad and Spanish visitors. Weekends and cruise calls keep activity going the rest of the year. Hiring starts in spring.",
        ar: "الصيف هو ذروة الموسم، مدفوعاً بالمغاربة المقيمين بالخارج والزوار الإسبان. وتحافظ عطلات نهاية الأسبوع وتوقفات سفن الرحلات البحرية على النشاط بقية السنة. ويبدأ التوظيف من الربيع." },
      advice: {
        fr: "À Tanger, l'espagnol est un atout réel, en plus du français et de l'anglais. Pour l'été, candidatez tôt : les équipes saisonnières se constituent plusieurs semaines avant la haute saison.",
        en: "In Tangier, Spanish is a real asset, on top of French and English. For summer, apply early: seasonal teams are built several weeks before high season.",
        ar: "في طنجة، الإسبانية ميزة حقيقية إلى جانب الفرنسية والإنجليزية. وللصيف، رشّح مبكراً: فالفرق الموسمية تتكوّن قبل أسابيع من الموسم العالي." }
    },
    fes: {
      img: "/assets/explore-fes.webp", name: { fr: "Fès", en: "Fès", ar: "فاس" },
      tagline: {
        fr: "La capitale spirituelle : une hospitalité de médina, artisanale et culturelle.",
        en: "The spiritual capital: medina hospitality, artisanal and cultural.",
        ar: "العاصمة الروحية: ضيافة المدينة القديمة، حرفية وثقافية." },
      intro: {
        fr: "Fès vit de sa médina, la plus vaste du Maroc : riads et maisons d'hôtes y accueillent une clientèle culturelle venue du monde entier. L'hôtellerie y est plus artisanale qu'ailleurs, ancrée dans la cuisine traditionnelle et l'art de recevoir fassi.",
        en: "Fès lives by its medina, the largest in Morocco: riads and guesthouses welcome a cultural clientele from all over the world. Hospitality here is more artisanal than elsewhere, rooted in traditional cuisine and the Fassi art of receiving.",
        ar: "تعيش فاس على مدينتها القديمة، الأكبر في المغرب: تستقبل الرياض ودور الضيافة زبناء ثقافيين من العالم كله. والضيافة هنا أكثر حرفية من غيرها، متجذرة في المطبخ التقليدي وفن الاستقبال الفاسي." },
      districts: {
        fr: "Fès el-Bali concentre riads, restaurants traditionnels et tables d'hôtes au cœur de la médina. La ville nouvelle porte les hôtels et les adresses modernes. Les abords des tanneries et des ateliers d'artisanat ajoutent des postes liés aux visites et à la vente.",
        en: "Fès el-Bali concentrates riads, traditional restaurants and guest tables in the heart of the medina. The new town carries hotels and modern addresses. Around the tanneries and craft workshops are jobs linked to visits and sales.",
        ar: "يتركّز في فاس البالي الرياض والمطاعم التقليدية وموائد الضيافة في قلب المدينة القديمة. وتحمل المدينة الجديدة الفنادق والعناوين الحديثة. وتضيف أطراف المدابغ وورش الحرف مناصب مرتبطة بالزيارات والبيع." },
      places: {
        fr: "Riads et maisons d'hôtes, hôtels, restaurants traditionnels et tables d'hôtes : les structures sont souvent familiales, avec des équipes réduites où chaque personne compte.",
        en: "Riads and guesthouses, hotels, traditional restaurants and guest tables: structures are often family-run, with small teams where every person counts.",
        ar: "رياض ودور ضيافة وفنادق ومطاعم تقليدية وموائد ضيافة: البنيات غالباً عائلية، مع فرق صغيرة حيث لكل شخص وزنه." },
      season: {
        fr: "Les pics se situent au printemps et à l'automne, quand le climat sert la visite de la médina, ainsi que pendant les festivals, dont celui des Musiques sacrées du monde. L'hiver est plus calme.",
        en: "Peaks come in spring and autumn, when the climate suits medina visits, and during festivals, including the Festival of World Sacred Music. Winter is quieter.",
        ar: "تقع الذروات في الربيع والخريف، حين يخدم المناخ زيارة المدينة القديمة، وأثناء المهرجانات ومنها مهرجان الموسيقى الروحية العالمية. والشتاء أهدأ." },
      advice: {
        fr: "La connaissance de la cuisine marocaine traditionnelle est un vrai différenciateur, tout comme le sens de l'accueil d'une clientèle culturelle. Savoir s'orienter dans les ruelles de la médina fait partie du métier.",
        en: "Knowledge of traditional Moroccan cuisine is a real differentiator, as is a feel for welcoming a cultural clientele. Finding your way through the medina's lanes is part of the job.",
        ar: "معرفة المطبخ المغربي التقليدي عامل تميّز حقيقي، وكذلك حسن استقبال زبناء ثقافيين. ومعرفة الاهتداء في أزقة المدينة القديمة جزء من المهنة." }
    },
    chefchaouen: {
      img: "/assets/explore-chefchaouen.webp", name: { fr: "Chefchaouen", en: "Chefchaouen", ar: "شفشاون" },
      tagline: {
        fr: "La ville bleue : petites structures, accueil personnalisé, postes polyvalents.",
        en: "The blue city: small structures, personal welcome, versatile roles.",
        ar: "المدينة الزرقاء: بنيات صغيرة واستقبال شخصي ومناصب متعددة المهام." },
      intro: {
        fr: "Chefchaouen attire un tourisme de passage et de séjour court, séduit par sa médina bleue et sa montagne. L'hospitalité y est à taille humaine : riads, petites maisons d'hôtes et cafés où l'on connaît les clients par leur prénom.",
        en: "Chefchaouen draws passing and short-stay tourism, charmed by its blue medina and mountain setting. Hospitality is human-scale: riads, small guesthouses and cafés where guests are known by their first name.",
        ar: "تجذب شفشاون سياحة عابرة وإقامات قصيرة، مفتونة بمدينتها الزرقاء وجبالها. والضيافة فيها على مقاس إنساني: رياض ودور ضيافة صغيرة ومقاهٍ يُعرف فيها الزبناء بأسمائهم." },
      districts: {
        fr: "Presque tout se concentre dans la médina bleue : riads et restaurants autour de la place Outa el-Hammam et de la Kasbah, cafés vers Ras el-Maa et la porte de la ville. Hors médina, quelques adresses complètent l'offre sur les hauteurs.",
        en: "Almost everything sits in the blue medina: riads and restaurants around Place Outa el-Hammam and the Kasbah, cafés towards Ras el-Maa and the town gate. Outside the medina, a few addresses complete the offer on the heights.",
        ar: "يتركّز كل شيء تقريباً في المدينة الزرقاء: رياض ومطاعم حول ساحة وطاء الحمام والقصبة، ومقاهٍ باتجاه رأس الماء وباب المدينة. وخارج المدينة القديمة، تكمّل عناوين قليلة العرض على المرتفعات." },
      places: {
        fr: "Riads, petites maisons d'hôtes, cafés et restaurants de médina, boutiques avec accueil touristique : des structures courtes où la même personne peut accueillir, servir et aider en cuisine.",
        en: "Riads, small guesthouses, medina cafés and restaurants, shops with tourist welcome: short structures where the same person may host, serve and help in the kitchen.",
        ar: "رياض ودور ضيافة صغيرة ومقاهٍ ومطاعم بالمدينة القديمة ومتاجر تستقبل السياح: بنيات صغيرة قد يستقبل فيها الشخص نفسه ويخدم ويساعد في المطبخ." },
      season: {
        fr: "Le printemps et l'automne sont les périodes les plus fortes, l'été reste fréquenté et l'hiver nettement plus calme. Beaucoup de postes sont saisonniers, avec des équipes qui se reforment à chaque saison.",
        en: "Spring and autumn are the strongest periods, summer stays busy and winter is much quieter. Many roles are seasonal, with teams rebuilt each season.",
        ar: "الربيع والخريف هما أقوى الفترات، ويبقى الصيف مزدحماً والشتاء أهدأ بكثير. وكثير من المناصب موسمية، مع فرق تُبنى من جديد كل موسم." },
      advice: {
        fr: "La polyvalence est la première qualité demandée : accueil, service, aide en cuisine et entretien peuvent se combiner. L'anglais et l'espagnol sont très utiles face à la clientèle internationale.",
        en: "Versatility is the first quality sought: hosting, service, kitchen help and upkeep can combine. English and Spanish are very useful with the international clientele.",
        ar: "تعدد المهام هو أول صفة مطلوبة: قد يجتمع الاستقبال والخدمة والمساعدة في المطبخ والصيانة. والإنجليزية والإسبانية مفيدتان جداً مع الزبناء الدوليين." }
    },
    essaouira: {
      img: "/assets/explore-essaouira.webp", name: { fr: "Essaouira", en: "Essaouira", ar: "الصويرة" },
      tagline: {
        fr: "La cité du vent : océan, produits de la mer et clientèle internationale détendue.",
        en: "The wind city: ocean, seafood and a relaxed international clientele.",
        ar: "مدينة الرياح: المحيط ومنتجات البحر وزبناء دوليون في أجواء مريحة." },
      intro: {
        fr: "Essaouira marie médina classée, port de pêche actif et culture des sports de glisse. Riads, restaurants de poisson et clubs de surf composent une hospitalité à l'ambiance internationale, réputée détendue mais exigeante sur la fraîcheur et le service.",
        en: "Essaouira blends a listed medina, an active fishing port and board-sports culture. Riads, fish restaurants and surf clubs make for an international-feeling hospitality, known as relaxed but demanding on freshness and service.",
        ar: "تجمع الصويرة بين مدينة قديمة مصنّفة وميناء صيد نشيط وثقافة رياضات الانزلاق. وتشكّل الرياض ومطاعم السمك ونوادي ركوب الأمواج ضيافة بأجواء دولية، معروفة بالاسترخاء لكنها صارمة بشأن الطزاجة والخدمة." },
      districts: {
        fr: "La médina concentre riads, restaurants et galeries. Le front de mer et la plage portent les clubs de surf et de kitesurf, leurs cafés et leurs écoles. Le port anime les grillades de poisson, rendez-vous des visiteurs comme des habitants.",
        en: "The medina concentrates riads, restaurants and galleries. The seafront and beach carry surf and kitesurf clubs, their cafés and schools. The port animates the fish grills, a meeting point for visitors and locals alike.",
        ar: "تتركّز في المدينة القديمة الرياض والمطاعم والمعارض. ويحمل الواجهة البحرية والشاطئ نوادي ركوب الأمواج والكايت سورف ومقاهيها ومدارسها. ويُنشّط الميناء شوايات السمك، ملتقى الزوار والسكان على حد سواء." },
      places: {
        fr: "Riads et hôtels-boutiques, restaurants de produits de la mer, grillades du port, écoles de surf et de kitesurf avec restauration, galeries avec café : l'offre mêle métiers classiques et postes liés aux sports nautiques.",
        en: "Riads and boutique hotels, seafood restaurants, port grills, surf and kitesurf schools with catering, galleries with cafés: the offer mixes classic trades and board-sports-related roles.",
        ar: "رياض وفنادق صغيرة أنيقة ومطاعم منتجات البحر وشوايات الميناء ومدارس ركوب الأمواج والكايت سورف مع التموين ومعارض بمقاهٍ: العرض يمزج المهن الكلاسيكية ومناصب مرتبطة بالرياضات المائية." },
      season: {
        fr: "L'été et le festival Gnaoua forment le sommet de la saison. La clientèle des sports de glisse entretient une activité régulière une bonne partie de l'année, avec des creux en plein hiver.",
        en: "Summer and the Gnaoua festival form the season's peak. The board-sports clientele keeps activity regular for much of the year, with dips in mid-winter.",
        ar: "يشكّل الصيف ومهرجان كناوة ذروة الموسم. ويحافظ زبناء رياضات الانزلاق على نشاط منتظم طوال جزء كبير من السنة، مع فترات هدوء في قلب الشتاء." },
      advice: {
        fr: "L'anglais est demandé presque partout, l'ambiance détendue n'empêche pas la rigueur du service. Pour les postes d'accueil des clubs, des notions de surf ou de kitesurf sont un vrai plus.",
        en: "English is asked for almost everywhere; the relaxed mood does not replace service rigour. For club reception roles, some surf or kitesurf knowledge is a real plus.",
        ar: "الإنجليزية مطلوبة في كل مكان تقريباً، والأجواء المريحة لا تعوّض صرامة الخدمة. ولمناصب استقبال النوادي، تُعدّ معرفة بركوب الأمواج أو الكايت سورف ميزة حقيقية." }
    }
  };

  var ORDER = ["casablanca", "marrakech", "rabat", "tanger", "fes", "chefchaouen", "essaouira"];

  function lang() {
    var l = null;
    try { l = localStorage.getItem("hn-lang") || localStorage.getItem("mihna-lang"); } catch (e) {}
    if (!l) l = document.documentElement.lang || "fr";
    l = String(l).slice(0, 2).toLowerCase();
    return LABELS[l] ? l : "fr";
  }

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }

  function cityFromQuery() {
    var q = new URLSearchParams(location.search).get("city");
    if (!q) return null;
    var n = norm(q);
    for (var i = 0; i < ORDER.length; i++) {
      if (norm(CITIES[ORDER[i]].name.fr) === n || ORDER[i] === n) return ORDER[i];
    }
    return null;
  }

  function render() {
    var host = document.getElementById("cityGuide");
    if (!host) return;
    var l = lang(), L = LABELS[l], key = cityFromQuery();
    host.setAttribute("dir", l === "ar" ? "rtl" : "ltr");
    if (!key) {
      var cards = ORDER.map(function (k) {
        var c = CITIES[k];
        return '<a class="cg-card" href="/explore-guide.html?city=' + encodeURIComponent(c.name.fr) + '">' +
          '<img src="' + c.img + '" alt="' + esc(c.name[l]) + '" loading="lazy" decoding="async">' +
          '<span class="cg-card-body"><strong>' + esc(c.name[l]) + '</strong><em>' + esc(c.tagline[l]) + '</em>' +
          '<span class="cg-read">' + esc(L.read) + '</span></span></a>';
      }).join("");
      host.innerHTML = '<div class="cg-wrap"><span class="cg-kicker">' + esc(L.kicker) + '</span>' +
        '<h2>' + esc(L.indexTitle) + '</h2><p class="cg-lead">' + esc(L.indexLead) + '</p>' +
        '<div class="cg-grid">' + cards + '</div></div>';
      return;
    }
    var c = CITIES[key];
    var others = ORDER.filter(function (k) { return k !== key; }).map(function (k) {
      return '<a href="/explore-guide.html?city=' + encodeURIComponent(CITIES[k].name.fr) + '">' + esc(CITIES[k].name[l]) + '</a>';
    }).join("");
    function block(title, text) {
      return '<article class="cg-block"><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></article>';
    }
    host.innerHTML = '<div class="cg-wrap"><span class="cg-kicker">' + esc(L.kicker) + '</span>' +
      '<h2>' + esc(c.name[l]) + ' — ' + esc(c.tagline[l]) + '</h2>' +
      '<img class="cg-hero" src="' + c.img + '" alt="' + esc(c.name[l]) + '">' +
      '<p class="cg-lead">' + esc(c.intro[l]) + '</p>' +
      '<div class="cg-blocks">' +
      block(L.districts, c.districts[l]) + block(L.places, c.places[l]) +
      block(L.season, c.season[l]) + block(L.advice, c.advice[l]) +
      '</div>' +
      '<div class="cg-cta"><a class="cg-btn" href="/jobs.html">' + esc(L.jobs) + '</a>' +
      '<a class="cg-btn ghost" href="/shifts.html">' + esc(L.shifts) + '</a></div>' +
      '<p class="cg-others"><span>' + esc(L.other) + ' :</span> ' + others + '</p></div>';
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
  new MutationObserver(function () { render(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
