// Recenze pro náhled. Na ostrém webu se budou načítat samy z Googlu (a Facebooku) a obnovovat se.
// Hodnocení 4,6 z 92 recenzí a rozložení hvězd je skutečné z Map Google (12. 12. 2026).
// Texty jsou doslovně, jak je zákazníci napsali (i s překlepy) – stejně je bude ukazovat živé napojení.
// Prvních 5 je z Map Google, další 4 z Webflow návrhu (zdroj neověřen). Jména zkrácená.
window.RECENZE = {
  hodnoceni: 4.6,
  pocet: 92,
  rozlozeni: { 5: 63, 4: 23, 3: 3, 2: 2, 1: 1 },
  odkaz: 'https://www.google.com/maps/place/Franti%C5%A1ek+Janek/@50.1611854,15.0998807,17z',
  polozky: [
    { jmeno: 'František B.', hvezdy: 5, kdy: 'před 4 měsíci', zdroj: 'Google',
      text: 'Díky oběma pánům, kteří u nás 7. 8.zasahovali při havárii kanalizace - tihle profesionální, seriózní a milí lidé nám ukončili několikahodinový nerovný boj se splašky protékajícími do nemovitosti.' },
    { jmeno: 'Jakub V.', hvezdy: 5, kdy: 'před 4 měsíci', zdroj: 'Google',
      text: 'Rád bych poděkoval ochotnému personálu vaší prodejny. Paní na prodejně na ně počkala i když už bylo po pracovní době. Díky tomu bude důležitý provoz brzy opět plně funkční.' },
    { jmeno: 'Radim K.', hvezdy: 5, kdy: 'před 5 měsíci', zdroj: 'Google',
      text: 'Velmi příjemná a ochotná paní na pkladně. Děkuji za pomoc a rychlé vyřízení. Jen jsem měl problém vás najít:)' },
    { jmeno: 'Markéta P.', hvezdy: 5, kdy: 'před 11 měsíci', zdroj: 'Google',
      text: 'Byli jsme pozitivně překvapeni nevídanou vstřícností, rychlostí a profesionalitou. Náš problém byl vyřešen ještě ten samý den. Kdyby takto fungovaly všechny firmy, všem by se nám žilo radostněji :)' },
    { jmeno: 'Marek P.', hvezdy: 5, kdy: 'před rokem', zdroj: 'Google',
      text: 'Chtěl bych velice poděkovat za vstřícnost, rychlost a profesionalitu. Večer jsem zavolal, druhý den dopoledne páni technici na místě v naší společnosti a výroba zachráněna, perfektní zrepasování čerpadel.' },
    { jmeno: 'Táňa Č.', hvezdy: 5, kdy: '', zdroj: '',
      text: 'Skvělá komunikace, rychlá a výborně odvedená oprava a diagnostika závady na domácí vodárně. Doporučujeme firmu, kdybychom mohli, dáme 10 hvězdiček.' },
    { jmeno: 'Karel F.', hvezdy: 5, kdy: '', zdroj: '',
      text: 'Ochotni, mili a prijeli na servis rychle i o vikendu. Luxus!! Dekujeme.' },
    { jmeno: 'Renata S.', hvezdy: 5, kdy: '', zdroj: '',
      text: 'Plný sklad vodoinstalačního materiálu. Nakoupí opravdu každý. Obsluha ví co nabídnout.' },
    { jmeno: 'Robert N.', hvezdy: 5, kdy: '', zdroj: '',
      text: 'Velmi příjemný a odborný personál, rádi pomohou s radou, či opravou čerpadel 🤩' }
  ]
};
