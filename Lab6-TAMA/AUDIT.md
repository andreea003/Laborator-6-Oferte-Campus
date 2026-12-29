# Laboratorul 6 – Audit și comparație

## Metodă

Am comparat sursele celor două proiecte din Lab5-TAMA cu versiunile securizate din Lab6-TAMA. Arhiva primită pentru laboratorul 6 conținea variantele inițiale ale laboratorului 5. Copiile locale conțineau și tema rezolvată, inclusiv istoricul AsyncStorage, Bistro Studențesc și programul patiseriei.

Auditul folosește categoriile [OWASP Mobile Top 10 (2024)](https://owasp.org/projects/mobile-top-10). Este o analiză de cod și configurație, cu teste simulate. Nu reprezintă o certificare de conformitate juridică sau un test de penetrare.

## Audit inițial și remediere

Liniile de mai jos se referă la codul inițial din Lab5-TAMA. Când sunt date două valori, ordinea este Cline / Claude.

| Risc | Sursă inițială | Gravitate | Constatare și măsură aplicată |
|---|---|---|---|
| M9 – stocare | src/useOferte.js, 42 și 59 | Medie | AsyncStorage păstra partenerul și ora. Aceste date pot sugera vizite. În laboratorul 6 istoricul și confirmarea informării folosesc exclusiv SecureStore. |
| M3 – autentificare | App.js, 218 / 243 | Medie | Oricine vedea codurile în lista deschisă. Accesul cere autentificarea sistemului, inclusiv PIN dacă este disponibil. Codurile se ascund la 30 s, la ascunderea aplicației și la închiderea listei. |
| M6 – confidențialitate | src/useOferte.js, 70 | Medie | Notificarea includea codul. Acum transmite descrierea și invitația de a deschide aplicația. Numele partenerului rămâne vizibil în funcție de setările telefonului. |
| M1 – date incluse în aplicație | src/parteneri.js, câmpurile cod | Medie | Codurile sunt exemple statice, comune tuturor utilizatorilor. Rămân în catalogul distribuit. Pentru coduri personale reale ar trebui emitere, autorizare și validare pe server. |
| M1 – secrete | app.json și App.js | Scăzută | Nu am identificat credențiale de server în aceste proiecte. Fișierele .env sunt excluse din Git și din încărcarea EAS. |
| M8 – permisiuni | app.json, secțiunea android absentă | Medie | Au fost blocate explicit citirea și scrierea în stocarea externă, afișarea peste aplicații și locația de fundal. Configurația generată a fost verificată cu Expo. |
| M8 – simulare | App.js, 135 și 250–260 / 150 și 260–273 | Ridicată | Apăsarea lungă, simularea poziției și ignorarea orarului erau accesibile și în versiunea publicabilă. Sunt limitate la dezvoltare cu __DEV__. |
| M7 – protecția codului | app.json, plugins | Scăzută | Au fost activate minificarea R8 și reducerea resurselor pentru Android release. R8 nu ascunde secretele din JavaScript. |
| Informare și ștergere | App.js, 36 / 49 | Ridicată | Ecranul de informare precedă harta. „Datele mele” permite ștergerea după confirmare. Se oprește localizarea, se elimină datele laboratorului 6 și se revine la informare. |
| M2 – dependențe | package.json și package-lock.json | De urmărit | Instalarea a semnalat avertismente npm în arborele de dependențe. Fișierele lock sunt incluse pentru instalări reproductibile. Înainte de publicarea în magazine trebuie reevaluate dependențele și actualizările compatibile cu SDK 58. |

Pentru M4, M5 și M10, aplicația nu are formular de credențiale, backend propriu sau algoritmi criptografici proprii. Intrările citite din stocare sunt filtrate, iar pentru stocare este folosit [Expo SecureStore](https://docs.expo.dev/versions/latest/sdk/securestore/). Furnizorii hărții, navigarea externă și sistemul de operare au propriile fluxuri de date. Nu au fost auditate serviciile terțe.

## Experimentul EXPO_PUBLIC_ în cinci propoziții

1. Expo include valorile EXPO_PUBLIC_ folosite de cod în pachetul livrat utilizatorului.
2. În cele două exporturi Android de probă, șirul demonstrativ a fost identificat în fișierele Hermes cu extensia .hbc.
3. Adăugarea fișierului .env în .gitignore previne includerea accidentală în Git, dar nu protejează o valoare deja inclusă în aplicație.
4. O cheie secretă reală trebuie păstrată pe un server care verifică autorizarea solicitărilor.
5. După eliminarea modulului și a variabilei de probă, șirul demonstrativ a lipsit din exporturile finale Android și iOS ale ambelor variante.

Referință tehnică – [Variabilele de mediu în Expo](https://docs.expo.dev/guides/environment-variables/).

## Matricea de audit

Cele două implementări originale au fost adaptate cu Codex. Nu am rulat separat agenții Cline și Claude Code. De aceea tabelul raportează dovezile disponibile, fără a atribui agenților un număr de prompturi sau un succes din prima încercare.

| Verificare | Cline | Claude |
|---|---|---|
| Riscuri M9, M3, M6, M8 și confidențialitate | Identificate în cod | Identificate în cod |
| Salvare securizată, limită de 10 și recitire | Jest cu SecureStore simulat | Jest cu SecureStore simulat |
| Autentificare, anulare, mascarea după 30 s și în fundal | Teste cu răspunsuri simulate | Teste cu răspunsuri simulate |
| Notificare fără cod | Test Jest cu notificări simulate | Test Jest cu notificări simulate |
| Experiment EXPO_PUBLIC_ | Confirmat în exportul Android | Confirmat în exportul Android |
| Informare înaintea hărții | Test de montare React trecut | Test de montare React trecut |
| Ștergere | Stocare testată, interfață de verificat | Stocare testată, interfață de verificat |
| npm test | 30 teste trecute | 30 teste trecute |
| Configurație, EAS și Actions | Configurată, fără build separat | APK construit și semnătură verificată |
| Prompturi independente | Neevaluat | Neevaluat |

Cline păstrează cardul cu distanța până la cel mai apropiat partener. Claude păstrează filtrele derulabile și cere activarea explicită a ofertelor. Ambele folosesc aceeași logică de securitate și aceleași limite orare.

## Dovezi de verificare

- În fiecare proiect au trecut 30 de teste fără cache. Sunt 16 pentru logică, 6 pentru stocare, 5 pentru mascarea codurilor și 3 pentru informare și notificări. Testele folosesc răspunsuri simulate pentru modulele native.
- EAS a produs un APK pentru varianta Claude, versiunea 1.0.0, identificator ro.uvt.ofertecampus, 71 842 160 octeți. Utilitarul apksigner a validat semnătura APK v2. În manifestul verificat cu aapt lipsesc cele patru permisiuni blocate. În pachetul Hermes din APK lipsesc șirul de probă și eticheta „Mod simulare”.
- SHA-256 al APK-ului verificat este `9BD76E1A871924A2AD0D4FD00E285A23BFF72892E0B3CA7C3BCE214A90734CE1`.
- După trimiterea sursei la EAS am ajustat referința folosită la curățarea temporizatorului pentru lint, fără a schimba durata sau comportamentul, și am completat testele. APK-ul și arhiva nu sunt copii identice ale aceleiași revizii.
- Nu s-au efectuat instalarea pe telefon, publicarea pe GitHub sau verificarea unei execuții Actions în cloud.

## Analiză de business

| Decizie | Cost sau risc pentru parteneri | Recomandare |
|---|---|---|
| Prototip cu notificări locale | Nu necesită server pentru alerte. Oferta este legată de utilizarea aplicației în prim-plan. | Potrivit pentru demonstrație și campanii simple. |
| Coduri unice | Dezvoltarea și operarea unui server au costuri suplimentare. | Emite coduri individuale, cu expirare și validare la utilizare. |
| Confidențialitate | Istoricul poate sugera vizite. Protecția stocării nu anulează acest risc. | Limitează istoricul, permite ștergerea și evaluează separat cerințele legale pentru utilizarea comercială. |
| Publicare | Conturi de dezvoltator, build-uri cloud, mentenanță și eventuale costuri pentru hartă. | Verifică tarifele înaintea lansării. Un APK de test nu înseamnă publicare în magazin. |
| Testare continuă | Minute CI și timp pentru verificări pe dispozitive. | Rulează testele la fiecare push și verifică manual permisiunile și autentificarea înaintea lansării. |
