/**
 * Wheel of Balance panel, browser half.
 *
 * Contributes the left-sidebar row «Колесо баланса» and the main dashboard:
 * a 12-sphere assessment (1–10), a coloured wheel with three horizon lines,
 * the plan for Q1 / 2027 / 2032, and a weekly Execution Score. The data lives
 * in this WebView's localStorage; the Host receives no personal scores.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-balance-panel',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const NS = 'balancePanel';
    const PANEL_ID = 'balance';
    const STORAGE_KEY = 'balance-2027-demo-v1';

    const SPHERES = [
      { id: 'environment', name: 'Что вокруг меня', short: 'Среда', color: '#4C6EF5', desc: 'Дом, рабочее место, город, среда' },
      { id: 'family', name: 'Семья и окружение', short: 'Семья', color: '#F59F00', desc: 'Муж, дети, родные, друзья, коллеги' },
      { id: 'love', name: 'Отношения и любовь', short: 'Любовь', color: '#E64980', desc: 'Близость, надёжность, «мы вместе»' },
      { id: 'children', name: 'Дети', short: 'Дети', color: '#FF922B', desc: 'Время, воспитание, контакт' },
      { id: 'health', name: 'Здоровье', short: 'Здоровье', color: '#12B886', desc: 'Тело, силы, энергия, привычки' },
      { id: 'beauty', name: 'Красота', short: 'Красота', color: '#D6336C', desc: 'Уход, имидж, осанка, манера держаться' },
      { id: 'rest', name: 'Отдых и энергия', short: 'Отдых', color: '#7950F2', desc: 'Сон, восстановление, отдых, впечатления' },
      { id: 'money', name: 'Деньги', short: 'Деньги', color: '#FA5252', desc: 'Доход, долги, подушка, чувство опоры' },
      { id: 'career', name: 'Карьера, статус, успех', short: 'Карьера', color: '#3B5BDB', desc: 'Реализация, практика, признание' },
      { id: 'hobby', name: 'Хобби, увлечения, яркость жизни', short: 'Хобби', color: '#20C997', desc: 'То, что затягивает и радует' },
      { id: 'growth', name: 'Развиваю себя, вложения на перспективу', short: 'Развитие', color: '#845EF7', desc: 'Навыки, книги, обучение' },
      { id: 'meaning', name: 'Духовность', short: 'Смысл', color: '#7048E8', desc: 'Смысл, «зачем», то, что больше меня' },
    ];

    const DEFAULT_SCORES = {
      now: [5, 6, 4, 7, 5, 6, 4, 5, 6, 4, 7, 5],
      t3: [6, 7, 6, 7, 6, 7, 6, 6, 7, 6, 7, 6],
      y: [7, 8, 8, 8, 7, 7, 8, 8, 8, 7, 8, 8],
      long: [8, 9, 9, 8, 8, 8, 8, 9, 9, 8, 8, 9],
      fact3: null,
    };
    const SCORE_KEYS = ['now', 't3', 'y', 'long'];
    const SET_LABELS = { now: 'setNow', t3: 'setT3', y: 'setYear', long: 'setLong', fact3: 'setFact3' };
    const SET_DATES = { now: 'dateNow', t3: 'dateT3', y: 'dateYear', long: 'dateLong', fact3: 'dateFact' };

    const SERIES = [
      { key: 't3', label: 'series3m', color: '#F59F00', dash: '6 4', width: 2.4 },
      { key: 'y', label: 'seriesYear', color: '#3B82F6', dash: '2 5', width: 2.0 },
      { key: 'long', label: 'seriesLong', color: '#10B981', dash: '10 4', width: 2.0 },
      { key: 'fact3', label: 'seriesFact', color: 'var(--dsw-alias-label-primary)', dash: '', width: 2.8 },
    ];

    const TACTICS = [
      { id: 'sleep', label: 'Сон 7,5 ч (5 ночей)' },
      { id: 'move', label: 'Движение 3 раза в неделю' },
      { id: 'main', label: 'Главное дело дня (5 дней)' },
      { id: 'money', label: 'Финансовая пятница 30 минут' },
      { id: 'family', label: 'Семейный день без работы' },
      { id: 'growth', label: '20 минут чтения или учёбы' },
      { id: 'order', label: '15 минут порядка (5 дней)' },
      { id: 'wam', label: 'WAM + план недели' },
    ];

    const Q1_START = new Date(2027, 0, 4);
    const Q1_WEEKS = 12;

    const PLAN = {
      q1: {
        cards: [
          {
            title: 'Здоровье и энергия',
            color: '#12B886',
            goal: 'Сон 7,5 ч, движение 3 раза в неделю и один выходной без работы.',
            bullets: [
              'Ложиться спать до 23:00 и убирать экран за час до сна.',
              'Тренировка или прогулка 30 минут три раза в неделю.',
              'Воскресенье — день без рабочих задач.',
            ],
          },
          {
            title: 'Деньги и карьера',
            color: '#FA5252',
            goal: 'Понятная финансовая цель на квартал: доход, подушка и один ключевой проект.',
            bullets: [
              'Посчитать обязательные расходы и определить размер подушки.',
              'Сформулировать одну измеримую цель на квартал и разбить её на шаги.',
              'Раз в неделю 30 минут сверять факт с планом.',
            ],
          },
          {
            title: 'Отношения и семья',
            color: '#E64980',
            goal: 'Один общий день в неделю и один вечер вдвоём в месяц.',
            bullets: [
              'Запланировать семейный день заранее.',
              'Один вечер в месяц без телефонов.',
              'Раз в неделю короткий разговор о планах и чувствах.',
            ],
          },
          {
            title: 'Развитие и смысл',
            color: '#7950F2',
            goal: 'Одна новая привычка и одна книга или курс за квартал.',
            bullets: [
              'Выбрать одно обучение и не начинать параллельных.',
              '20 минут учёбы или чтения в день.',
              'Раз в неделю записывать главные выводы в дневник.',
            ],
          },
        ],
        support: [
          [0, 'Что вокруг меня — 2 часа в месяц на порядок; разобрать рабочий стол.'],
          [1, 'Семья и окружение — одна встреча с близкими в месяц.'],
          [2, 'Отношения и любовь — еженедельный разговор и время вдвоём.'],
          [3, 'Дети — время в семейный день и одно событие в месяц.'],
          [5, 'Красота — 1 час в неделю на себя.'],
          [9, 'Хобби — выбрать одно увлечение и 2 часа в неделю.'],
          [10, 'Развиваю себя — одна книга или курс в квартал.'],
          [11, 'Духовность — 30 минут в неделю тишины или дневника.'],
        ],
        tactics: [
          '1 шаг к ключевой цели в понедельник.',
          'Финансовая пятница 30 минут.',
          'Движение 30 минут три раза в неделю.',
          'Сон 7,5 ч пять дней в неделю.',
          'Семейный день каждое воскресенье.',
          '20 минут чтения или учёбы.',
          'Воскресный обзор недели: 20 минут.',
          'Один приятный ритуал для себя раз в неделю.',
        ],
        ifThen: [
          ['Если не хочется начинать', 'делаю 5 минут первого шага.'],
          ['Если день перегружен', 'выбираю одно главное дело и переношу остальное.'],
          ['Если нарушил ритм', 'возвращаюсь на следующий день без самокритики.'],
          ['Если тянет начать новый проект', 'записываю идею в список и возвращаюсь к плану.'],
          ['Если работаю больше 6 часов', 'заканчиваю день и переношу задачи.'],
          ['Если снова звучит «я не справляюсь»', 'смотрю на сделанные шаги и цифры.'],
        ],
      },
      year: {
        cards: [
          {
            title: 'Деньги и карьера',
            color: '#FA5252',
            goal: 'Годовой доход, финансовая подушка и один сильный профессиональный результат.',
            bullets: [
              'Цель по доходу записана и разбита по кварталам.',
              'Подушка — минимум 3 месяца расходов.',
              'Один ключевой проект и ежемесячная сверка.',
            ],
          },
          {
            title: 'Отдых и энергия',
            color: '#7950F2',
            goal: 'Сон 7,5 ч, работа ≤6 ч в день, еженедельный выходной и два отпуска в год.',
            bullets: [
              'Семейный день каждое воскресенье.',
              'Два культурных события в месяц.',
              'Четыре коротких отдыха и один длинный отпуск.',
            ],
          },
          {
            title: 'Отношения и любовь',
            color: '#E64980',
            goal: 'Регулярное время с близкими и честный разговор о планах.',
            bullets: [
              'Один общий день в неделю.',
              'Один вечер вдвоём в месяц.',
              'Одно событие с каждым ребёнком в месяц.',
            ],
          },
          {
            title: 'Здоровье',
            color: '#12B886',
            goal: 'Медосмотр, движение 3 раза в неделю и стабильный сон.',
            bullets: [
              'Медосмотр в первом полугодии.',
              'Движение 2–3 раза в неделю по 30 минут.',
              'Без переработок.',
            ],
          },
        ],
        quarters: [
          ['Q1 (янв–мар)', 'Основа', 'Один измеримый результат, устойчивый ритм, сон и движение.'],
          ['Q2 (апр–июн)', 'Повторяемость', 'То, что сработало, повторяется без надрыва; один отдых.'],
          ['Q3 (июл–сен)', 'Углубление', 'Главный проект года и отпуск без рабочих задач.'],
          ['Q4 (окт–дек)', 'Итог и отдых', 'Подвести итоги, закрыть долги, спланировать следующий год.'],
        ],
        stop: [
          'Новые проекты и курсы в ущерб главному.',
          'Работа без выходных и сон меньше 7 часов.',
          'Решения под давлением чужого мнения.',
          'Сравнение своего пути с чужими результатами.',
        ],
        codex: [
          'Я выбираю главное и не размениваюсь на всё сразу.',
          'Я отдыхаю без чувства вины.',
          'Я держу слово перед собой.',
          'Я прошу помощь, когда она нужна.',
          'Я говорю нет тому, что не моё.',
          'Я отмечаю сделанное, а не только недоделанное.',
          'Я забочусь о теле каждый день.',
          'Я позволяю себе радость.',
        ],
      },
      long: {
        metrics: [
          ['Дело', 'Работа, которая приносит доход и смысл; одна сильная практика или продукт'],
          ['Деньги', 'Доход покрывает образ жизни; есть подушка и накопления'],
          ['Люди', 'Близкие рядом; время с семьёй — в календаре'],
          ['Здоровье', 'Энергия, сон и движение — ежедневная опора'],
          ['День', '≤6 часов работы; выходные без задач; отпуск 2 раза в год'],
        ],
        picture: [
          'Ты просыпаешься без будильника и без чувства долга.',
          'У тебя есть дело, которое важно и оплачивается достойно.',
          'В календаре есть время для близких, отдыха и движения.',
          'Ты спокойнее и точнее в выборе: знаешь, за что берёшься и сколько это стоит.',
        ],
        milestones: [
          ['2028', 'Устойчивый ритм; подушка на 3 месяца; один стабильный источник дохода.'],
          ['2029', 'Второй источник дохода или помощник; больше свободы в графике.'],
          ['2030', 'Узнаваемая практика или продукт; команда 2–3 человека или устойчивая самозанятость.'],
          ['2031–2032', 'Доход покрывает желаемый образ жизни; долгов нет; время с семьёй — норма.'],
        ],
        scenarios: [
          ['A · Основной', 'Дело, которое важно и оплачивается достойно; команда 2–3 человека; свободный график.'],
          ['B · Если год повторит прошлый', 'Сильный специалист с усталостью и множеством недоделанных проектов. Не катастрофа — просто сигнал сменить ритм.'],
        ],
      },
    };

    const BASELINE_FACTS = [
      ['Шаблон', 'Это обезличенный пример. План ниже — иллюстрация, а не твои цели.'],
      ['Оценки', 'Поставь свои 12 оценок «сейчас» в разделе «Замер».'],
      ['Горизонты', 'Цели на 3 месяца, 2027 и 2032 — ориентиры, а не обязательства.'],
      ['Неделя', '8 повторяющихся тактик; отмечай выполненные и следи за Execution Score.'],
      ['Данные', 'Оценки и отметки хранятся только в твоём браузере.'],
      ['Возврат', 'JSON-копия — резервная копия. Скопируй и сохрани файл.'],
    ];

    const DICTIONARIES = {
      ru: {
        panel: 'Колесо баланса',
        title: 'Колесо баланса',
        subtitle: 'Замер · 12 сфер · план на 3 месяца, 2027 и 2032',
        tabWheel: 'Колесо',
        tabNow: 'Замер',
        tabQ1: '3 месяца',
        tabYear: '2027',
        tabLong: '2032',
        tabWeek: 'Неделя',
        bannerHypothesisTitle: 'Демо-замер: пример оценок',
        bannerHypothesisBody: 'Оценки 1–10 — пример. Поставь свои 12 оценок и нажми «Зафиксировать замер» — колесо пересчитается.',
        bannerConfirmedTitle: 'Твой замер сохранён',
        bannerConfirmedBody: 'Следующий замер — через 3 месяца: открой «Замер → Факт 3 мес» и сравни колесо.',
        bannerGoMeasure: 'Замерить сейчас',
        bannerGoCheck: 'Повторить через 3 мес',
        kpiNow: 'Сейчас',
        kpiFact3: 'Факт 3 мес',
        kpi3m: 'Через 3 мес',
        kpiYear: '2027',
        kpiLong: '2032',
        kpiAvg: 'средний балл',
        centerLabel: 'из 10',
        kpiDateNow: 'твой замер',
        kpiDateFact: 'замер через 3 мес',
        kpiDate3m: 'цель к 31.03.2027',
        kpiDateYear: 'цель к 31.12.2027',
        kpiDateLong: 'цель к 2032',
        wheelTitle: 'Колесо баланса',
        wheelHint: 'Цветные секторы — сейчас; линии — цели. Наведи на сектор, чтобы увидеть значение.',
        showSeries: 'Показать:',
        series3m: 'Через 3 мес',
        seriesYear: '2027',
        seriesLong: '2032',
        seriesFact: 'Факт 3 мес',
        chartAria: 'Колесо баланса: 12 сфер, текущие оценки и цели',
        bottleneck: 'Самая низкая сфера',
        bottleneckHint: 'Самая низкая оценка сейчас. Это диагностика, а не автоматический приоритет.',
        growthTitle: 'Точки роста',
        growthHint: 'Низкие оценки и цель через 3 месяца.',
        prioritiesTitle: 'Приоритеты 2027',
        prioritiesHint: '4 сферы, на которые идёт основной ресурс по плану.',
        tableTitle: 'Все 12 сфер',
        colSphere: 'Сфера',
        colNow: 'Сейчас',
        col3m: '3 мес',
        colYear: '2027',
        colLong: '2032',
        colDelta: 'Δ 3 мес',
        colFactDelta: 'Δ факта',
        colFact: 'Факт 3 мес',
        nowTitle: 'Замер',
        nowIntro: 'Оценка 1–10 по каждой сфере. Это самооценка, не тест. Сохраняется локально в приложении.',
        setNow: 'Сейчас',
        setT3: 'Цель 3 мес',
        setYear: 'Цель 2027',
        setLong: 'Цель 2032',
        setFact3: 'Факт 3 мес',
        dateNow: 'сейчас',
        dateT3: '31.03.2027',
        dateYear: '31.12.2027',
        dateLong: '31.12.2032',
        dateFact: '31.03.2027',
        saveAssessment: 'Зафиксировать замер',
        saveTargets: 'Сохранить цели',
        saved: 'Сохранено',
        resetToHypothesis: 'Сбросить набор',
        resetConfirm: 'Сбросить этот набор к значениям по умолчанию?',
        resetDone: 'Набор сброшен',
        copyJson: 'Скопировать JSON',
        copied: 'JSON скопирован',
        copyFailed: 'Не удалось скопировать',
        factEmptyTitle: 'Факт через 3 месяца ещё не замерен',
        factEmptyBody: 'Контрольная дата — 31.03.2027. Начни замер с текущих оценок, потом расставь новые.',
        startFact: 'Начать замер 31.03.2027',
        factHelp: 'Сохраняется факт. Для базы — «Зафиксировать замер».',
        factDraft: 'Черновик факта. Расставь оценки и нажми «Зафиксировать замер».',
        storageWarning: 'Не удалось сохранить данные локально. Они живут до перезагрузки — скопируй JSON.',
        passportTitle: 'О шаблоне',
        passportHint: 'Это обезличенный пример. Твои оценки и отметки хранятся только в этом браузере.',
        methodTitle: 'Что ещё работает на результат',
        method1: 'SMART-цели: срок, цифра, критерий готовности.',
        method2: '12-недельный цикл: тактики на неделю и Execution Score ≥85 %.',
        method3: 'WOOP / если — то: препятствие и заранее прописанное действие.',
        method4: 'Опережающие метрики: контакты, консультации, КП, сон и семья. Запаздывающие — доход и сделки.',
        method5: 'Повторный замер: 31.03.2027, затем раз в квартал.',
        localNote: 'Оценки хранятся локально в этом приложении. JSON — резервная копия.',
        q1Title: 'Q1 2027 · 12 недель',
        q1Theme: 'Заложить основу',
        q1Dates: '04.01–28.03.2027 · 29–31.03 — закрытие и гейт',
        q1Summary: 'К концу квартала: устойчивый ритм, ясные цели и один проверенный результат.',
        q1Support: 'Остальные 8 сфер — поддерживающий ритм',
        q1Tactics: '12 тактик Q1',
        q1Priorities: 'Четыре приоритета квартала',
        q1IfThen: 'Если — то',
        q1Checkin: 'Повторить замер через 3 месяца',
        q1CheckinHint: 'После гейта 31.03 открой «Замер → Факт 3 мес» и расставь новые оценки: колесо покажет сдвиг по каждой сфере.',
        yearTitle: '2027 · год фокуса',
        yearVision: 'К декабрю 2027: устойчивый ритм, сон и движение, время с близкими, понятная финансовая цель и один сильный результат в деле. Всё остальное — по желанию.',
        yearQuarters: 'Год по кварталам',
        yearStop: 'Стоп-лист',
        yearCodex: 'Кодекс 2027',
        yearPriorities: 'Четыре приоритета года',
        yearSupport: 'Остальные 8 сфер',
        longTitle: '2032 · долгосрочный ориентир',
        longVision: 'К 2032 — жизнь, построенная вокруг твоих ценностей и близких.',
        longMetrics: 'Метрики 2032',
        longPicture: 'Как это выглядит',
        longScenarios: 'Два сценария',
        longCheck: 'Вехи (ориентир)',
        weekTitle: 'Неделя',
        weekHint: '12-недельный цикл: 04.01–28.03.2027. Отмечай тактики; частично сделанное не считается.',
        weekFocus: 'Главный фокус недели',
        weekScore: 'Execution Score',
        weekScoreHint: 'выполнено из 8 тактик × 100 %. Цель ≥85 %.',
        weekWam: 'WAM · 20 минут',
        weekWam1: 'Что сработало?',
        weekWam2: 'Что не сделано и почему?',
        weekWam3: 'Что меняю на следующей неделе?',
        weekAverage: 'Средний Execution Score',
        weekBars: 'Динамика 12 недель',
        weekHow: 'Бинарно: тактика или отмечена, или нет. Частично — не считается.',
        weekChecklist: '8 повторяющихся тактик',
        weekClear: 'Очистить неделю',
        weekClearConfirm: 'Очистить отметки, фокус и WAM этой недели?',
        weekNoData: 'Пока нет отметок',
        footnote: 'Основа: 12 сфер НСПУ, 12-недельный цикл, SMART и WOOP. Данные — локально в браузере.',
      },
      en: {
        panel: 'Wheel of Balance',
        title: 'Wheel of Balance',
        subtitle: 'Assessment · 12 spheres · plan for 3 months, 2027 and 2032',
        tabWheel: 'Wheel',
        tabNow: 'Assessment',
        tabQ1: '3 months',
        tabYear: '2027',
        tabLong: '2032',
        tabWeek: 'Week',
        bannerHypothesisTitle: 'Demo assessment: sample scores',
        bannerHypothesisBody: 'The 1–10 values are a sample. Enter your own 12 scores and press “Confirm assessment”; the wheel recalculates.',
        bannerConfirmedTitle: 'Your assessment is saved',
        bannerConfirmedBody: 'Next assessment — in three months: open “Assessment → Actual 3 months” and compare.',
        bannerGoMeasure: 'Assess now',
        bannerGoCheck: 'Repeat in 3 months',
        kpiNow: 'Now',
        kpiFact3: 'Actual 3m',
        kpi3m: 'In 3 months',
        kpiYear: '2027',
        kpiLong: '2032',
        kpiAvg: 'average score',
        centerLabel: 'of 10',
        kpiDateNow: 'your assessment',
        kpiDateFact: 'assessment in 3 months',
        kpiDate3m: 'target 31 Mar 2027',
        kpiDateYear: 'target 31 Dec 2027',
        kpiDateLong: 'target 2032',
        wheelTitle: 'Wheel of Balance',
        wheelHint: 'Coloured sectors are now; lines are targets. Hover a sector for its value.',
        showSeries: 'Show:',
        series3m: 'In 3 months',
        seriesYear: '2027',
        seriesLong: '2032',
        seriesFact: 'Actual 3m',
        chartAria: 'Wheel of Balance: 12 spheres, current scores and targets',
        bottleneck: 'Lowest sphere',
        bottleneckHint: 'The lowest rating now. It is a diagnostic, not an automatic priority.',
        growthTitle: 'Growth points',
        growthHint: 'Low scores and the three-month target.',
        prioritiesTitle: '2027 priorities',
        prioritiesHint: 'Four spheres that get the main resource in the plan.',
        tableTitle: 'All 12 spheres',
        colSphere: 'Sphere',
        colNow: 'Now',
        col3m: '3 mo',
        colYear: '2027',
        colLong: '2032',
        colDelta: 'Δ 3 mo',
        colFactDelta: 'Actual Δ',
        colFact: 'Actual 3 mo',
        nowTitle: 'Assessment',
        nowIntro: 'Rate each sphere 1–10. This is a self-assessment, not a test. It is stored locally in the app.',
        setNow: 'Now',
        setT3: '3-month target',
        setYear: '2027 target',
        setLong: '2032 target',
        setFact3: 'Actual 3 months',
        dateNow: 'now',
        dateT3: '31 Mar 2027',
        dateYear: '31 Dec 2027',
        dateLong: '31 Dec 2032',
        dateFact: '31 Mar 2027',
        saveAssessment: 'Confirm assessment',
        saveTargets: 'Save targets',
        saved: 'Saved',
        resetToHypothesis: 'Reset this set',
        resetConfirm: 'Reset this score set to its defaults?',
        resetDone: 'Score set reset',
        copyJson: 'Copy JSON',
        copied: 'JSON copied',
        copyFailed: 'Could not copy',
        factEmptyTitle: 'The three-month actual is not measured yet',
        factEmptyBody: 'Control date — 31 Mar 2027. Start from the current scores, then adjust them.',
        startFact: 'Start assessment 31 Mar 2027',
        factHelp: 'Saves the actual. For the baseline, press “Confirm assessment”.',
        factDraft: 'Draft actual. Adjust the scores and press “Confirm assessment”.',
        storageWarning: 'Could not save locally. Data lives until reload — copy the JSON.',
        passportTitle: 'About this template',
        passportHint: 'This is an anonymised example. Your scores and ticks are stored only in this browser.',
        methodTitle: 'What else makes planning work',
        method1: 'SMART goals: deadline, number, completion criterion.',
        method2: '12-week cycle: weekly tactics and an Execution Score ≥85 %.',
        method3: 'WOOP / if-then: obstacle and a pre-written action.',
        method4: 'Lead measures: contacts, consultations, proposals, sleep and family. Lag measures: income and deals.',
        method5: 'Repeat assessment: 31 Mar 2027, then quarterly.',
        localNote: 'Scores are stored locally in this app. JSON is a backup.',
        q1Title: 'Q1 2027 · 12 weeks',
        q1Theme: 'Build the foundation',
        q1Dates: '04 Jan–28 Mar 2027 · 29–31 Mar — close and gate',
        q1Summary: 'By the end of the quarter: a sustainable rhythm, clear goals and one proven result.',
        q1Support: 'The other 8 spheres — supporting rhythm',
        q1Tactics: '12 Q1 tactics',
        q1Priorities: 'Four priorities of the quarter',
        q1IfThen: 'If — then',
        q1Checkin: 'Repeat assessment in three months',
        q1CheckinHint: 'After the 31 Mar gate open “Assessment → Actual 3 months” and rate again: the wheel shows the movement.',
        yearTitle: '2027 · the year of focus',
        yearVision: 'By December 2027: a sustainable rhythm, sleep and movement, time with loved ones, a clear financial goal and one strong result at work. Everything else is optional.',
        yearQuarters: 'Year by quarters',
        yearStop: 'Stop list',
        yearCodex: 'Code of 2027',
        yearPriorities: 'Four priorities of the year',
        yearSupport: 'The other 8 spheres',
        longTitle: '2032 · long-term direction',
        longVision: 'By 2032 — a life built around your values and the people close to you.',
        longMetrics: '2032 metrics',
        longPicture: 'What it looks like',
        longScenarios: 'Two scenarios',
        longCheck: 'Milestones (guide)',
        weekTitle: 'Week',
        weekHint: '12-week cycle: 04 Jan–28 Mar 2027. Tick the tactics; partial credit does not count.',
        weekFocus: 'Main focus of the week',
        weekScore: 'Execution Score',
        weekScoreHint: 'done out of 8 tactics × 100 %. Target ≥85 %.',
        weekWam: 'WAM · 20 minutes',
        weekWam1: 'What worked?',
        weekWam2: 'What was not done, and why?',
        weekWam3: 'What do I change next week?',
        weekAverage: 'Average Execution Score',
        weekBars: '12-week trend',
        weekHow: 'Binary: a tactic is either ticked or not. Partial credit does not count.',
        weekChecklist: '8 recurring tactics',
        weekClear: 'Clear week',
        weekClearConfirm: 'Clear this week’s ticks, focus and WAM?',
        weekNoData: 'No ticks yet',
        footnote: 'Based on: 12 spheres (NSPU), the 12-week cycle, SMART and WOOP. Data stays in your browser.',
      },
    };

    const STYLES = `
      .wb-page{display:flex;flex-direction:column;height:100%;box-sizing:border-box;color:var(--dsw-alias-label-primary);position:relative}
      .wb-head{flex:none;display:flex;flex-direction:column;gap:4px;padding:26px clamp(20px,3.5vw,40px) 10px}
      .wb-titleRow{display:flex;align-items:center;gap:10px;min-width:0}
      .wb-titleIcon{flex:none;display:flex;color:var(--dsw-alias-brand-primary)}
      .wb-title{margin:0;font-size:20px;line-height:28px;font-weight:600}
      .wb-sub{margin:0;font-size:13px;line-height:18px;color:var(--dsw-alias-label-secondary)}
      .wb-tabs{flex:none;display:flex;flex-wrap:wrap;gap:2px;padding:0 clamp(20px,3.5vw,40px);border-bottom:1px solid var(--dsw-alias-border-l1)}
      .wb-tab{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:18px;padding:8px 12px;cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px}
      .wb-tab:hover{color:var(--dsw-alias-label-primary)}
      .wb-tab[data-active="true"]{color:var(--dsw-alias-label-primary);border-bottom-color:var(--dsw-alias-brand-primary);font-weight:600}
      .wb-tab:focus-visible,.wb-chip:focus-visible,.wb-btn:focus-visible,.wb-weekChip:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
      .wb-body{flex:1;min-height:0;overflow-y:auto;padding:18px clamp(20px,3.5vw,40px) 44px}
      .wb-inner{max-width:1180px;margin:0 auto;display:flex;flex-direction:column;gap:14px}
      .wb-banner{display:flex;flex-wrap:wrap;align-items:center;gap:12px;justify-content:space-between;padding:12px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-2)}
      .wb-banner[data-ok="true"]{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 35%,var(--dsw-alias-border-l1))}
      .wb-bannerText{display:flex;flex-direction:column;gap:2px;min-width:220px;flex:1 1 320px}
      .wb-bannerTitle{font-size:13px;line-height:19px;font-weight:600}
      .wb-bannerBody{font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary)}
      .wb-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
      .wb-kpi{display:flex;flex-direction:column;gap:4px;padding:12px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);border-left:3px solid var(--dsw-alias-border-l2)}
      .wb-kpiLabel{font-size:11px;line-height:16px;letter-spacing:.03em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
      .wb-kpiValue{font-size:26px;line-height:30px;font-weight:700;font-variant-numeric:tabular-nums}
      .wb-kpiMeta{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary)}
      .wb-grid2{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(290px,.9fr);gap:14px;align-items:start}
      @media (max-width:920px){.wb-grid2{grid-template-columns:1fr}}
      .wb-card{border:1px solid var(--dsw-alias-border-l1);border-radius:14px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}
      .wb-pad{padding:16px}
      .wb-cardHead{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:16px 16px 0}
      .wb-cardTitle{font-size:14px;line-height:20px;font-weight:600}
      .wb-cardHint{font-size:12px;line-height:17px;color:var(--dsw-alias-label-secondary)}
      .wb-chartWrap{padding:6px 10px 4px}
      .wb-wheel{width:100%;height:auto;max-width:540px;display:block;margin:0 auto;overflow:visible}
      .wb-gridCircle{fill:none;stroke:var(--dsw-alias-border-l1);stroke-opacity:.55;stroke-width:1}
      .wb-axisLine{stroke:var(--dsw-alias-border-l1);stroke-opacity:.45;stroke-width:1}
      .wb-wheelLabel{font-size:10px;fill:var(--dsw-alias-label-secondary);font-weight:500}
      .wb-wheelScore{font-size:10px;fill:var(--dsw-alias-label-tertiary)}
      .wb-centerBg{fill:var(--dsw-alias-bg-layer-1);stroke:var(--dsw-alias-border-l1);stroke-width:1}
      .wb-centerValue{font-size:24px;font-weight:700;fill:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
      .wb-centerLabel{font-size:10px;fill:var(--dsw-alias-label-secondary)}
      .wb-seriesRow{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:0 16px 10px}
      .wb-seriesLabel{font-size:11px;color:var(--dsw-alias-label-secondary);margin-right:2px}
      .wb-chip{appearance:none;display:inline-flex;align-items:center;gap:6px;font:inherit;font-size:11px;line-height:16px;padding:4px 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
      .wb-chip[data-active="true"]{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}
      .wb-chip[data-active="false"]{opacity:.72}
      .wb-lineSwatch{display:inline-block;width:14px;height:0;border-top:2px solid currentColor}
      .wb-lineSwatch.dashed{border-top-style:dashed}
      .wb-dot{display:inline-block;width:9px;height:9px;border-radius:50%;flex:none}
      .wb-tableWrap{overflow-x:auto;padding:8px 16px 14px}
      .wb-table{width:100%;min-width:700px;border-collapse:collapse;font-size:12px;line-height:17px}
      .wb-table th{text-align:left;padding:8px;font-size:11px;font-weight:500;color:var(--dsw-alias-label-secondary);border-bottom:1px solid var(--dsw-alias-border-l1);white-space:nowrap}
      .wb-table td{padding:8px;border-bottom:1px solid var(--dsw-alias-border-l1);vertical-align:top}
      .wb-table tbody tr:last-child td{border-bottom:none}
      .wb-table .wb-num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
      .wb-table .wb-name{display:flex;align-items:flex-start;gap:7px;min-width:180px}
      .wb-side{display:flex;flex-direction:column;gap:14px}
      .wb-miniRow{display:grid;grid-template-columns:12px 1fr auto auto;gap:8px;align-items:center;padding:5px 0;font-size:12px;line-height:17px}
      .wb-miniName{min-width:0;overflow-wrap:anywhere}
      .wb-val{font-variant-numeric:tabular-nums;font-weight:600}
      .wb-delta{font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
      .wb-big{display:flex;align-items:center;gap:8px;font-size:16px;line-height:22px;font-weight:600;margin:6px 0 2px}
      .wb-bigScore{font-size:28px;line-height:32px;font-weight:700;font-variant-numeric:tabular-nums}
      .wb-muted{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
      .wb-btn{appearance:none;font:inherit;font-size:12.5px;line-height:18px;padding:6px 12px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);cursor:pointer}
      .wb-btn:hover{background:var(--dsw-alias-bg-layer-1)}
      .wb-btnPrimary{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}
      .wb-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
      .wb-sliderRow{display:grid;grid-template-columns:minmax(150px,1.1fr) minmax(110px,1fr) 34px;gap:12px;align-items:center;padding:7px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}
      .wb-sliderRow:last-child{border-bottom:none}
      .wb-sliderName{display:flex;align-items:center;gap:8px;min-width:0;font-size:12.5px;line-height:18px}
      .wb-sliderName span:last-child{overflow-wrap:anywhere}
      .wb-sliderRow input[type=range]{width:100%;accent-color:var(--dsw-alias-brand-primary)}
      .wb-sliderValue{text-align:right;font-weight:700;font-variant-numeric:tabular-nums}
      .wb-setRow{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
      .wb-empty{border:1px dashed var(--dsw-alias-border-l2);border-radius:12px;padding:22px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:8px}
      .wb-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}
      .wb-fact{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:10px 12px;background:var(--dsw-alias-bg-layer-1)}
      .wb-factLabel{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);margin-bottom:2px}
      .wb-factValue{font-size:12px;line-height:17px;color:var(--dsw-alias-label-primary)}
      .wb-method{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:6px 14px;font-size:12px;line-height:17px;color:var(--dsw-alias-label-secondary);padding:0;margin:0;list-style:none}
      .wb-method li{display:flex;gap:8px}
      .wb-method li:before{content:"·";color:var(--dsw-alias-brand-primary);font-weight:700}
      .wb-planGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}
      .wb-planCard{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1);padding:14px;border-top:3px solid var(--dsw-alias-border-l2)}
      .wb-planCardTitle{font-size:13px;line-height:19px;font-weight:600;margin:0 0 4px}
      .wb-planGoal{font-size:12px;line-height:17px;margin:0 0 8px;color:var(--dsw-alias-label-primary)}
      .wb-planList{margin:0;padding-left:18px;font-size:12px;line-height:17px;color:var(--dsw-alias-label-secondary)}
      .wb-planList li{margin-bottom:4px}
      .wb-sectionTitle{font-size:14px;line-height:20px;font-weight:600;margin:4px 0 8px}
      .wb-weekChips{display:flex;flex-wrap:wrap;gap:4px}
      .wb-weekChip{appearance:none;font:inherit;font-size:11px;line-height:16px;padding:4px 8px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
      .wb-weekChip[data-active="true"]{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base)}
      .wb-weekBars{display:flex;align-items:flex-end;gap:4px;height:92px;padding:4px 0}
      .wb-weekBar{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:4px;height:100%;min-width:0}
      .wb-weekBarFill{width:100%;border-radius:4px 4px 0 0;min-height:3px}
      .wb-weekBarNum{font-size:10px;line-height:12px;color:var(--dsw-alias-label-secondary)}
      .wb-weekBar[data-active="true"] .wb-weekBarNum{color:var(--dsw-alias-label-primary);font-weight:700}
      .wb-checkRow{display:flex;align-items:center;gap:10px;padding:6px 0;font-size:13px;line-height:18px}
      .wb-checkRow input{width:16px;height:16px;accent-color:var(--dsw-alias-brand-primary)}
      .wb-scoreBig{display:flex;align-items:baseline;gap:8px}
      .wb-scoreValue{font-size:38px;line-height:42px;font-weight:700;font-variant-numeric:tabular-nums}
      .wb-input{width:100%;box-sizing:border-box;font:inherit;font-size:13px;line-height:18px;padding:7px 9px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
      .wb-input:focus{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
      .wb-fieldLabel{display:block;font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);margin-bottom:4px}
      .wb-wam{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:8px}
      .wb-wamItem{font-size:12px;line-height:17px;color:var(--dsw-alias-label-secondary);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:8px 10px}
      .wb-wamItem b{color:var(--dsw-alias-label-primary);font-weight:600;display:block;margin-bottom:2px}
      .wb-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:var(--dsw-alias-bg-overlay);border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary);border-radius:999px;padding:8px 14px;font-size:12px;box-shadow:0 8px 24px rgba(0,0,0,.2);z-index:50}
      .wb-tag{display:inline-block;font-size:10px;line-height:14px;padding:1px 6px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);margin-left:6px}
      .wb-rotated{display:flex;flex-wrap:wrap;gap:8px}
      .wb-note{font-size:12px;line-height:17px;color:var(--dsw-alias-label-secondary);margin:0}
      .wb-warn{font-size:12px;line-height:18px;color:var(--dsw-alias-state-warn-primary);border:1px solid var(--dsw-alias-state-warn-primary);border-radius:10px;padding:8px 12px;background:var(--dsw-alias-bg-layer-1)}
      .wb-textarea{display:block;width:100%;box-sizing:border-box;min-height:54px;resize:vertical;font:inherit;font-size:12px;line-height:17px;padding:6px 8px;border-radius:8px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
      .wb-textarea:focus{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
      .wb-foot{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);margin-top:6px}
      /* ---------- J.A.R.V.I.S. HUD skin ---------- */
      .wb-page{
        --dsw-alias-label-primary:#e6f4ff;
        --dsw-alias-label-secondary:#8aa4bd;
        --dsw-alias-label-tertiary:#5f7b95;
        --dsw-alias-bg-base:#040a12;
        --dsw-alias-bg-layer-1:rgba(8,22,36,.82);
        --dsw-alias-bg-layer-2:rgba(10,28,46,.78);
        --dsw-alias-bg-overlay:#07131f;
        --dsw-alias-border-l1:rgba(99,230,255,.14);
        --dsw-alias-border-l2:rgba(99,230,255,.26);
        --dsw-alias-brand-primary:#63e6ff;
        --dsw-alias-state-success-primary:#4cffc0;
        --dsw-alias-state-warn-primary:#ffb54a;
        --dsw-alias-state-error-primary:#ff6b7a;
        --dsw-alias-interactive-bg-hover:rgba(99,230,255,.07);
        --dsw-alias-card-fill:rgba(8,22,36,.82);
        color-scheme:dark;
        color:#e6f4ff;
        background-color:#040a12;
        background-image:
          radial-gradient(ellipse at 12% -8%,rgba(55,185,255,.2),transparent 46%),
          radial-gradient(ellipse at 88% 6%,rgba(214,179,106,.1),transparent 36%),
          radial-gradient(ellipse at 50% 120%,rgba(56,102,255,.16),transparent 52%),
          linear-gradient(180deg,#040a12 0%,#07121d 52%,#03070d 100%);
        overflow:hidden;
      }
      .wb-page::before{
        content:"";
        position:absolute;
        inset:0;
        pointer-events:none;
        background-image:
          linear-gradient(rgba(99,230,255,.035) 1px,transparent 1px),
          linear-gradient(90deg,rgba(99,230,255,.035) 1px,transparent 1px);
        background-size:48px 48px;
        -webkit-mask-image:radial-gradient(ellipse at 50% 30%,#000 0%,transparent 78%);
        mask-image:radial-gradient(ellipse at 50% 30%,#000 0%,transparent 78%);
        z-index:0;
      }
      .wb-head,.wb-tabs,.wb-body{position:relative;z-index:1}
      .wb-head{padding-top:22px}
      .wb-head::after{
        content:"";
        display:block;
        height:1px;
        margin-top:12px;
        background:linear-gradient(90deg,rgba(99,230,255,.75),rgba(99,230,255,.08) 45%,rgba(214,179,106,.35));
        box-shadow:0 0 18px rgba(99,230,255,.35);
      }
      .wb-eyebrow{
        display:flex;align-items:center;gap:8px;
        font-family:var(--ds-font-family-code);
        font-size:10px;line-height:14px;letter-spacing:.22em;text-transform:uppercase;
        color:#63e6ff;text-shadow:0 0 14px rgba(99,230,255,.4);
        margin-bottom:4px;
      }
      .wb-pulseDot{
        width:6px;height:6px;border-radius:50%;
        background:#63e6ff;
        box-shadow:0 0 10px #63e6ff,0 0 24px rgba(99,230,255,.7);
        animation:wbPulse 2.6s ease-in-out infinite;
        flex:none;
      }
      @keyframes wbPulse{0%,100%{opacity:.45;transform:scale(.8)}50%{opacity:1;transform:scale(1.18)}}
      @keyframes wbSpin{to{transform:rotate(360deg)}}
      .wb-title{
        background:linear-gradient(90deg,#f4fcff 0%,#9beeff 48%,#d6b36a 100%);
        -webkit-background-clip:text;background-clip:text;
        -webkit-text-fill-color:transparent;color:transparent;
        letter-spacing:.01em;
      }
      .wb-titleIcon{color:#63e6ff;filter:drop-shadow(0 0 10px rgba(99,230,255,.55))}
      .wb-sub{color:#8aa4bd;letter-spacing:.01em}
      .wb-tabs{
        align-self:flex-start;
        margin:8px clamp(20px,3.5vw,40px) 0;
        padding:4px;
        border:1px solid rgba(99,230,255,.16);
        border-radius:999px;
        background:rgba(4,12,22,.72);
        box-shadow:0 0 26px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.04);
        gap:2px;
      }
      .wb-tab{
        border:0;border-radius:999px;margin:0;
        padding:7px 14px;
        font-size:12px;letter-spacing:.02em;
        color:#7f9bb4;
      }
      .wb-tab:hover{color:#e6f4ff;background:rgba(99,230,255,.06)}
      .wb-tab[data-active="true"]{
        color:#dffbff;
        background:linear-gradient(135deg,rgba(99,230,255,.2),rgba(99,230,255,.06));
        box-shadow:inset 0 0 0 1px rgba(99,230,255,.35),0 0 18px rgba(99,230,255,.18);
        font-weight:600;
      }
      .wb-card,.wb-kpi,.wb-banner{
        background:linear-gradient(155deg,rgba(12,34,55,.88),rgba(5,14,24,.8));
        border:1px solid rgba(99,230,255,.16);
        box-shadow:0 22px 60px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.04);
        backdrop-filter:blur(18px) saturate(140%);
      }
      .wb-card{border-radius:18px}
      .wb-kpi{
        border-radius:16px;
        border-left-width:3px;
        position:relative;
        overflow:hidden;
      }
      .wb-kpi::after{
        content:"";
        position:absolute;left:0;right:0;top:0;height:1px;
        background:linear-gradient(90deg,rgba(99,230,255,.65),rgba(99,230,255,0));
      }
      .wb-kpiValue{
        color:#f2fcff;
        font-family:var(--ds-font-family-code);
        letter-spacing:-.04em;
        text-shadow:0 0 22px rgba(99,230,255,.32);
      }
      .wb-kpiLabel{color:#6f9bbd;letter-spacing:.14em}
      .wb-kpiMeta{color:#63809a}
      .wb-banner{
        border-radius:16px;
        background:linear-gradient(135deg,rgba(8,28,48,.9),rgba(4,12,22,.82));
      }
      .wb-banner[data-ok="true"]{border-color:rgba(76,255,192,.34)}
      .wb-cardHint,.wb-muted,.wb-note{color:#86a1b9}
      .wb-cardTitle{color:#dff6ff;letter-spacing:.01em}
      .wb-btn{
        background:rgba(8,23,38,.86);
        border-color:rgba(99,230,255,.22);
        color:#dff8ff;
        transition:background .2s ease,border-color .2s ease,box-shadow .2s ease;
      }
      .wb-btn:hover{
        background:rgba(16,44,68,.92);
        border-color:rgba(99,230,255,.4);
        box-shadow:0 0 16px rgba(99,230,255,.12);
      }
      .wb-btnPrimary{
        background:linear-gradient(135deg,rgba(99,230,255,.2),rgba(99,230,255,.05));
        border-color:rgba(99,230,255,.55);
        color:#aef7ff;
        box-shadow:0 0 18px rgba(99,230,255,.14);
      }
      .wb-btn:disabled{opacity:.42;cursor:not-allowed;box-shadow:none}
      .wb-chip{
        background:rgba(6,18,30,.7);
        border-color:rgba(99,230,255,.18);
        color:#8ba8c2;
      }
      .wb-chip[data-active="true"]{
        background:rgba(99,230,255,.12);
        border-color:rgba(99,230,255,.42);
        color:#dffbff;
        box-shadow:0 0 14px rgba(99,230,255,.1);
      }
      .wb-chip[data-active="false"]{opacity:.72}
      .wb-setRow .wb-chip{padding:5px 10px}
      .wb-chartWrap{
        background:radial-gradient(circle at 50% 45%,rgba(57,178,255,.14),transparent 58%);
      }
      .wb-wheel{
        filter:drop-shadow(0 0 24px rgba(57,178,255,.18));
      }
      .wb-hudRing{
        fill:none;
        stroke:rgba(99,230,255,.22);
        stroke-width:1;
      }
      .wb-hudRing.gold{
        stroke:rgba(214,179,106,.38);
        stroke-dasharray:2 9;
      }
      .wb-hudRing.spin{
        transform-origin:260px 260px;
        animation:wbSpin 46s linear infinite;
      }
      .wb-centerBg{
        fill:rgba(4,10,18,.94);
        stroke:rgba(99,230,255,.42);
        stroke-width:1.2;
        filter:drop-shadow(0 0 12px rgba(99,230,255,.35));
      }
      .wb-centerValue{
        fill:#f2fcff;
        font-family:var(--ds-font-family-code);
        text-shadow:0 0 16px rgba(99,230,255,.4);
      }
      .wb-centerLabel{fill:#7f9db8}
      .wb-seriesLabel{color:#6f8fa9;letter-spacing:.08em;text-transform:uppercase;font-size:10px}
      .wb-table{font-variant-numeric:tabular-nums}
      .wb-table th{
        color:#6e97b8;
        text-transform:uppercase;
        letter-spacing:.09em;
        font-size:10px;
        border-bottom-color:rgba(99,230,255,.18);
      }
      .wb-table td{border-bottom-color:rgba(99,230,255,.08)}
      .wb-table tbody tr:hover td{background:rgba(99,230,255,.035)}
      .wb-sliderRow{border-bottom-color:rgba(99,230,255,.08)}
      .wb-sliderRow input[type=range]{
        -webkit-appearance:none;
        appearance:none;
        width:100%;
        height:5px;
        border-radius:999px;
        background:linear-gradient(90deg,rgba(99,230,255,.62),rgba(99,230,255,.12));
        outline:none;
      }
      .wb-sliderRow input[type=range]::-webkit-slider-thumb{
        -webkit-appearance:none;
        width:16px;height:16px;border-radius:50%;
        background:radial-gradient(circle at 35% 35%,#eaffff,#63e6ff 55%,#1e7fa8);
        border:2px solid #04111d;
        box-shadow:0 0 12px rgba(99,230,255,.7);
        cursor:pointer;
      }
      .wb-sliderRow input[type=range]::-moz-range-thumb{
        width:16px;height:16px;border-radius:50%;
        background:radial-gradient(circle at 35% 35%,#eaffff,#63e6ff 55%,#1e7fa8);
        border:2px solid #04111d;
        box-shadow:0 0 12px rgba(99,230,255,.7);
        cursor:pointer;
      }
      .wb-input,.wb-textarea{
        background:rgba(4,14,24,.8);
        border-color:rgba(99,230,255,.18);
        color:#e6f4ff;
      }
      .wb-input::placeholder{color:#52728c}
      .wb-weekChip{
        background:rgba(6,18,30,.6);
        border-color:rgba(99,230,255,.16);
        color:#7f9bb4;
      }
      .wb-weekChip[data-active="true"]{
        background:linear-gradient(135deg,#8beaff,#4ac4e8);
        border-color:rgba(99,230,255,.8);
        color:#03101b;
        box-shadow:0 0 16px rgba(99,230,255,.3);
      }
      .wb-weekBars{
        border-bottom:1px solid rgba(99,230,255,.1);
      }
      .wb-scoreValue{
        font-family:var(--ds-font-family-code);
        letter-spacing:-.04em;
        text-shadow:0 0 24px currentColor;
      }
      .wb-planCard{
        background:linear-gradient(155deg,rgba(10,30,50,.82),rgba(5,14,24,.78));
        border-color:rgba(99,230,255,.12);
      }
      .wb-fact{
        background:rgba(5,17,29,.74);
        border-color:rgba(99,230,255,.12);
      }
      .wb-factLabel{color:#6e97b8;text-transform:uppercase;letter-spacing:.08em;font-size:10px}
      .wb-planGoal{color:#cfe7f5}
      .wb-planList{color:#8aa4bd}
      .wb-sectionTitle{
        color:#9fe6f7;
        letter-spacing:.06em;
        font-size:12px;
        text-transform:uppercase;
      }
      .wb-wamItem{
        background:rgba(4,14,24,.5);
        border-color:rgba(99,230,255,.12);
      }
      .wb-wamItem b{color:#cfe7f5}
      .wb-warn{
        background:rgba(255,181,74,.07);
        border-color:rgba(255,181,74,.38);
        color:#ffc56a;
      }
      .wb-toast{
        background:rgba(6,20,34,.94);
        border-color:rgba(99,230,255,.35);
        color:#e6f4ff;
        box-shadow:0 16px 40px rgba(0,0,0,.45),0 0 28px rgba(99,230,255,.12);
      }
      .wb-foot{color:#54708a}
      .wb-body{scrollbar-color:rgba(99,230,255,.25) transparent;scrollbar-width:thin}
      .wb-body::-webkit-scrollbar{width:6px}
      .wb-body::-webkit-scrollbar-thumb{background:rgba(99,230,255,.22);border-radius:999px}
      /* Jarvis refinements after the UX review */
      .wb-head{padding-top:14px;padding-bottom:4px}
      .wb-head::after{margin-top:8px}
      .wb-eyebrow{font-size:9px;margin-bottom:2px;gap:6px}
      .wb-title{font-size:19px;line-height:25px}
      .wb-sub{font-size:12px;line-height:16px}
      .wb-tabs{margin-top:4px;padding:3px}
      .wb-tab{padding:6px 12px}
      .wb-body{padding-top:10px}
      .wb-inner{gap:12px}
      .wb-banner{padding:10px 14px}
      .wb-bannerTitle{font-size:12.5px;line-height:17px}
      .wb-bannerBody{font-size:11.5px;line-height:16px}
      .wb-kpi{padding:10px 12px;gap:2px}
      .wb-kpiLabel{font-size:10px;line-height:14px}
      .wb-kpiValue{font-size:24px;line-height:26px}
      .wb-kpiMeta{font-size:10px;line-height:14px;color:#7f9bb4}
      .wb-wheel{max-width:470px}
      .wb-wheelLabel{font-size:11px;fill:#b6d5e7}
      .wb-wheelScore{font-size:10.5px;fill:#86a1b9}
      .wb-seriesRow{padding:0 16px 6px}
      .wb-foot{color:#6f8ea8}
      .wb-input::placeholder{color:#6f8ea8}
      .wb-btnPrimary{background:linear-gradient(135deg,#7eeeff,#3bb9dc);border-color:#9ff4ff;color:#03111d;font-weight:600;box-shadow:0 0 24px rgba(99,230,255,.28)}
      .wb-btnPrimary:hover{background:linear-gradient(135deg,#a9f6ff,#56c9e8);border-color:#b5f8ff;box-shadow:0 0 28px rgba(99,230,255,.38)}
      .wb-btnGhost{background:transparent;border-color:rgba(255,107,122,.22);color:#d7a6ad}
      .wb-btnGhost:hover{background:rgba(255,107,122,.08);border-color:rgba(255,107,122,.4);box-shadow:none}
      .wb-sliderRow input[type=range]{
        -webkit-appearance:none;appearance:none;width:100%;height:24px;
        background:transparent;outline:none;margin:0;cursor:pointer;
      }
      .wb-sliderRow input[type=range]::-webkit-slider-runnable-track{
        height:5px;border-radius:999px;
        background:linear-gradient(90deg,rgba(99,230,255,.75) 0%,rgba(99,230,255,.75) var(--wb-fill,50%),rgba(99,230,255,.12) var(--wb-fill,50%));
      }
      .wb-sliderRow input[type=range]::-webkit-slider-thumb{
        -webkit-appearance:none;width:16px;height:16px;border-radius:50%;margin-top:-5.5px;
        background:radial-gradient(circle at 35% 35%,#eaffff,#63e6ff 55%,#1e7fa8);
        border:2px solid #04111d;box-shadow:0 0 12px rgba(99,230,255,.7);
      }
      .wb-sliderRow input[type=range]::-moz-range-track{
        height:5px;border-radius:999px;
        background:linear-gradient(90deg,rgba(99,230,255,.75) 0%,rgba(99,230,255,.75) var(--wb-fill,50%),rgba(99,230,255,.12) var(--wb-fill,50%));
      }
      .wb-sliderRow input[type=range]::-moz-range-thumb{
        width:16px;height:16px;border-radius:50%;
        background:radial-gradient(circle at 35% 35%,#eaffff,#63e6ff 55%,#1e7fa8);
        border:2px solid #04111d;box-shadow:0 0 12px rgba(99,230,255,.7);
      }
      .wb-sliderRow input[type=range]:focus-visible{outline:2px solid #63e6ff;outline-offset:3px;border-radius:999px}
      .wb-tab[data-active="true"],.wb-tab[data-active="true"]:hover,.wb-tab[data-active="true"]:focus-visible{
        background:linear-gradient(135deg,rgba(99,230,255,.2),rgba(99,230,255,.06)) !important;
        color:#dffbff !important;
        box-shadow:inset 0 0 0 1px rgba(99,230,255,.35),0 0 18px rgba(99,230,255,.18) !important;
      }
      @media (prefers-reduced-motion:reduce){.wb-page *{scroll-behavior:auto!important;transition:none!important;animation:none!important}}
    `;

    // ---------- state ----------
    function clone(value) {
      return JSON.parse(JSON.stringify(value));
    }

    function defaultState() {
      return {
        version: 1,
        scores: clone(DEFAULT_SCORES),
        baselineConfirmed: false,
        fact3Confirmed: false,
        weeks: {},
        focus: {},
        wam: {},
        lastSaved: null,
      };
    }

    function normalizeScores(value) {
      if (!Array.isArray(value) || value.length !== SPHERES.length) return null;
      const out = value.map(item => {
        const number = Math.round(Number(item));
        return Number.isFinite(number) ? Math.max(1, Math.min(10, number)) : 1;
      });
      return out;
    }

    function loadState() {
      const base = defaultState();
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return base;
        const parsed = JSON.parse(raw);
        if (!parsed || parsed.version !== 1) return base;
        if (parsed.scores && typeof parsed.scores === 'object') {
          for (const key of SCORE_KEYS) {
            const scores = normalizeScores(parsed.scores[key]);
            if (scores) base.scores[key] = scores;
          }
          base.scores.fact3 = normalizeScores(parsed.scores.fact3);
        }
        base.baselineConfirmed = parsed.baselineConfirmed === true;
        base.fact3Confirmed = parsed.fact3Confirmed === true;
        base.weeks = parsed.weeks && typeof parsed.weeks === 'object' ? parsed.weeks : {};
        base.focus = parsed.focus && typeof parsed.focus === 'object' ? parsed.focus : {};
        base.wam = parsed.wam && typeof parsed.wam === 'object' ? parsed.wam : {};
        base.lastSaved = typeof parsed.lastSaved === 'number' ? parsed.lastSaved : null;
        return base;
      } catch (error) {
        return base;
      }
    }

    function average(scores) {
      if (!Array.isArray(scores) || scores.length === 0) return 0;
      return scores.reduce((sum, value) => sum + Number(value || 0), 0) / scores.length;
    }

    function fmt(value) {
      return (Math.round(Number(value) * 10) / 10).toFixed(1).replace('.', ',');
    }

    function fmtDelta(from, to) {
      const diff = Math.round((Number(to) - Number(from)) * 10) / 10;
      const abs = Math.abs(diff).toFixed(1).replace('.', ',');
      if (diff > 0) return '+' + abs;
      if (diff < 0) return '−' + abs;
      return '0,0';
    }

    function pad2(value) {
      return String(value).padStart(2, '0');
    }

    function dayMonth(date) {
      return pad2(date.getDate()) + '.' + pad2(date.getMonth() + 1);
    }

    function fullDay(date) {
      return pad2(date.getDate()) + '.' + pad2(date.getMonth() + 1) + '.' + date.getFullYear();
    }

    function weekStart(number) {
      const date = new Date(Q1_START.getTime());
      date.setDate(date.getDate() + (number - 1) * 7);
      return date;
    }

    function weekEnd(number) {
      const date = weekStart(number);
      date.setDate(date.getDate() + 6);
      return date;
    }

    function weekRange(number) {
      return dayMonth(weekStart(number)) + '–' + dayMonth(weekEnd(number)) + '.' + weekEnd(number).getFullYear();
    }

    function currentWeekNumber() {
      const now = new Date();
      if (now < Q1_START) return 1;
      const end = weekEnd(Q1_WEEKS);
      if (now > end) return Q1_WEEKS;
      const index = Math.floor((now.getTime() - Q1_START.getTime()) / 604800000) + 1;
      return Math.max(1, Math.min(Q1_WEEKS, index));
    }

    function scoreColor(score) {
      if (score >= 85) return 'var(--dsw-alias-state-success-primary)';
      if (score >= 70) return 'var(--dsw-alias-state-warn-primary)';
      return 'var(--dsw-alias-state-error-primary)';
    }

    // ---------- SVG geometry ----------
    function polar(cx, cy, radius, angle) {
      return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
    }

    function wedgePath(cx, cy, radius, angleStart, angleEnd) {
      const start = polar(cx, cy, radius, angleStart);
      const end = polar(cx, cy, radius, angleEnd);
      return [
        'M', cx, cy,
        'L', start[0].toFixed(2), start[1].toFixed(2),
        'A', radius.toFixed(2), radius.toFixed(2), 0, 0, 1, end[0].toFixed(2), end[1].toFixed(2),
        'Z',
      ].join(' ');
    }

    function radarPath(cx, cy, radiusMax, scores) {
      const step = (Math.PI * 2) / SPHERES.length;
      const points = scores.map((score, index) => {
        const angle = -Math.PI / 2 + (index + 0.5) * step;
        const radius = Math.max(2, radiusMax * Math.min(10, Math.max(0, Number(score) || 0)) / 10);
        return polar(cx, cy, radius, angle);
      });
      if (points.length === 0) return '';
      return 'M ' + points.map(point => point[0].toFixed(2) + ' ' + point[1].toFixed(2)).join(' L ') + ' Z';
    }

    // ---------- icons ----------
    function WheelIcon(props) {
      const size = props.size || 20;
      const dots = SPHERES.map((sphere, index) => {
        const angle = -Math.PI / 2 + (index + 0.5) * (Math.PI * 2) / SPHERES.length;
        return h('circle', {
          key: sphere.id,
          cx: 12 + Math.cos(angle) * 6.4,
          cy: 12 + Math.sin(angle) * 6.4,
          r: 2.05,
          fill: sphere.color,
        });
      });
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        'aria-hidden': 'true',
        focusable: 'false',
      }, [
        h('circle', {
          key: 'ring',
          cx: 12,
          cy: 12,
          r: 9.4,
          fill: 'none',
          stroke: 'currentColor',
          strokeOpacity: props.active ? 0.38 : 0.24,
          strokeWidth: 1,
        }),
        ...dots,
        h('circle', {
          key: 'center',
          cx: 12,
          cy: 12,
          r: 2.2,
          fill: props.active ? 'currentColor' : 'currentColor',
          fillOpacity: props.active ? 1 : 0.8,
        }),
      ]);
    }

    // ---------- wheel chart ----------
    function WheelChart(props) {
      const now = props.scores.now;
      const cx = 260;
      const cy = 260;
      const radiusMax = 186;
      const step = (Math.PI * 2) / SPHERES.length;
      const children = [];

      for (let ring = 1; ring <= 10; ring += 1) {
        children.push(h('circle', {
          key: 'ring' + ring,
          cx, cy,
          r: (radiusMax * ring) / 10,
          className: 'wb-gridCircle',
        }));
      }
      children.push(h('circle', {
        key: 'hudOuter',
        cx, cy,
        r: radiusMax + 9,
        className: 'wb-hudRing',
      }));
      children.push(h('circle', {
        key: 'hudSpin',
        cx, cy,
        r: radiusMax + 17,
        className: 'wb-hudRing gold spin',
      }));
      for (let axis = 0; axis < SPHERES.length; axis += 1) {
        const angle = -Math.PI / 2 + axis * step;
        const end = polar(cx, cy, radiusMax, angle);
        children.push(h('line', {
          key: 'axis' + axis,
          x1: cx, y1: cy,
          x2: end[0].toFixed(2), y2: end[1].toFixed(2),
          className: 'wb-axisLine',
        }));
      }

      SPHERES.forEach((sphere, index) => {
        const angleStart = -Math.PI / 2 + index * step + 0.035;
        const angleEnd = -Math.PI / 2 + (index + 1) * step - 0.035;
        const radius = Math.max(8, radiusMax * (Number(now[index]) || 0) / 10);
        children.push(h('path', {
          key: 'wedge' + sphere.id,
          d: wedgePath(cx, cy, radius, angleStart, angleEnd),
          fill: sphere.color,
          fillOpacity: 0.86,
          stroke: sphere.color,
          strokeWidth: 0.8,
          style: { filter: 'drop-shadow(0 0 6px ' + sphere.color + '55)' },
        }, h('title', null, sphere.name + ': ' + now[index] + ' / 10')));
      });

      SERIES.forEach(series => {
        const visible = series.key !== 'fact3' || props.scores.fact3 !== null;
        if (!visible || props.show[series.key] === false) return;
        const scores = series.key === 'fact3' ? props.scores.fact3 : props.scores[series.key];
        const path = radarPath(cx, cy, radiusMax, scores);
        const color = series.color;
        if (!color) return;
        children.push(h('path', {
          key: 'halo' + series.key,
          d: path,
          fill: 'none',
          style: { stroke: 'var(--dsw-alias-bg-layer-1)', strokeOpacity: 0.72, strokeWidth: 5.5 },
          strokeLinejoin: 'round',
        }));
        children.push(h('path', {
          key: 'series' + series.key,
          d: path,
          fill: 'none',
          style: { stroke: color, strokeWidth: series.width || 2 },
          strokeDasharray: series.dash || undefined,
          strokeLinejoin: 'round',
          strokeLinecap: 'round',
        }));
      });

      SPHERES.forEach((sphere, index) => {
        const angle = -Math.PI / 2 + (index + 0.5) * step;
        const point = polar(cx, cy, radiusMax + 28, angle);
        const cos = Math.cos(angle);
        const anchor = cos > 0.35 ? 'start' : cos < -0.35 ? 'end' : 'middle';
        children.push(h('text', {
          key: 'label' + sphere.id,
          x: point[0].toFixed(2),
          y: (point[1] - 3).toFixed(2),
          textAnchor: anchor,
          className: 'wb-wheelLabel',
        }, sphere.short));
        children.push(h('text', {
          key: 'value' + sphere.id,
          x: point[0].toFixed(2),
          y: (point[1] + 10).toFixed(2),
          textAnchor: anchor,
          className: 'wb-wheelScore',
        }, String(now[index])));
      });

      children.push(h('circle', { key: 'centerBg', cx, cy, r: 39, className: 'wb-centerBg' }));
      children.push(h('text', {
        key: 'centerValue',
        x: cx,
        y: cy + 5,
        textAnchor: 'middle',
        className: 'wb-centerValue',
      }, fmt(average(now))));
      children.push(h('text', {
        key: 'centerLabel',
        x: cx,
        y: cy + 22,
        textAnchor: 'middle',
        className: 'wb-centerLabel',
      }, props.centerLabel || 'из 10'));

      return h('svg', {
        viewBox: '0 0 520 520',
        className: 'wb-wheel',
        role: 'img',
        'aria-label': props.ariaLabel,
      }, children);
    }

    // ---------- small components ----------
    function Kpi(props) {
      return h('div', {
        className: 'wb-kpi',
        style: { borderLeftColor: props.color },
      }, [
        h('div', { key: 'l', className: 'wb-kpiLabel' }, props.label),
        h('div', { key: 'v', className: 'wb-kpiValue' }, props.value),
        h('div', { key: 'm', className: 'wb-kpiMeta' }, props.meta),
      ]);
    }

    function SeriesToggle(props) {
      const series = props.series;
      const active = props.active;
      return h('button', {
        type: 'button',
        className: 'wb-chip',
        'data-active': active ? 'true' : 'false',
        'aria-pressed': active,
        onClick: props.onClick,
        title: props.label,
      }, [
        h('span', {
          key: 'sw',
          className: 'wb-lineSwatch' + (series.dash ? ' dashed' : ''),
          style: { color: series.color },
        }),
        h('span', { key: 't' }, props.label),
      ]);
    }

    function ScoreSetButton(props) {
      return h('button', {
        type: 'button',
        className: 'wb-chip',
        'data-active': props.active ? 'true' : 'false',
        'aria-pressed': props.active,
        onClick: props.onClick,
      }, props.label);
    }

    // ---------- Wheel tab ----------
    function WheelView(props) {
      const t = props.t;
      const state = props.state;
      const scores = state.scores;
      const now = scores.now;
      const priorities = [7, 6, 2, 4];
      const sorted = SPHERES.map((sphere, index) => ({ sphere, index, value: now[index] }))
        .sort((left, right) => left.value - right.value || left.index - right.index);
      const growth = sorted.slice(0, 4);
      const lowest = sorted[0];
      const fact3 = state.fact3Confirmed ? scores.fact3 : null;
      const chartScores = { ...scores, fact3 };

      const banner = h('div', {
        className: 'wb-banner',
        'data-ok': state.baselineConfirmed ? 'true' : 'false',
      }, [
        h('div', { key: 'text', className: 'wb-bannerText' }, [
          h('div', { key: 'title', className: 'wb-bannerTitle' }, state.baselineConfirmed ? t('bannerConfirmedTitle') : t('bannerHypothesisTitle')),
          h('div', { key: 'body', className: 'wb-bannerBody' }, state.baselineConfirmed ? t('bannerConfirmedBody') : t('bannerHypothesisBody')),
        ]),
        h('button', {
          key: 'btn',
          type: 'button',
          className: 'wb-btn wb-btnPrimary',
          onClick: state.baselineConfirmed ? props.onCheckin : props.onOpenNow,
        }, state.baselineConfirmed ? t('bannerGoCheck') : t('bannerGoMeasure')),
      ]);

      const kpis = h('div', { className: 'wb-kpis' }, [
        h(Kpi, { key: 'now', label: t('kpiNow'), value: fmt(average(now)), meta: t('kpiDateNow'), color: 'var(--dsw-alias-label-primary)' }),
        fact3 ? h(Kpi, { key: 'fact', label: t('kpiFact3'), value: fmt(average(fact3)), meta: t('kpiDateFact'), color: 'var(--dsw-alias-label-primary)' }) : null,
        h(Kpi, { key: 't3', label: t('kpi3m'), value: fmt(average(scores.t3)), meta: t('kpiDate3m'), color: '#F59F00' }),
        h(Kpi, { key: 'y', label: t('kpiYear'), value: fmt(average(scores.y)), meta: t('kpiDateYear'), color: '#3B82F6' }),
        h(Kpi, { key: 'long', label: t('kpiLong'), value: fmt(average(scores.long)), meta: t('kpiDateLong'), color: '#10B981' }),
      ]);

      const chartCard = h('div', { className: 'wb-card' }, [
        h('div', { key: 'head', className: 'wb-cardHead' }, [
          h('div', { key: 'title', className: 'wb-cardTitle' }, t('wheelTitle')),
          h('div', { key: 'hint', className: 'wb-cardHint' }, t('wheelHint')),
        ]),
        h('div', { key: 'series', className: 'wb-seriesRow' }, [
          h('span', { key: 'l', className: 'wb-seriesLabel' }, t('showSeries')),
          ...SERIES.filter(series => series.key !== 'fact3' || fact3 !== null).map(series => h(SeriesToggle, {
            key: series.key,
            series,
            label: t(series.label),
            active: props.show[series.key] !== false,
            onClick: () => props.onToggleSeries(series.key),
          })),
        ]),
        h('div', { key: 'chart', className: 'wb-chartWrap' },
          h(WheelChart, {
            scores: chartScores,
            show: props.show,
            centerLabel: t('centerLabel'),
            ariaLabel: t('chartAria'),
          }),
        ),
        h('div', { key: 'table', className: 'wb-tableWrap' },
          h('div', { className: 'wb-cardTitle', style: { marginBottom: '6px' } }, t('tableTitle')),
          h('table', { className: 'wb-table' }, [
            h('thead', { key: 'thead' }, h('tr', null, [
              h('th', { key: 'sphere' }, t('colSphere')),
              h('th', { key: 'now', className: 'wb-num' }, t('colNow')),
              h('th', { key: 't3', className: 'wb-num' }, t('col3m')),
              h('th', { key: 'delta', className: 'wb-num' }, t('colDelta')),
              fact3 ? h('th', { key: 'fact', className: 'wb-num' }, t('colFact')) : null,
              fact3 ? h('th', { key: 'factDelta', className: 'wb-num' }, t('colFactDelta')) : null,
              h('th', { key: 'y', className: 'wb-num' }, t('colYear')),
              h('th', { key: 'long', className: 'wb-num' }, t('colLong')),
            ])),
            h('tbody', { key: 'tbody' }, SPHERES.map((sphere, index) => h('tr', { key: sphere.id }, [
              h('td', { key: 'name' }, h('span', { className: 'wb-name' }, [
                h('span', { key: 'dot', className: 'wb-dot', style: { background: sphere.color, marginTop: '4px' } }),
                h('span', { key: 'text' }, sphere.name),
              ])),
              h('td', { key: 'now', className: 'wb-num wb-val' }, String(now[index])),
              h('td', { key: 't3', className: 'wb-num' }, String(scores.t3[index])),
              h('td', { key: 'delta', className: 'wb-num wb-delta' }, fmtDelta(now[index], scores.t3[index])),
              fact3 ? h('td', { key: 'fact', className: 'wb-num' }, String(fact3[index])) : null,
              fact3 ? h('td', {
                key: 'factDelta',
                className: 'wb-num',
                style: {
                  color: Number(fact3[index]) > Number(now[index])
                    ? 'var(--dsw-alias-state-success-primary)'
                    : Number(fact3[index]) < Number(now[index])
                      ? 'var(--dsw-alias-state-error-primary)'
                      : 'var(--dsw-alias-label-secondary)',
                },
              }, fmtDelta(now[index], fact3[index])) : null,
              h('td', { key: 'y', className: 'wb-num' }, String(scores.y[index])),
              h('td', { key: 'long', className: 'wb-num' }, String(scores.long[index])),
            ]))),
          ]),
        ),
      ]);

      const side = h('div', { className: 'wb-side' }, [
        h('div', { key: 'constraint', className: 'wb-card wb-pad' }, [
          h('div', { key: 'title', className: 'wb-cardTitle' }, t('bottleneck')),
          h('div', { key: 'big', className: 'wb-big' }, [
            h('span', { key: 'dot', className: 'wb-dot', style: { background: lowest.sphere.color, width: '12px', height: '12px' } }),
            h('span', { key: 'name' }, lowest.sphere.name),
          ]),
          h('div', { key: 'score', className: 'wb-bigScore' }, String(lowest.value) + ' / 10'),
          h('p', { key: 'hint', className: 'wb-muted', style: { margin: '4px 0 0' } }, t('bottleneckHint')),
        ]),
        h('div', { key: 'growth', className: 'wb-card wb-pad' }, [
          h('div', { key: 'title', className: 'wb-cardTitle' }, t('growthTitle')),
          h('div', { key: 'hint', className: 'wb-note', style: { marginBottom: '4px' } }, t('growthHint')),
          ...growth.map(item => h('div', { key: item.sphere.id, className: 'wb-miniRow' }, [
            h('span', { key: 'dot', className: 'wb-dot', style: { background: item.sphere.color } }),
            h('span', { key: 'name', className: 'wb-miniName' }, item.sphere.name),
            h('span', { key: 'val', className: 'wb-val' }, String(item.value)),
            h('span', { key: 'delta', className: 'wb-delta' }, fmtDelta(item.value, scores.t3[item.index])),
          ])),
        ]),
        h('div', { key: 'priorities', className: 'wb-card wb-pad' }, [
          h('div', { key: 'title', className: 'wb-cardTitle' }, t('prioritiesTitle')),
          h('div', { key: 'hint', className: 'wb-note', style: { marginBottom: '4px' } }, t('prioritiesHint')),
          ...priorities.map(index => h('div', { key: SPHERES[index].id, className: 'wb-miniRow', style: { gridTemplateColumns: '12px 1fr auto' } }, [
            h('span', { key: 'dot', className: 'wb-dot', style: { background: SPHERES[index].color } }),
            h('span', { key: 'name', className: 'wb-miniName' }, SPHERES[index].name),
            h('span', { key: 'val', className: 'wb-val' }, String(now[index]) + ' → ' + String(scores.t3[index])),
          ])),
        ]),
      ]);

      return h('div', { className: 'wb-inner' }, [
        banner,
        kpis,
        h('div', { key: 'main', className: 'wb-grid2' }, [chartCard, side]),
      ]);
    }

    // ---------- Assessment tab ----------
    function NowView(props) {
      const t = props.t;
      const state = props.state;
      const scores = state.scores;
      const set = props.editSet;
      const values = set === 'fact3' ? scores.fact3 : scores[set];
      const factEmpty = set === 'fact3' && scores.fact3 === null;
      const factDraft = set === 'fact3' && scores.fact3 !== null && state.fact3Confirmed !== true;
      const setOrder = ['now', 't3', 'y', 'long', 'fact3'];

      const setRow = h('div', { className: 'wb-setRow' }, setOrder.map(key => h(ScoreSetButton, {
        key,
        active: key === set,
        label: t(SET_LABELS[key]) + ' · ' + t(SET_DATES[key]),
        onClick: () => props.onPickSet(key),
      })));

      const content = factEmpty
        ? h('div', { className: 'wb-empty' }, [
          h('div', { key: 'title', className: 'wb-cardTitle' }, t('factEmptyTitle')),
          h('p', { key: 'body', className: 'wb-note', style: { maxWidth: '620px' } }, t('factEmptyBody')),
          h('button', {
            key: 'start',
            type: 'button',
            className: 'wb-btn wb-btnPrimary',
            onClick: props.onStartFact,
          }, t('startFact')),
        ])
        : h('div', { className: 'wb-card wb-pad' }, [
          ...SPHERES.map((sphere, index) => h('div', { key: sphere.id, className: 'wb-sliderRow' }, [
            h('div', { key: 'name', className: 'wb-sliderName' }, [
              h('span', { key: 'dot', className: 'wb-dot', style: { background: sphere.color } }),
              h('span', { key: 'text' }, String(index + 1) + '. ' + sphere.name),
            ]),
            h('input', {
              key: 'range',
              type: 'range',
              min: 1,
              max: 10,
              step: 1,
              value: values[index],
              style: { '--wb-fill': (Number(values[index]) * 10) + '%' },
              'aria-label': sphere.name + ': ' + values[index],
              onChange: event => props.onScore(set, index, Number(event.target.value)),
            }),
            h('span', { key: 'value', className: 'wb-sliderValue' }, String(values[index])),
          ])),
        ]);

      return h('div', { className: 'wb-inner' }, [
        h('div', { key: 'head', className: 'wb-card wb-pad' }, [
          h('div', { key: 'title', className: 'wb-cardTitle' }, t('nowTitle')),
          h('p', { key: 'intro', className: 'wb-note', style: { marginTop: '4px' } }, t('nowIntro')),
          setRow,
          factDraft ? h('div', { key: 'factDraft', className: 'wb-warn', style: { marginBottom: '8px' } }, t('factDraft')) : null,
          h('div', { key: 'actions', className: 'wb-actions' }, [
            h('button', {
              key: 'save',
              type: 'button',
              className: 'wb-btn wb-btnPrimary',
              disabled: factEmpty,
              onClick: () => props.onSave(set),
            }, set === 'now' || set === 'fact3' ? t('saveAssessment') : t('saveTargets')),
            h('button', {
              key: 'copy',
              type: 'button',
              className: 'wb-btn',
              onClick: props.onCopy,
            }, t('copyJson')),
            h('span', { key: 'note', className: 'wb-muted' }, t('localNote')),
            h('button', {
              key: 'reset',
              type: 'button',
              className: 'wb-btn wb-btnGhost',
              style: { marginLeft: 'auto' },
              onClick: () => props.onReset(set),
            }, t('resetToHypothesis')),
          ]),
        ]),
        h('div', { key: 'sliders', className: 'wb-card' }, [
          h('div', { key: 'content', style: { padding: '8px 16px 14px' } }, content),
        ]),
        props.showFactNote === true ? h('p', { key: 'factNote', className: 'wb-note' }, t('factHelp')) : null,
        h('div', { key: 'passportHead', className: 'wb-cardTitle' }, t('passportTitle')),
        h('p', { key: 'passportHint', className: 'wb-note' }, t('passportHint')),
        h('div', { key: 'facts', className: 'wb-facts' }, BASELINE_FACTS.map((fact, index) => h('div', { key: 'fact' + index, className: 'wb-fact' }, [
          h('div', { key: 'label', className: 'wb-factLabel' }, fact[0]),
          h('div', { key: 'value', className: 'wb-factValue' }, fact[1]),
        ]))),
        h('div', { key: 'method', className: 'wb-card wb-pad' }, [
          h('div', { key: 'title', className: 'wb-cardTitle', style: { marginBottom: '6px' } }, t('methodTitle')),
          h('ul', { key: 'list', className: 'wb-method' }, [1, 2, 3, 4, 5].map(index => h('li', { key: index }, t('method' + index)))),
          h('p', { key: 'local', className: 'wb-note', style: { marginTop: '8px' } }, t('localNote')),
        ]),
      ]);
    }

    // ---------- Q1 plan ----------
    function PlanCards(props) {
      return h('div', { className: 'wb-planGrid' }, props.cards.map(card => h('div', {
        key: card.title,
        className: 'wb-planCard',
        style: { borderTopColor: card.color },
      }, [
        h('div', { key: 'title', className: 'wb-planCardTitle' }, card.title),
        h('p', { key: 'goal', className: 'wb-planGoal' }, card.goal),
        h('ul', { key: 'bullets', className: 'wb-planList' }, card.bullets.map((bullet, index) => h('li', { key: index }, bullet))),
      ])));
    }

    function SupportList(props) {
      return h('div', { className: 'wb-card wb-pad' }, props.items.map((item, index) => {
        const sphere = SPHERES[item[0]];
        return h('div', { key: sphere ? sphere.id : index, className: 'wb-miniRow', style: { gridTemplateColumns: '12px 1fr' } }, [
          h('span', { key: 'dot', className: 'wb-dot', style: { background: sphere ? sphere.color : '#999' } }),
          h('span', { key: 'text', className: 'wb-miniName' }, item[1]),
        ]);
      }));
    }

    function PlainList(props) {
      return h('ol', { className: 'wb-planList', style: { margin: '0', paddingLeft: '20px' } }, props.items.map((item, index) => h('li', { key: index }, item)));
    }

    function PlanQ1View(props) {
      const t = props.t;
      const plan = PLAN.q1;
      return h('div', { className: 'wb-inner' }, [
        h('div', { key: 'head', className: 'wb-card wb-pad' }, [
          h('div', { key: 'title', className: 'wb-cardTitle' }, t('q1Title')),
          h('div', { key: 'theme', className: 'wb-bigScore', style: { fontSize: '22px', lineHeight: '28px', marginTop: '4px' } }, t('q1Theme')),
          h('p', { key: 'dates', className: 'wb-note' }, t('q1Dates')),
          h('p', { key: 'summary', className: 'wb-note', style: { marginTop: '6px' } }, t('q1Summary')),
        ]),
        h('div', { key: 'cards', className: 'wb-sectionTitle' }, t('q1Priorities')),
        h('div', { key: 'p1', className: 'wb-planGrid' }, plan.cards.map(card => h('div', {
          key: card.title,
          className: 'wb-planCard',
          style: { borderTopColor: card.color, padding: '14px' },
        }, [
          h('div', { key: 'title', className: 'wb-planCardTitle' }, card.title),
          h('p', { key: 'goal', className: 'wb-planGoal' }, card.goal),
          h('ul', { key: 'bullets', className: 'wb-planList' }, card.bullets.map((bullet, index) => h('li', { key: index }, bullet))),
        ]))),
        h('div', { key: 'supportTitle', className: 'wb-sectionTitle' }, t('q1Support')),
        h('div', { key: 'support', className: 'wb-card wb-pad' }, plan.support.map((item, index) => {
          const sphere = SPHERES[item[0]];
          return h('div', { key: sphere.id, className: 'wb-miniRow', style: { gridTemplateColumns: '12px 1fr' } }, [
            h('span', { key: 'dot', className: 'wb-dot', style: { background: sphere.color } }),
            h('span', { key: 'text', className: 'wb-miniName' }, item[1]),
          ]);
        })),
        h('div', { key: 'tacticsTitle', className: 'wb-sectionTitle' }, t('q1Tactics')),
        h('div', { key: 'tactics', className: 'wb-card wb-pad' }, h(PlainList, { items: plan.tactics })),
        h('div', { key: 'ifThenTitle', className: 'wb-sectionTitle' }, t('q1IfThen')),
        h('div', { key: 'ifThen', className: 'wb-card wb-pad' }, plan.ifThen.map((row, index) => h('div', {
          key: index,
          className: 'wb-miniRow',
          style: { gridTemplateColumns: 'minmax(150px, .8fr) 1.2fr', gap: '12px' },
        }, [
          h('span', { key: 'if', className: 'wb-val' }, row[0]),
          h('span', { key: 'then', className: 'wb-miniName' }, row[1]),
        ]))),
        h('div', { key: 'checkin', className: 'wb-card wb-pad' }, [
          h('div', { key: 'title', className: 'wb-cardTitle' }, t('q1Checkin')),
          h('p', { key: 'hint', className: 'wb-note', style: { margin: '4px 0 8px' } }, t('q1CheckinHint')),
          h('button', {
            key: 'btn',
            type: 'button',
            className: 'wb-btn wb-btnPrimary',
            onClick: props.onCheckin,
          }, t('q1Checkin')),
        ]),
        h('p', { key: 'foot', className: 'wb-foot' }, t('footnote')),
      ]);
    }

    // ---------- year plan ----------
    function PlanYearView(props) {
      const t = props.t;
      const plan = PLAN.year;
      return h('div', { className: 'wb-inner' }, [
        h('div', { key: 'head', className: 'wb-card wb-pad' }, [
          h('div', { key: 'title', className: 'wb-cardTitle' }, t('yearTitle')),
          h('p', { key: 'vision', className: 'wb-note', style: { marginTop: '6px' } }, t('yearVision')),
        ]),
        h('div', { key: 'cardsTitle', className: 'wb-sectionTitle' }, t('yearPriorities')),
        h('div', { key: 'cards', className: 'wb-planGrid' }, plan.cards.map(card => h('div', {
          key: card.title,
          className: 'wb-planCard',
          style: { borderTopColor: card.color },
        }, [
          h('div', { key: 'title', className: 'wb-planCardTitle' }, card.title),
          h('p', { key: 'goal', className: 'wb-planGoal' }, card.goal),
          h('ul', { key: 'bullets', className: 'wb-planList' }, card.bullets.map((bullet, index) => h('li', { key: index }, bullet))),
        ]))),
        h('div', { key: 'supportTitle', className: 'wb-sectionTitle' }, t('yearSupport')),
        h('div', { key: 'support', className: 'wb-card wb-pad' }, PLAN.q1.support.map((item, index) => {
          const sphere = SPHERES[item[0]];
          return h('div', { key: sphere.id, className: 'wb-miniRow', style: { gridTemplateColumns: '12px 1fr' } }, [
            h('span', { key: 'dot', className: 'wb-dot', style: { background: sphere.color } }),
            h('span', { key: 'text', className: 'wb-miniName' }, item[1]),
          ]);
        })),
        h('div', { key: 'quartersTitle', className: 'wb-sectionTitle' }, t('yearQuarters')),
        h('div', { key: 'quarters', className: 'wb-card' }, h('div', { className: 'wb-tableWrap' }, h('table', { className: 'wb-table' }, [
          h('thead', { key: 'thead' }, h('tr', null, [
            h('th', { key: 'q' }, 'Квартал'),
            h('th', { key: 'theme' }, 'Тема'),
            h('th', { key: 'gates' }, 'Гейты'),
          ])),
          h('tbody', { key: 'tbody' }, plan.quarters.map(row => h('tr', { key: row[0] }, [
            h('td', { key: 'q', className: 'wb-val' }, row[0]),
            h('td', { key: 'theme' }, row[1]),
            h('td', { key: 'gates' }, row[2]),
          ]))),
        ]))),
        h('div', { key: 'stopTitle', className: 'wb-sectionTitle' }, t('yearStop')),
        h('div', { key: 'stop', className: 'wb-card wb-pad' }, h('ul', { className: 'wb-planList' }, plan.stop.map((item, index) => h('li', { key: index }, item)))),
        h('div', { key: 'codexTitle', className: 'wb-sectionTitle' }, t('yearCodex')),
        h('div', { key: 'codex', className: 'wb-card wb-pad' }, h('ul', { className: 'wb-planList' }, plan.codex.map((item, index) => h('li', { key: index }, item)))),
        h('p', { key: 'foot', className: 'wb-foot' }, t('footnote')),
      ]);
    }

    // ---------- long-term ----------
    function PlanLongView(props) {
      const t = props.t;
      const plan = PLAN.long;
      return h('div', { className: 'wb-inner' }, [
        h('div', { key: 'head', className: 'wb-card wb-pad' }, [
          h('div', { key: 'title', className: 'wb-cardTitle' }, t('longTitle')),
          h('div', { key: 'vision', className: 'wb-bigScore', style: { fontSize: '22px', lineHeight: '28px', marginTop: '4px' } }, t('longVision')),
        ]),
        h('div', { key: 'metricsTitle', className: 'wb-sectionTitle' }, t('longMetrics')),
        h('div', { key: 'metrics', className: 'wb-facts' }, plan.metrics.map(item => h('div', { key: item[0], className: 'wb-fact' }, [
          h('div', { key: 'label', className: 'wb-factLabel' }, item[0]),
          h('div', { key: 'value', className: 'wb-factValue' }, item[1]),
        ]))),
        h('div', { key: 'pictureTitle', className: 'wb-sectionTitle' }, t('longPicture')),
        h('div', { key: 'picture', className: 'wb-card wb-pad' }, h('ul', { className: 'wb-planList' }, plan.picture.map((item, index) => h('li', { key: index }, item)))),
        h('div', { key: 'milestonesTitle', className: 'wb-sectionTitle' }, t('longCheck')),
        h('div', { key: 'milestones', className: 'wb-card wb-pad' }, plan.milestones.map(item => h('div', {
          key: item[0],
          className: 'wb-miniRow',
          style: { gridTemplateColumns: '90px 1fr', gap: '12px' },
        }, [
          h('span', { key: 'year', className: 'wb-val' }, item[0]),
          h('span', { key: 'text', className: 'wb-miniName' }, item[1]),
        ]))),
        h('div', { key: 'scenariosTitle', className: 'wb-sectionTitle' }, t('longScenarios')),
        h('div', { key: 'scenarios', className: 'wb-planGrid' }, plan.scenarios.map(item => h('div', { key: item[0], className: 'wb-planCard' }, [
          h('div', { key: 'title', className: 'wb-planCardTitle' }, item[0]),
          h('p', { key: 'text', className: 'wb-note', style: { margin: 0 } }, item[1]),
        ]))),
        h('p', { key: 'foot', className: 'wb-foot' }, t('footnote')),
      ]);
    }

    // ---------- week tracker ----------
    function WeekView(props) {
      const t = props.t;
      const state = props.state;
      const [week, setWeek] = React.useState(currentWeekNumber());
      const key = String(week);
      const checks = state.weeks[key] || {};
      const done = TACTICS.filter(tactic => checks[tactic.id] === true).length;
      const score = Math.round((done / TACTICS.length) * 100);
      const focus = state.focus[key] || '';
      const weekScores = Array.from({ length: Q1_WEEKS }, (_, index) => {
        const items = state.weeks[String(index + 1)] || {};
        const count = TACTICS.filter(tactic => items[tactic.id] === true).length;
        return Math.round((count / TACTICS.length) * 100);
      });
      const touchedWeeks = Array.from({ length: Q1_WEEKS }, (_, index) => String(index + 1)).filter((weekKey) => {
        const items = state.weeks[weekKey];
        const wam = state.wam[weekKey];
        return (items && Object.keys(items).length > 0)
          || (typeof state.focus[weekKey] === 'string' && state.focus[weekKey].trim() !== '')
          || (wam && Object.values(wam).some(value => String(value || '').trim() !== ''));
      });
      const averageScore = touchedWeeks.length > 0
        ? Math.round(touchedWeeks.reduce((sum, weekKey) => sum + weekScores[Number(weekKey) - 1], 0) / touchedWeeks.length)
        : null;
      const hasWeekData = Object.keys(checks).length > 0;
      const color = hasWeekData ? scoreColor(score) : 'var(--dsw-alias-label-tertiary)';
      const wam = state.wam[key] || {};

      return h('div', { className: 'wb-inner' }, [
        h('div', { key: 'head', className: 'wb-card wb-pad' }, [
          h('div', { key: 'title', className: 'wb-cardTitle' }, t('weekTitle') + ' ' + week + ' · ' + weekRange(week)),
          h('p', { key: 'hint', className: 'wb-note', style: { marginTop: '4px' } }, t('weekHint')),
          h('div', { key: 'chips', className: 'wb-weekChips', style: { marginTop: '10px' } }, Array.from({ length: Q1_WEEKS }, (_, index) => {
            const number = index + 1;
            return h('button', {
              key: number,
              type: 'button',
              className: 'wb-weekChip',
              'data-active': number === week ? 'true' : 'false',
              'aria-pressed': number === week,
              title: weekRange(number),
              onClick: () => setWeek(number),
            }, String(number));
          })),
          h('div', { key: 'clearRow', className: 'wb-actions', style: { marginTop: '10px' } }, [
            h('button', {
              key: 'clear',
              type: 'button',
              className: 'wb-btn',
              onClick: () => props.onClearWeek(week),
            }, t('weekClear')),
          ]),
        ]),
        h('div', { key: 'grid', className: 'wb-grid2' }, [
          h('div', { key: 'left', className: 'wb-card wb-pad' }, [
            h('div', { key: 'scoreTitle', className: 'wb-cardTitle' }, t('weekScore')),
            h('div', { key: 'score', className: 'wb-scoreBig', style: { marginTop: '6px' } }, [
              h('span', { key: 'value', className: 'wb-scoreValue', style: { color } }, hasWeekData ? String(score) + '%' : '—'),
              h('span', { key: 'hint', className: 'wb-note' }, t('weekScoreHint')),
            ]),
            h('div', { key: 'checkTitle', className: 'wb-cardTitle', style: { marginTop: '12px' } }, t('weekChecklist')),
            ...TACTICS.map(tactic => h('label', { key: tactic.id, className: 'wb-checkRow' }, [
              h('input', {
                key: 'input',
                type: 'checkbox',
                checked: checks[tactic.id] === true,
                onChange: () => props.onToggleWeek(week, tactic.id),
              }),
              h('span', { key: 'label' }, tactic.label),
            ])),
            h('p', { key: 'how', className: 'wb-note', style: { marginTop: '6px' } }, t('weekHow')),
          ]),
          h('div', { key: 'right', className: 'wb-card wb-pad' }, [
            h('label', { key: 'focusLabel', className: 'wb-fieldLabel', htmlFor: 'wb-week-focus' }, t('weekFocus')),
            h('input', {
              key: 'focus',
              id: 'wb-week-focus',
              type: 'text',
              className: 'wb-input',
              value: focus,
              'aria-label': t('weekFocus'),
              placeholder: 'одно главное дело недели',
              onChange: event => props.onFocusChange(week, event.target.value),
            }),
            h('div', { key: 'avgTitle', className: 'wb-cardTitle', style: { marginTop: '12px' } }, t('weekAverage')),
            h('div', { key: 'avg', className: 'wb-bigScore' }, averageScore === null ? '—' : String(averageScore) + '%'),
            averageScore === null ? h('div', { key: 'avgEmpty', className: 'wb-note' }, t('weekNoData')) : null,
            h('div', { key: 'barsTitle', className: 'wb-cardTitle', style: { marginTop: '8px' } }, t('weekBars')),
            h('div', { key: 'bars', className: 'wb-weekBars' }, weekScores.map((value, index) => h('div', {
              key: index,
              className: 'wb-weekBar',
              'data-active': index + 1 === week ? 'true' : 'false',
              title: 'Неделя ' + (index + 1) + ': ' + value + '%',
            }, [
              h('div', {
                key: 'fill',
                className: 'wb-weekBarFill',
                style: { height: Math.max(3, value) + '%', background: value === 0 ? 'var(--dsw-alias-border-l2)' : scoreColor(value) },
              }),
              h('div', { key: 'num', className: 'wb-weekBarNum' }, String(index + 1)),
            ]))),
            h('div', { key: 'wamTitle', className: 'wb-cardTitle', style: { marginTop: '12px' } }, t('weekWam')),
            h('div', { key: 'wam', className: 'wb-wam', style: { marginTop: '6px' } }, [1, 2, 3].map(index => h('label', { key: index, className: 'wb-wamItem' }, [
              h('b', { key: 'q' }, t('weekWam' + index)),
              h('textarea', {
                key: 'a',
                className: 'wb-textarea',
                value: wam['q' + index] || '',
                'aria-label': t('weekWam' + index),
                onChange: event => props.onWamChange(week, index, event.target.value),
              }),
            ]))),
          ]),
        ]),
        h('p', { key: 'foot', className: 'wb-foot' }, t('footnote')),
      ]);
    }

    // ---------- page ----------
    function BalancePanelPage(props) {
      const t = props.t;
      const [tab, setTab] = React.useState('wheel');
      const [state, setState] = React.useState(loadState);
      const [editSet, setEditSet] = React.useState('now');
      const [show, setShow] = React.useState({ t3: true, y: true, long: true, fact3: true });
      const [toast, setToast] = React.useState('');
      const [storageError, setStorageError] = React.useState(false);

      React.useEffect(() => {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
          setStorageError(false);
        } catch (error) {
          setStorageError(true);
        }
      }, [state]);

      React.useEffect(() => {
        if (!toast) return undefined;
        const timer = window.setTimeout(() => setToast(''), 2600);
        return () => window.clearTimeout(timer);
      }, [toast]);

      const TABS = [
        ['wheel', t('tabWheel')],
        ['now', t('tabNow')],
        ['q1', t('tabQ1')],
        ['year', t('tabYear')],
        ['long', t('tabLong')],
        ['week', t('tabWeek')],
      ];

      const updateScore = (setKey, index, value) => {
        setState(prev => {
          const nextScores = { ...prev.scores };
          const base = setKey === 'fact3'
            ? (prev.scores.fact3 || prev.scores.now || [])
            : (prev.scores[setKey] || []);
          const scores = base.slice();
          scores[index] = value;
          nextScores[setKey] = scores;
          return {
            ...prev,
            scores: nextScores,
            baselineConfirmed: setKey === 'now' ? false : prev.baselineConfirmed,
            fact3Confirmed: setKey === 'fact3' ? false : prev.fact3Confirmed,
            lastSaved: Date.now(),
          };
        });
      };

      const saveSet = setKey => {
        setState(prev => {
          const next = { ...prev, lastSaved: Date.now() };
          if (setKey === 'now') next.baselineConfirmed = true;
          if (setKey === 'fact3') next.fact3Confirmed = true;
          return next;
        });
        setToast(t('saved'));
      };

      const resetSet = setKey => {
        if (typeof window.confirm === 'function' && !window.confirm(t('resetConfirm'))) return;
        setState(prev => {
          const next = { ...prev, scores: { ...prev.scores }, lastSaved: Date.now() };
          if (setKey === 'fact3') {
            next.scores.fact3 = null;
            next.fact3Confirmed = false;
          } else {
            next.scores[setKey] = clone(DEFAULT_SCORES[setKey]);
            if (setKey === 'now') next.baselineConfirmed = false;
          }
          return next;
        });
        setToast(t('resetDone'));
      };

      const copyJson = () => {
        const payload = JSON.stringify({
          version: state.version,
          scores: state.scores,
          weeks: state.weeks,
          focus: state.focus,
          wam: state.wam,
          baselineConfirmed: state.baselineConfirmed,
          fact3Confirmed: state.fact3Confirmed,
          savedAt: new Date().toISOString(),
        }, null, 2);
        const clipboard = typeof navigator === 'object' && navigator !== null ? navigator.clipboard : undefined;
        if (clipboard && typeof clipboard.writeText === 'function') {
          clipboard.writeText(payload).then(
            () => setToast(t('copied')),
            () => setToast(t('copyFailed')),
          );
        } else {
          setToast(t('copyFailed'));
        }
      };

      const startFact = () => {
        setState(prev => ({
          ...prev,
          scores: {
            ...prev.scores,
            fact3: (prev.scores.now || []).slice(),
          },
          fact3Confirmed: false,
          lastSaved: Date.now(),
        }));
        setEditSet('fact3');
        setTab('now');
      };

      const toggleWeek = (weekNumber, tacticId) => {
        setState(prev => {
          const key = String(weekNumber);
          const current = prev.weeks[key] || {};
          return {
            ...prev,
            weeks: {
              ...prev.weeks,
              [key]: { ...current, [tacticId]: !(current[tacticId] === true) },
            },
            lastSaved: Date.now(),
          };
        });
      };

      const changeFocus = (weekNumber, value) => {
        setState(prev => ({
          ...prev,
          focus: { ...prev.focus, [String(weekNumber)]: value },
          lastSaved: Date.now(),
        }));
      };

      const changeWam = (weekNumber, question, value) => {
        setState(prev => {
          const key = String(weekNumber);
          const current = prev.wam[key] || {};
          return {
            ...prev,
            wam: {
              ...prev.wam,
              [key]: { ...current, ['q' + question]: value },
            },
            lastSaved: Date.now(),
          };
        });
      };

      const clearWeek = weekNumber => {
        if (typeof window.confirm === 'function' && !window.confirm(t('weekClearConfirm'))) return;
        setState(prev => {
          const key = String(weekNumber);
          const next = { ...prev, weeks: { ...prev.weeks }, focus: { ...prev.focus }, wam: { ...prev.wam }, lastSaved: Date.now() };
          delete next.weeks[key];
          delete next.focus[key];
          delete next.wam[key];
          return next;
        });
        setToast(t('resetDone'));
      };

      const toggleSeries = key => {
        setShow(prev => ({ ...prev, [key]: !(prev[key] !== false) }));
      };

      let content = null;
      if (tab === 'wheel') {
        content = h(WheelView, {
          t,
          state,
          show,
          onToggleSeries: toggleSeries,
          onOpenNow: () => { setEditSet('now'); setTab('now'); },
          onCheckin: () => { setEditSet('fact3'); setTab('now'); },
        });
      } else if (tab === 'now') {
        content = h(NowView, {
          t,
          state,
          editSet,
          showFactNote: editSet === 'fact3',
          onPickSet: set => setEditSet(set),
          onScore: updateScore,
          onSave: saveSet,
          onReset: resetSet,
          onCopy: copyJson,
          onStartFact: startFact,
        });
      } else if (tab === 'q1') {
        content = h(PlanQ1View, { t, onCheckin: () => { setEditSet('fact3'); setTab('now'); } });
      } else if (tab === 'year') {
        content = h(PlanYearView, { t });
      } else if (tab === 'long') {
        content = h(PlanLongView, { t });
      } else if (tab === 'week') {
        content = h(WeekView, {
          t,
          state,
          onToggleWeek: toggleWeek,
          onFocusChange: changeFocus,
          onWamChange: changeWam,
          onClearWeek: clearWeek,
        });
      }

      return h('div', { className: 'wb-page' }, [
        h('style', { key: 'styles' }, STYLES),
        h('div', { key: 'head', className: 'wb-head' }, [
          h('div', { key: 'eyebrow', className: 'wb-eyebrow' }, [
            h('span', { key: 'dot', className: 'wb-pulseDot' }),
            h('span', { key: 'text' }, 'J.A.R.V.I.S.  //  BALANCE CORE'),
          ]),
          h('div', { key: 'titleRow', className: 'wb-titleRow' }, [
            h('span', { key: 'icon', className: 'wb-titleIcon' }, h(WheelIcon, { size: 22, active: true })),
            h('h1', { key: 'title', className: 'wb-title' }, t('title')),
          ]),
          h('p', { key: 'sub', className: 'wb-sub' }, t('subtitle')),
        ]),
        h('div', { key: 'tabs', className: 'wb-tabs', role: 'tablist' }, TABS.map(item => h('button', {
          key: item[0],
          type: 'button',
          role: 'tab',
          id: 'wb-tab-' + item[0],
          'aria-controls': 'wb-panel',
          className: 'wb-tab',
          'data-active': tab === item[0] ? 'true' : 'false',
          'aria-selected': tab === item[0],
          onClick: () => setTab(item[0]),
        }, item[1]))),
        h('div', { key: 'body', className: 'wb-body' }, [
          storageError ? h('div', { key: 'warning', className: 'wb-warn', style: { marginBottom: '12px' } }, t('storageWarning')) : null,
          h('div', { key: 'panel', id: 'wb-panel', role: 'tabpanel', 'aria-labelledby': 'wb-tab-' + tab }, content),
        ]),
        toast ? h('div', { key: 'toast', className: 'wb-toast', role: 'status', 'aria-live': 'polite' }, toast) : null,
      ]);
    }

    // ---------- client plugin ----------
    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, DICTIONARIES), 'balance-panel: dictionaries');
      const t = ctx.locale.bind(NS);
      ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
        name: 'sidebar.panellist',
        id: PANEL_ID,
        order: 21,
        label: () => t('panel'),
        locale: NS,
      }, WheelIcon));
      ctx.slots.inject('main', () => ctx.slots.register({
        name: 'main',
        key: PANEL_ID,
        locale: NS,
      }, BalancePanelPage));
    }

    return {
      inject: ['slots', 'locale'],
      apply,
    };
  },
});
