        const SHOP_NOVEMBER_42_END = Date.parse('2026-12-01T00:00:00+03:00');

        const ETERNAL_PILOT_STREAK = 100;

        // Каталог титулов профиля
        const PLAYER_TITLES = [
            {
                id: 'novice',
                name: 'Новичок Неона',
                cssClass: '',
                desc: 'Базовый титул пилота неоновой трассы.'
            },
            {
                id: 'spark_hunter',
                name: 'Ловец Искр',
                cssClass: 'title-rare',
                desc: 'Накопить 250 Жёлтых Искр на балансе.'
            },
            {
                id: 'phantom_grazer',
                name: 'Призрак Трассы',
                cssClass: 'title-rare',
                desc: 'Совершить 25 опасных обгонов (впритирку к лазерам).'
            },
            {
                id: 'drift_master',
                name: 'Повелитель Дрифта',
                cssClass: 'title-epic',
                desc: 'Установить рекорд 2 500 очков за один забег.'
            },
            {
                id: 'century_18',
                name: 'Дитя 18 века',
                cssClass: 'title-18th',
                icon: '[[xp:crown]]',
                desc: 'Эксклюзивная награда за прохождение конца НЕОН ПАССА (30 уровень).'
            },
            {
                id: 'winter_wish', name: 'За минуту до чуда', cssClass: 'title-rare', icon: '[[xp:winter-wish]]',
                desc: 'Награда 48-го уровня новогоднего пасса.'
            },
            {
                id: 'winter_polaris', name: 'Полярный навигатор', cssClass: 'title-rare', icon: '[[xp:winter-polaris]]',
                desc: 'Титул из сезонного магазина.'
            },
            {
                id: 'winter_beyond', name: 'За гранью зимы', cssClass: 'title-rare', icon: '[[xp:winter-beyond]]',
                desc: 'Титул из сезонного магазина.'
            },
            {
                id: 'winter_dawn_keeper', name: 'Хранитель первого рассвета', cssClass: 'title-rare', icon: '[[xp:winter-dawn]]',
                desc: 'Титул из сезонного магазина.'
            },
            {
                id: 'winter_midnight', name: 'После полуночи', cssClass: 'title-rare', icon: '[[xp:winter-midnight]]',
                desc: 'Титул из сезонного магазина.'
            },
            {
                id: 'winter_night_guest',
                name: 'Гость полярной ночи',
                cssClass: 'title-rare',
                icon: '[[xp:snowflake]]',
                desc: 'Титул из сезонного магазина.'
            },
            {
                id: 'winter_keeper',
                name: 'Хранитель метели',
                cssClass: 'title-rare',
                icon: '[[xp:winter-keeper]]',
                desc: 'Награда за 35-й уровень новогоднего пасса.'
            },
            {
                id: 'eternal_pilot',
                name: 'Вечный Пилот',
                cssClass: 'title-daily10',
                icon: '[[xp:star4]]',
                desc: `Награда за ${ETERNAL_PILOT_STREAK} дней подряд в Ежедневном даре.`
            },
            {
                id: 'bratukha_42',
                name: '42 БРАТУХА',
                cssClass: 'title-42',
                icon: '[[xp:fire]]',
                desc: 'Больше недоступен для получения.'
            },
            {
                id: 'kitsune_blessed',
                name: 'Благословение Кицунэ',
                cssClass: 'title-kitsune',
                icon: '[[xp:sparkle]]',
                bundleOnly: true,
                desc: 'Эксклюзив бандла «НЕОН-КИЦУНЭ» — получить можно только во вкладке АКЦИИ магазина.'
            },
            { id: 'account_neon_ace', name: 'Неоновый ас', cssClass: 'title-rare',
                icon: '[[xp:bolt]]', desc: 'Достичь 5-го уровня аккаунта.' },
            { id: 'account_vector_master', name: 'Мастер вектора', cssClass: 'title-epic',
                icon: '[[xp:target]]', desc: 'Достичь 15-го уровня аккаунта.' },
            { id: 'account_xpace_legend', name: 'Легенда Xpace', cssClass: 'title-18th',
                icon: '[[xp:crown]]', desc: 'Достичь 100-го уровня аккаунта.' }
        ];

        const INITIAL_SPARK_REWARD_REMAINDER = 10;

        // Цикл ежедневных подарков. Титул зависит от полной серии, а не от дня цикла.
        const DAILY_REWARDS = [
            { day: 1, title: '{sparks} [[xp:spark]] + 60 XP', sub: 'Стартовый заряд Искр и опыта', sparks: 75, xp: 60 },
            { day: 2, title: '140 XP + {sparks} [[xp:spark]]', sub: 'Ускорение XPACE Пасса', sparks: 50, xp: 140 },
            { day: 3, title: '{sparks} [[xp:spark]] Искр', sub: 'Запас Жёлтых Искр для магазина', sparks: 160, xp: 0 },
            { day: 4, title: '220 XP + {sparks} [[xp:spark]]', sub: 'Двойной рывок по уровням Пасса', sparks: 80, xp: 220 },
            { day: 5, title: '{sparks} [[xp:spark]] + 100 XP', sub: 'Бонус за пять дней подряд', sparks: 260, xp: 100 },
            { day: 6, title: 'СТИЛЬ «ЗАКАТ 1989»', sub: 'Оформление профиля (или {fallbackSparks} [[xp:spark]])', sparks: 0, xp: 80, themeId: 'sunset89', fallbackSparks: 220 },
            { day: 7, title: '360 XP + {sparks} [[xp:spark]]', sub: 'Недельный бонус ветерана', sparks: 150, xp: 360 },
            { day: 8, title: 'СЛЕД «СИНТВЕЙВ ДУО»', sub: 'Неоновый шлейф (или {fallbackSparks} [[xp:spark]])', sparks: 0, xp: 100, trailId: 'vhs_sunset', fallbackSparks: 250 },
            { day: 9, title: '{sparks} [[xp:spark]] + 250 XP', sub: 'Предфинальный кибер-сейф', sparks: 450, xp: 250 },
            { day: 10, title: '{sparks} [[xp:spark]] + 500 XP', sub: 'Половина цикла', sparks: 750, xp: 500 },
            { day: 11, title: '{sparks} [[xp:spark]] + 150 XP', sub: 'Начало второй половины', sparks: 180, xp: 150 },
            { day: 12, title: '{sparks} [[xp:spark]]', sub: 'Запас Жёлтых Искр для магазина', sparks: 360, xp: 0 },
            { day: 13, title: '{sparks} [[xp:spark]] + 250 XP', sub: 'Ускорение XPACE Пасса', sparks: 220, xp: 250 },
            { day: 14, title: 'СЛЕД «КИСЛОТНЫЙ НЕОН»', sub: '+ 180 XP · Повтор: {fallbackSparks} [[xp:spark]]', sparks: 0, xp: 180, trailId: 'acid_lime', fallbackSparks: 350 },
            { day: 15, title: '{sparks} [[xp:spark]] + 400 XP', sub: 'Бонус за пятнадцать дней подряд', sparks: 550, xp: 400 },
            { day: 16, title: '{sparks} [[xp:spark]] + 180 XP', sub: 'Запас Жёлтых Искр для магазина', sparks: 260, xp: 180 },
            { day: 17, title: '{sparks} [[xp:spark]] + 320 XP', sub: 'Ускорение XPACE Пасса', sparks: 340, xp: 320 },
            { day: 18, title: '{sparks} [[xp:spark]] + 240 XP', sub: 'Запас Жёлтых Искр и опыта', sparks: 375, xp: 240 },
            { day: 19, title: '{sparks} [[xp:spark]] + 450 XP', sub: 'Предфинальный кибер-сейф', sparks: 650, xp: 450 },
            { day: 20, title: '{sparks} [[xp:spark]] + 750 XP', sub: 'Финал цикла', sparks: 1100, xp: 750 }
        ];

        function dailyClaimSnapshot(profile) {
            const lastDailyClaim = Number(profile.lastDailyClaim) || 0;
            let lastDailyClaimDate = String(profile.lastDailyClaimDate || '');
            if (!lastDailyClaimDate && lastDailyClaim > 0) {
                const date = new Date(lastDailyClaim);
                lastDailyClaimDate = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'),
                    String(date.getDate()).padStart(2, '0')].join('-');
            }
            return {
                lastDailyClaim,
                lastDailyClaimDate,
                dailyStreak: Math.max(0, Math.floor(Number(profile.dailyStreak) || 0))
            };
        }

        function latestDailyClaim(a, b) {
            const first = dailyClaimSnapshot(a);
            const second = dailyClaimSnapshot(b);
            const order = first.lastDailyClaim && second.lastDailyClaim
                ? second.lastDailyClaim - first.lastDailyClaim
                : second.lastDailyClaimDate.localeCompare(first.lastDailyClaimDate);
            if (order) return order > 0 ? second : first;
            return second.dailyStreak > first.dailyStreak ? second : first;
        }



        // Контракты пилота (можно выбрать только 1 активный контракт на выполнение!)
        const SPARK_CONTRACTS = [
            { id: 'c_first_run', name: 'Первый вылет', stat: 'runs', target: 1, sparks: 60, desc: 'Сыграть 1 забег при активном контракте.' },
            { id: 'c_grazer_25', name: 'Мастер дрифта', stat: 'nearMisses', target: 25, sparks: 130, desc: 'Совершить 25 опасных обгонов в «Драйве».' },
            { id: 'c_rocks_50', name: 'Охотник на астероиды', stat: 'rocksDestroyed', target: 50, sparks: 160, desc: 'Уничтожить 50 камней в режиме «Зачистка».' },
            { id: 'c_coins_25', name: 'Золотая лихорадка', stat: 'coins', target: 25, sparks: 160, desc: 'Собрать 25 редких жёлтых монет.' },
            { id: 'c_runs_15', name: 'Ветеран Xpace', stat: 'runs', target: 15, sparks: 220, desc: 'Провести 15 вылетов на неоновой трассе.' },
            { id: 'c_score_5000', name: 'Легенда скорости', stat: 'maxRunScore', target: 5000, sparks: 260, desc: 'Набрать 5 000 очков за один забег.' },
            { id: 'c_runs_5', name: 'Ночная смена', stat: 'runs', target: 5, sparks: 90, desc: 'Провести 5 вылетов на неоновой трассе.' },
            { id: 'c_survivor_45', name: 'Пульс города', stat: 'maxRunSurvive', target: 45, sparks: 140, desc: 'Продержаться 45 секунд в одном забеге.' },
            { id: 'c_grazer_60', name: 'Неоновый каскадёр', stat: 'nearMisses', target: 60, sparks: 180, desc: 'Совершить 60 опасных обгонов в «Драйве».' },
            { id: 'c_survivor_75', name: 'За гранью скорости', stat: 'maxRunSurvive', target: 75, sparks: 190, desc: 'Продержаться 75 секунд в одном забеге.' },
            { id: 'c_boss_1', name: 'Первый трофей', stat: 'bossesDefeated', target: 1, sparks: 200, desc: 'Победить 1 Босса в любом режиме.' },
            { id: 'c_rocks_120', name: 'Космический демонтаж', stat: 'rocksDestroyed', target: 120, sparks: 210, desc: 'Уничтожить 120 астероидов и НЛО в «Зачистке».' },
            { id: 'c_coins_50', name: 'Золотой маршрут', stat: 'coins', target: 50, sparks: 220, desc: 'Собрать 50 редких жёлтых монет.' },
            { id: 'c_runs_30', name: 'Хроники гиперпространства', stat: 'runs', target: 30, sparks: 320, desc: 'Провести 30 вылетов на неоновой трассе.' },
            { id: 'c_score_10000', name: 'Вне пределов', stat: 'maxRunScore', target: 10000, sparks: 340, desc: 'Набрать 10 000 очков за один забег.' },
            { id: 'c_edge_runner', name: 'У кромки трассы', stat: 'nearMisses', target: 40, sparks: 170, desc: 'Совершить 40 опасных обгонов в «Драйве».' },
            { id: 'c_debris_patrol', name: 'Патруль обломков', stat: 'rocksDestroyed', target: 85, sparks: 195, desc: 'Уничтожить 85 астероидов и НЛО в «Зачистке».' },
            { id: 'c_yellow_signal', name: 'Жёлтый сигнал', stat: 'coins', target: 40, sparks: 200, desc: 'Собрать 40 жёлтых монет за несколько вылетов.' },
            { id: 'c_expedition_route', mode: 'EXPEDITION', name: 'Прокладка маршрута', stat: 'expedition_sectors', target: 6, sparks: 180, desc: 'Пройти 6 секторов «Экспедиции» за один или несколько вылетов.' },
            { id: 'c_expedition_guardians', mode: 'EXPEDITION', name: 'Охота на стражей', stat: 'expedition_bosses', target: 3, sparks: 290, desc: 'Победить 3 боссов «Экспедиции» за один или несколько вылетов.' },
            { id: 'hc_expedition_deep', mode: 'EXPEDITION', hard: true, name: 'Глубокий рейд', stat: 'expedition_depth', target: 8, sparks: 380, desc: 'Пройти 8 секторов «Экспедиции» за один вылет.' },
            { id: 'c_expedition_field_work', mode: 'EXPEDITION', name: 'Полевой ремонт', stat: 'expedition_refits', target: 10, sparks: 275, desc: 'Выбрать 10 межсекторных улучшений в «Экспедиции».' },
            { id: 'hc_expedition_far_line', mode: 'EXPEDITION', hard: true, name: 'Дальний рубеж', stat: 'expedition_sectors', target: 18, sparks: 430, desc: 'Пройти 18 секторов «Экспедиции» за один или несколько вылетов.' },
            { id: 'hc_guardian_watch', hard: true, name: 'Последний дозор', stat: 'bossesDefeated', target: 5, sparks: 480, desc: 'Победить 5 боссов за один или несколько вылетов.' },
            {
                id: 'hc_survivor_110',
                hard: true,
                name: 'Железный пилот',
                stat: 'maxRunSurvive',
                target: 110,
                sparks: 220,
                rewardType: 'mask',
                rewardId: 'ablative_shell',
                rewardLabel: 'Модуль «АБЛЯЦИОННЫЙ ПАНЦИРЬ»',
                desc: 'Сложный контракт: продержаться 110 секунд в одном забеге.'
            },
            {
                id: 'hc_grazer_140',
                hard: true,
                name: 'Повелитель лезвий',
                stat: 'nearMisses',
                target: 140,
                sparks: 280,
                rewardType: 'mask',
                rewardId: 'phase_damper',
                rewardLabel: 'Модуль «ФАЗОВЫЙ ГАСИТЕЛЬ»',
                desc: 'Сложный контракт: совершить 140 опасных обгонов в «Драйве».'
            },
            {
                id: 'hc_rocks_350',
                hard: true,
                name: 'Разрушитель планет',
                stat: 'rocksDestroyed',
                target: 350,
                sparks: 320,
                rewardType: 'mask',
                rewardId: 'shrapnel_forge',
                rewardLabel: 'Модуль «ОСКОЛОЧНАЯ КУЗНЯ»',
                desc: 'Сложный контракт: уничтожить 350 астероидов и НЛО в «Зачистке».'
            },
            {
                id: 'hc_boss_slayer',
                hard: true,
                name: 'Убийца Левиафанов',
                stat: 'bossesDefeated',
                target: 3,
                sparks: 350,
                rewardType: 'ship',
                rewardId: 'valkyrie_x',
                rewardLabel: 'Скин «ВАЛЬКИРИЯ X-9»',
                desc: 'Сложный контракт: победить 3 Боссов в любом режиме!'
            },
            {
                id: 'hc_night_swallow',
                hard: true,
                name: 'Сквозь неон',
                stat: 'nearMisses',
                target: 90,
                sparks: 210,
                rewardType: 'ship',
                rewardId: 'night_swallow',
                rewardLabel: 'Скин «НОЧНАЯ ЛАСТОЧКА»',
                desc: 'Совершить 90 опасных обгонов в «Драйве».'
            },
            {
                id: 'hc_iron_atlas',
                hard: true,
                name: 'Тяжёлая зачистка',
                stat: 'rocksDestroyed',
                target: 220,
                sparks: 270,
                rewardType: 'ship',
                rewardId: 'iron_atlas',
                rewardLabel: 'Скин «СТАЛЬНОЙ АТЛАС»',
                desc: 'Уничтожить 220 астероидов и НЛО в «Зачистке».'
            },
            {
                id: 'hc_sun_needle',
                hard: true,
                name: 'На линии солнца',
                stat: 'maxRunScore',
                target: 12000,
                sparks: 310,
                rewardType: 'ship',
                rewardId: 'sun_needle',
                rewardLabel: 'Скин «СОЛНЕЧНАЯ ИГЛА»',
                desc: 'Набрать 12 000 очков за один забег.'
            },
            {
                id: 'hc_leopard_hunt',
                hard: true,
                name: 'Охотник джунглей 1989',
                stat: 'coins',
                target: 75,
                sparks: 300,
                rewardType: 'theme',
                rewardId: 'leopard89',
                rewardLabel: 'Стиль «ЛЕОПАРД 1989»',
                desc: 'Сложный контракт: собрать 75 жёлтых монет за серию вылетов.'
            },
            {
                id: 'hc_legend_20000',
                hard: true,
                name: 'Абсолют Xpace',
                stat: 'maxRunScore',
                target: 20000,
                sparks: 450,
                rewardType: 'mask',
                rewardId: 'stasis_core',
                rewardLabel: 'Модуль «ЯДРО СТАЗИСА»',
                desc: 'Сложный контракт: набрать 20 000 очков за один забег.'
            }
        ];

        // Каталог оформлений карточки профиля за Жёлтые Искры (со своим цветом огня в профиле!)
        const WINTER_PROFILE_THEME = {
            id: 'winter_profile_color', name: 'ПРАЗДНИЧНЫЙ ИНЕЙ', seasonOnly: true, motion: 'frost-branches', cssClass: 'theme-winter_profile_color', accent: '#8eeaff',
            fire: { outer1: '#8eeaff', outer2: '#d7264f', inner1: '#fff7d6', inner2: '#ffd166', border: '#8eeaff', shadow: '#b5174f', bg: 'rgba(38, 174, 218, 0.24)', text: '#fff7e0' },
            desc: 'Цвет профиля первой недели: ледяной свет, рубиновый акцент и золотые огни.'
        };
        const PROFILE_THEMES = [
            {
                id: 'default',
                name: 'КИБЕР-СТАНДАРТ',
                cost: 0,
                motion: 'cyberline',
                cssClass: '',
                accent: '#00f5d4',
                fire: { outer1: '#00f5d4', outer2: '#7209b7', inner1: '#ffffff', inner2: '#c084fc', border: '#00f5d4', shadow: '#7209b7', bg: 'rgba(0, 245, 212, 0.18)', text: '#a5f3fc' },
                desc: 'Базовая неоново-бирюзовая рамка пилота.'
            },
            WINTER_PROFILE_THEME,
            {
                id: 'winter_mint', name: 'СНЕЖНАЯ МЯТА', seasonOnly: true, motion: 'mint-current', cssClass: 'theme-winter_mint', accent: '#84ffdc',
                fire: { outer1: '#84ffdc', outer2: '#42b7ff', inner1: '#ffffff', inner2: '#b8fff6', border: '#84ffdc', shadow: '#1686ae', bg: '#0c605e66', text: '#dbfff6' },
                desc: 'Мятное сияние над синими льдами. Награда 23-го уровня пасса.'
            },
            {
                id: 'winter_berry', name: 'БРУСНИЧНЫЙ ЛЁД', seasonOnly: true, motion: 'berry-glass', cssClass: 'theme-winter_berry', accent: '#ff9eb6',
                fire: { outer1: '#ff8195', outer2: '#ffbe94', inner1: '#fff5ee', inner2: '#ffcedc', border: '#ff9eb6', shadow: '#f34a81', bg: '#92274655', text: '#fff1db' },
                desc: 'Малиновые блики на тёмном льду и контур из розового золота.'
            },
            {
                id: 'winter_solstice', name: 'СОЛНЦЕСТОЯНИЕ', seasonOnly: true, motion: 'solstice-eclipse', cssClass: 'theme-winter_solstice', accent: '#ffcf80',
                fire: { outer1: '#ffcf80', outer2: '#c780ff', inner1: '#fffff4', inner2: '#ffd1af', border: '#ffcf80', shadow: '#d367df', bg: '#71328455', text: '#fff2db' },
                desc: 'Янтарное солнце на фиолетовом горизонте.'
            },
            {
                id: 'capsule_ion', name: 'ИОННЫЙ ШЁЛК', capsuleOnly: true, motion: 'ion-silk',
                cssClass: 'theme-capsule_ion', accent: '#ffc087',
                fire: { outer1: '#ff78bd', outer2: '#6623a1', inner1: '#fff3d9', inner2: '#ffb775', border: '#ffc18d', shadow: '#c447a1', bg: 'rgba(157, 50, 117, 0.27)', text: '#fff0e2' },
                desc: 'На винно-фиолетовых складках шёлка скользит тёплый янтарный блик. Выпадает из капсул.'
            },
            {
                id: 'mint_ice',
                name: 'МЯТНЫЙ ЛЁД',
                cost: 625,
                motion: 'ice-fissure',
                cssClass: 'theme-mint_ice',
                accent: '#a0f4dc',
                fire: { outer1: '#a0f4dc', outer2: '#42b8d5', inner1: '#f0fffc', inner2: '#7de5f1', border: '#a0f4dc', shadow: '#155e75', bg: 'rgba(126, 238, 216, 0.18)', text: '#e1fff7' },
                desc: 'Мятные трещины расходятся веером по тёмному льду.'
            },
            {
                id: 'titan_dust',
                name: 'ПЫЛЬ ТИТАНА',
                cost: 750,
                motion: 'titan-dust',
                cssClass: 'theme-titan_dust',
                accent: '#ffb37c',
                fire: { outer1: '#ffb37c', outer2: '#7c93c8', inner1: '#fff2de', inner2: '#ffcba0', border: '#ffb37c', shadow: '#733b36', bg: 'rgba(255, 164, 111, 0.18)', text: '#ffeadb' },
                desc: 'Медные пылинки поднимаются над синим горизонтом.'
            },
            {
                id: 'ink_iris',
                name: 'ЧЕРНИЛЬНЫЙ ИРИС',
                cost: 900,
                motion: 'ink-bloom',
                cssClass: 'theme-ink_iris',
                accent: '#cebcff',
                fire: { outer1: '#cebcff', outer2: '#635bdb', inner1: '#f8f2ff', inner2: '#a4a9ff', border: '#cebcff', shadow: '#493b91', bg: 'rgba(185, 157, 255, 0.19)', text: '#f2eaff' },
                desc: 'Лиловые лепестки раскрываются, как капля чернил в воде.'
            },
            {
                id: 'neon_porcelain',
                name: 'ФАРФОРОВЫЙ НЕОН',
                cost: 1050,
                motion: 'porcelain-glaze',
                cssClass: 'theme-neon_porcelain',
                accent: '#f2e9e9',
                fire: { outer1: '#f2e9e9', outer2: '#c786a3', inner1: '#ffffff', inner2: '#f9c9d9', border: '#f2e9e9', shadow: '#69465f', bg: 'rgba(245, 224, 233, 0.18)', text: '#fff4f8' },
                desc: 'На выгнутых линиях глазури чередуются розовый и жемчужный блики.'
            },
            {
                id: 'sunset89',
                name: 'ЗАКАТ 1989',
                cost: 188,
                motion: 'sunset',
                cssClass: 'theme-sunset89',
                accent: '#ff0a78',
                fire: { outer1: '#ff0a78', outer2: '#00f5d4', inner1: '#fff3b0', inner2: '#ff70d9', border: '#ff0a78', shadow: '#00f5d4', bg: 'rgba(255, 10, 120, 0.24)', text: '#fbcfe8' },
                desc: 'Неоново-малиновый градиент с бирюзовой 3D-тенью.'
            },
            {
                id: 'gold_syndicate',
                name: 'ЗОЛОТОЙ СИНДИКАТ',
                cost: 375,
                retired: true,
                motion: 'foil',
                cssClass: 'theme-gold_syndicate',
                accent: '#ffd60a',
                fire: { outer1: '#ffd60a', outer2: '#b45309', inner1: '#ffffff', inner2: '#ff9f1c', border: '#ffd60a', shadow: '#92400e', bg: 'rgba(255, 214, 10, 0.22)', text: '#fef08a' },
                desc: 'Элитное золотое оформление с янтарным сиянием.'
            },
            {
                id: 'matrix_ghost',
                name: 'МАТРИЦА ПРИЗРАКА',
                cost: 563,
                motion: 'matrix',
                cssClass: 'theme-matrix_ghost',
                accent: '#4ade80',
                fire: { outer1: '#a3e635', outer2: '#059669', inner1: '#ffffff', inner2: '#4ade80', border: '#4ade80', shadow: '#065f46', bg: 'rgba(74, 222, 128, 0.22)', text: '#bbf7d0' },
                desc: 'По изумрудному фону стекают светящиеся дорожки данных.'
            },
            {
                id: 'quantum_void',
                name: 'КВАНТОВАЯ ПУСТОТА',
                cost: 1075,
                motion: 'orbit',
                cssClass: 'theme-quantum_void',
                accent: '#c084fc',
                fire: { outer1: '#c084fc', outer2: '#3b82f6', inner1: '#f3e8ff', inner2: '#38bdf8', border: '#c084fc', shadow: '#1d4ed8', bg: 'rgba(139, 92, 246, 0.26)', text: '#e9d5ff' },
                desc: 'Фиолетовая аура глубокого космоса с пульсирующими орбитами.'
            },
            {
                id: 'imperial_18',
                name: 'ИМПЕРАТОР XVIII ВЕКА',
                cost: 1125,
                motion: 'imperial',
                cssClass: 'theme-imperial_18',
                accent: '#ffd60a',
                fire: { outer1: '#ffd60a', outer2: '#be185d', inner1: '#ffffff', inner2: '#f472b6', border: '#ffd60a', shadow: '#ff0a78', bg: 'rgba(190, 24, 93, 0.28)', text: '#fef08a' },
                desc: 'Королевское барочное оформление из пурпура и золота!'
            },
            {
                id: 'chrome2077',
                name: 'ХРОМ 2077',
                cost: 850,
                motion: 'chrome',
                cssClass: 'theme-chrome2077',
                accent: '#e2e8f0',
                fire: { outer1: '#f8fafc', outer2: '#38bdf8', inner1: '#ffffff', inner2: '#94a3b8', border: '#f1f5f9', shadow: '#0284c7', bg: 'rgba(148, 163, 184, 0.28)', text: '#f8fafc' },
                desc: 'Холодный блик скользит по зеркальному хрому.'
            },
            {
                id: 'sakura_neon',
                name: 'САКУРА НЕОН',
                cost: 925,
                motion: 'sakura',
                cssClass: 'theme-sakura_neon',
                accent: '#ffb7d5',
                fire: { outer1: '#ffb7d5', outer2: '#9333ea', inner1: '#ffffff', inner2: '#f472b6', border: '#ffb7d5', shadow: '#7e22ce', bg: 'rgba(255, 183, 213, 0.24)', text: '#fce7f3' },
                desc: 'Розовые лепестки сакуры медленно дрейфуют в неоне Токио-2099.'
            },
            {
                id: 'blood_moon',
                name: 'КРОВАВАЯ ЛУНА',
                cost: 800,
                motion: 'blood-moon',
                cssClass: 'theme-blood_moon',
                accent: '#ef4444',
                fire: { outer1: '#ff2a85', outer2: '#991b1b', inner1: '#fecaca', inner2: '#ef4444', border: '#ef4444', shadow: '#7f1d1d', bg: 'rgba(239, 68, 68, 0.26)', text: '#fecaca' },
                desc: 'Багровое затмение и шёпот мёртвых пилотов на орбите.'
            },
            {
                id: 'crimson_sector',
                name: 'БАГРОВЫЙ СЕКТОР',
                cost: 825,
                motion: 'sector',
                cssClass: 'theme-crimson_sector',
                accent: '#fb8b83',
                fire: { outer1: '#dc4d50', outer2: '#781723', inner1: '#fff1ee', inner2: '#fb8b83', border: '#fb8b83', shadow: '#781723', bg: 'rgba(220, 77, 80, 0.22)', text: '#ffd8d4' },
                desc: 'Тёмно-красный градиент с тёплой подсветкой по краю.'
            },
            {
                id: 'cobalt_night',
                name: 'КОБАЛЬТОВАЯ НОЧЬ',
                cost: 675,
                motion: 'aurora',
                cssClass: 'theme-cobalt_night',
                accent: '#8bb9ff',
                fire: { outer1: '#68a5ff', outer2: '#2146aa', inner1: '#eff6ff', inner2: '#bfdbfe', border: '#8bb9ff', shadow: '#244ab0', bg: 'rgba(88, 142, 255, 0.22)', text: '#dcecff' },
                desc: 'Голубые и фиолетовые ленты сияния плавно дрейфуют на тёмно-синем фоне.'
            },
            {
                id: 'copper_circuit',
                name: 'МЕДНЫЙ КОНТУР',
                cost: 725,
                motion: 'circuit',
                cssClass: 'theme-copper_circuit',
                accent: '#f3ac84',
                fire: { outer1: '#e79363', outer2: '#904b35', inner1: '#fff3ea', inner2: '#f3ac84', border: '#f3ac84', shadow: '#904b35', bg: 'rgba(231, 147, 99, 0.22)', text: '#ffe3d3' },
                desc: 'По медным дорожкам пробегают тёплые янтарные импульсы.'
            },
            {
                id: 'pixel8',
                name: '8-БИТ ПИКСЕЛЬ',
                cost: 588,
                motion: 'pixel',
                cssClass: 'theme-pixel8',
                accent: '#ffd60a',
                fire: { outer1: '#ffd60a', outer2: '#ff0a78', inner1: '#00f5d4', inner2: '#ffffff', border: '#ffd60a', shadow: '#00f5d4', bg: 'rgba(255, 214, 10, 0.24)', text: '#fef08a' },
                desc: 'Полосатый аркадный автомат 1987 года. INSERT COIN.'
            },
            {
                // The retired ID is deliberately excluded from the catalog so old grants expire.
                id: 'liquid_gold_v2',
                name: 'ЖИДКОЕ ЗОЛОТО',
                cost: 10000,
                motion: 'molten',
                cssClass: 'theme-liquid_gold',
                accent: '#ffd60a',
                fire: { outer1: '#fff3b0', outer2: '#d97706', inner1: '#ffffff', inner2: '#ffd60a', border: '#fff3b0', shadow: '#92400e', bg: 'rgba(255, 214, 10, 0.28)', text: '#fffbeb' },
                desc: 'Расплавленное золото, текущее по контуру профиля.'
            },
            {
                id: 'leopard89',
                name: 'ЛЕОПАРД 1989',
                cost: 850,
                motion: 'rosettes',
                cssClass: 'theme-leopard89',
                accent: '#fde047',
                fire: { outer1: '#f59e0b', outer2: '#78350f', inner1: '#fef08a', inner2: '#d97706', border: '#fde047', shadow: '#78350f', bg: 'rgba(245, 158, 11, 0.26)', text: '#fef08a' },
                desc: 'Хищный леопардовый окрас в духе ретро-аркад 80-х.'
            },
            {
                id: 'cyber_samurai',
                name: 'КИБЕР-САМУРАЙ',
                cost: 925,
                motion: 'blade',
                cssClass: 'theme-cyber_samurai',
                accent: '#fb7185',
                fire: { outer1: '#e11d48', outer2: '#fbbf24', inner1: '#ffffff', inner2: '#fb7185', border: '#fb7185', shadow: '#ffd60a', bg: 'rgba(225, 29, 72, 0.26)', text: '#ffe4e6' },
                desc: 'Багровый клинок Нео-Киото с золотой окантовкой.'
            },
            {
                id: 'nuclear_dawn',
                name: 'ЯДЕРНЫЙ РАССВЕТ',
                cost: 775,
                motion: 'reactor',
                cssClass: 'theme-nuclear_dawn',
                accent: '#a3e635',
                fire: { outer1: '#a3e635', outer2: '#00f5d4', inner1: '#ffffff', inner2: '#84cc16', border: '#a3e635', shadow: '#065f46', bg: 'rgba(163, 230, 53, 0.24)', text: '#ecfccb' },
                desc: 'Кислотно-изумрудное излучение реактора с бирюзовым огнём.'
            },
            {
                id: 'abyss_42',
                name: 'БЕЗДНА 42',
                cost: 1188,
                shopEndsAt: SHOP_NOVEMBER_42_END,
                motion: 'glitch',
                cssClass: 'theme-abyss_42',
                accent: '#00f5d4',
                fire: { outer1: '#00f5d4', outer2: '#ff0a78', inner1: '#ffd60a', inner2: '#ffffff', border: '#00f5d4', shadow: '#ff0a78', bg: 'rgba(0, 245, 212, 0.24)', text: '#ffffff' },
                desc: 'Трёхцветный кибер-контур для избранных мастеров Xpace.'
            },
            {
                id: 'kitsune_shrine',
                name: 'ХРАМ КИЦУНЭ',
                cost: 0,
                bundleOnly: true,
                motion: 'foxfire',
                cssClass: 'theme-kitsune_shrine',
                accent: '#f472b6',
                fire: { outer1: '#f472b6', outer2: '#22d3ee', inner1: '#ffffff', inner2: '#67e8f9', border: '#f472b6', shadow: '#0e7490', bg: 'rgba(244, 114, 182, 0.24)', text: '#fbcfe8' },
                desc: 'Эксклюзив бандла «НЕОН-КИЦУНЭ»: розовое свечение неоновых храмов и бирюзовый лисий огонь.'
            },
            {
                id: 'amber_prism',
                name: 'ЯНТАРНАЯ ПРИЗМА',
                cost: 0, bundleOnly: true, motion: 'prism-refraction', cssClass: 'theme-amber_prism', accent: '#ffca78',
                fire: { outer1: '#ffca78', outer2: '#f45c92', inner1: '#fff6df', inner2: '#ffdfa0', border: '#ffca78', shadow: '#9d3655', bg: 'rgba(255, 170, 88, 0.24)', text: '#fff1d4' },
                desc: 'Эксклюзив бандла «РАССВЕТНЫЙ ПРИЗМАТИК».'
            },
            {
                id: 'lunar_corona',
                name: 'ЛУННАЯ КОРОНА',
                cost: 0,
                bundleOnly: true,
                motion: 'lunar',
                cssClass: 'theme-lunar_corona',
                accent: '#bca9ff',
                fire: { outer1: '#bca9ff', outer2: '#5266df', inner1: '#eef6ff', inner2: '#99efff', border: '#bca9ff', shadow: '#544ab0', bg: 'rgba(131, 110, 224, 0.26)', text: '#f0eaff' },
                desc: 'Светлая корона проступает по краю затмения. Эксклюзив бандла «ЛУННЫЙ ПЕРЕХВАТ».'
            }
        ];

        const PROFILE_FRAMES = [
            { id: 'default', name: 'БЕЗ РАМКИ', cost: 0, accent: '#b7bdd8',
                desc: 'Стандартное оформление выбранного цвета.' },
            { id: 'pulse_rails', name: 'ИМПУЛЬСНЫЕ РЕЛЬСЫ', cost: 950, accent: '#ff9bbd', metal: '#c5568f', shade: '#532944',
                desc: 'Малиновые направляющие с двойной светящейся дорожкой.',
                plate: 'M1 24V9L9 1H24V5H12L5 12V24Z M7 21V13L13 7H21L18 10H14L10 14V18Z',
                rim: 'M1 22V9L9 1H23 M5 21V12L12 5H21',
                detail: 'M8 16V13L13 8H17 M3 14V17 M14 3H17 M19 3H22' },
            { id: 'polar_sextant', name: 'ПОЛЯРНЫЙ СЕКСТАНТ', cost: 1450, accent: '#c6fce9', metal: '#65b4a1', shade: '#284554',
                desc: 'Дуга навигационной шкалы с золотыми делениями.',
                plate: 'M1 24C1 11 11 1 24 1V5C13.5 5 5 13.5 5 24Z M9 17A10 10 0 0 1 17 9L17 12A7 7 0 0 0 12 17Z',
                rim: 'M2 23C2 12 12 2 23 2 M6 20C7.2 13.5 13.5 7.2 20 6',
                detail: 'M4 17L7 18 M6 12L9 14 M10 8L12 11 M15 5L16 8 M20 3L20 6' },
            { id: 'copper_aperture', name: 'МЕДНАЯ ДИАФРАГМА', cost: 2050, accent: '#ffd7ad', metal: '#c17a5b', shade: '#693953',
                desc: 'Медные створки объектива с узкими просветами.',
                plate: 'M1 24V11L8 3 12 5 5 14 4 22Z M7 18L9 9 16 1H23L18 5 12 11 11 17Z M13 16L15 10 20 6H24L20 10 17 15Z',
                rim: 'M2 21V12L9 4 M8 16L10 10 17 2H21 M14 15L16 10 21 6H23',
                detail: 'M3 16L5 13 M12 10L16 6 M16 13L20 9' },
            { id: 'resonance_lattice', name: 'РЕШЁТКА РЕЗОНАНСА', cost: 2850, accent: '#d8ccff', metal: '#8a7ae2', shade: '#3c315e',
                desc: 'Фиолетовая решётка с кристаллом в каждом углу.',
                plate: 'M1 24V15L15 1H24V4H17L4 17V24Z M7 20V15L15 7H20L16 11 11 16Z M7 10L11 6 15 10 11 14Z',
                rim: 'M2 23V16L16 2H23 M5 18L18 5 M8 19L19 8',
                detail: 'M8 10L11 7 14 10 11 13Z M11 7V13 M5 14L10 19 M14 5L19 10' },
            { id: 'neon_circuit', name: 'НЕОНОВЫЙ КОНТУР', cost: 300, accent: '#73fff1', metal: '#189cb6', shade: '#153b67',
                desc: 'Бирюзовые дорожки и скошенные углы печатной платы.',
                plate: 'M2 22V10L10 2H22V6H12L6 12V22Z', rim: 'M1 24V10L10 1H24',
                detail: 'M7 17V13L13 7H19 M9 21V17H13 M17 9H21' },
            { id: 'vinyl_89', name: 'ВИНИЛ-89', cost: 600, accent: '#ff9c7e', metal: '#e33e99', shade: '#551f77',
                desc: 'Розовый неон и три тёплые полосы в стиле аркадных автоматов.',
                plate: 'M2 23V12Q2 2 12 2H23V7H13Q7 7 7 13V23Z', rim: 'M1 24V12Q1 1 12 1H24',
                detail: 'M5 15H10 M4 18H9 M3 21H8 M11 5V10 M14 4V9 M17 3V8' },
            { id: 'polar_arc', name: 'ПОЛЯРНАЯ ДУГА', cost: 950, accent: '#d5fff9', metal: '#5ce0cc', shade: '#245291',
                desc: 'Мятные дуги с серебристыми кристаллами на углах.',
                plate: 'M2 22 4 12 11 5 22 2 18 7 12 9 9 13 7 19Z', rim: 'M1 23 2 12 11 3 23 1',
                detail: 'M7 12 12 7 16 8 12 9 9 14Z M6 19 8 16 9 17 8 20Z M18 6 21 5 21 7 18 8Z' },
            { id: 'red_sector', name: 'КРАСНЫЙ СЕКТОР', cost: 1550, accent: '#ff826f', metal: '#d84262', shade: '#662346',
                desc: 'Бронепластины аварийного сектора с янтарными метками.',
                plate: 'M1 22V9L5 4H10L13 1H24V5L18 9H10L6 13V20L4 23Z', rim: 'M1 24V9L5 4H10L13 1H24',
                detail: 'M8 5 5 9 M12 5 9 9 M16 5 13 9 M3 16H6 M3 19H6' },
            { id: 'gravity_lock', name: 'ГРАВИШЛЮЗ', cost: 2100, accent: '#aaf4ff', metal: '#4e88db', shade: '#292451',
                desc: 'Изогнутые створки шлюза и два гироскопических замка.', art: 'gravity' },
            { id: 'gold_meridian', name: 'ЗОЛОТОЙ МЕРИДИАН', cost: 2750, accent: '#ffe8a8', metal: '#cf924a', shade: '#6a386b',
                desc: 'Двойная латунная окантовка с вырезами и ромбами в углах.',
                plate: 'M2 24V11L5 8V5H8L11 2H24L21 5H13L10 8 8 10 5 13V21Z', rim: 'M1 24V11L4 8V4H8L11 1H24',
                detail: 'M9 6 12 9 9 12 6 9Z M2 17 4 15 6 17 4 19Z M15 4 17 2 19 4 17 6Z' },
            { id: 'signal_77', name: 'СИГНАЛ-77', cost: 3350, accent: '#d8ff87', metal: '#77cb50', shade: '#1f563e',
                desc: 'Радиомодуль в углу и бегущий импульс по шкале осциллографа.',
                art: 'signal' },
            { id: 'chrono_fracture', name: 'ХРОНОРАЗЛОМ', cost: 3600, accent: '#ffb0ef', metal: '#65d9ed', shade: '#432657',
                desc: 'Осколки рамки на мгновение расходятся и сходятся вдоль разлома.', art: 'fracture' },
            { id: 'neuro_jelly', name: 'НЕЙРОМЕДУЗА', cost: 4600, accent: '#aafbe7', metal: '#67bdae', shade: '#553967',
                desc: 'Две светящиеся медузы тянутся друг к другу вдоль краёв профиля.', art: 'jelly' },
            { id: 'honeycomb_guard', name: 'СОТОВЫЙ ЩИТ', cost: 4950, accent: '#ffc6a2', metal: '#ca7654', shade: '#59335e',
                desc: 'Разомкнутый контур из гранёных бронесот на противоположных углах.',
                art: 'honeycomb' },
            { id: 'vector_gate', name: 'ВЕКТОРНЫЙ ШЛЮЗ', cost: 1600, accent: '#a7fff5', metal: '#4fbcdf', shade: '#333a63',
                desc: 'Три створки шлюза складываются вокруг светящегося проёма.', art: 'vectorGate' },
            { id: 'orbital_beacon', name: 'ОРБИТАЛЬНЫЙ МАЯК', cost: 3200, accent: '#ffc7ee', metal: '#a580f2', shade: '#512e64',
                desc: 'Два орбитальных маяка ведут светящиеся спутники по кольцам.', art: 'orbitalBeacon' },
            { id: 'capsule_lock', name: 'КОНТУР ШЛЮЗА', capsuleOnly: true, accent: '#e1fff5', metal: '#6fdec5', shade: '#622978',
                desc: 'Скошенные литые углы с мятными замками. Выпадает из капсул.',
                plate: 'M2 24V12L5 9V5H9L13 1H24V6H15L10 11V16L6 19V22Z',
                rim: 'M1 24V12L4 9V4H9L13 1H24', detail: 'M6 14V10L10 6 M14 4H20 M3 19 7 16 M7 11 11 7 13 9 9 13Z' },
            { id: 'blackbox_recorder', name: 'САМОПИСЕЦ', blackboxData: 6000, accent: '#ffe3a3', metal: '#d58c59', shade: '#603753',
                desc: 'Корпус бортового самописца. Вывези 6000 данных за один вылет в «Чёрном ящике».', art: 'blackboxRecorder' },
            { id: 'winter_lace', name: 'ХРУСТАЛЬНЫЙ УЗОР', seasonOnly: true, accent: '#e7fdff', metal: '#90caff', shade: '#433482',
                desc: 'Ажурные ледяные грани. Награда 12-го уровня пасса.',
                plate: 'M1 22V6L6 1H22L15 5L12 4L9 9L4 12L5 15Z M8 8L15 11L11 15Z',
                rim: 'M1 22L3 7L7 3L22 1 M4 12L9 9L12 4 M9 9L11 15L15 11Z',
                detail: 'M2 2L17 17 M11 7V11H7 M13 16V13H16 M7 13L4 17 M13 7L17 4' },
            { id: 'winter_holly', name: 'ОСТРОЛИСТ', seasonOnly: true, accent: '#ffdf91', metal: '#4de1ac', shade: '#05493c',
                desc: 'Еловая эмаль, алые ягоды и золотая окантовка.',
                plate: 'M5 6Q10 1 14 2L15 4L23 2L19 7L20 9Q13 11 5 6 M6 5Q1 10 2 14L4 15L2 23L7 19L9 20Q11 13 6 5Z',
                rim: 'M2 22L6 6L22 2 M2 13L6 6L13 2',
                detail: 'M4 5a1 1 0 1 0 2 0a1 1 0 1 0-2 0 M8 8h.1 M4 10h.1' },
            { id: 'winter_dial', name: 'ЦИФЕРБЛАТ', seasonOnly: true, accent: '#ffedb9', metal: '#c48940', shade: '#192357',
                desc: 'Латунные четверти циферблата со звёздами на синей эмали.',
                plate: 'M1 23A22 22 0 0 1 23 1V5A18 18 0 0 0 5 23Z M10 10L16 13L18 18L13 16Z',
                rim: 'M1 23A22 22 0 0 1 23 1 M6 23A17 17 0 0 1 23 6 M11 11L18 18',
                detail: 'M3 19L6 20 M5 14L8 16 M8 8L11 11 M14 5L16 8 M19 3L20 6' },
            { id: 'winter_ice_window', name: 'ЛЕДЯНОЕ ОКНО', seasonOnly: true, accent: '#f5fffa', metal: '#9bdecf', shade: '#305778',
                desc: 'Матовая серебряная оправа с морозными ветвями, ледяными гранями и тёплым отблеском в углах.',
                plate: 'M1 24V12Q1 5 8 2Q14 0 24 1L20 4L15 5L12 9L9 9L8 14L5 17L3 23Z M7 16L9 10L12 12L11 17L8 20Z M13 8L17 4L21 5L17 8Z',
                rim: 'M1 23V12Q1 5 8 2Q14 0 24 1 M3 19L5 12L5 8L9 5L15 3 M7 15L10 11L13 10',
                detail: 'M4 20Q6 14 11 9L19 4 M7 15L7 11L5 9 M9 13L13 13L15 11 M11 9V6L13 4 M14 7L17 8L20 7 M8 17L11 17L13 15' },
            { id: 'stellar_atlas', name: 'ЗВЁЗДНЫЙ АТЛАС', accountOnly: true, accent: '#e9eaff', metal: '#797bec', shade: '#432865',
                desc: 'Карта созвездий с пульсирующими звёздами. Награда за 90-й уровень аккаунта.', art: 'stellarAtlas' },
            { id: 'account_apex', name: 'ЗЕНИТ XPACE', accountOnly: true, accent: '#fff2b0', metal: '#c88b48', shade: '#642d70',
                desc: 'Рамка за 100-й уровень аккаунта.',
                plate: 'M2 23V13L6 9V6H9L15 2H23L20 6H16L11 10V14L6 18V22Z',
                rim: 'M1 24V13L5 9V5H9L15 1H24', detail: 'M4 16 8 12 M12 7 16 4H20 M7 18 10 15 M3 21H5' }
        ];
        const PROFILE_FRAME_BY_ID = new Map(PROFILE_FRAMES.map(frame => [frame.id, frame]));

        function getProfileFrame(id) {
            return PROFILE_FRAME_BY_ID.get(id) || PROFILE_FRAMES[0];
        }

        function mergeProfileFrames(older = {}, newer = {}) {
            const unlocked = [older.unlockedProfileFrames, newer.unlockedProfileFrames]
                .flatMap(ids => Array.isArray(ids) ? ids : []);
            const blackboxRecord = Math.max(Number(older.bestBlackboxData) || 0, Number(newer.bestBlackboxData) || 0);
            const recordFrames = PROFILE_FRAMES.filter(frame => frame.blackboxData && frame.blackboxData <= blackboxRecord);
            const unlockedProfileFrames = [...new Set(unlocked.filter(id => {
                const frame = PROFILE_FRAME_BY_ID.get(id);
                return frame?.cost > 0 || frame?.capsuleOnly || frame?.accountOnly || frame?.blackboxData || frame?.seasonOnly;
            }).concat(recordFrames.map(frame => frame.id)))];
            const equipped = newer.equippedProfileFrame ?? older.equippedProfileFrame;
            return {
                unlockedProfileFrames,
                equippedProfileFrame: unlockedProfileFrames.includes(equipped) ? equipped : 'default'
            };
        }

        // Текущая витрина обычного магазина; предметы прошлых акций остаются в коллекциях.
        const PROMO_BUNDLES = [
            {
                id: 'bundle_aurora_wave',
                name: 'ПОЛЯРНАЯ ВОЛНА',
                tagline: 'Северное сияние в кобальтовом небе',
                desc: 'AURORA WRAITH, серебристый шлейф и анимированная ночь в профиле.',
                price: 2600, oldPrice: 3525, exclusive: false, accent: '#85ffdc', accent2: '#8d9cff',
                shipId: 'aurora', trailId: 'mercury_vortex', themeId: 'cobalt_night'
            },
            {
                id: 'bundle_frost_current',
                name: 'МОРОЗНЫЙ ТОК',
                tagline: 'Кобальтовые разряды по мятному льду',
                desc: 'EMERALD SPECTRE, след с синими молниями и ледяной эффект профиля.',
                price: 1350, oldPrice: 1838, exclusive: false, accent: '#9ff6eb', accent2: '#589dff',
                shipId: 'spectre', trailId: 'cobalt_arc', themeId: 'mint_ice'
            },
            {
                id: 'bundle_copper_orbit',
                name: 'МЕДНАЯ ОРБИТА',
                tagline: 'Раскалённые кольца над Титаном',
                desc: 'COPPER JACKAL, искрящий медный след и пылевые вихри в профиле.',
                price: 1900, oldPrice: 2550, exclusive: false, accent: '#ffc88c', accent2: '#c68aee',
                shipId: 'copper_jackal', trailId: 'copper_reactor', themeId: 'titan_dust'
            }
        ];

        // Прозрачный PNG-вырез головы Пятёрки для шуточного скина «42» (до конца ноября 2026)
