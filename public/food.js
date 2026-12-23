/* ---------- Jedzenie: podstawy, przepisy, kalkulator ---------- */
// Wartości odżywcze na 100 g: [nazwa, kcal, białko, węglowodany, tłuszcz, grupa, sztuka?]
// grupa: p = główne źródło białka (skalowane pod cel białka), reszta skaluje się pod kalorie.
// sztuka: [gramy jednej sztuki, forma 1, forma 2–4, forma 5+]
const FOOD = {
  jajko: ['jajka', 143, 12.5, 0.7, 9.7, 'p', [55, 'jajko', 'jajka', 'jajek']],
  owsiane: ['płatki owsiane', 370, 13, 60, 7],
  mleko: ['mleko 2%', 50, 3.4, 4.8, 2],
  skyr: ['skyr naturalny', 63, 11, 4, 0.2, 'p'],
  twarog: ['twaróg półtłusty', 130, 18, 3.5, 4.5, 'p'],
  twarogChudy: ['twaróg chudy', 90, 18, 3.5, 0.5, 'p'],
  wiejski: ['serek wiejski', 97, 11, 3, 4.5, 'p'],
  odzywka: ['odżywka białkowa', 390, 78, 7, 6, 'p'],
  banan: ['banan', 90, 1.1, 21, 0.3],
  borowki: ['borówki lub maliny', 50, 0.8, 11, 0.4],
  jablko: ['jabłko', 52, 0.3, 13, 0.2],
  maslOrz: ['masło orzechowe', 600, 25, 15, 50],
  orzechy: ['orzechy włoskie', 650, 15, 10, 65],
  miod: ['miód', 320, 0.3, 80, 0],
  chleb: ['chleb żytni', 240, 8, 45, 2.5, '', [35, 'kromka', 'kromki', 'kromek']],
  tortilla: ['tortilla pełnoziarnista', 300, 9, 50, 7, '', [60, 'tortilla', 'tortille', 'tortilli']],
  ryz: ['ryż (suchy)', 350, 7, 78, 0.7],
  makaron: ['makaron pełnoziarnisty (suchy)', 350, 13, 68, 2.5],
  makaronRyz: ['makaron ryżowy (suchy)', 360, 6, 80, 0.6],
  gryczana: ['kasza gryczana (sucha)', 345, 12.5, 70, 3],
  bulgur: ['kasza bulgur (sucha)', 345, 12, 70, 1.5],
  ziemniaki: ['ziemniaki', 77, 2, 17, 0.1],
  bataty: ['bataty', 86, 1.6, 20, 0.1],
  kurczak: ['pierś z kurczaka', 110, 23, 0, 1.5, 'p'],
  indyk: ['filet z indyka', 105, 24, 0, 1, 'p'],
  wolowina: ['chuda wołowina mielona', 135, 21, 0, 5.5, 'p'],
  poledwiczka: ['polędwiczka wieprzowa', 120, 21, 0, 3.5, 'p'],
  szynka: ['szynka z indyka', 100, 19, 1.5, 2, 'p'],
  losos: ['filet z łososia', 200, 20, 0, 13, 'p'],
  lososWedz: ['łosoś wędzony', 160, 22, 0, 8, 'p'],
  dorsz: ['filet z dorsza', 80, 18, 0, 0.7, 'p'],
  tunczyk: ['tuńczyk w sosie własnym (odsączony)', 110, 25, 0, 1, 'p'],
  krewetki: ['krewetki obrane', 85, 18, 0.5, 1, 'p'],
  tofu: ['tofu naturalne', 140, 14, 2, 8.5, 'p'],
  tofuWedz: ['tofu wędzone', 160, 16, 2, 9.5, 'p'],
  ciecierzyca: ['ciecierzyca z puszki (odsączona)', 130, 7.5, 17, 2.5],
  soczewica: ['czerwona soczewica (sucha)', 340, 25, 50, 1.5, 'p'],
  fasola: ['czerwona fasola z puszki', 110, 7.5, 15, 0.5],
  mozzarella: ['mozzarella light', 170, 20, 2, 9],
  feta: ['ser feta', 265, 14, 4, 21],
  serZolty: ['ser żółty', 350, 26, 0, 27],
  parmezan: ['parmezan', 400, 36, 0, 28],
  oliwa: ['oliwa', 884, 0, 0, 100],
  maslo: ['masło', 735, 0.7, 0.7, 82],
  awokado: ['awokado', 160, 2, 9, 15],
  pomidor: ['pomidory', 18, 0.9, 3.5, 0.2, 'w'],
  passata: ['passata pomidorowa', 30, 1.5, 5, 0.2, 'w'],
  ogorek: ['ogórek', 14, 0.7, 2.5, 0.1, 'w'],
  papryka: ['papryka', 30, 1, 6, 0.3, 'w'],
  szpinak: ['szpinak', 23, 2.9, 1.5, 0.4, 'w'],
  brokul: ['brokuł', 34, 2.8, 5, 0.4, 'w'],
  cukinia: ['cukinia', 17, 1.2, 3, 0.3, 'w'],
  cebula: ['cebula', 40, 1.1, 9, 0.1, 'w'],
  marchew: ['marchew', 40, 0.9, 9, 0.2, 'w'],
  salata: ['mieszanka sałat', 17, 1.3, 2.5, 0.2, 'w'],
  pieczarki: ['pieczarki', 22, 3, 2, 0.3, 'w'],
  warzywa: ['warzywa na patelnię (mrożone)', 40, 2, 6, 0.5, 'w'],
  kukurydza: ['kukurydza z puszki', 85, 3, 16, 1.5],
  sojowy: ['sos sojowy', 60, 8, 6, 0, 'w'],
  kokos: ['mleczko kokosowe light', 75, 0.8, 2, 7],
  hummus: ['hummus', 240, 7, 12, 18],
  pesto: ['pesto', 450, 5, 5, 45],
};

const MEALS = [['s', 'Śniadanie', 0.25], ['l', 'Lunch', 0.25], ['o', 'Obiad', 0.3], ['k', 'Kolacja', 0.2]];
const DIETS = [['all', 'Wszystkie'], ['mieso', 'Mięso'], ['ryba', 'Ryby'], ['wege', 'Wege'], ['vegan', 'Wegańskie']];
const FREE = [['gluten', 'Bez glutenu'], ['nabial', 'Bez nabiału'], ['jajka', 'Bez jajek'], ['orzechy', 'Bez orzechów'], ['soja', 'Bez soi']];
// Filtry przepisów są zapisane razem z danymi użytkownika, więc zostają po zamknięciu aplikacji i na innych urządzeniach.
const foodPrefs = () => state.foodPrefs || { diet: 'all', free: [] };
const isFav = (id) => (state.foodFav || []).includes(id);
const favBtn = (id) => `<button class="fav ${isFav(id) ? 'on' : ''}" data-action="food-fav" data-id="${id}" aria-pressed="${isFav(id)}" aria-label="Ogień: dodaj do ulubionych">🔥</button>`;
const recipeFits = (r, f) => (!f.fav || isFav(r.id)) && (f.diet === 'all' || (f.diet === 'vegan' ? r.vegan : r.diet === f.diet)) && !f.free.some((a) => r.has.includes(a));

// [id, posiłek, nazwa, dieta, minuty, składniki {id: gramy}, dodatki, kroki]
const RECIPES = [
  ['owsianka', 's', 'Owsianka białkowa z bananem', 'wege', 10, { owsiane: 60, mleko: 200, odzywka: 30, banan: 100, maslOrz: 10 }, 'cynamon',
    ['Płatki zalej mlekiem i gotuj 3–4 minuty, mieszając.', 'Zdejmij z ognia, odczekaj minutę i wmieszaj odżywkę białkową.', 'Dodaj pokrojonego banana, masło orzechowe i cynamon.']],
  ['jajecznica', 's', 'Jajecznica z szynką na chlebie', 'mieso', 10, { jajko: 165, szynka: 60, chleb: 70, pomidor: 150, maslo: 5 }, 'sól, pieprz, szczypiorek',
    ['Na maśle podsmaż pokrojoną szynkę.', 'Wbij jajka, mieszaj na małym ogniu do ścięcia. Dopraw.', 'Podaj z chlebem i pomidorem.']],
  ['skyr-owoce', 's', 'Skyr z owocami i orzechami', 'wege', 5, { skyr: 300, borowki: 120, owsiane: 40, orzechy: 15, miod: 10 }, '',
    ['Skyr przełóż do miski.', 'Dodaj płatki, owoce i posiekane orzechy.', 'Polej miodem.']],
  ['omlet-szpinak', 's', 'Omlet ze szpinakiem i fetą', 'wege', 12, { jajko: 165, szpinak: 80, feta: 40, chleb: 50, oliwa: 5 }, 'pieprz, czosnek',
    ['Na oliwie podduś szpinak z czosnkiem, aż zmięknie.', 'Wlej roztrzepane jajka, smaż pod przykryciem 3–4 minuty.', 'Posyp pokruszoną fetą, złóż na pół. Podaj z chlebem.']],
  ['twarozek', 's', 'Kanapki z twarożkiem i ogórkiem', 'wege', 8, { twarog: 200, skyr: 50, chleb: 105, ogorek: 100 }, 'rzodkiewka, szczypiorek, sól, pieprz',
    ['Twaróg rozgnieć widelcem ze skyrem, dopraw.', 'Dodaj posiekaną rzodkiewkę i szczypiorek.', 'Nałóż na chleb, podaj z ogórkiem.']],
  ['losos-jajko', 's', 'Kanapki z łososiem wędzonym i jajkiem', 'ryba', 12, { lososWedz: 70, jajko: 110, chleb: 70, awokado: 40 }, 'sok z cytryny, pieprz',
    ['Jajka ugotuj na twardo (8–9 minut) i pokrój.', 'Chleb posmaruj rozgniecionym awokado.', 'Ułóż łososia i jajka, skrop cytryną.']],
  ['nocna-owsianka', 's', 'Nocna owsianka z jabłkiem i cynamonem', 'wege', 5, { owsiane: 60, skyr: 200, mleko: 100, jablko: 150, orzechy: 10 }, 'cynamon',
    ['Wieczorem wymieszaj płatki, skyr i mleko w słoiku.', 'Dodaj starte jabłko i cynamon, wstaw do lodówki.', 'Rano posyp orzechami. Jesz na zimno.']],
  ['tortilla-rano', 's', 'Śniadaniowa tortilla z jajkiem i indykiem', 'mieso', 10, { tortilla: 60, jajko: 110, szynka: 60, papryka: 80, serZolty: 20 }, 'sól, pieprz',
    ['Usmaż jajecznicę z pokrojoną papryką.', 'Na tortilli ułóż szynkę, jajka i ser.', 'Zwiń i podgrzej chwilę na suchej patelni z obu stron.']],
  ['tofucznica', 's', 'Tofucznica z pomidorami', 'wege', 12, { tofu: 200, pomidor: 150, cebula: 40, chleb: 70, oliwa: 5 }, 'kurkuma, czarna sól lub zwykła, pieprz',
    ['Na oliwie zeszklij posiekaną cebulę.', 'Dodaj rozkruszone tofu, kurkumę i sól. Smaż 4–5 minut.', 'Wrzuć pokrojone pomidory na ostatnią minutę. Podaj z chlebem.']],
  ['placki-bananowe', 's', 'Placki bananowo-twarogowe', 'wege', 15, { banan: 120, jajko: 110, twarogChudy: 150, owsiane: 40, skyr: 80, oliwa: 5 }, 'cynamon',
    ['Zblenduj banana, jajka, twaróg i płatki na gładkie ciasto.', 'Smaż małe placki na odrobinie tłuszczu, po 2 minuty z każdej strony.', 'Podaj ze skyrem.']],

  ['salatka-bulgur', 'l', 'Sałatka z kurczakiem i kaszą bulgur', 'mieso', 20, { kurczak: 150, bulgur: 60, salata: 60, pomidor: 150, ogorek: 100, oliwa: 10 }, 'sok z cytryny, sól, pieprz, papryka słodka',
    ['Bulgur ugotuj według opakowania.', 'Kurczaka pokrój, dopraw i usmaż na łyżeczce oliwy.', 'Wymieszaj z warzywami, polej resztą oliwy i cytryną.']],
  ['wrap-tunczyk', 'l', 'Wrap z tuńczykiem i kukurydzą', 'ryba', 8, { tortilla: 60, tunczyk: 120, kukurydza: 50, skyr: 50, salata: 40, papryka: 60 }, 'musztarda, pieprz',
    ['Tuńczyka wymieszaj ze skyrem, kukurydzą i łyżeczką musztardy.', 'Na tortilli ułóż sałatę, paprykę i farsz.', 'Zwiń ciasno. Dobrze znosi pudełko.']],
  ['makaron-pesto', 'l', 'Sałatka makaronowa z kurczakiem i pesto', 'mieso', 20, { makaron: 70, kurczak: 130, pomidor: 150, pesto: 15, szpinak: 40 }, 'sól, pieprz',
    ['Makaron ugotuj al dente i przelej zimną wodą.', 'Kurczaka pokrój w kostkę i usmaż.', 'Wymieszaj wszystko z pesto, pomidorami i szpinakiem.']],
  ['ryz-krewetki', 'l', 'Ryż z krewetkami i warzywami', 'ryba', 15, { ryz: 70, krewetki: 180, warzywa: 200, sojowy: 15, oliwa: 8 }, 'czosnek, imbir',
    ['Ryż ugotuj.', 'Na oliwie podsmaż czosnek, dodaj warzywa i smaż 5 minut.', 'Dorzuć krewetki na 2–3 minuty, dolej sos sojowy, wymieszaj z ryżem.']],
  ['miska-tofu', 'l', 'Miska z tofu, ryżem i brokułem', 'wege', 20, { tofuWedz: 180, ryz: 60, brokul: 150, marchew: 80, sojowy: 15, oliwa: 5 }, 'sezam, czosnek',
    ['Ryż ugotuj, brokuł gotuj na parze 4 minuty.', 'Tofu pokrój w kostkę i podsmaż na złoto.', 'Ułóż w misce ze startą marchewką, polej sosem sojowym, posyp sezamem.']],
  ['kanapka-indyk', 'l', 'Duża kanapka z indykiem i hummusem', 'mieso', 5, { chleb: 105, szynka: 100, hummus: 30, salata: 30, pomidor: 100, skyr: 150 }, 'pieprz',
    ['Chleb posmaruj hummusem.', 'Ułóż szynkę, sałatę i pomidora.', 'Skyr zjedz jako deser, same albo z owocem.']],
  ['ciecierzyca-jajko', 'l', 'Sałatka z ciecierzycą, jajkiem i fetą', 'wege', 12, { ciecierzyca: 150, jajko: 110, feta: 40, ogorek: 100, pomidor: 150, oliwa: 5, chleb: 35 }, 'oregano, sok z cytryny',
    ['Jajka ugotuj na twardo.', 'Ciecierzycę przepłucz, warzywa pokrój.', 'Wymieszaj, dodaj fetę, oliwę i cytrynę. Podaj z chlebem.']],
  ['zupa-soczewica', 'l', 'Zupa z czerwonej soczewicy', 'wege', 25, { soczewica: 80, passata: 200, marchew: 80, cebula: 50, oliwa: 8, skyr: 60, chleb: 35 }, 'kumin, papryka wędzona, czosnek, sól',
    ['Na oliwie zeszklij cebulę z marchewką i przyprawami.', 'Dodaj soczewicę, passatę i 400 ml wody. Gotuj 15 minut.', 'Zblenduj albo zostaw w kawałkach. Podaj z kleksem skyru i chlebem.']],
  ['losos-ziemniaki-salatka', 'l', 'Sałatka z łososiem i ziemniakami', 'ryba', 25, { losos: 120, ziemniaki: 250, salata: 60, ogorek: 100, skyr: 50, oliwa: 3 }, 'koperek, musztarda, sól',
    ['Ziemniaki ugotuj w mundurkach i pokrój.', 'Łososia upiecz (12 minut w 200°C) albo usmaż i podziel na kawałki.', 'Wymieszaj z warzywami i sosem ze skyru, musztardy i koperku.']],
  ['kurczak-ryz', 'l', 'Kurczak z ryżem i brokułem (klasyk z pudełka)', 'mieso', 20, { kurczak: 170, ryz: 75, brokul: 200, oliwa: 8 }, 'sól, pieprz, papryka, czosnek granulowany',
    ['Ryż ugotuj.', 'Kurczaka pokrój, dopraw i usmaż na oliwie.', 'Brokuł gotuj na parze 4–5 minut. Zapakuj do pudełka.']],

  ['bolognese', 'o', 'Spaghetti bolognese z chudej wołowiny', 'mieso', 25, { wolowina: 160, makaron: 80, passata: 200, cebula: 50, marchew: 50, oliwa: 5, parmezan: 10 }, 'czosnek, oregano, sól, pieprz',
    ['Na oliwie zeszklij cebulę i startą marchew.', 'Dodaj mięso, smaż do zbrązowienia. Wlej passatę, dopraw i duś 15 minut.', 'Wymieszaj z ugotowanym makaronem, posyp parmezanem.']],
  ['losos-pieczony', 'o', 'Pieczony łosoś z ziemniakami i brokułem', 'ryba', 30, { losos: 150, ziemniaki: 300, brokul: 200, oliwa: 5 }, 'cytryna, koperek, sól, pieprz',
    ['Ziemniaki pokrój, skrop oliwą i piecz 15 minut w 200°C.', 'Dołóż łososia i brokuł, piecz kolejne 12–15 minut.', 'Skrop cytryną, posyp koperkiem.']],
  ['curry-kurczak', 'o', 'Curry z kurczakiem i ryżem', 'mieso', 25, { kurczak: 170, ryz: 75, kokos: 100, papryka: 100, szpinak: 50, cebula: 40 }, 'pasta curry lub curry w proszku, czosnek, imbir',
    ['Ryż ugotuj.', 'Podsmaż cebulę z curry, dodaj pokrojonego kurczaka i paprykę, smaż 5 minut.', 'Wlej mleczko kokosowe, duś 8 minut. Na końcu dodaj szpinak.']],
  ['gulasz-indyk', 'o', 'Gulasz z indyka z kaszą gryczaną', 'mieso', 30, { indyk: 180, gryczana: 70, pieczarki: 150, cebula: 50, passata: 100, oliwa: 8 }, 'papryka słodka, majeranek, sól, pieprz',
    ['Kaszę ugotuj.', 'Na oliwie obsmaż pokrojonego indyka, dodaj cebulę i pieczarki.', 'Wlej passatę i pół szklanki wody, dopraw i duś 15 minut.']],
  ['dorsz-bataty', 'o', 'Dorsz z pieczonymi batatami', 'ryba', 30, { dorsz: 220, bataty: 300, cukinia: 150, oliwa: 12 }, 'papryka wędzona, cytryna, sól, pieprz',
    ['Bataty pokrój w łódeczki, skrop oliwą i piecz 15 minut w 200°C.', 'Dołóż dorsza i cukinię, dopraw.', 'Piecz jeszcze 12–15 minut. Skrop cytryną.']],
  ['poledwiczka', 'o', 'Polędwiczka wieprzowa z ziemniakami i surówką', 'mieso', 30, { poledwiczka: 170, ziemniaki: 300, marchew: 150, jablko: 50, oliwa: 8 }, 'sok z cytryny, sól, pieprz, majeranek',
    ['Ziemniaki ugotuj.', 'Polędwiczkę pokrój w medaliony, dopraw i smaż po 3 minuty z każdej strony.', 'Marchew i jabłko zetrzyj, skrop cytryną i resztą oliwy.']],
  ['chili', 'o', 'Chili con carne z ryżem', 'mieso', 30, { wolowina: 150, fasola: 120, passata: 200, ryz: 60, cebula: 50, papryka: 80, oliwa: 5 }, 'kumin, chili, czosnek, sól',
    ['Ryż ugotuj.', 'Podsmaż cebulę i mięso, dodaj paprykę i przyprawy.', 'Wlej passatę, dodaj fasolę i duś 15 minut.']],
  ['makaron-krewetki', 'o', 'Makaron z krewetkami i czosnkiem', 'ryba', 15, { krewetki: 200, makaron: 80, pomidor: 200, szpinak: 60, oliwa: 12 }, 'czosnek, chili, natka pietruszki',
    ['Makaron ugotuj al dente.', 'Na oliwie podsmaż czosnek z chili, dodaj krewetki na 2–3 minuty.', 'Dorzuć pomidory i szpinak, wymieszaj z makaronem.']],
  ['tofu-stirfry', 'o', 'Tofu z warzywami i makaronem ryżowym', 'wege', 15, { tofu: 220, makaronRyz: 70, warzywa: 250, sojowy: 20, oliwa: 8 }, 'czosnek, imbir, sezam',
    ['Makaron zalej wrzątkiem według opakowania.', 'Tofu pokrój w kostkę i usmaż na złoto, odłóż.', 'Podsmaż warzywa z czosnkiem i imbirem, dodaj tofu, makaron i sos sojowy.']],
  ['dal', 'o', 'Dal z soczewicy z ryżem', 'wege', 25, { soczewica: 90, ryz: 50, kokos: 80, passata: 150, szpinak: 60, cebula: 50, skyr: 100 }, 'curry, kurkuma, czosnek, imbir, sól',
    ['Ryż ugotuj.', 'Zeszklij cebulę z przyprawami, dodaj soczewicę, passatę, mleczko i szklankę wody.', 'Gotuj 15 minut, na końcu dodaj szpinak. Podaj z ryżem i skyrem.']],

  ['salatka-tunczyk', 'k', 'Sałatka z tuńczykiem i jajkiem', 'ryba', 12, { tunczyk: 120, jajko: 110, salata: 80, pomidor: 150, ogorek: 100, oliwa: 8, chleb: 35 }, 'sok z cytryny, pieprz',
    ['Jajka ugotuj na twardo.', 'Warzywa pokrój, dodaj tuńczyka i jajka.', 'Polej oliwą z cytryną. Podaj z chlebem.']],
  ['twarog-warzywa', 'k', 'Twarożek z warzywami i pieczywem', 'wege', 5, { twarog: 200, skyr: 80, pomidor: 150, ogorek: 100, chleb: 70 }, 'szczypiorek, sól, pieprz',
    ['Twaróg wymieszaj ze skyrem i szczypiorkiem.', 'Warzywa pokrój.', 'Podaj z chlebem.']],
  ['salatka-awokado', 'k', 'Sałatka z kurczakiem i awokado', 'mieso', 15, { kurczak: 150, awokado: 60, salata: 80, pomidor: 150, kukurydza: 50, oliwa: 5, chleb: 35 }, 'limonka lub cytryna, sól, pieprz',
    ['Kurczaka dopraw i usmaż, pokrój w paski.', 'Wymieszaj sałatę, pomidory, kukurydzę i awokado.', 'Dodaj kurczaka, skrop oliwą i cytryną.']],
  ['omlet-pieczarki', 'k', 'Omlet z pieczarkami i serem', 'wege', 12, { jajko: 165, pieczarki: 150, serZolty: 25, chleb: 50, pomidor: 100 }, 'sól, pieprz, natka',
    ['Pieczarki pokrój i podsmaż, aż odparują.', 'Wlej roztrzepane jajka, smaż pod przykryciem 3–4 minuty.', 'Posyp serem, złóż. Podaj z chlebem i pomidorem.']],
  ['krewetki-cukinia', 'k', 'Krewetki z cukinią i ryżem', 'ryba', 15, { krewetki: 180, cukinia: 250, ryz: 50, oliwa: 10 }, 'czosnek, cytryna, chili',
    ['Ryż ugotuj.', 'Cukinię pokrój w półplastry i smaż 4 minuty na oliwie z czosnkiem.', 'Dodaj krewetki na 2–3 minuty, skrop cytryną.']],
  ['tortilla-kurczak', 'k', 'Tortilla z kurczakiem i warzywami', 'mieso', 15, { tortilla: 60, kurczak: 130, papryka: 80, salata: 40, skyr: 50, mozzarella: 30 }, 'papryka wędzona, czosnek, sól',
    ['Kurczaka pokrój w paski, dopraw i usmaż z papryką.', 'Tortillę posmaruj skyrem z czosnkiem.', 'Ułóż sałatę, kurczaka i ser, zwiń.']],
  ['szakszuka', 'k', 'Szakszuka z fetą', 'wege', 20, { jajko: 165, passata: 250, papryka: 100, cebula: 50, feta: 30, chleb: 50, oliwa: 5 }, 'kumin, papryka słodka, czosnek',
    ['Na oliwie podsmaż cebulę i paprykę z przyprawami.', 'Wlej passatę, gotuj 5 minut. Zrób wgłębienia i wbij jajka.', 'Przykryj na 5–6 minut. Posyp fetą, podaj z chlebem.']],
  ['dorsz-warzywa', 'k', 'Dorsz z warzywami i kaszą', 'ryba', 20, { dorsz: 200, bulgur: 50, warzywa: 250, oliwa: 10 }, 'cytryna, koperek, sól, pieprz',
    ['Bulgur ugotuj.', 'Warzywa podsmaż na oliwie.', 'Dorsza dopraw i gotuj na parze albo duś pod przykryciem 8 minut na warzywach.']],
  ['salatka-tofu', 'k', 'Sałatka z chrupiącym tofu', 'wege', 15, { tofuWedz: 180, salata: 80, pomidor: 150, ogorek: 100, ciecierzyca: 80, oliwa: 8 }, 'sos sojowy, sezam, sok z cytryny',
    ['Tofu pokrój w kostkę i usmaż na złoto na połowie oliwy.', 'Wymieszaj warzywa z ciecierzycą.', 'Dodaj tofu, polej resztą oliwy z cytryną, posyp sezamem.']],
  ['miska-wiejski', 'k', 'Miska z serkiem wiejskim i jajkiem', 'wege', 10, { wiejski: 200, jajko: 110, pomidor: 150, ogorek: 100, chleb: 70, awokado: 40 }, 'szczypiorek, sól, pieprz',
    ['Jajka ugotuj na miękko lub twardo.', 'Do miski przełóż serek, dodaj pokrojone warzywa i awokado.', 'Połóż jajka, posyp szczypiorkiem. Podaj z chlebem.']],
].map(([id, meal, name, diet, min, ing, extra, steps]) => ({ id, meal, name, diet, min, ing, extra, steps }));

/* ---------- Liczenie ---------- */
const ACT = [[1.3, 'Siedząca praca, mało ruchu'], [1.45, 'Siedząca praca + 3 treningi w tygodniu'], [1.6, 'Praca na nogach albo 4–5 treningów'], [1.75, 'Praca fizyczna + treningi']];
const GOALS = [['cut', 'Redukcja', -0.15], ['keep', 'Utrzymanie', 0], ['bulk', 'Masa', 0.1]];
// Wzór Mifflina-St Jeora, potem współczynnik aktywności i cel.
function foodTargets(f) {
  if (!f || !(f.w > 0 && f.h > 0 && f.age > 0)) return null;
  const bmr = 10 * f.w + 6.25 * f.h - 5 * f.age + (f.sex === 'k' ? -161 : 5);
  const tdee = bmr * (ACT[f.act] || ACT[1])[0];
  const goal = GOALS.find((g) => g[0] === f.goal) || GOALS[1];
  const kcal = Math.max(f.sex === 'k' ? 1300 : 1600, Math.round(tdee * (1 + goal[2]) / 10) * 10);
  const p = Math.round(f.w * (f.goal === 'cut' ? 2.2 : 2)); // g białka na kg masy ciała
  const fat = Math.max(Math.round(f.w * 0.9), Math.round(kcal * 0.2 / 9));
  const c = Math.max(0, Math.round((kcal - p * 4 - fat * 9) / 4));
  return { bmr: Math.round(bmr), tdee: Math.round(tdee / 10) * 10, kcal, p, f: fat, c };
}
function macros(ing) {
  const t = { kcal: 0, p: 0, c: 0, f: 0 };
  for (const [id, g] of Object.entries(ing)) { const x = FOOD[id]; t.kcal += x[1] * g / 100; t.p += x[2] * g / 100; t.c += x[3] * g / 100; t.f += x[4] * g / 100; }
  return t;
}
const roundAmount = (id, g) => {
  const unit = FOOD[id][6];
  if (unit) return Math.max(1, Math.round(g / unit[0])) * unit[0];
  return g < 25 ? Math.max(1, Math.round(g)) : Math.max(5, Math.round(g / 5) * 5);
};
// Porcja pod cel: źródła białka skalują się do białka posiłku, reszta (poza warzywami) do kalorii.
function scaleRecipe(r, t) {
  if (!t) return { ing: r.ing, scaled: false };
  const share = MEALS.find((m) => m[0] === r.meal)[2];
  const K = t.kcal * share, P = t.p * share;
  const part = (grp) => Object.fromEntries(Object.entries(r.ing).filter(([id]) => (FOOD[id][5] || '') === grp));
  const mp = macros(part('p')), mr = macros(part('')), mw = macros(part('w'));
  const clamp = (v) => Math.min(3, Math.max(0.35, v));
  // x – mnożnik źródeł białka, y – mnożnik reszty; układ dwóch równań (kalorie i białko)
  const det = mp.kcal * mr.p - mr.kcal * mp.p;
  let x = 1, y = 1;
  if (mp.kcal > 0 && mr.kcal > 0 && Math.abs(det) > 1) {
    x = clamp(((K - mw.kcal) * mr.p - mr.kcal * (P - mw.p)) / det);
    y = clamp((K - mw.kcal - x * mp.kcal) / mr.kcal);
    x = clamp((K - mw.kcal - y * mr.kcal) / mp.kcal);
    // gdy reszta nie mieści się w widełkach, nie dobijaj kalorii samym białkiem (najwyżej 30% ponad cel)
    x = clamp(Math.min(x, (1.3 * P - mw.p - y * mr.p) / mp.p));
  } else { x = y = clamp(K / (mp.kcal + mr.kcal + mw.kcal)); }
  const ing = {};
  for (const [id, g] of Object.entries(r.ing)) { const grp = FOOD[id][5] || ''; ing[id] = roundAmount(id, g * (grp === 'p' ? x : grp === 'w' ? 1 : y)); }
  return { ing, scaled: true, target: { kcal: K, p: P } };
}
function amountLabel(id, g) {
  const unit = FOOD[id][6];
  if (!unit) return `${g} g`;
  const n = Math.round(g / unit[0]);
  return `${n} ${n === 1 ? unit[1] : n < 5 ? unit[2] : unit[3]} (${g} g)`;
}

/* ---------- Widoki ---------- */
const videoSlot = (title, n) => `<video class="learn-video" controls playsinline preload="none" poster="video/podstawy-${n}.jpg" src="video/podstawy-${n}.mp4" aria-label="Film: ${title}"></video>`;
const LEARN = [
  ['Jak rosną mięśnie', 'Jak rosną mięśnie – w pół minuty',
    ['Mięsień rośnie, gdy dostaje trzy sygnały naraz: <b>bodziec</b> (ciężki trening, trochę cięższy niż ostatnio), <b>budulec</b> (białko) i <b>energię</b> (wystarczająco kalorii).',
      'Na treningu niczego nie budujesz. Tam tylko dajesz sygnał. Budowa dzieje się potem, przez kolejne 24–48 godzin, głównie gdy śpisz.',
      'Dlatego bez jedzenia i snu nawet najlepszy plan stoi w miejscu. A z dobrym jedzeniem rośnie się nawet na bardzo prostym.']],
  ['Kalorie: ile jeść', 'Kalorie bez liczenia do końca życia',
    ['Twoje ciało spala codziennie określoną ilość energii. Jesz więcej, to waga rośnie. Jesz mniej, to spada. To się nie zmienia niezależnie od diety.',
      '<b>Chcesz budować masę:</b> jedz około 10% ponad zapotrzebowanie. Więcej nie przyspiesza mięśni, tylko dokłada tłuszczu.',
      '<b>Chcesz schudnąć:</b> jedz około 15% poniżej. Przy wysokim białku i treningu siłowym tracisz tłuszcz, a mięśnie zostają.',
      'Początkujący często mogą robić jedno i drugie naraz: jeść w okolicach zera i przy dobrym białku jednocześnie tracić tłuszcz i budować mięśnie.']],
  ['Białko: budulec', 'Ile białka naprawdę potrzebujesz',
    ['Cel to około <b>2 g białka na kilogram masy ciała</b> dziennie (przy redukcji trochę więcej, około 2,2 g). Dla osoby ważącej 80 kg to 160 g.',
      'Rozłóż to na 3–4 posiłki po 30–45 g. W praktyce w każdym posiłku ma być porządna porcja: mięso, ryba, jajka, nabiał, tofu albo strączki.',
      'Dla orientacji: 150 g piersi z kurczaka to około 35 g białka, 3 jajka to 21 g, kubek skyru (300 g) to 33 g, kostka tofu (180 g) to około 27 g.',
      'Odżywka białkowa jest po prostu wygodnym jedzeniem. Nie jest konieczna, jeśli dobijasz do celu zwykłymi posiłkami.']],
  ['Węglowodany: paliwo', 'Węglowodany to nie wróg',
    ['Węglowodany to paliwo do treningu. Ryż, makaron, kasze, ziemniaki, pieczywo, owoce. Dzięki nim masz siłę dołożyć ciężar.',
      'Ile? To, co zostaje z kalorii po odliczeniu białka i tłuszczu. Zwykle wychodzi 3–5 g na kilogram masy ciała, czyli mniej więcej połowa talerza energii.',
      'Najwięcej warto ich zjeść w posiłkach przed treningiem i po nim. Poza tym pora ma małe znaczenie. Liczy się suma z całego dnia.']],
  ['Tłuszcze: nie schodź za nisko', 'Po co Ci tłuszcz',
    ['Tłuszcz jest potrzebny do produkcji hormonów, w tym testosteronu. Nie schodź poniżej około <b>0,8–1 g na kilogram masy ciała</b>.',
      'Dobre źródła: oliwa, orzechy, awokado, tłuste ryby, jajka. Tłuszcz ma ponad dwa razy więcej kalorii niż białko i węglowodany, więc łatwo z nim przesadzić.']],
  ['Talerz w praktyce', 'Jak złożyć posiłek bez wagi',
    ['<b>Dłoń białka</b> (mięso, ryba, tofu, jajka, twaróg), <b>garść lub dwie węglowodanów</b> (ryż, kasza, ziemniaki, chleb), <b>pół talerza warzyw</b> i <b>kciuk tłuszczu</b> (oliwa, orzechy).',
      'Cztery takie posiłki dziennie załatwiają sprawę. Przepisy w zakładce obok są ułożone dokładnie według tego schematu.',
      'Pij wodę, śpij 7–8 godzin i nie szukaj idealnej diety. Dobra dieta, której się trzymasz, wygrywa z idealną, którą rzucasz po dwóch tygodniach.']],
];
function foodLearn() {
  return LEARN.map(([title, video, paras], i) => `<details class="card learn"${i === 0 ? ' open' : ''}><summary>${title}</summary>${videoSlot(video, i + 1)}${paras.map((p) => `<p>${p}</p>`).join('')}</details>`).join('')
    + '<p class="muted small" style="margin:4px 4px 14px">To ogólne zasady dla zdrowych dorosłych. Przy chorobach, w ciąży albo poniżej 18 lat ustal dietę z lekarzem lub dietetykiem.</p>';
}
const macroRow = (m) => `<div class="macros"><span><b>${Math.round(m.kcal)}</b> kcal</span><span><b>${Math.round(m.p)} g</b> białka</span><span><b>${Math.round(m.c)} g</b> węgl.</span><span><b>${Math.round(m.f)} g</b> tłuszczu</span></div>`;
const foodImg = (r) => `<div class="food-img" data-diet="${r.diet}"><img src="img/food/${r.id}.jpg" alt="" loading="lazy" onerror="this.remove()"></div>`;
function foodRecipes() {
  const t = foodTargets(state.food);
  const f = foodPrefs();
  const x = '<button class="card-x" data-action="food-info-x" aria-label="Zamknij informację">✕</button>';
  const head = f.infoOff ? '' : t
    ? `<div class="card tint closable" data-color="orange">${x}<p class="eyebrow" style="color:var(--acc)">Policzone pod Ciebie</p><p style="margin-top:6px">Twój dzień: <b>${t.kcal} kcal</b> i <b>${t.p} g białka</b>. Wybierz po jednym przepisie z każdego rzędu. Gramatury są już przeliczone.</p></div>`
    : `<div class="card tint closable" data-color="orange">${x}<p>Przepisy pokazują porcje standardowe. Policz swoje zapotrzebowanie, a gramatury dopasują się do Ciebie.</p><button class="btn" style="margin-top:12px" data-action="food-tab" data-t="calc">Policz zapotrzebowanie</button></div>`;
  const row = ([k, name, share]) => {
    const list = RECIPES.filter((r) => r.meal === k && recipeFits(r, f));
    const goal = t ? `około ${Math.round(t.kcal * share / 10) * 10} kcal · ${Math.round(t.p * share)} g białka` : `${list.length} przepisów`;
    return `<section class="mealrow"><div class="row spread mealhead"><h2>${name}</h2><span class="eyebrow">${goal}</span></div>
      <div class="slider" tabindex="0" role="group" aria-label="${name}: przepisy, przewiń w bok">${list.map((r) => { const m = macros(scaleRecipe(r, t).ing); return `<div class="rwrap"><button class="recipe" data-action="recipe" data-id="${r.id}">${foodImg(r)}<span class="recipe-body"><b>${r.name}</b><small>${r.min} min · ${Math.round(m.kcal)} kcal · ${Math.round(m.p)} g białka</small></span></button>${favBtn(r.id)}</div>`; }).join('') || `<p class="muted" style="padding:12px 4px">${f.fav ? 'Brak ulubionych w tym rzędzie. Oznacz danie ogniem 🔥, żeby je tu zobaczyć.' : 'Brak przepisów przy tych filtrach. Wyłącz któryś z nich.'}</p>`}</div></section>`;
  };
  return `${head}
    <div class="dietchips" role="group" aria-label="Filtry przepisów"><button data-action="food-favs" aria-pressed="${!!f.fav}" class="${f.fav ? 'on' : ''}">🔥 Ulubione${(state.foodFav || []).length ? ' · ' + state.foodFav.length : ''}</button><i></i>${DIETS.map(([k, n]) => `<button data-action="food-diet" data-t="${k}" aria-pressed="${f.diet === k}" class="${f.diet === k ? 'on' : ''}">${n}</button>`).join('')}<i></i>${FREE.map(([k, n]) => `<button data-action="food-free" data-t="${k}" aria-pressed="${f.free.includes(k)}" class="${f.free.includes(k) ? 'on' : ''}">${n}</button>`).join('')}</div>
    ${MEALS.map(row).join('')}`;
}
// Wartości jednego składnika dla jego gramatury w tym przepisie.
const ingMacro = (id, g) => { const x = FOOD[id], v = (i) => Math.round(x[i] * g / 100); return `${v(1)} kcal · białko ${v(2)} g · węgl. ${v(3)} g · tłuszcz ${v(4)} g`; };
function foodRecipe(r) {
  const t = foodTargets(state.food);
  const s = scaleRecipe(r, t), m = macros(s.ing);
  return `<div class="rmodal-head"><h2 id="rmodal-title">${r.name}</h2><span class="row" style="gap:8px">${favBtn(r.id)}<button class="icon-btn" data-action="recipe-close" aria-label="Zamknij przepis">✕</button></span></div>
    ${foodImg(r)}
    <div class="card"><p class="eyebrow">${MEALS.find((x) => x[0] === r.meal)[1]} · ${r.min} min · ${r.diet === 'mieso' ? 'mięso' : r.diet === 'ryba' ? 'ryba' : r.vegan ? 'wegańskie' : 'wege'}${FREE.filter(([k]) => k === 'gluten' || k === 'nabial').filter(([k]) => !r.has.includes(k)).map(([, n]) => ' · ' + n.toLowerCase()).join('')} · ${s.scaled ? 'porcja policzona pod Ciebie' : 'porcja standardowa'}</p>${macroRow(m)}
      ${s.scaled ? `<p class="muted small" style="margin-top:8px">Cel na ten posiłek: ${Math.round(s.target.kcal)} kcal i ${Math.round(s.target.p)} g białka.${m.p < s.target.p * 0.9 ? ` Do celu brakuje około ${Math.round(s.target.p - m.p)} g białka. Dołóż trochę więcej głównego źródła białka z tego przepisu.` : ''}</p>` : '<button class="btn ghost" style="margin-top:12px;width:100%" data-action="food-tab" data-t="calc">Dopasuj porcję do siebie</button>'}</div>
    <div class="card"><h2 style="font-size:18px;color:var(--text)">Składniki</h2>
      <ul class="ingredients">${Object.entries(s.ing).map(([id, g]) => `<li><span>${FOOD[id][0]}<small>${ingMacro(id, g)}</small></span><b>${amountLabel(id, g)}</b></li>`).join('')}</ul>
      ${r.extra ? `<p class="muted small" style="margin-top:10px">Do smaku: ${r.extra}.</p>` : ''}</div>
    <div class="card"><h2 style="font-size:18px;color:var(--text)">Przygotowanie</h2><ol class="steps">${r.steps.map((x) => `<li>${x}</li>`).join('')}</ol></div>
    <p class="muted small" style="margin:0 4px 14px">Wartości odżywcze są orientacyjne i zależą od konkretnych produktów. Kasze, ryż i makaron ważone na sucho, mięso i ryby na surowo.</p>`;
}
// Start kalkulatora z odpowiedzi z ankiety (płeć i cel).
const foodDefaults = () => { const p = state.profile || {}; return { sex: p.sex || 'm', act: 1, goal: p.goal === 'cut' ? 'cut' : p.goal === 'build' ? 'bulk' : 'keep' }; };
function foodCalc() {
  const f = state.food || foodDefaults();
  const t = foodTargets(f);
  const num = (id, label, v, unit, min, max) => `<label class="field"><span>${label}</span><span class="field-in"><input class="set-input" id="fc-${id}" type="number" inputmode="decimal" min="${min}" max="${max}" value="${v || ''}" placeholder="–"><em>${unit}</em></span></label>`;
  const result = t ? `<div class="card tint" data-color="green"><p class="eyebrow" style="color:var(--acc)">Twój cel dzienny</p>
      <p class="kcal-big">${t.kcal} <small>kcal</small></p>${macroRow(t)}
      <p class="muted small" style="margin-top:10px">Spalasz około ${t.tdee} kcal dziennie (w spoczynku ${t.bmr}). ${f.goal === 'bulk' ? 'Dodałem 10% na budowę masy.' : f.goal === 'cut' ? 'Odjąłem 15% na redukcję.' : 'To poziom utrzymania wagi.'}</p>
      <table class="mealplan"><tr><th>Posiłek</th><th>kcal</th><th>białko</th></tr>${MEALS.map(([, n, sh]) => `<tr><td>${n}</td><td>${Math.round(t.kcal * sh / 10) * 10}</td><td>${Math.round(t.p * sh)} g</td></tr>`).join('')}</table>
      <button class="btn" style="margin-top:14px;width:100%" data-action="food-tab" data-t="recipes">Zobacz przepisy pod ten cel</button></div>` : '';
  return `<div class="card stack"><h2 style="font-size:18px;color:var(--text)">Twoje dane</h2>
      <div class="seg">${[['m', 'Mężczyzna'], ['k', 'Kobieta']].map(([k, n]) => `<button data-action="fc-set" data-k="sex" data-v="${k}" class="${f.sex === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="fields">${num('age', 'Wiek', f.age, 'lat', 16, 90)}${num('h', 'Wzrost', f.h, 'cm', 130, 230)}${num('w', 'Waga', f.w, 'kg', 35, 250)}</div>
      <p class="eyebrow">Aktywność</p>
      <div class="stack" style="gap:8px">${ACT.map(([, n], i) => `<button class="opt ${(+f.act || 0) === i ? 'on' : ''}" data-action="fc-set" data-k="act" data-v="${i}">${n}</button>`).join('')}</div>
      <p class="eyebrow">Cel</p>
      <div class="seg">${GOALS.map(([k, n]) => `<button data-action="fc-set" data-k="goal" data-v="${k}" class="${f.goal === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <button class="btn" data-action="fc-save">Policz</button></div>
    ${result}
    <p class="muted small" style="margin:0 4px 14px">Wynik to szacunek ze wzoru Mifflina-St Jeora. Obserwuj wagę przez 2–3 tygodnie: jeśli nie zmienia się zgodnie z celem, dodaj albo odejmij 100–200 kcal.</p>`;
}
function viewFood() {
  const tab = ui.foodTab || 'learn';
  return `<div class="top"><div class="hello"><p>${esc(USER)}</p><h1>Jedzenie</h1></div><button class="icon-btn" data-action="settings" aria-label="Ustawienia">⚙</button></div>
    <div class="seg subtabs" role="tablist">${[['learn', 'Podstawy'], ['recipes', 'Przepisy'], ['calc', 'Kalkulator']].map(([k, n]) => `<button role="tab" aria-selected="${tab === k}" data-action="food-tab" data-t="${k}" class="${tab === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    ${tab === 'recipes' ? foodRecipes() : tab === 'calc' ? foodCalc() : foodLearn()}`;
}
function readCalc() {
  const f = { ...(state.food || foodDefaults()) };
  for (const k of ['age', 'h', 'w']) { const el = document.getElementById('fc-' + k); if (el) f[k] = parseFloat(String(el.value).replace(',', '.')) || 0; }
  return f;
}
function closeRecipe() { const m = document.getElementById('rmodal'); if (m) m.remove(); document.body.classList.remove('rmodal-open'); if (ui.recipeFrom && ui.recipeFrom.isConnected) ui.recipeFrom.focus({ preventScroll: true }); ui.recipeFrom = null; }
// Przepis otwiera się w oknie nad listą, bez przerysowania widoku, więc rzędy zostają tam, gdzie były przewinięte.
function openRecipe(id, from) {
  const r = RECIPES.find((x) => x.id === id); if (!r) return;
  closeRecipe(); ui.recipeFrom = from || null;
  const m = document.createElement('div'); m.id = 'rmodal'; m.className = 'rmodal';
  m.innerHTML = `<div class="rmodal-panel" role="dialog" aria-modal="true" aria-labelledby="rmodal-title" tabindex="-1">${foodRecipe(r)}</div>`;
  m.addEventListener('click', (e) => { if (e.target === m) closeRecipe(); });
  m.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeRecipe(); });
  document.body.appendChild(m); document.body.classList.add('rmodal-open');
  m.firstChild.focus({ preventScroll: true });
}
// Pasek filtrów przewija się w bok: po przerysowaniu wraca w to samo miejsce.
const keepChips = () => { const el = document.querySelector('.dietchips'), x = el ? el.scrollLeft : 0; return () => { const n = document.querySelector('.dietchips'); if (n) n.scrollLeft = x; }; };
const keepRows = () => { const xs = [...document.querySelectorAll('.slider')].map((s) => s.scrollLeft); return () => document.querySelectorAll('.slider').forEach((s, i) => { s.scrollLeft = xs[i] || 0; }); };
const FOOD_ACTIONS = {
  'food-tab'(el) { closeRecipe(); ui.foodTab = el.dataset.t; render(); window.scrollTo(0, 0); },
  'food-diet'(el) { const x = keepChips(); state.foodPrefs = { ...foodPrefs(), diet: el.dataset.t }; save(); render(); x(); },
  'food-free'(el) { const x = keepChips(); const f = foodPrefs(), k = el.dataset.t; state.foodPrefs = { ...f, free: f.free.includes(k) ? f.free.filter((a) => a !== k) : [...f.free, k] }; save(); render(); x(); },
  'food-favs'() { const x = keepChips(); const f = foodPrefs(); state.foodPrefs = { ...f, fav: !f.fav }; save(); render(); x(); },
  'food-fav'(el) {
    const id = el.dataset.id, on = !isFav(id), keep = keepRows();
    state.foodFav = on ? [...(state.foodFav || []), id] : state.foodFav.filter((x) => x !== id); save();
    const x = keepChips(); render(); x(); keep(); // lista się przerysowuje, rzędy wracają na swoje miejsce
    const m = document.querySelector('#rmodal .fav'); if (m) { m.classList.toggle('on', on); m.setAttribute('aria-pressed', on); }
    toast(on ? 'Dodane do ulubionych 🔥' : 'Usunięte z ulubionych');
  },
  'food-info-x'() { state.foodPrefs = { ...foodPrefs(), infoOff: true }; save(); render(); toast(foodTargets(state.food) ? 'Ukryte. Cel zmienisz w zakładce Kalkulator.' : 'Ukryte. Zapotrzebowanie policzysz w zakładce Kalkulator.'); },
  recipe(el) { openRecipe(el.dataset.id, el); },
  'recipe-close'() { closeRecipe(); },
  'fc-set'(el) { const f = readCalc(); f[el.dataset.k] = el.dataset.k === 'act' ? +el.dataset.v : el.dataset.v; state.food = f; save(); render(); },
  'fc-save'() {
    const f = readCalc();
    if (!(f.age >= 16 && f.age <= 90)) return toast('Podaj wiek (16–90 lat)');
    if (!(f.h >= 130 && f.h <= 230)) return toast('Podaj wzrost w centymetrach');
    if (!(f.w >= 35 && f.w <= 250)) return toast('Podaj wagę w kilogramach');
    state.food = f; save(); render(); toast('Policzone. Przepisy są już dopasowane.');
  },
};
