 window.RufflePlayer = window.RufflePlayer || {};
 window.RufflePlayer.config = {
     // Options affecting the whole page
     "publicPath": undefined,
     "polyfills": true,
     // Options affecting files only
     "allowScriptAccess": true,
     "autoplay": "on",
     "unmuteOverlay": "hidden",
     "backgroundColor": null,
     "wmode": "window",
     "letterbox": "fullscreen",
     "warnOnUnsupportedContent": true,
     "contextMenu": "off",
     "showSwfDownload": false,
     "upgradeToHttps": window.location.protocol === "https:",
     "maxExecutionDuration": 15,
     "logLevel": "error",
     "base": null,
     "menu": false,
     "salign": "",
     "forceAlign": false,
     "scale": "showAll",
     "forceScale": false,
     "frameRate": null,
     "quality": "high",
     "splashScreen": false,
     "preferredRenderer": null,
     "openUrlMode": "allow",
     "allowNetworking": "all",
     "favorFlash": true,
 };

 //GET OPERATING SYSTEM
 //////////////////////

 var hasTouchPoints = false;

 if (navigator.maxTouchPoints > 0) {
     hasTouchPoints = true;
 }

 var userAgent = navigator.userAgent || navigator.vendor || window.opera;

 function getOperatingSystem() {
     if (/android/i.test(userAgent) && hasTouchPoints) {
         return "Android";
     }
     if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
         return "iOS";
     }
     if (navigator.platform === 'MacIntel' && hasTouchPoints) { //newer iPads
         return "iOS";
     }
     return "Desktop"; //default - will be mostly pcs, macs, linux desktop etc.
 }

 var os = getOperatingSystem();

 //TOUCH MESSAGE MODAL
 /////////////////////

 // Get the modal
 var modal = document.getElementById("myModal");

 // Get the <span> element that closes the modal
 var span = document.getElementsByClassName("close")[0];

 // When the user clicks on <span> (x), close the modal
 span.onclick = function () {
     modal.style.display = "none";
 }

 // When the user clicks anywhere outside of the modal, close it
 window.onclick = function (event) {
     if (event.target == modal) {
         modal.style.display = "none";
     }
 }

 //allow users to remove friv loading overlay if they wish
 outerLogoContainer.onclick = function (event) {
     outerLogoContainer.style.display = "none";
 }

 //display modal for touch users
 if (/Android|iOS/.test(os)) {
     setTimeout(function () {
         modal.style.display = "block";
     }, 7000);
 }

 //adjust modal language message
 var lang = navigator.language.toLowerCase();

 var shortLang = lang.slice(0, 2);

 switch (shortLang) {
     case "es":
         mobileMessage.innerHTML = "Ops! Parece que você está usando um dispositivo móvel. O menu do Flash aqui e os jogos já são antigos e foram projetados para funcionar em computadores desktop com teclado e mouse. Para uma excelente experiência de jogo nova e atualizada, visite <a href='https://www.friv.com/' target='_blank'>friv.com</a> ...bom jogo!";
         break;
     case "pt":
         mobileMessage.innerHTML = "Ops! Parece que você está usando um dispositivo móvel. O menu do Flash aqui e os jogos já são antigos e foram projetados para funcionar em computadores desktop com teclado e mouse. Para uma excelente experiência de jogo nova e atualizada, visite <a href='https://www.friv.com/' target='_blank'>friv.com</a> ...bom jogo!";
         break;
     case "id":
         mobileMessage.innerHTML = "Ups! Sepertinya Anda menggunakan perangkat seluler. Menu Flash di sini dan gimnya sudah tua sekarang, dan dirancang untuk bekerja di komputer desktop dengan papan ketik dan tetikus. Untuk pengalaman bermain game yang baru dan terkini, silakan kunjungi <a href='https://www.friv.com/' target='_blank'>friv.com</a> ...selamat bermain!";
         break;
     case "ph":
         mobileMessage.innerHTML = "Oops! Mukhang gumagamit ka ng mobile device. Ang menu ng Flash dito at ang mga laro ay luma na ngayon, at idinisenyo upang gumana sa mga desktop computer na may keyboard at mouse. Para sa isang mahusay na bago, napapanahon na karanasan sa paglalaro, pakibisita ang <a href='https://www.friv.com/' target='_blank'>friv.com</a> ...happy playing!";
         break;
     case "tr":
         mobileMessage.innerHTML = "Hata! Görünüşe göre bir mobil cihaz kullanıyorsunuz. Buradaki Flash menüsü ve oyunlar artık eskidi ve klavye ve fare bulunan masaüstü bilgisayarlarda çalışacak şekilde tasarlandı. Harika, yeni ve güncel bir oyun deneyimi için lütfen <a href='https://www.friv.com/' target='_blank'>friv.com</a> adresini ziyaret edin ...iyi oyunlar!";
         break;
     case "pl":
         mobileMessage.innerHTML = "Ups! Wygląda na to, że używasz urządzenia mobilnego. Menu Flash tutaj i gry są już stare i zostały zaprojektowane do pracy na komputerach stacjonarnych z klawiaturą i myszą. Aby uzyskać wspaniałe, nowe, aktualne wrażenia z gry, odwiedź <a href='https://www.friv.com/' target='_blank'>friv.com</a> ... miłej gry!";
         break;
     case "th":
         mobileMessage.innerHTML = "อ๊ะ! ดูเหมือนว่าคุณกำลังใช้อุปกรณ์เคลื่อนที่ เมนู Flash ที่นี่และเกมเก่าแล้ว และได้รับการออกแบบมาให้ทำงานบนคอมพิวเตอร์เดสก์ท็อปด้วยแป้นพิมพ์และเมาส์ สำหรับประสบการณ์การเล่นเกมที่ยอดเยี่ยมและทันสมัย ​​โปรดไปที่ <a href='https://www.friv.com/' target='_blank'>friv.com</a> ...ขอให้สนุกกับการเล่น!";
         break;
     case "gr":
         mobileMessage.innerHTML = "Ωχ! Φαίνεται ότι χρησιμοποιείτε κινητή συσκευή. Το μενού Flash εδώ και τα παιχνίδια είναι παλιά πλέον και έχουν σχεδιαστεί για να λειτουργούν σε επιτραπέζιους υπολογιστές με πληκτρολόγιο και ποντίκι. Για μια υπέροχη νέα, ενημερωμένη εμπειρία παιχνιδιού, επισκεφτείτε τη διεύθυνση <a href='https://www.friv.com/' target='_blank'>friv.com</a> ...ευτυχισμένο παιχνίδι!";
         break;
     default:
 }
