import type { LevelField } from './text';

/** Polish texts of the built-in levels, by level id. */
export const LEVELS_PL: Record<string, Partial<Record<LevelField, string>>> = {
  // Chapter 1: First contraptions
  'basics-bridge-out': {
    title: 'Zerwany most',
    goal: 'Przetocz ciężką kulę nad przepaścią, aż do flagi.',
    hint: 'Luźna deska może leżeć w poprzek przepaści. Oprzyj jej lewy koniec na niskim stopniu, żeby kula wtoczyła się prosto na nią.',
  },
  'basics-heavy-hop': {
    title: 'Ciężki skok',
    goal: 'Wprowadź ciężką kulę na wysoką półkę.',
    hint: 'Trampolina odbija nawet ciężką kulę, ale tylko z powrotem tam, skąd przyleciała. Najpierw skieruj spadającą kulę w bok.',
  },
  'basics-missing-pieces': {
    title: 'Brakujące kawałki',
    goal: 'Zrzuć dużą piłkę z końca półki do wiadra.',
    hint: 'W rzędzie brakuje dwóch kostek domina. A tocząca się piłka potrzebuje drogi w dół, na półkę.',
  },
  'basics-wake-up': {
    title: 'Pobudka',
    goal: 'Obudź ciężką kulę i wrzuć ją do wiadra.',
    hint: 'Duża piłka nie wtoczy się na stopień, ale przewracająca się kostka domina sięgnie ponad niego. Najpierw wprowadź dużą piłkę na półkę.',
  },
  'basics-grand-chain': {
    title: 'Reakcja łańcuchowa',
    goal: 'Wprowadź piłkę tenisową na szczyt wieży.',
    hint: 'Ciężka kula jest obciążeniem huśtawki: zrzuć ją z jej miejsca tak jak wcześniej. Piłka tenisowa wyleci prosto w górę, chyba że coś zmieni jej kierunek.',
  },
  // Chapter 2: Strings attached
  'ropes-raise-the-gate': {
    title: 'Podnieś bramę',
    goal: 'Pozwól dużej piłce wtoczyć się na podwórko.',
    hint: 'Przeprowadź linę od bramy przez oba bloczki. Na drugim końcu zawieś coś ciężkiego, i to wysoko.',
  },
  'ropes-air-mail': {
    title: 'Poczta lotnicza',
    goal: 'Dostarcz skrzynię na wysoką półkę.',
    hint: 'Balon może unieść skrzynię, a sufit ją poprowadzi. Igła puści skrzynię we właściwym miejscu.',
  },
  'ropes-swing-shot': {
    title: 'Wahadło',
    goal: 'Wrzuć ciężką kulę do dołu.',
    hint: 'Nad kulą nic się nie zmieści, więc uderz ją z boku: odważnik na linie się kołysze. Potem daj kuli drogę nad płotem.',
  },
  'ropes-hot-drop': {
    title: 'Gorący zrzut',
    goal: 'Podnieś sejf do zaznaczonej strefy.',
    hint: 'Sejf jest za ciężki dla pustego wiadra. Czy jest tu coś ciężkiego, co możesz do niego wrzucić?',
  },
  'ropes-snip-snap': {
    title: 'Ciach, prask',
    goal: 'Wystrzel piłkę tenisową w górę przez obręcz.',
    hint: 'Gdy coś dotknie przycisku, nożyczki przecinają każdą linę między ostrzami. Gdy wiszą do góry nogami, przycisk naciśnie tylko coś, co leci w górę.',
  },
  'ropes-tight-spot': {
    title: 'Ciasne miejsce',
    goal: 'Wrzuć piłkę tenisową do dołu.',
    hint: 'Przy tej krótkiej linie nie zmieści się żaden płomień, ale ostrza nożyczek sięgną. Tylko coś musi nacisnąć przycisk.',
  },
  'ropes-heavy-lifting': {
    title: 'Ciężary',
    goal: 'Podnieś sejf do zaznaczonej strefy.',
    hint: 'Puste wiadro jest o wiele za lekkie na sejf. Ciężka kula za bramą by wystarczyła, gdyby tylko trafiła do wiadra.',
  },
  'ropes-chain-of-events': {
    title: 'Jedno pociąga drugie',
    goal: 'Wystrzel piłkę tenisową w górę przez obręcz.',
    hint: 'Do krótkiej liny sięgają tylko nożyczki, a gdy wiszą do góry nogami, ich przycisk naciśnie tylko coś, co się wznosi. Klocek mógłby się wznieść, gdyby coś ciężkiego wpadło do wiadra.',
  },
  'ropes-iron-gate': {
    title: 'Żelazna brama',
    goal: 'Pozwól dużej piłce wtoczyć się do dołu.',
    hint: 'Żelazna brama jest ciężka: wiadro potrzebuje czegoś cięższego niż piłka tenisowa. Klocek ze szczeliny by wystarczył, gdy krótka lina zostanie przecięta.',
  },
  'ropes-grand-tangle': {
    title: 'Wielka plątanina',
    goal: 'Pozwól dużej piłce wtoczyć się do dołu.',
    hint: 'Myśl od końca: żelazna brama potrzebuje klocka ze szczeliny, szczelina potrzebuje nożyczek, nożyczki do góry nogami potrzebują czegoś, co się wznosi, a żeby coś się wzniosło, coś ciężkiego musi spaść.',
  },
  // Chapter 3: Power up
  'power-porch-light': {
    title: 'Światło na ganku',
    goal: 'Zapal lampę na ganku.',
    hint: 'Przełącznik przepuszcza prąd dopiero, gdy coś trąci jego dźwignię. Połącz lampę z przełącznikiem kablem, a potem wyślij do niego piłkę.',
  },
  'power-mine-shaft': {
    title: 'Szyb kopalni',
    goal: 'Wyciągnij ciężką kulę z kopalni do wagonika.',
    hint: 'Taśmociąg przesuwa rzeczy, dopóki kręci się jego koło. Pas od buczącego silnika je obróci.',
  },
  'power-candle-power': {
    title: 'Siła świecy',
    goal: 'Wrzuć piłkę tenisową do kosza.',
    hint: 'Przepal linę, a skrzynia spadnie na przełącznik. Taśma musi wieźć piłkę w lewo.',
  },
  'power-gearbox': {
    title: 'Skrzynia biegów',
    goal: 'Zapal żarówkę.',
    hint: 'Zazębione koła kręcą się w przeciwne strony, a taśma musi wieźć kulę w lewo. Uważaj też na lukę między kostkami domina.',
  },
  'power-going-up': {
    title: 'Jazda w górę',
    goal: 'Zapal lampę.',
    hint: 'Wrzuć ciężką kulę do wiadra, a odważnik pojedzie w górę obok przełącznika. Podłączona do gniazdka taśma jedzie w złą stronę.',
  },
  'power-spin-doctor': {
    title: 'Kręciołek',
    goal: 'Zapal żarówkę i nie pozwól jej zgasnąć.',
    hint: 'Kręcące się koło łopatkowe może napędzać prądnicę. Kierunek obrotu koła decyduje, dokąd potem pojedzie kula.',
  },
  'power-balloon-post': {
    title: 'Poczta balonowa',
    goal: 'Zapal żarówkę.',
    hint: 'Spód taśmy jedzie w przeciwną stronę niż jej góra.',
  },
  'power-double-feature': {
    title: 'Podwójny seans',
    goal: 'Zapal obie lampy jedną kulą.',
    hint: 'Przełącznik wisi na tyle nisko, że ciężka kula zahaczy o jego dźwignię, przejeżdżając obok. Potem kula ma jeszcze coś do zrobienia.',
  },
  'power-fire-drill': {
    title: 'Alarm próbny',
    goal: 'Włącz alarm: zapal lampę.',
    hint: 'Świeca może przepalić linę, jeśli taśma powiezie ją w prawo. Policz koła zębate: każde kręci się w drugą stronę.',
  },
  'power-plant': {
    title: 'Elektrownia',
    goal: 'Wrzuć ciężką kulę do wagonika i zapal lampę.',
    hint: 'Tu nie ma gniazdek: zrzuć odważnik na koło łopatkowe, a jego prądnica wytworzy prąd. W skrzyni biegów każde koło kręci się w drugą stronę.',
  },
  // Chapter 4: Hot air
  'air-make-a-wish': {
    title: 'Pomyśl życzenie',
    goal: 'Zdmuchnij wszystkie trzy świeczki na torcie.',
    hint: 'Wentylator potrzebuje prądu: połącz kablem jego wtyczkę z gniazdkiem. Jego podmuch gasi świeczki, ale tylko z bliska.',
  },
  'air-quarry': {
    title: 'Kamieniołom',
    goal: 'Wrzuć głaz do wiadra.',
    hint: 'Dynamit wybucha chwilę po tym, jak płomień dotknie jego lontu. Taśma wiezie rzeczy aż do końca, jedną za drugą.',
  },
  'air-up-and-over': {
    title: 'W górę i na drugą stronę',
    goal: 'Dostarcz skrzynię do doku załadunkowego za murem.',
    hint: 'Balon może unieść jedną skrzynię. Potem wystarczy ją pchnąć we właściwą stronę.',
  },
  'air-going-up': {
    title: 'Do góry!',
    goal: 'Wrzuć piłkę tenisową do kosza.',
    hint: 'Prąd ma tylko przełącznik i tylko balon może do niego dotrzeć. Balony suną po pochyłościach w górę tak, jak piłki toczą się w dół.',
  },
  'air-lighthouse': {
    title: 'Latarnia morska',
    goal: 'Zapal lampę i wrzuć kulę armatnią do wiadra.',
    hint: 'Wybuch odpycha rzeczy od dynamitu. Kula musi przelecieć nad przepaścią i przetoczyć się po przełączniku.',
  },
  'air-candle-lift': {
    title: 'Winda dla świecy',
    goal: 'Zapal żarówkę.',
    hint: 'Świeca jedzie w wiadrze. Spraw, żeby drugie wiadro było cięższe, a świeca pojedzie w górę.',
  },
  'air-dynamo': {
    title: 'Dynamo',
    goal: 'Przebij balon.',
    hint: 'Tu nie ma gniazdka: prądnica wytwarza prąd, gdy jej koło się kręci. Coś ciężkiego może rozkręcić koło łopatkowe.',
  },
  'air-parcel-bomb': {
    title: 'Paczka specjalna',
    goal: 'Wrzuć głaz do wiadra.',
    hint: 'Przełącznik pod lejem uruchamia taśmę, a nacisnąć go może tylko paczka. Jest zamknięta, więc będzie musiała polecieć.',
  },
  'air-power-plant': {
    title: 'Minielektrownia',
    goal: 'Zapal żarówkę.',
    hint: 'Nie ma gniazdka: prąd musi pochodzić ze spadającej kuli, i to tylko przez chwilę. Świeca jedzie w górę, gdy drugie wiadro staje się cięższe.',
  },
  'air-birthday-bash': {
    title: 'Urodzinowa impreza',
    goal: 'Zapal wszystkie cztery świeczki urodzinowe i przebij imprezowy balon.',
    hint: 'Tort to taśmociąg: musi zawieźć świeczki do tej palącej się po lewej. Zazębione koła kręcą się w przeciwne strony.',
  },
  // Chapter 5: Grand contraptions
  'grand-wheelhouse': {
    title: 'Młyn na opak',
    goal: 'Zapal żarówkę.',
    hint: 'Koło łopatkowe kręci się tylko w jedną stronę, a taśma musi wieźć piłkę w lewo.',
  },
  'grand-candle-express': {
    title: 'Ekspres ze świecą',
    goal: 'Zapal żarówkę i przebij balon.',
    hint: 'Świeca przepala każdą linę, obok której przejeżdża. Spadający odważnik może podrzucić skrzynię, a jadąca taśma może kręcić prądnicą.',
  },
  'grand-uphill': {
    title: 'Pod górę',
    goal: 'Wrzuć skrzynię do wagonika.',
    hint: 'Pochyła taśma to jedyna droga w górę, ale jej własny silnik wiózłby wszystko w dół. Zamiast tego obróć jej koło własnym silnikiem.',
  },
  'grand-quarry': {
    title: 'Powrót do kamieniołomu',
    goal: 'Wrzuć głaz do wagonika kopalnianego.',
    hint: 'Odbij ciężką kulę ponad murem. Podłączona do gniazdka taśma jechałaby w złą stronę. A po wybuchu coś musi zatrzymać głaz.',
  },
  'grand-air-ball': {
    title: 'Piłka w powietrzu',
    goal: 'Wrzuć dużą piłkę do wiadra.',
    hint: 'Uwolnij balon: może przełączyć przełącznik. Dla balonu rampa działa do góry nogami, a w rurze zmieści się akurat jeden wentylator.',
  },
  'grand-crane': {
    title: 'Operator dźwigu',
    goal: 'Przebij balon.',
    hint: 'Tylko skrzynia może dotrzeć do przełącznika na dachu. Lina przez dwa bloczki zamienia spadający odważnik w dźwig.',
  },
  'grand-airlift': {
    title: 'Most powietrzny',
    goal: 'Wprowadź skrzynię na wysoką półkę.',
    hint: 'Balon może unieść skrzynię, a wiatr może go poprowadzić. Oba gniazdka są zajęte, ale pracujący silnik może kręcić prądnicą.',
  },
  'grand-power-plant': {
    title: 'Wielka elektrownia',
    goal: 'Przebij balon.',
    hint: 'Rozkręć koło łopatkowe, żeby napędzało prądnicę i taśmę. Po wybuchu spadający odważnik może wciągnąć skrzynię do przełącznika.',
  },
  'grand-fireworks': {
    title: 'Fajerwerki',
    goal: 'Przebij wszystkie trzy imprezowe balony.',
    hint: 'Uwolnij mały balon i poprowadź go w górę do przełącznika. Podłączona do gniazdka taśma jechałaby w złą stronę.',
  },
  'grand-showstopper': {
    title: 'Wielki finał',
    goal: 'Zapal żarówkę i przebij duży balon.',
    hint: 'Świeca uwalnia mały balon w drodze do dynamitu. Po wybuchu spadający odważnik może wciągnąć skrzynię.',
  },
};
