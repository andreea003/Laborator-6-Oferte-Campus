# Laboratorul 6 – Oferte în campus

Cele două variante, `oferte-cline` și `oferte-claude`, sunt proiecte Expo independente. Rulează comenzile din folderul variantei pe care o verifici. Pentru comparație și explicația experimentului cu variabile de mediu, vezi [AUDIT.md](AUDIT.md).

## Demonstrație în Expo Go

Folosește Node.js 22.13 sau mai nou și Expo Go compatibil cu SDK 58. După extragerea arhivei, deschide un terminal PowerShell în folderul care conține cele două variante.

```powershell
cd .\oferte-claude
npm.cmd ci
npm.cmd test -- --ci --runInBand
npx.cmd expo start --port 8086
```

Pe calculatorul unde au fost dezvoltate, dependențele sunt deja instalate și poți sări peste `npm.cmd ci`. Pentru Cline folosește folderul `oferte-cline` și portul 8085. Scanează codul QR. Pentru proba de autentificare, telefonul trebuie să aibă blocarea ecranului configurată.

1. La prima pornire apare „Bine ai venit!”. Confirmă informarea. Harta apare după confirmare. Nu este necesară permisiunea GPS pentru a citi informarea.
2. Selectează categoria „Mâncare”. În Claude, glisează filtrele orizontal. Pornește „Mod simulare” și „Ignoră programul (test)”, apoi apasă „Activează ofertele”. Permite notificările locale.
3. Apasă lung în cercul Bistro Studențesc. Notificarea trebuie să includă textul „Deschide aplicația pentru cod.” și să nu includă codul personal.
4. Extinde „Ofertele mele”. Codul apare mascat. Apasă „Arată codurile”, anulează verificarea și confirmă că rămâne ascuns. Repetă și confirmă cu metoda telefonului. După 30 de secunde, codul trebuie să se ascundă singur.
5. Afișează-l din nou, treci aplicația în fundal și revino. Verifică mascarea. Închide complet aplicația și redeschide același proiect. Informarea nu ar trebui să reapară, iar istoricul trebuie să fie disponibil înainte de activarea GPS.
6. Apasă „Datele mele”, apoi „Șterge datele mele”. Prima dată anulează și verifică istoricul. Repetă și confirmă. Trebuie să reapară ecranul de bun venit. După continuare și după repornire lista trebuie să fie goală.

Datele fiecărei variante sunt păstrate separat. Nu se importă și nu se elimină date din aplicațiile laboratorului 5. Ștergerea în laboratorul 6 privește numai datele acestei variante. Permisiunile sistemului se gestionează din setările telefonului.

## APK Android fără Expo Go

[Pagina build-ului Claude pe Expo EAS](https://expo.dev/accounts/andreea.popoviciu03/projects/oferte-claude-lab6/builds/243a95fb-bc57-4353-a0f8-bbffc533be11)

Deschide pagina pe telefonul Android. După finalizarea build-ului folosește „Install” sau descarcă fișierul APK. Verifică numele proiectului înainte de instalare. Dacă Android cere autorizarea instalării din browser, limiteaz-o la această instalare. Deschide „Oferte în campus” din lista de aplicații, fără server Metro sau Expo Go. Acceptă informarea și verifică opțiunea „Datele mele”.

În versiunea de distribuție, apăsarea lungă nu simulează poziția și comutatoarele de test lipsesc. Pe Android, APK-ul folosește un plan local al campusului cu distanțe la scară și marcaje selectabile. Nu necesită o cheie Google Maps. Expo Go și iOS păstrează harta nativă. Vezi [configurarea Maps SDK pentru Android](https://docs.expo.dev/versions/latest/sdk/map-view/).

Activează ofertele pentru a porni localizarea reală. Primirea unei alerte în APK necesită poziția reală în raza unui partener din Timișoara, în timpul programului. Pentru o demonstrație la distanță folosește în schimb modul simulare în Expo Go. Istoricul Expo Go nu este transferat în APK.

Ambele variante au identificatorul cerut, `ro.uvt.ofertecampus`. Nu se instalează în paralel ca aplicații distincte. Pentru o eventuală reconstruire a variantei Claude în contul Expo asociat, folosește din folderul său `npx.cmd eas-cli@latest build --platform android --profile preview`. O nouă construire poate consuma din cota de build-uri.

## GitHub Actions

Arhiva este pregătită pentru un singur depozit care conține ambele proiecte. Extrage arhiva și deschide în GitHub Desktop folderul cu `README.md`, `AUDIT.md`, `.github`, `oferte-claude` și `oferte-cline`. Nu selecta proiectul părinte cu parcarea și nu încărca doar ZIP-ul.

1. Creează un depozit local în acest folder și verifică existența fișierului `.github/workflows/teste.yml` la rădăcină.
2. Verifică înainte de publicare că fișierele selectate nu includ `node_modules`, `.expo`, `.env`, APK-uri sau chei de semnare. Creează primul commit și publică depozitul privat când ești pregătită.
3. În GitHub deschide **Actions → Teste**. Verifică ambele execuții din matrice. Pentru fiecare push și pull request, fluxul instalează dependențele cu `npm ci` și rulează Jest.
4. Pentru a demonstra rularea repetată, modifică descrierea din README, publică modificarea și verifică a doua execuție. Dacă alegi două depozite separate, fiecare subproiect are și propriul workflow.

## Capturi recomandate

- Ecranul de informare înainte de hartă și confirmarea ștergerii.
- Notificarea fără cod și istoricul mascat la redeschidere.
- Afișarea temporară și mascarea după 30 s, folosind numai un cod fictiv de laborator.
- Rezultatele Jest pentru ambele variante.
- Build-ul EAS finalizat și aplicația Android deschisă separat de Expo Go.
- Fila Actions cu execuțiile verzi, după publicare.
