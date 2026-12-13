import type { services } from './services';

type Guide = {
  heading: string;
  cases: [string, string][];
  cost: string;
  timing: string;
  questions: [string, string][];
};

type Slug = typeof services[number]['slug'];
export const guides: Record<Slug, Record<'ru' | 'sr', Guide>> = {
  farbanje: {
    ru: {
      heading: 'Какую часть кузова нужно красить?',
      cases: [
        ['Локальная покраска', 'Для небольшого скола или царапины смотрим, где заканчивается повреждение. На углу детали порой можно ограничиться небольшим участком. В центре двери сложнее сделать границу цвета незаметной.'],
        ['Покраска одной детали', 'Если царапина тянется через всю дверь или на капоте много сколов, обсуждаем окраску детали целиком. На крыле дополнительно проверяем форму арки. Вмятину нужно выправить до покраски.'],
        ['Покраска всего автомобиля', 'Если покрытие повреждено на нескольких сторонах кузова, осматриваем каждую панель. Вместе решаем, какие элементы красить и нужно ли включать в работу проёмы и внутренние кромки.'],
      ],
      cost: 'Цена покраски одного элемента зависит от состояния поверхности. Например, для двух одинаковых дверей смета будет разной, если на одной только царапина, а на второй есть вмятина и ржавчина под старой краской. Отдельно учитываем снятие ручек и молдингов, подбор оттенка и переход на соседнюю деталь.',
      timing: 'Ориентир для покраски автомобиля — от нескольких дней до недели. Количество деталей, рихтовка и состояние прежнего покрытия влияют на срок. Дату выдачи уточняем после осмотра.',
      questions: [
        ['Зачем показывать соседнюю дверь, если повреждено крыло?', 'Сравниваем цвет крыла с дверью при разном освещении. Если разница заметна у стыка, обсудим плавный переход оттенка на соседнюю панель до начала работ.'],
        ['Можно ли обойтись полировкой?', 'Если след поверхностный и цвет под ним сохранился, сначала оценим состояние лака. Там, где уже виден грунт, полировка цвет не вернёт.'],
        ['Как оценить покраску нового капота?', 'Пришлите фото капота с обеих сторон и уточните, установлен ли он. Важно понять, в каком состоянии покрытие и нужно ли окрашивать внутреннюю сторону.'],
      ],
    },
    sr: {
      heading: 'Koliki deo automobila treba ofarbati?',
      cases: [
        ['Lokalno farbanje', 'Kod manje ogrebotine važno je gde se nalazi. Na uglu dela ponekad možemo da obradimo samo oštećeno mesto. Na sredini vrata teže je uklopiti nijansu tako da se prelaz ne vidi.'],
        ['Farbanje po elementu', 'Ako se ogrebotina proteže preko celih vrata ili na haubi ima mnogo tragova od kamenčića, razmatramo farbanje celog dela. Kod blatobrana proveravamo i oblik luka iznad točka. Udubljenja prvo ispravljamo.'],
        ['Farbanje celog vozila', 'Kada su oštećenja na više strana automobila, pregledamo svaki deo karoserije. Dogovaramo koje površine farbamo i da li u cenu ulaze otvori vrata i unutrašnje ivice.'],
      ],
      cost: 'Cena farbanja po elementu zavisi od pripreme. Na jednim vratima je možda samo ogrebotina, dok na drugim treba ispraviti lim i ukloniti koroziju ispod stare boje. U procenu ulaze i skidanje kvaka i lajsni, mešanje boje i eventualni prelaz na susedni deo.',
      timing: 'Farbanje automobila obično traje od nekoliko dana do nedelju dana. Rok zavisi od broja delova, limarskih radova i stanja starog premaza. Termin preuzimanja dogovaramo posle pregleda.',
      questions: [
        ['Zašto vam treba slika vrata ako je oštećen blatobran?', 'Upoređujemo nijanse na vratima i blatobranu pri različitom osvetljenju. Ako se boja razlikuje uz spoj, pre početka radova dogovaramo da li treba napraviti prelaz na susedni deo.'],
        ['Kada je dovoljno poliranje?', 'Ako je trag površan i boja ispod njega očuvana, prvo proveravamo lak. Na mestu gde se već vidi podloga, poliranje ne može da vrati boju.'],
        ['Kako da dobijem procenu za farbanje nove haube?', 'Pošaljite fotografije obe strane haube i napišite da li je već montirana. Važno je da vidimo stanje premaza i da znamo da li želite da ofarbamo i unutrašnju stranu.'],
      ],
    },
  },
  limarija: {
    ru: {
      heading: 'Что проверяем после удара',
      cases: [
        ['Вмятина на двери', 'Смотрим, попал ли удар на ребро жёсткости или на гладкую часть двери. Если дверь цепляет порог или закрывается иначе, сообщите об этом мастеру.'],
        ['Замятое крыло', 'Сравниваем форму арки с другой стороной автомобиля. Проверяем кромку, стык с бампером и зазор у двери. Даже небольшая вмятина у края может изменить положение соседних деталей.'],
        ['Повреждение после ДТП', 'Если удар пришёлся на несколько деталей, сначала осматриваем места их соединения. Определяем, что можно выправить, где нужна замена и какие поверхности придётся красить.'],
      ],
      cost: 'На стоимость рихтовки влияют глубина вмятины, наличие складки и доступ к металлу с обратной стороны. Две вмятины одинакового размера могут потребовать разного объёма разборки. До начала работ обсуждаем отдельно ремонт металла и восстановление покрытия.',
      timing: 'Срок зависит от разборки, подгонки деталей и необходимости покраски. Если нужна замена, на дату выдачи влияет и наличие детали.',
      questions: [
        ['Можно ли сохранить родную краску?', 'Проверим, есть ли трещины в лаке и насколько растянут металл. Только после осмотра сможем сказать, потребуется ли окраска после выправления.'],
        ['Как понять, стоит ли менять дверь?', 'Помимо наружной панели осматриваем кромки и места крепления. Если восстановить форму сложно, сравним объём ремонта с установкой и покраской другой двери.'],
        ['Что делать, если повреждены и крыло, и бампер?', 'Снимите обе детали в одном кадре и отдельно их стык. Это поможет отличить деформацию крыла от смещения пластикового бампера и оценить обе работы вместе.'],
      ],
    },
    sr: {
      heading: 'Šta auto-limar proverava posle udarca?',
      cases: [
        ['Udubljenje na vratima', 'Gledamo da li je udarac zahvatio pregib lima ili ravnu površinu vrata. Recite nam ako vrata zapinju za prag ili se drugačije zatvaraju.'],
        ['Oštećen blatobran', 'Upoređujemo oblik luka iznad točka sa suprotnom stranom vozila. Proveravamo ivicu, spoj sa branikom i zazor do vrata. I malo udubljenje uz ivicu može da pomeri susedni deo.'],
        ['Popravka posle sudara', 'Ako je oštećeno više delova, najpre pregledamo spojeve. Procenjujemo šta možemo da ispravimo, šta treba zameniti i koje površine treba pripremiti za farbanje.'],
      ],
      cost: 'Na cenu ispravljanja lima utiču dubina udubljenja, položaj pregiba i pristup sa unutrašnje strane. Za dva udubljenja iste veličine ponekad moramo da skinemo različit broj delova. Pre početka posebno dogovaramo limarske i lakirerske radove.',
      timing: 'Rok zavisi od rasklapanja, uklapanja delova i potrebe za farbanjem. Ako je potrebna zamena, na termin preuzimanja utiče i dostupnost dela.',
      questions: [
        ['Može li da se sačuva fabrička boja?', 'Proveravamo da li je lak napukao i koliko se lim istegao. Tek posle pregleda možemo da kažemo da li će nakon ispravljanja biti potrebno farbanje.'],
        ['Da li se više isplati popravka ili zamena vrata?', 'Pored spoljnog lima pregledamo ivice i mesta pričvršćivanja. Ako je teško vratiti prvobitni oblik, uporedićemo trošak popravke sa ugradnjom i farbanjem drugih vrata.'],
        ['Šta ako su oštećeni i blatobran i branik?', 'Slikajte ih zajedno, a zatim izbliza snimite spoj. Tako lakše procenjujemo da li je lim deformisan, da li se plastični branik pomerio i šta treba popraviti.'],
      ],
    },
  },
  'popravka-branika': {
    ru: {
      heading: 'Что случилось с бампером?',
      cases: [
        ['Потёртость при парковке', 'На углу бампера может остаться чужая краска. Сначала проверяем, сохранился ли под следом лак. Иногда достаточно полировки. Если виден пластик, потребуется подготовка и окраска.'],
        ['Трещина в пластике', 'Проверяем, доходит ли трещина до края бампера или отверстия под датчик. По возможности осматриваем обратную сторону и оцениваем, можно ли восстановить форму детали.'],
        ['Угол отошёл от крыла', 'Даже при целой краске могут пострадать крепления. Проверяем направляющие, край крыла и положение бампера относительно фары. Сначала восстанавливаем посадку детали.'],
      ],
      cost: 'Цена покраски бампера зависит от площади повреждения и состояния покрытия. Если пластик треснул, отдельно оцениваем ремонт. На стоимость также влияют снятие бампера, решёток, накладок и датчиков парковки.',
      timing: 'Чтобы назвать срок, нужно понять, хватит ли обработки поверхности или потребуется снимать бампер, восстанавливать крепления и примерять его до окраски.',
      questions: [
        ['Из-за одной царапины придётся красить весь бампер?', 'Не всегда. Для небольшой царапины у края проверим возможность локальной покраски. Если повреждения распределены по всей ширине, обсудим окраску бампера целиком.'],
        ['Когда лучше заменить бампер?', 'Если не хватает фрагментов пластика или повреждено несколько креплений, сравним стоимость ремонта с заменой. В обоих вариантах учтём примерку и покраску.'],
        ['Нужно ли снимать бампер для оценки?', 'Для первого обращения оставьте его на машине. По общему виду передней или задней части кузова мастеру проще увидеть перекос. Необходимость снятия определим при осмотре.'],
      ],
    },
    sr: {
      heading: 'Kako je branik oštećen?',
      cases: [
        ['Ogrebotina sa parkinga', 'Na uglu branika ponekad ostane boja drugog vozila. Proveravamo stanje laka ispod traga. Nekad je dovoljno poliranje. Ako se vidi plastika, potrebni su priprema i farbanje.'],
        ['Pukotina na plastici', 'Gledamo da li pukotina ide do ivice branika ili do otvora za senzor. Kada je moguće, pregledamo i unutrašnju stranu da bismo procenili da li možemo da vratimo prvobitni oblik.'],
        ['Branik se odvojio od blatobrana', 'Nosači mogu da budu oštećeni i kada je boja cela. Proveravamo vođice, ivicu blatobrana i položaj branika u odnosu na far. Prvo rešavamo kako branik naleže.'],
      ],
      cost: 'Cena farbanja branika zavisi od veličine oštećenja i stanja premaza. Ako je plastika pukla, posebno procenjujemo popravku. Na cenu utiče i skidanje branika, maski, lajsni i parking senzora.',
      timing: 'Za procenu roka prvo treba utvrditi da li je dovoljna obrada površine ili moramo da skinemo branik, popravimo nosače i proverimo kako naleže pre farbanja.',
      questions: [
        ['Da li zbog jedne ogrebotine mora da se farba ceo branik?', 'Ne mora uvek. Za malu ogrebotinu uz ivicu proverićemo da li je moguće lokalno farbanje. Ako su oštećenja duž celog branika, razmotrićemo farbanje celog dela.'],
        ['Kada se više isplati zamena branika?', 'Ako nedostaju komadi plastike ili je oštećeno više nosača, uporedićemo cenu popravke i zamene. U oba slučaja računamo uklapanje i farbanje.'],
        ['Da li treba da skinem branik pre procene?', 'Za prvu procenu ostavite ga na vozilu. Na fotografiji celog prednjeg ili zadnjeg dela bolje se vidi da li se branik pomerio. U radionici ćemo proceniti da li je potrebno skidanje.'],
      ],
    },
  },
  poliranje: {
    ru: {
      heading: 'Какие следы можно убрать полировкой?',
      cases: [
        ['Мелкие круговые риски', 'Если под фонарём вокруг отражения видна паутинка, осматриваем лак под разными углами. Проверяем, на одной ли детали остались следы или они есть по всему кузову.'],
        ['Матовый участок', 'Сравниваем блеск с соседними панелями. Если лак отслаивается, полировка не восстановит покрытие.'],
        ['Глубокая царапина', 'Когда под краской видно грунт или металл, обсуждаем восстановление цвета. Остальные мелкие следы на этой же детали оцениваем отдельно.'],
      ],
      cost: 'Цена полировки зависит от площади и состояния лака. Для отдельной двери важны количество и глубина следов, для всего автомобиля — ещё и разница в состоянии панелей.',
      timing: 'Срок уточним, когда определим, на каких деталях достаточно полировки и где нужна покраска.',
      questions: [
        ['Можно отполировать только капот?', 'Да, сначала сравним капот с крыльями, чтобы оценить, насколько будет заметна разница в блеске.'],
        ['Как показать царапину, если её почти не видно на фото?', 'Снимите деталь сбоку так, чтобы отражение окна пересекало царапину. Добавьте общий кадр с расстояния в несколько шагов.'],
      ],
    },
    sr: {
      heading: 'Koji tragovi mogu da se uklone poliranjem?',
      cases: [
        ['Sitne kružne ogrebotine', 'Ako oko odsjaja lampe vidite mrežu sitnih tragova, pregledamo lak iz više uglova. Proveravamo da li se tragovi vide na jednom delu ili na celom vozilu.'],
        ['Mat površina', 'Upoređujemo sjaj sa susednim delovima. Ako se lak ljušti, poliranje ne može da obnovi oštećeni sloj.'],
        ['Duboka ogrebotina', 'Kada se ispod boje vidi podloga ili metal, razgovaramo o farbanju. Ostale sitne tragove na istom delu procenjujemo posebno.'],
      ],
      cost: 'Cena poliranja zavisi od površine i stanja laka. Kod jednih vrata gledamo broj i dubinu tragova, a kod celog automobila i razliku u stanju pojedinih delova.',
      timing: 'Rok dogovaramo kada utvrdimo gde je dovoljno poliranje, a koje delove treba farbati.',
      questions: [
        ['Mogu li da ispoliram samo haubu?', 'Da, prvo ćemo uporediti haubu sa blatobranima da vidimo koliko bi se razlikovali po sjaju.'],
        ['Kako da slikam ogrebotinu koja se jedva vidi?', 'Slikajte deo iskosa tako da odraz prozora prelazi preko ogrebotine. Dodajte i jednu fotografiju sa nekoliko koraka udaljenosti.'],
      ],
    },
  },
  'mesanje-boje': {
    ru: {
      heading: 'Как подбираем оттенок краски',
      cases: [
        ['Заводской код', 'Код помогает выбрать исходный состав краски. Для точного подбора сравниваем его с цветом кузова автомобиля в мастерской.'],
        ['Деталь уже красили', 'Если дверь отличается от крыла, важно знать, какую деталь ремонтировали. До покраски согласуем, по какой поверхности подбирать оттенок.'],
        ['Металлик', 'На прямом свету оттенки могут выглядеть одинаково, а сбоку различаться. Поэтому проверяем цвет в том числе под углом вдоль кузова.'],
      ],
      cost: 'Для оценки уточняем тип покрытия, какие элементы будут окрашены и понадобится ли плавный переход на соседнюю панель. Укажите, если новая деталь уже куплена.',
      timing: 'Срок подбора зависит от того, как исходный оттенок совпадает с кузовом и нужно ли дополнительно корректировать цвет.',
      questions: [
        ['Можно подобрать цвет по фотографии?', 'Фотография помогает оценить объём работ. Камера меняет оттенок в зависимости от освещения, поэтому окончательно сверяем цвет по автомобилю.'],
        ['Что отправить, если я не знаю код краски?', 'Напишите марку, модель и год выпуска. Сфотографируйте повреждённую и соседнюю детали при дневном свете. Код можно уточнить при осмотре.'],
      ],
    },
    sr: {
      heading: 'Kako biramo nijansu za vaš automobil?',
      cases: [
        ['Fabrička šifra boje', 'Šifra nam pomaže da izaberemo početnu recepturu. U radionici upoređujemo nijansu sa postojećom bojom karoserije.'],
        ['Deo je već farban', 'Ako se vrata i blatobran razlikuju, korisno je da znamo koji deo je ranije popravljan. Pre farbanja dogovaramo prema kojoj površini usklađujemo nijansu.'],
        ['Metalik boja', 'Dve nijanse mogu da izgledaju isto kada ih gledate pravo, a različito sa strane. Zato proveravamo boju i gledajući duž karoserije.'],
      ],
      cost: 'Za procenu cene proveravamo vrstu premaza, koje delove treba ofarbati i da li je potreban prelaz na susedni deo. Napišite ako ste već kupili novi deo.',
      timing: 'Vreme potrebno za mešanje boje zavisi od toga koliko se početna nijansa poklapa sa bojom vozila i da li su potrebne dodatne korekcije.',
      questions: [
        ['Da li možete da odredite nijansu sa fotografije?', 'Fotografija pomaže da procenimo obim posla. Pošto kamera i osvetljenje utiču na prikaz boje, konačnu nijansu proveravamo uz vozilo.'],
        ['Šta da pošaljem ako ne znam šifru boje?', 'Napišite marku, model i godište. Na dnevnom svetlu slikajte oštećeni deo zajedno sa susednim delovima. Šifru možemo da proverimo prilikom pregleda.'],
      ],
    },
  },
};
