# Raport z prób trenera MANUALplus 4110

Testy wykonano 20 grudnia 2026 r. To program szkoleniowy. Nie przenoś wygenerowanych programów na tokarkę bez niezależnej kontroli.

## Co wyszło z obliczeń

Wszystkie trzy programy powstały w teście z pustych formularzy, przez klawisze aplikacji. Test powtórzono poza lekcjami, bez „Pokaż mi”. Przejścia zgrubne i wykańczające symulator wykonał bez zgłoszenia kolizji.

| Detal | Największa różnica na średnicy | Wynik |
|---|---:|---|
| Trzpień z R0,4 przy Z−70 | 0,015 mm | Zaliczone przy założeniu opisanym niżej |
| Trzpień z idealnie ostrym narożem | 0,800 mm | Niezaliczone przy Z−70 |
| Matryca | 0,013 mm | Zaliczone |
| Rolka kształtowa | poniżej 0,001 mm | Zaliczone |

**Odstępstwo od dosłownego rysunku trzpienia jest istotne.** Wewnętrzny narożnik u nasady stopnia Ø55/60 przy Z−70 pozostaje zaokrąglony przez T6. Przy samej ścianie w modelu jest Ø55,8 zamiast Ø55. W zadaniu F5 pozwala ocenić oba warianty. Domyślnie przyjmuję pozostawienie R0,4. Test z ostrym narożem celowo potwierdza odrzucenie detalu. Nie uzyskałem tolerancji 0,02 mm na całym dosłownym konturze tego wariantu. Nie zmieniałem geometrii ostrza, żeby wymusić zgodność.

- Po T1 model wykrył resztkę w podcięciu przy Z−26,958. Po T6 ostrzeżenie o resztce zniknęło. Na dnie przy Z−28 jest Ø13,700.
- Matryca przed zaokrągleniami daje X14,9944 Z−11,3952 oraz X4,8677 Z−4,5059. Na stronie 8.17 opisano wprowadzanie R2,5 przed R3,5. W aplikacji kolejność naroży biegnie od X95 Z−26, więc stosuję R1, R3,5, R2,5, R1 według rysunku 8.1 i opisu zadania.
- Rolka daje X54,2229 Z−9,5323. Po zaokrągleniu do trzech miejsc ekran pokazuje X54,223. Od podanej wartości X54,222 wynik różni się o 0,0009 mm.
- W przykładzie X40 Z0 → X40 Z−10 z R10, w środku drogi G2 daje Ø37,321, G3 daje Ø42,679. Kierunek odpowiada nożowi przed osią.
- Na fazie od X20 Z2 do X40 Z−8 dla Z−3 pomiar dał Ø30,9373 bez kompensacji i Ø30,0000 przy G42. Osobno sprawdzono G41 w przeciwnym kierunku oraz G3 z T6.
- Przy zmianie wymiaru nastawczego T1 o 0,1 mm na promień średnica wzrosła z 40 do 40,2. Dodanie DX +0,2 przywróciło Ø40.
- Dla każdego zadania ocena odrzuciła surowy pręt i profil testowy pogrubiony o 0,3 mm na średnicy w obrobionej części.

Są to wyniki numeryczne wirtualnego modelu. Wzorzec i planowanie korzystają z tego samego modułu geometrii. Niezależnie sprawdzono wybrane punkty, odcinki i promienie. Nie jest to pomiar na rzeczywistej tokarce.

## Sprawdzenie aplikacji

- Na podłączonym M40Pro EEA z Androidem 11 i WebView 159 ekran poziomy miał 1920 × 1200 pikseli, 1097 × 686 jednostek CSS.
- W osobnym pakiecie testowym przeszedłem automatycznie 14 lekcji, łącznie 766 kroków. Naprzemiennie używałem podświetlonych klawiszy i „Pokaż mi”. Dodatkowy test zbudował trzy programy poza trybem nauki, wywołując przyciski pulpitu, w tym klawisze numeryczne odpowiadające polom menu.
- Przy kolejnych krokach test sprawdzał obecność podświetlenia i dostępność środka klawisza. Sprawdzał też rozmiar tekstu na przyciskach, paskach tytułu, wierszu stanu i w podpowiedzi. Nie wykazał przekroczeń w badanych widokach. Ekran sterowania się nie przewija. Długie listy i opisy przewijają się w swoich oknach. Układ nie był sprawdzany dla każdej możliwej długości własnych nazw i danych.
- Przebieg ciągły trzpienia przy posuwie początkowym 0%, zwiększeniu do 150%, przerwaniu STOP, wznowieniu i potwierdzaniu narzędzi zakończył się zaliczeniem. Symulacja wykonała 194 ruchy i części ruchów. W próbie klawiatury aplikacja obsłużyła zdarzenia F2, strzałki w dół, F1, cyfry i Enter.
- Po zatrzymaniu procesu i ponownym uruchomieniu pakietu testowego zachowały się program, kontur, DX narzędzia i postępy. Stan skrawanego pręta i aktualna klatka symulacji są tymczasowe.
- W końcowym przebiegu nie odnotowałem błędów JavaScript. Sprawdziłem podpis APK i listę uprawnień, zainstalowałem aplikację docelową, otworzyłem ją i wykonałem dotknięcia przez ADB. Usunąłem tylko własny pakiet testowy. APK nie żąda uprawnienia INTERNET. WebView blokuje połączenia sieciowe.
- Test lokalnego pliku w komputerowym Chromium pozostał **niesprawdzony**. W środowisku roboczym start przeglądarki kończył się błędem systemowym „Operation not permitted”, a instalacja Playwright nie miała sterownika. Te same pliki HTML, CSS i JS uruchomiłem na Androidzie z adresu `file:///android_asset/index.html`. Nie korzystałem z serwera.
- Nie sprawdziłem na maszynie sprzętowego pulpitu, pełnej składni NC, wyników obróbki, cyklu PLC ani zachowania konkretnej wersji polskiej.

[Log testów modelu](wyniki/obliczenia.txt) · [Log z tabletu](wyniki/tablet.txt) · [Pulpit](wyniki/pulpit.png) · [Rolka](wyniki/rolka.png) · [Lekcja](wyniki/lekcja.png)

## Zakres i uproszczenia

1. **Geometria ICP.** Obliczenia wykonuję w Z i promieniu. Edytor obsługuje osiem kierunków, kąt i długość, łuki R oraz I/K, styczność do poprzedniego elementu, fazki, zaokrąglenia, podcięcie, odwracanie i kopiowanie. Rozwiązywanie niepełnych elementów obejmuje układy z ćwiczeń oraz proste przecięcia. Nie jest to ogólny układ równań dla dowolnej liczby niewiadomych. Łuk o zadanym środku używa I jako średnicy. Początek wprowadza się w osobnym formularzu.
2. **Materiał.** Dla kolejnych przekrojów co 0,0005 mm w Z zapamiętuję promień zewnętrzny i wewnętrzny. Każdy ruch odejmuje obwiednię krawędzi. Promień i kąty płytki określają dostęp od strony ostrza. Dla rowka uwzględniam szerokość i dwa zaokrąglenia. Dla wiercenia stosuję stożek wierzchołkowy. Wytaczak obrabia ściankę od środka. To przybliżenie czynnej krawędzi, bez bryły oprawki, rewolweru, ugięć, bicia i zużywania narzędzia. Nie odtworzy kilku rozłącznych warstw materiału w tym samym Z.
3. **Cykle i kolizje.** Drogi generuje własny algorytm, nie firmware sterowania. Przy konturach do Z0 dodaję zebranie naddatku czoła. W przykładach B = 20, J = 1, punkt zmiany X150 Z50, limit 2000 obr/min. Monitorowana jest strefa Z, uproszczona bryła uchwytu i wejście biegiem szybkim w materiał. Wycofania po skrawaniu są uproszczone. Model nie wykrywa wszystkich możliwych kolizji ani każdego błędu technologicznego. Prędkość animacji służy obserwacji, nie prognozuje czasu wykonania.
4. **Gwint.** Nacinam przekrój okresowy zależny od skoku, głębokości i kąta T8. To przybliżenie bez pełnej helisy 3D i bez sprawdzania tolerancji sprawdzianem. Na 7.27 występuje zapis 600 m/min. Przyjąłem 600 obr/min zgodnie z 4.12 i 5.14. Override nie przelicza skoku. Podcięcie DIN 76 przy FP 1,5 ma domyślnie różnicę średnic 2,3, R0,8, długość 3,5 × FP i 30°. Poza tym przypadkiem domyślne wartości są przybliżone. Można je wpisać ręcznie.
5. **Pulpit i pomiar.** Pozycje menu oparto na ekranach podręcznika. Część funkcji ma skróty, zmienione rozmieszczenie i dodatkowe podpisy. Symulowane napędy, referencje i potwierdzenia nie komunikują się z PLC. T1, T2, T6, T8, T10 są dostępne od początku. T12 i T14 to dodatkowe przykłady szkoleniowe. Wirtualna długość wzorcowa ma X92 i Z62 dla wszystkich narzędzi. Błąd nastawy względem niej zmienia wynik. W lekcjach pomiarów część narzędzi zaczyna już przy punkcie dotyku. Trener nie weryfikuje prawdziwego kontaktu ani poprawności każdej procedury pomiarowej.
6. **DIN ćwiczeniowy.** Dostępne są G0–G3, G14, G20, G26, G32/G33, G40–G42, G71, G80, G810, G820, G890, G95–G97, opisy segmentów i odwołania NS/NE. G20 opisuje półwyrób. G80 kończy kontur wpisany po cyklu. Przy NS/NE pierwszy wiersz ustala początek. G32/G33 korzystają z tego samego uproszczonego gwintowania. Przy G71 wybierz T12, przy gwincie T8. Kompensacja prostych i łuków nie rozwiązuje wszystkich połączeń sąsiednich bloków. Kontrola składni wskazuje numer wiersza, lecz nie obejmuje pełnej semantyki programów, makr, tabel rewolweru ani funkcji M. Edytor nie jest postprocesorem. Brak transmisji do maszyny.
7. **Nauka.** Lekcje obejmują tematy rozdziałów 1–11 oraz podstawy DIN. Weryfikują sekwencje klawiszy i pola ćwiczeń. Nie odtwarzają dosłownie każdej strony, każdego wariantu PLC i wszystkich alternatywnych poprawnych metod. Przy zadaniach samodzielnych ocena porównuje materiał z profilem, bez wymagania konkretnej sekwencji klawiszy.

## Źródła i rozbieżności

Głównym źródłem był przekazany plik `aecb34.pdf`, *User Training MANUALplus 4110*, 507 807-xx, 9/2004, 164 strony. Odsyłacze w lekcjach używają oznaczeń ze stopek, np. 7.16. Rysunki, symbole i opisy aplikacji opracowałem samodzielnie.

Wzór segmentów programu i nazwy funkcji sprawdziłem w [polskim podręczniku HEIDENHAIN dla MANUALplus 620, s. 196 i dalsze](https://content.heidenhain.de/doku/dp_mp620/pdf/smart/68894x-04/1118606-P1.pdf#page=196). [Opis konwersji programów poprzednich sterowań, s. 189](https://content.heidenhain.de/doku/dp_mp620/pdf/smart/54843x02/685556-24.pdf#page=189) wskazuje m.in. różnice w zapisie konturów i wywołaniu narzędzi. Nie potwierdziłem polskich opisów klawiszy ani składni DIN dla konkretnej 4110. Dla podcięcia porównałem średnicę i promień z [zestawieniem DIN 76-1](https://zencnc.com/fachwissen/gewindefreistich/). Nie jest to tabela parametrów firmware 4110.

## Jak odtworzyć próby

- `node test/check.js` wykonuje 17 testów obliczeń. Korzysta wyłącznie z modułów projektu i Node.
- `./build.sh` buduje i podpisuje lokalne APK. Użyłem JDK 21, Android SDK 35, build-tools 35.0.0 i zip. Skrypt domyślnie szuka SDK w katalogu Android/Sdk użytkownika. Klucz lokalnego podpisu testowego pozostaje w `.work/trainer.jks`. Nie udostępniaj go publicznie. Archiwum źródłowe nie zawiera klucza. Nowy klucz nie podpisze aktualizacji istniejącej instalacji.
- `./build.sh test` tworzy `.work/test.apk` z inną nazwą pakietu. Po instalacji uruchom „Trener Test” i odczytaj `adb logcat -d -s TrenerTest:I`. Po zakończeniu uruchom proces ponownie dla testu trwałości. Automatyczny scenariusz zmienia dane wyłącznie w pakiecie testowym.
- `node test/browser.js` jest dodatkową próbą dla komputera z Chromium w /usr/bin/chromium. Nie wliczam jej do zaliczonych testów.

## W czym możesz pomóc

Najbardziej przydadzą się zdjęcia polskiego pulpitu, ekranu Nauczenie i menu ICP, wersja NC i przykładowy sprawdzony wydruk DIN bez danych zakładu. Dla trzpienia przyda się informacja, czy na końcowym stopniu dopuszczasz naturalny promień płytki. Dla podcięcia pomocny będzie widok parametrów, które 4110 wylicza przy FP 1,5.
