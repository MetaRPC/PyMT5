// PyMT5 — Enhanced UX
document.addEventListener('DOMContentLoaded', function() {
  console.log('PyMT5 Documentation loaded');

  // Initialize Progress Tracker
  initProgressTracker();

  // Initialize Contact Panel
  initContactPanel();
});

// ============================================================================
// PROGRESS TRACKER - Track documentation reading progress
// ============================================================================

const PROGRESS_STORAGE_KEY = 'pymt5_docs_progress';

// ============================================================================
// i18n for injected widgets (Progress Tracker + Contact panel).
// Locale is detected from the URL (/PyMT5/<locale>/...) with English fallback.
// Locales are PRE-FILLED for all planned markets even before they are enabled
// in mkdocs.yml, so nothing is forgotten when a language is switched on later.
// ============================================================================
const DOCS_LOCALES = ['zh-Hans','zh-Hant','zh-HK','pt-BR','en','ru','es','de','ar','fr','it','pl','nl','sv','nb','da','fi','cs','ro','hu','el','uk','tr','id','ms','vi','ja','ko','th','hi','fa','ur','bn','ta','my','km','lo','he','tl','fil','yue'];

function getDocsLocale() {
  try {
    const p = window.location.pathname.replace(/^\/PyMT5/, '');
    const seg = p.split('/').filter(Boolean)[0] || '';
    return DOCS_LOCALES.indexOf(seg) !== -1 ? seg : 'en';
  } catch (e) { return 'en'; }
}

const UX_I18N = {
  en: { track:"Learning Progress", msReached:"Milestone Reached!", msGreat:"Great progress!", continue:"Continue Learning", close:"Close", totalPages:"Total Documentation Pages", byCategory:"By Category", reset:"Reset Progress", confirmReset:"Are you sure you want to reset all progress?", m25t:"Quarter Way There!", m25m:"25% complete!", m50t:"Halfway Champion!", m50m:"50% complete!", m75t:"Almost There!", m75m:"75% complete!", m100t:"Documentation Master!", m100m:"100% complete!", contact:"Contact & Support", needHelp:"Need Help?", needHelpP:"Have questions about PyMT5 SDK? Reach out to us through your preferred messenger!", tgDesc:"Quick responses & community chat", waDesc:"Direct messaging & voice calls", emailDesc:"Business inquiries & partnerships" },
  ru: { track:"Прогресс обучения", msReached:"Веха достигнута!", msGreat:"Отличный прогресс!", continue:"Продолжить обучение", close:"Закрыть", totalPages:"Всего страниц документации", byCategory:"По категориям", reset:"Сбросить прогресс", confirmReset:"Вы уверены, что хотите сбросить весь прогресс?", m25t:"Четверть пути пройдена!", m25m:"25% пройдено!", m50t:"Половина позади!", m50m:"50% пройдено!", m75t:"Почти у цели!", m75m:"75% пройдено!", m100t:"Мастер документации!", m100m:"100% пройдено!", contact:"Связь и поддержка", needHelp:"Нужна помощь?", needHelpP:"Есть вопросы о PyMT5 SDK? Напишите нам в удобном мессенджере!", tgDesc:"Быстрые ответы и чат сообщества", waDesc:"Личные сообщения и звонки", emailDesc:"Деловые запросы и партнёрство" },
  es: { track:"Progreso de aprendizaje", msReached:"¡Hito alcanzado!", msGreat:"¡Gran progreso!", continue:"Seguir aprendiendo", close:"Cerrar", totalPages:"Total de páginas de documentación", byCategory:"Por categoría", reset:"Restablecer progreso", confirmReset:"¿Seguro que quieres restablecer todo el progreso?", m25t:"¡Un cuarto del camino!", m25m:"¡25% completado!", m50t:"¡Mitad del camino!", m50m:"¡50% completado!", m75t:"¡Casi lo logras!", m75m:"¡75% completado!", m100t:"¡Maestro de la documentación!", m100m:"¡100% completado!", contact:"Contacto y soporte", needHelp:"¿Necesitas ayuda?", needHelpP:"¿Tienes preguntas sobre PyMT5 SDK? ¡Escríbenos por tu mensajería preferida!", tgDesc:"Respuestas rápidas y chat de la comunidad", waDesc:"Mensajería directa y llamadas", emailDesc:"Consultas comerciales y colaboraciones" },
  de: { track:"Lernfortschritt", msReached:"Meilenstein erreicht!", msGreat:"Toller Fortschritt!", continue:"Weiterlernen", close:"Schließen", totalPages:"Dokumentationsseiten insgesamt", byCategory:"Nach Kategorie", reset:"Fortschritt zurücksetzen", confirmReset:"Möchten Sie wirklich den gesamten Fortschritt zurücksetzen?", m25t:"Ein Viertel geschafft!", m25m:"25% geschafft!", m50t:"Halbzeit-Champion!", m50m:"50% geschafft!", m75t:"Fast am Ziel!", m75m:"75% geschafft!", m100t:"Dokumentations-Meister!", m100m:"100% geschafft!", contact:"Kontakt & Support", needHelp:"Brauchen Sie Hilfe?", needHelpP:"Fragen zum PyMT5 SDK? Schreiben Sie uns über Ihren bevorzugten Messenger!", tgDesc:"Schnelle Antworten & Community-Chat", waDesc:"Direktnachrichten & Sprachanrufe", emailDesc:"Geschäftsanfragen & Partnerschaften" },
  ar: { track:"تقدّم التعلّم", msReached:"تم بلوغ محطة!", msGreat:"تقدّم رائع!", continue:"متابعة التعلّم", close:"إغلاق", totalPages:"إجمالي صفحات التوثيق", byCategory:"حسب الفئة", reset:"إعادة تعيين التقدّم", confirmReset:"هل أنت متأكد من إعادة تعيين كل التقدّم؟", m25t:"أنجزت الربع!", m25m:"اكتمل 25%!", m50t:"بلغت المنتصف!", m50m:"اكتمل 50%!", m75t:"أوشكت على الوصول!", m75m:"اكتمل 75%!", m100t:"خبير التوثيق!", m100m:"اكتمل 100%!", contact:"التواصل والدعم", needHelp:"تحتاج مساعدة؟", needHelpP:"هل لديك أسئلة حول PyMT5 SDK؟ تواصل معنا عبر تطبيق المراسلة المفضّل لديك!", tgDesc:"ردود سريعة ودردشة المجتمع", waDesc:"مراسلة مباشرة ومكالمات صوتية", emailDesc:"استفسارات الأعمال والشراكات" },
  fr: { track:"Progression d'apprentissage", msReached:"Palier atteint !", msGreat:"Belle progression !", continue:"Continuer à apprendre", close:"Fermer", totalPages:"Total des pages de documentation", byCategory:"Par catégorie", reset:"Réinitialiser la progression", confirmReset:"Voulez-vous vraiment réinitialiser toute la progression ?", m25t:"Un quart du chemin !", m25m:"25% terminé !", m50t:"À mi-parcours !", m50m:"50% terminé !", m75t:"Presque fini !", m75m:"75% terminé !", m100t:"Maître de la documentation !", m100m:"100% terminé !", contact:"Contact et support", needHelp:"Besoin d'aide ?", needHelpP:"Des questions sur le SDK PyMT5 ? Écrivez-nous via votre messagerie préférée !", tgDesc:"Réponses rapides et chat communautaire", waDesc:"Messagerie directe et appels", emailDesc:"Demandes professionnelles et partenariats" },
  it: { track:"Progresso di apprendimento", msReached:"Traguardo raggiunto!", msGreat:"Ottimo progresso!", continue:"Continua a imparare", close:"Chiudi", totalPages:"Totale pagine di documentazione", byCategory:"Per categoria", reset:"Reimposta progresso", confirmReset:"Sei sicuro di voler reimpostare tutto il progresso?", m25t:"Un quarto del percorso!", m25m:"25% completato!", m50t:"Metà percorso!", m50m:"50% completato!", m75t:"Quasi fatto!", m75m:"75% completato!", m100t:"Maestro della documentazione!", m100m:"100% completato!", contact:"Contatti e supporto", needHelp:"Serve aiuto?", needHelpP:"Hai domande sull'SDK PyMT5? Scrivici tramite la tua app di messaggistica preferita!", tgDesc:"Risposte rapide e chat della community", waDesc:"Messaggistica diretta e chiamate", emailDesc:"Richieste commerciali e partnership" },
  pl: { track:"Postęp nauki", msReached:"Osiągnięto kamień milowy!", msGreat:"Świetny postęp!", continue:"Kontynuuj naukę", close:"Zamknij", totalPages:"Łączna liczba stron dokumentacji", byCategory:"Według kategorii", reset:"Zresetuj postęp", confirmReset:"Czy na pewno chcesz zresetować cały postęp?", m25t:"Ćwierć drogi za Tobą!", m25m:"Ukończono 25%!", m50t:"Półmetek!", m50m:"Ukończono 50%!", m75t:"Już prawie!", m75m:"Ukończono 75%!", m100t:"Mistrz dokumentacji!", m100m:"Ukończono 100%!", contact:"Kontakt i wsparcie", needHelp:"Potrzebujesz pomocy?", needHelpP:"Masz pytania o PyMT5 SDK? Napisz do nas przez ulubiony komunikator!", tgDesc:"Szybkie odpowiedzi i czat społeczności", waDesc:"Bezpośrednie wiadomości i połączenia", emailDesc:"Zapytania biznesowe i współprace" },
  nl: { track:"Leervoortgang", msReached:"Mijlpaal bereikt!", msGreat:"Mooie voortgang!", continue:"Verder leren", close:"Sluiten", totalPages:"Totaal aantal documentatiepagina's", byCategory:"Per categorie", reset:"Voortgang resetten", confirmReset:"Weet je zeker dat je alle voortgang wilt resetten?", m25t:"Kwart op weg!", m25m:"25% voltooid!", m50t:"Halverwege!", m50m:"50% voltooid!", m75t:"Bijna klaar!", m75m:"75% voltooid!", m100t:"Documentatiemeester!", m100m:"100% voltooid!", contact:"Contact en ondersteuning", needHelp:"Hulp nodig?", needHelpP:"Vragen over de PyMT5 SDK? Neem contact met ons op via je favoriete messenger!", tgDesc:"Snelle reacties en communitychat", waDesc:"Direct berichten en bellen", emailDesc:"Zakelijke vragen en samenwerkingen" },
  sv: { track:"Inlärningsframsteg", msReached:"Milstolpe nådd!", msGreat:"Bra framsteg!", continue:"Fortsätt lära", close:"Stäng", totalPages:"Totalt antal dokumentationssidor", byCategory:"Efter kategori", reset:"Återställ framsteg", confirmReset:"Är du säker på att du vill återställa alla framsteg?", m25t:"En fjärdedel klar!", m25m:"25% klart!", m50t:"Halvvägs!", m50m:"50% klart!", m75t:"Nästan där!", m75m:"75% klart!", m100t:"Dokumentationsmästare!", m100m:"100% klart!", contact:"Kontakt och support", needHelp:"Behöver du hjälp?", needHelpP:"Har du frågor om PyMT5 SDK? Kontakta oss via din favoritmeddelandeapp!", tgDesc:"Snabba svar och community-chatt", waDesc:"Direktmeddelanden och röstsamtal", emailDesc:"Affärsförfrågningar och partnerskap" },
  nb: { track:"Læringsfremgang", msReached:"Milepæl nådd!", msGreat:"Flott fremgang!", continue:"Fortsett å lære", close:"Lukk", totalPages:"Totalt antall dokumentasjonssider", byCategory:"Etter kategori", reset:"Tilbakestill fremgang", confirmReset:"Er du sikker på at du vil tilbakestille all fremgang?", m25t:"En fjerdedel klar!", m25m:"25% fullført!", m50t:"Halvveis!", m50m:"50% fullført!", m75t:"Nesten der!", m75m:"75% fullført!", m100t:"Dokumentasjonsmester!", m100m:"100% fullført!", contact:"Kontakt og støtte", needHelp:"Trenger du hjelp?", needHelpP:"Har du spørsmål om PyMT5 SDK? Ta kontakt via din foretrukne meldingsapp!", tgDesc:"Raske svar og fellesskapschat", waDesc:"Direktemeldinger og taleanrop", emailDesc:"Forretningshenvendelser og partnerskap" },
  da: { track:"Læringsfremskridt", msReached:"Milepæl nået!", msGreat:"Flot fremskridt!", continue:"Fortsæt med at lære", close:"Luk", totalPages:"Samlet antal dokumentationssider", byCategory:"Efter kategori", reset:"Nulstil fremskridt", confirmReset:"Er du sikker på, at du vil nulstille alt fremskridt?", m25t:"En fjerdedel klaret!", m25m:"25% fuldført!", m50t:"Halvvejs!", m50m:"50% fuldført!", m75t:"Næsten der!", m75m:"75% fuldført!", m100t:"Dokumentationsmester!", m100m:"100% fuldført!", contact:"Kontakt og support", needHelp:"Brug for hjælp?", needHelpP:"Har du spørgsmål om PyMT5 SDK? Kontakt os via din foretrukne messenger!", tgDesc:"Hurtige svar og community-chat", waDesc:"Direkte beskeder og opkald", emailDesc:"Forretningshenvendelser og partnerskaber" },
  fi: { track:"Oppimisen edistyminen", msReached:"Virstanpylväs saavutettu!", msGreat:"Hienoa edistystä!", continue:"Jatka oppimista", close:"Sulje", totalPages:"Dokumentaatiosivuja yhteensä", byCategory:"Luokittain", reset:"Nollaa edistyminen", confirmReset:"Haluatko varmasti nollata kaiken edistymisen?", m25t:"Neljännes takana!", m25m:"25% valmis!", m50t:"Puolivälissä!", m50m:"50% valmis!", m75t:"Melkein perillä!", m75m:"75% valmis!", m100t:"Dokumentaation mestari!", m100m:"100% valmis!", contact:"Yhteys ja tuki", needHelp:"Tarvitsetko apua?", needHelpP:"Kysyttävää PyMT5 SDK:sta? Ota yhteyttä suosikkiviestisovelluksellasi!", tgDesc:"Nopeat vastaukset ja yhteisöchat", waDesc:"Suorat viestit ja puhelut", emailDesc:"Liiketiedustelut ja kumppanuudet" },
  cs: { track:"Pokrok v učení", msReached:"Milník dosažen!", msGreat:"Skvělý pokrok!", continue:"Pokračovat v učení", close:"Zavřít", totalPages:"Celkem stránek dokumentace", byCategory:"Podle kategorie", reset:"Resetovat pokrok", confirmReset:"Opravdu chcete resetovat veškerý pokrok?", m25t:"Čtvrtina za vámi!", m25m:"Hotovo 25%!", m50t:"Polovina!", m50m:"Hotovo 50%!", m75t:"Už skoro!", m75m:"Hotovo 75%!", m100t:"Mistr dokumentace!", m100m:"Hotovo 100%!", contact:"Kontakt a podpora", needHelp:"Potřebujete pomoc?", needHelpP:"Máte dotazy k PyMT5 SDK? Napište nám přes svůj oblíbený messenger!", tgDesc:"Rychlé odpovědi a komunitní chat", waDesc:"Přímé zprávy a hovory", emailDesc:"Obchodní dotazy a partnerství" },
  ro: { track:"Progresul învățării", msReached:"Etapă atinsă!", msGreat:"Progres excelent!", continue:"Continuă să înveți", close:"Închide", totalPages:"Total pagini de documentație", byCategory:"După categorie", reset:"Resetează progresul", confirmReset:"Sigur vrei să resetezi tot progresul?", m25t:"Un sfert parcurs!", m25m:"25% finalizat!", m50t:"La jumătate!", m50m:"50% finalizat!", m75t:"Aproape gata!", m75m:"75% finalizat!", m100t:"Maestru al documentației!", m100m:"100% finalizat!", contact:"Contact și asistență", needHelp:"Ai nevoie de ajutor?", needHelpP:"Ai întrebări despre PyMT5 SDK? Scrie-ne prin aplicația ta de mesagerie preferată!", tgDesc:"Răspunsuri rapide și chat comunitar", waDesc:"Mesaje directe și apeluri", emailDesc:"Întrebări de afaceri și parteneriate" },
  hu: { track:"Tanulási haladás", msReached:"Mérföldkő elérve!", msGreat:"Remek haladás!", continue:"Tovább tanulok", close:"Bezárás", totalPages:"Dokumentációs oldalak összesen", byCategory:"Kategória szerint", reset:"Haladás visszaállítása", confirmReset:"Biztosan visszaállítod a teljes haladást?", m25t:"Negyedúton!", m25m:"25% kész!", m50t:"Félúton!", m50m:"50% kész!", m75t:"Már majdnem!", m75m:"75% kész!", m100t:"A dokumentáció mestere!", m100m:"100% kész!", contact:"Kapcsolat és támogatás", needHelp:"Segítség kell?", needHelpP:"Kérdésed van a PyMT5 SDK-ról? Írj nekünk a kedvenc üzenetküldődön!", tgDesc:"Gyors válaszok és közösségi csevegés", waDesc:"Közvetlen üzenetek és hívások", emailDesc:"Üzleti megkeresések és partnerségek" },
  el: { track:"Πρόοδος μάθησης", msReached:"Ορόσημο επιτεύχθηκε!", msGreat:"Υπέροχη πρόοδος!", continue:"Συνέχεια μάθησης", close:"Κλείσιμο", totalPages:"Σύνολο σελίδων τεκμηρίωσης", byCategory:"Ανά κατηγορία", reset:"Επαναφορά προόδου", confirmReset:"Είστε βέβαιοι ότι θέλετε να επαναφέρετε όλη την πρόοδο;", m25t:"Ένα τέταρτο της διαδρομής!", m25m:"25% ολοκληρώθηκε!", m50t:"Στα μισά!", m50m:"50% ολοκληρώθηκε!", m75t:"Σχεδόν εκεί!", m75m:"75% ολοκληρώθηκε!", m100t:"Κύριος της τεκμηρίωσης!", m100m:"100% ολοκληρώθηκε!", contact:"Επικοινωνία & υποστήριξη", needHelp:"Χρειάζεστε βοήθεια;", needHelpP:"Έχετε ερωτήσεις για το PyMT5 SDK; Επικοινωνήστε μαζί μας μέσω του αγαπημένου σας messenger!", tgDesc:"Γρήγορες απαντήσεις & συνομιλία κοινότητας", waDesc:"Άμεσα μηνύματα & κλήσεις", emailDesc:"Επιχειρηματικά ερωτήματα & συνεργασίες" },
  uk: { track:"Прогрес навчання", msReached:"Віху досягнуто!", msGreat:"Чудовий прогрес!", continue:"Продовжити навчання", close:"Закрити", totalPages:"Усього сторінок документації", byCategory:"За категоріями", reset:"Скинути прогрес", confirmReset:"Ви впевнені, що хочете скинути весь прогрес?", m25t:"Чверть шляху пройдено!", m25m:"25% виконано!", m50t:"Половина позаду!", m50m:"50% виконано!", m75t:"Майже готово!", m75m:"75% виконано!", m100t:"Майстер документації!", m100m:"100% виконано!", contact:"Контакти та підтримка", needHelp:"Потрібна допомога?", needHelpP:"Маєте питання про PyMT5 SDK? Напишіть нам у зручному месенджері!", tgDesc:"Швидкі відповіді та чат спільноти", waDesc:"Особисті повідомлення та дзвінки", emailDesc:"Ділові запити та партнерство" },
  tr: { track:"Öğrenme ilerlemesi", msReached:"Dönüm noktasına ulaşıldı!", msGreat:"Harika ilerleme!", continue:"Öğrenmeye devam et", close:"Kapat", totalPages:"Toplam dokümantasyon sayfası", byCategory:"Kategoriye göre", reset:"İlerlemeyi sıfırla", confirmReset:"Tüm ilerlemeyi sıfırlamak istediğinize emin misiniz?", m25t:"Çeyreği tamamladın!", m25m:"%25 tamamlandı!", m50t:"Yarı yoldasın!", m50m:"%50 tamamlandı!", m75t:"Neredeyse bitti!", m75m:"%75 tamamlandı!", m100t:"Dokümantasyon ustası!", m100m:"%100 tamamlandı!", contact:"İletişim ve destek", needHelp:"Yardım mı lazım?", needHelpP:"PyMT5 SDK hakkında sorularınız mı var? Tercih ettiğiniz mesajlaşma uygulamasından bize ulaşın!", tgDesc:"Hızlı yanıtlar ve topluluk sohbeti", waDesc:"Doğrudan mesajlaşma ve sesli arama", emailDesc:"İş talepleri ve ortaklıklar" },
  id: { track:"Kemajuan belajar", msReached:"Tonggak tercapai!", msGreat:"Kemajuan hebat!", continue:"Lanjut belajar", close:"Tutup", totalPages:"Total halaman dokumentasi", byCategory:"Berdasarkan kategori", reset:"Setel ulang kemajuan", confirmReset:"Yakin ingin menyetel ulang semua kemajuan?", m25t:"Seperempat jalan!", m25m:"25% selesai!", m50t:"Setengah jalan!", m50m:"50% selesai!", m75t:"Hampir sampai!", m75m:"75% selesai!", m100t:"Master dokumentasi!", m100m:"100% selesai!", contact:"Kontak & dukungan", needHelp:"Butuh bantuan?", needHelpP:"Punya pertanyaan tentang PyMT5 SDK? Hubungi kami lewat messenger favorit Anda!", tgDesc:"Respons cepat & obrolan komunitas", waDesc:"Pesan langsung & panggilan suara", emailDesc:"Pertanyaan bisnis & kemitraan" },
  ms: { track:"Kemajuan pembelajaran", msReached:"Pencapaian dicapai!", msGreat:"Kemajuan hebat!", continue:"Teruskan belajar", close:"Tutup", totalPages:"Jumlah halaman dokumentasi", byCategory:"Mengikut kategori", reset:"Tetapkan semula kemajuan", confirmReset:"Adakah anda pasti mahu menetapkan semula semua kemajuan?", m25t:"Suku perjalanan!", m25m:"25% selesai!", m50t:"Separuh jalan!", m50m:"50% selesai!", m75t:"Hampir tiba!", m75m:"75% selesai!", m100t:"Pakar dokumentasi!", m100m:"100% selesai!", contact:"Hubungi & sokongan", needHelp:"Perlukan bantuan?", needHelpP:"Ada soalan tentang PyMT5 SDK? Hubungi kami melalui aplikasi pemesejan kegemaran anda!", tgDesc:"Respons pantas & sembang komuniti", waDesc:"Pemesejan terus & panggilan suara", emailDesc:"Pertanyaan perniagaan & perkongsian" },
  vi: { track:"Tiến độ học", msReached:"Đã đạt cột mốc!", msGreat:"Tiến bộ tuyệt vời!", continue:"Tiếp tục học", close:"Đóng", totalPages:"Tổng số trang tài liệu", byCategory:"Theo danh mục", reset:"Đặt lại tiến độ", confirmReset:"Bạn có chắc muốn đặt lại toàn bộ tiến độ không?", m25t:"Đã đi được một phần tư!", m25m:"Hoàn thành 25%!", m50t:"Được nửa đường!", m50m:"Hoàn thành 50%!", m75t:"Sắp xong rồi!", m75m:"Hoàn thành 75%!", m100t:"Bậc thầy tài liệu!", m100m:"Hoàn thành 100%!", contact:"Liên hệ & hỗ trợ", needHelp:"Cần trợ giúp?", needHelpP:"Có câu hỏi về PyMT5 SDK? Hãy nhắn cho chúng tôi qua ứng dụng nhắn tin yêu thích của bạn!", tgDesc:"Phản hồi nhanh & trò chuyện cộng đồng", waDesc:"Nhắn tin trực tiếp & gọi thoại", emailDesc:"Yêu cầu kinh doanh & hợp tác" },
  'zh-Hans': { track:"学习进度", msReached:"达成里程碑！", msGreat:"进展很棒！", continue:"继续学习", close:"关闭", totalPages:"文档页面总数", byCategory:"按类别", reset:"重置进度", confirmReset:"确定要重置所有进度吗？", m25t:"完成四分之一！", m25m:"完成 25%！", m50t:"已过半！", m50m:"完成 50%！", m75t:"就快完成！", m75m:"完成 75%！", m100t:"文档大师！", m100m:"完成 100%！", contact:"联系与支持", needHelp:"需要帮助？", needHelpP:"对 PyMT5 SDK 有疑问？通过您喜欢的即时通讯工具联系我们！", tgDesc:"快速回复与社区交流", waDesc:"直接消息与语音通话", emailDesc:"商务咨询与合作" },
  'zh-Hant': { track:"學習進度", msReached:"達成里程碑！", msGreat:"進展很棒！", continue:"繼續學習", close:"關閉", totalPages:"文件頁面總數", byCategory:"依類別", reset:"重設進度", confirmReset:"確定要重設所有進度嗎？", m25t:"完成四分之一！", m25m:"完成 25%！", m50t:"已過半！", m50m:"完成 50%！", m75t:"就快完成！", m75m:"完成 75%！", m100t:"文件大師！", m100m:"完成 100%！", contact:"聯絡與支援", needHelp:"需要協助？", needHelpP:"對 PyMT5 SDK 有疑問？透過您喜愛的即時通訊工具聯絡我們！", tgDesc:"快速回覆與社群聊天", waDesc:"直接訊息與語音通話", emailDesc:"商務諮詢與合作" },
  'zh-HK': { track:"學習進度", msReached:"達成里程碑！", msGreat:"進展好好！", continue:"繼續學習", close:"關閉", totalPages:"文件頁面總數", byCategory:"按類別", reset:"重設進度", confirmReset:"你確定要重設所有進度？", m25t:"完成四分之一！", m25m:"完成 25%！", m50t:"過咗一半！", m50m:"完成 50%！", m75t:"就快完成！", m75m:"完成 75%！", m100t:"文件大師！", m100m:"完成 100%！", contact:"聯絡與支援", needHelp:"需要幫手？", needHelpP:"對 PyMT5 SDK 有疑問？用你鍾意嘅即時通訊工具搵我哋！", tgDesc:"快速回覆同社群傾偈", waDesc:"直接訊息同語音通話", emailDesc:"商務查詢同合作" },
  // alias kept for any old /yue/ bookmarks before folder rename to zh-HK
  yue: { track:"學習進度", msReached:"達成里程碑！", msGreat:"進展好好！", continue:"繼續學習", close:"關閉", totalPages:"文件頁面總數", byCategory:"按類別", reset:"重設進度", confirmReset:"你確定要重設所有進度？", m25t:"完成四分之一！", m25m:"完成 25%！", m50t:"過咗一半！", m50m:"完成 50%！", m75t:"就快完成！", m75m:"完成 75%！", m100t:"文件大師！", m100m:"完成 100%！", contact:"聯絡與支援", needHelp:"需要幫手？", needHelpP:"對 PyMT5 SDK 有疑問？用你鍾意嘅即時通訊工具搵我哋！", tgDesc:"快速回覆同社群傾偈", waDesc:"直接訊息同語音通話", emailDesc:"商務查詢同合作" },
  ja: { track:"学習の進捗", msReached:"マイルストーン達成！", msGreat:"素晴らしい進捗！", continue:"学習を続ける", close:"閉じる", totalPages:"ドキュメントページ総数", byCategory:"カテゴリ別", reset:"進捗をリセット", confirmReset:"すべての進捗をリセットしてもよろしいですか？", m25t:"4分の1達成！", m25m:"25% 完了！", m50t:"折り返し地点！", m50m:"50% 完了！", m75t:"もうすぐ！", m75m:"75% 完了！", m100t:"ドキュメントマスター！", m100m:"100% 完了！", contact:"お問い合わせ・サポート", needHelp:"お困りですか？", needHelpP:"PyMT5 SDK についてご質問は？ お好きなメッセンジャーでお気軽にご連絡ください！", tgDesc:"迅速な返信とコミュニティチャット", waDesc:"ダイレクトメッセージと音声通話", emailDesc:"ビジネスのお問い合わせと提携" },
  ko: { track:"학습 진행률", msReached:"마일스톤 달성!", msGreat:"훌륭한 진행!", continue:"계속 학습하기", close:"닫기", totalPages:"전체 문서 페이지 수", byCategory:"카테고리별", reset:"진행률 초기화", confirmReset:"모든 진행률을 초기화하시겠습니까?", m25t:"4분의 1 돌파!", m25m:"25% 완료!", m50t:"절반 달성!", m50m:"50% 완료!", m75t:"거의 다 왔어요!", m75m:"75% 완료!", m100t:"문서 마스터!", m100m:"100% 완료!", contact:"문의 및 지원", needHelp:"도움이 필요하세요?", needHelpP:"PyMT5 SDK에 대해 궁금한 점이 있나요? 선호하는 메신저로 문의하세요!", tgDesc:"빠른 응답과 커뮤니티 채팅", waDesc:"다이렉트 메시지와 음성 통화", emailDesc:"비즈니스 문의 및 제휴" },
  th: { track:"ความคืบหน้าการเรียนรู้", msReached:"ถึงหมุดหมายแล้ว!", msGreat:"ความคืบหน้ายอดเยี่ยม!", continue:"เรียนรู้ต่อ", close:"ปิด", totalPages:"จำนวนหน้าเอกสารทั้งหมด", byCategory:"ตามหมวดหมู่", reset:"รีเซ็ตความคืบหน้า", confirmReset:"คุณแน่ใจหรือไม่ว่าต้องการรีเซ็ตความคืบหน้าทั้งหมด?", m25t:"ผ่านมาหนึ่งในสี่แล้ว!", m25m:"เสร็จ 25%!", m50t:"ครึ่งทางแล้ว!", m50m:"เสร็จ 50%!", m75t:"ใกล้แล้ว!", m75m:"เสร็จ 75%!", m100t:"ผู้เชี่ยวชาญเอกสาร!", m100m:"เสร็จ 100%!", contact:"ติดต่อและสนับสนุน", needHelp:"ต้องการความช่วยเหลือ?", needHelpP:"มีคำถามเกี่ยวกับ PyMT5 SDK? ติดต่อเราผ่านแอปแชตที่คุณชอบ!", tgDesc:"ตอบกลับรวดเร็วและแชตชุมชน", waDesc:"ส่งข้อความโดยตรงและโทรด้วยเสียง", emailDesc:"สอบถามธุรกิจและความร่วมมือ" },
  hi: { track:"सीखने की प्रगति", msReached:"मील का पत्थर हासिल!", msGreat:"बढ़िया प्रगति!", continue:"सीखना जारी रखें", close:"बंद करें", totalPages:"कुल दस्तावेज़ पृष्ठ", byCategory:"श्रेणी के अनुसार", reset:"प्रगति रीसेट करें", confirmReset:"क्या आप वाकई सारी प्रगति रीसेट करना चाहते हैं?", m25t:"एक-चौथाई पूरा!", m25m:"25% पूरा!", m50t:"आधा रास्ता!", m50m:"50% पूरा!", m75t:"बस पहुँचने वाले हैं!", m75m:"75% पूरा!", m100t:"दस्तावेज़ मास्टर!", m100m:"100% पूरा!", contact:"संपर्क और सहायता", needHelp:"मदद चाहिए?", needHelpP:"PyMT5 SDK के बारे में सवाल हैं? अपने पसंदीदा मैसेंजर पर हमसे संपर्क करें!", tgDesc:"त्वरित उत्तर और समुदाय चैट", waDesc:"सीधा संदेश और वॉइस कॉल", emailDesc:"व्यावसायिक पूछताछ और साझेदारी" },
  fa: { track:"پیشرفت یادگیری", msReached:"نقطه‌عطف محقق شد!", msGreat:"پیشرفت عالی!", continue:"ادامه یادگیری", close:"بستن", totalPages:"کل صفحات مستندات", byCategory:"بر اساس دسته", reset:"بازنشانی پیشرفت", confirmReset:"آیا مطمئنید می‌خواهید همه پیشرفت را بازنشانی کنید؟", m25t:"یک‌چهارم راه!", m25m:"25% کامل شد!", m50t:"نیمه راه!", m50m:"50% کامل شد!", m75t:"نزدیک شدی!", m75m:"75% کامل شد!", m100t:"استاد مستندات!", m100m:"100% کامل شد!", contact:"تماس و پشتیبانی", needHelp:"کمک می‌خواهید؟", needHelpP:"درباره PyMT5 SDK سؤال دارید؟ از طریق پیام‌رسان دلخواه خود با ما در تماس باشید!", tgDesc:"پاسخ سریع و گفتگوی انجمن", waDesc:"پیام مستقیم و تماس صوتی", emailDesc:"درخواست‌های تجاری و همکاری" },
  ur: { track:"سیکھنے کی پیش رفت", msReached:"سنگ میل حاصل!", msGreat:"زبردست پیش رفت!", continue:"سیکھنا جاری رکھیں", close:"بند کریں", totalPages:"کل دستاویزی صفحات", byCategory:"زمرے کے لحاظ سے", reset:"پیش رفت ری سیٹ کریں", confirmReset:"کیا آپ واقعی تمام پیش رفت ری سیٹ کرنا چاہتے ہیں؟", m25t:"ایک چوتھائی مکمل!", m25m:"25% مکمل!", m50t:"آدھا راستہ!", m50m:"50% مکمل!", m75t:"بس پہنچنے والے ہیں!", m75m:"75% مکمل!", m100t:"دستاویزات کے ماہر!", m100m:"100% مکمل!", contact:"رابطہ اور معاونت", needHelp:"مدد چاہیے؟", needHelpP:"PyMT5 SDK کے بارے میں سوالات ہیں؟ اپنے پسندیدہ میسنجر پر ہم سے رابطہ کریں!", tgDesc:"فوری جوابات اور کمیونٹی چیٹ", waDesc:"براہ راست پیغام اور وائس کال", emailDesc:"کاروباری استفسارات اور شراکت داری" },
  bn: { track:"শেখার অগ্রগতি", msReached:"মাইলফলক অর্জিত!", msGreat:"দুর্দান্ত অগ্রগতি!", continue:"শেখা চালিয়ে যান", close:"বন্ধ করুন", totalPages:"মোট ডকুমেন্টেশন পৃষ্ঠা", byCategory:"বিভাগ অনুসারে", reset:"অগ্রগতি রিসেট করুন", confirmReset:"আপনি কি সত্যিই সমস্ত অগ্রগতি রিসেট করতে চান?", m25t:"এক-চতুর্থাংশ সম্পন্ন!", m25m:"25% সম্পন্ন!", m50t:"অর্ধেক পথ!", m50m:"50% সম্পন্ন!", m75t:"প্রায় পৌঁছে গেছেন!", m75m:"75% সম্পন্ন!", m100t:"ডকুমেন্টেশন মাস্টার!", m100m:"100% সম্পন্ন!", contact:"যোগাযোগ ও সহায়তা", needHelp:"সাহায্য দরকার?", needHelpP:"PyMT5 SDK সম্পর্কে প্রশ্ন আছে? আপনার পছন্দের মেসেঞ্জারে আমাদের সাথে যোগাযোগ করুন!", tgDesc:"দ্রুত উত্তর ও কমিউনিটি চ্যাট", waDesc:"সরাসরি বার্তা ও ভয়েস কল", emailDesc:"ব্যবসায়িক অনুসন্ধান ও অংশীদারিত্ব" },
  ta: { track:"கற்றல் முன்னேற்றம்", msReached:"மைல்கல் எட்டப்பட்டது!", msGreat:"அருமையான முன்னேற்றம்!", continue:"தொடர்ந்து கற்க", close:"மூடு", totalPages:"மொத்த ஆவணப் பக்கங்கள்", byCategory:"வகை வாரியாக", reset:"முன்னேற்றத்தை மீட்டமை", confirmReset:"அனைத்து முன்னேற்றத்தையும் மீட்டமைக்க விரும்புகிறீர்களா?", m25t:"கால் பகுதி முடிந்தது!", m25m:"25% முடிந்தது!", m50t:"பாதி தூரம்!", m50m:"50% முடிந்தது!", m75t:"கிட்டத்தட்ட முடிந்தது!", m75m:"75% முடிந்தது!", m100t:"ஆவண நிபுணர்!", m100m:"100% முடிந்தது!", contact:"தொடர்பு & ஆதரவு", needHelp:"உதவி தேவையா?", needHelpP:"PyMT5 SDK குறித்து கேள்விகளா? உங்கள் விருப்பமான மெசஞ்சர் மூலம் எங்களை தொடர்பு கொள்ளுங்கள்!", tgDesc:"விரைவான பதில்கள் & சமூக அரட்டை", waDesc:"நேரடி செய்திகள் & குரல் அழைப்புகள்", emailDesc:"வணிக விசாரணைகள் & கூட்டாண்மைகள்" },
  my: { track:"သင်ယူမှု တိုးတက်မှု", msReached:"မှတ်တိုင် ရောက်ပြီ!", msGreat:"တိုးတက်မှု အကောင်းဆုံး!", continue:"ဆက်လက် သင်ယူပါ", close:"ပိတ်ရန်", totalPages:"စာရွက်စာတမ်း စာမျက်နှာ စုစုပေါင်း", byCategory:"အမျိုးအစားအလိုက်", reset:"တိုးတက်မှု ပြန်လည်သတ်မှတ်ရန်", confirmReset:"တိုးတက်မှုအားလုံးကို ပြန်လည်သတ်မှတ်လိုသည်မှာ သေချာပါသလား?", m25t:"လေးပုံတစ်ပုံ ပြီးပြီ!", m25m:"25% ပြီးပြီ!", m50t:"တစ်ဝက် ရောက်ပြီ!", m50m:"50% ပြီးပြီ!", m75t:"နီးပါးပြီ!", m75m:"75% ပြီးပြီ!", m100t:"စာရွက်စာတမ်း ကျွမ်းကျင်သူ!", m100m:"100% ပြီးပြီ!", contact:"ဆက်သွယ်ရန် & အထောက်အပံ့", needHelp:"အကူအညီ လိုပါသလား?", needHelpP:"PyMT5 SDK အကြောင်း မေးခွန်းရှိပါသလား? သင်နှစ်သက်ရာ မက်ဆင်ဂျာမှ ဆက်သွယ်ပါ!", tgDesc:"လျင်မြန်သော တုံ့ပြန်မှု & အသိုင်းအဝိုင်း ချတ်", waDesc:"တိုက်ရိုက် မက်ဆေ့ & အသံခေါ်ဆိုမှု", emailDesc:"စီးပွားရေး စုံစမ်းမှု & ပူးပေါင်းဆောင်ရွက်မှု" },
  km: { track:"វឌ្ឍនភាពនៃការរៀន", msReached:"សម្រេចគោលដៅ!", msGreat:"វឌ្ឍនភាពល្អ!", continue:"បន្តរៀន", close:"បិទ", totalPages:"ចំនួនទំព័រឯកសារសរុប", byCategory:"តាមប្រភេទ", reset:"កំណត់វឌ្ឍនភាពឡើងវិញ", confirmReset:"តើអ្នកប្រាកដថាចង់កំណត់វឌ្ឍនភាពទាំងអស់ឡើងវិញមែនទេ?", m25t:"បានមួយភាគបួន!", m25m:"សម្រេច 25%!", m50t:"ពាក់កណ្ដាលផ្លូវ!", m50m:"សម្រេច 50%!", m75t:"ជិតដល់ហើយ!", m75m:"សម្រេច 75%!", m100t:"អ្នកជំនាញឯកសារ!", m100m:"សម្រេច 100%!", contact:"ទំនាក់ទំនង & ជំនួយ", needHelp:"ត្រូវការជំនួយ?", needHelpP:"មានសំណួរអំពី PyMT5 SDK? ទាក់ទងមកយើងតាមកម្មវិធីផ្ញើសាររបស់អ្នក!", tgDesc:"ការឆ្លើយតបរហ័ស & ការជជែកសហគមន៍", waDesc:"សារផ្ទាល់ & ការហៅជាសំឡេង", emailDesc:"សំណួរអាជីវកម្ម & ភាពជាដៃគូ" },
  lo: { track:"ຄວາມຄືບໜ້າການຮຽນຮູ້", msReached:"ບັນລຸເປົ້າໝາຍ!", msGreat:"ຄວາມຄືບໜ້າດີຫຼາຍ!", continue:"ຮຽນຮູ້ຕໍ່", close:"ປິດ", totalPages:"ຈຳນວນໜ້າເອກະສານທັງໝົດ", byCategory:"ຕາມໝວດ", reset:"ຣີເຊັດຄວາມຄືບໜ້າ", confirmReset:"ທ່ານແນ່ໃຈບໍ່ວ່າຕ້ອງການຣີເຊັດຄວາມຄືບໜ້າທັງໝົດ?", m25t:"ຜ່ານໜຶ່ງສ່ວນສີ່!", m25m:"ສຳເລັດ 25%!", m50t:"ເຄິ່ງທາງ!", m50m:"ສຳເລັດ 50%!", m75t:"ເກືອບຮອດແລ້ວ!", m75m:"ສຳເລັດ 75%!", m100t:"ຜູ້ຊ່ຽວຊານເອກະສານ!", m100m:"ສຳເລັດ 100%!", contact:"ຕິດຕໍ່ & ຊ່ວຍເຫຼືອ", needHelp:"ຕ້ອງການຄວາມຊ່ວຍເຫຼືອ?", needHelpP:"ມີຄຳຖາມກ່ຽວກັບ PyMT5 SDK? ຕິດຕໍ່ຫາພວກເຮົາຜ່ານແອັບສົ່ງຂໍ້ຄວາມທີ່ທ່ານມັກ!", tgDesc:"ຕອບໄວ & ສົນທະນາຊຸມຊົນ", waDesc:"ຂໍ້ຄວາມໂດຍກົງ & ໂທດ້ວຍສຽງ", emailDesc:"ສອບຖາມທຸລະກິດ & ການຮ່ວມມື" },
  he: { track:"התקדמות הלמידה", msReached:"אבן דרך הושגה!", msGreat:"התקדמות מצוינת!", continue:"המשך בלמידה", close:"סגור", totalPages:"סך עמודי התיעוד", byCategory:"לפי קטגוריה", reset:"אפס התקדמות", confirmReset:"האם אתה בטוח שברצונך לאפס את כל ההתקדמות?", m25t:"רבע מהדרך!", m25m:"25% הושלמו!", m50t:"חצי הדרך!", m50m:"50% הושלמו!", m75t:"כמעט שם!", m75m:"75% הושלמו!", m100t:"מאסטר התיעוד!", m100m:"100% הושלמו!", contact:"צור קשר ותמיכה", needHelp:"צריך עזרה?", needHelpP:"יש שאלות על PyMT5 SDK? פנה אלינו דרך אפליקציית ההודעות המועדפת עליך!", tgDesc:"תגובות מהירות וצ'אט קהילה", waDesc:"הודעות ישירות ושיחות קוליות", emailDesc:"פניות עסקיות ושיתופי פעולה" },
  tl: { track:"Pag-unlad sa pag-aaral", msReached:"Milestone naabot!", msGreat:"Mahusay na pag-unlad!", continue:"Magpatuloy sa pag-aaral", close:"Isara", totalPages:"Kabuuang pahina ng dokumentasyon", byCategory:"Ayon sa kategorya", reset:"I-reset ang pag-unlad", confirmReset:"Sigurado ka bang i-reset ang lahat ng pag-unlad?", m25t:"Isang-kapat na!", m25m:"25% tapos na!", m50t:"Kalahati na!", m50m:"50% tapos na!", m75t:"Malapit na!", m75m:"75% tapos na!", m100t:"Master ng dokumentasyon!", m100m:"100% tapos na!", contact:"Kontak at suporta", needHelp:"Kailangan ng tulong?", needHelpP:"May tanong tungkol sa PyMT5 SDK? Makipag-ugnayan sa amin sa iyong paboritong messenger!", tgDesc:"Mabilis na tugon at community chat", waDesc:"Direktang mensahe at voice call", emailDesc:"Mga katanungang pangnegosyo at partnership" },
  // alias kept for any old /fil/ bookmarks before folder rename to tl
  fil: { track:"Pag-unlad sa pag-aaral", msReached:"Milestone naabot!", msGreat:"Mahusay na pag-unlad!", continue:"Magpatuloy sa pag-aaral", close:"Isara", totalPages:"Kabuuang pahina ng dokumentasyon", byCategory:"Ayon sa kategorya", reset:"I-reset ang pag-unlad", confirmReset:"Sigurado ka bang i-reset ang lahat ng pag-unlad?", m25t:"Isang-kapat na!", m25m:"25% tapos na!", m50t:"Kalahati na!", m50m:"50% tapos na!", m75t:"Malapit na!", m75m:"75% tapos na!", m100t:"Master ng dokumentasyon!", m100m:"100% tapos na!", contact:"Kontak at suporta", needHelp:"Kailangan ng tulong?", needHelpP:"May tanong tungkol sa PyMT5 SDK? Makipag-ugnayan sa amin sa iyong paboritong messenger!", tgDesc:"Mabilis na tugon at community chat", waDesc:"Direktang mensahe at voice call", emailDesc:"Mga katanungang pangnegosyo at partnership" },
  'pt-BR': { track:"Progresso de aprendizado", msReached:"Marco alcançado!", msGreat:"Ótimo progresso!", continue:"Continuar aprendendo", close:"Fechar", totalPages:"Total de páginas de documentação", byCategory:"Por categoria", reset:"Redefinir progresso", confirmReset:"Tem certeza de que deseja redefinir todo o progresso?", m25t:"Um quarto do caminho!", m25m:"25% concluído!", m50t:"Na metade!", m50m:"50% concluído!", m75t:"Quase lá!", m75m:"75% concluído!", m100t:"Mestre da documentação!", m100m:"100% concluído!", contact:"Contato e suporte", needHelp:"Precisa de ajuda?", needHelpP:"Tem dúvidas sobre o SDK PyMT5? Fale conosco pelo seu mensageiro preferido!", tgDesc:"Respostas rápidas e chat da comunidade", waDesc:"Mensagens diretas e chamadas de voz", emailDesc:"Consultas comerciais e parcerias" }
};

function t(k) {
  const L = getDocsLocale();
  const d = UX_I18N[L] || UX_I18N.en;
  return (d && d[k] != null) ? d[k] : UX_I18N.en[k];
}

// Documentation structure for PyMT5 - ALL pages tracked
const DOC_STRUCTURE = {
  'guides': {
    name: 'Guides',
    pages: [
      'All_Guides/ENUMS_USAGE_REFERENCE',
      'All_Guides/GETTING_STARTED',
      'All_Guides/GLOSSARY',
      'All_Guides/GRPC_STREAM_MANAGEMENT',
      'All_Guides/MT5_For_Beginners',
      'All_Guides/PROJECT_MAP',
      'All_Guides/PROTOBUF_INSPECTOR_GUIDE',
      'All_Guides/RETURN_CODES_REFERENCE',
      'All_Guides/SDK_Ecosystem',
      'All_Guides/SYNC_VS_ASYNC',
      'All_Guides/USERCODE_SANDBOX_GUIDE',
      'All_Guides/Your_First_Project'
    ]
  },
  'mt5account': {
    name: 'MT5Account',
    pages: [
      'MT5Account/1. Account_Information/Account_Information.Overview',
      'MT5Account/1. Account_Information/account_info_double',
      'MT5Account/1. Account_Information/account_info_integer',
      'MT5Account/1. Account_Information/account_info_string',
      'MT5Account/1. Account_Information/account_summary',
      'MT5Account/2. Symbol_Information/Symbol_Information.Overview',
      'MT5Account/2. Symbol_Information/symbol_exist',
      'MT5Account/2. Symbol_Information/symbol_info_double',
      'MT5Account/2. Symbol_Information/symbol_info_integer',
      'MT5Account/2. Symbol_Information/symbol_info_margin_rate',
      'MT5Account/2. Symbol_Information/symbol_info_session_quote',
      'MT5Account/2. Symbol_Information/symbol_info_session_trade',
      'MT5Account/2. Symbol_Information/symbol_info_string',
      'MT5Account/2. Symbol_Information/symbol_info_tick',
      'MT5Account/2. Symbol_Information/symbol_is_synchronized',
      'MT5Account/2. Symbol_Information/symbol_name',
      'MT5Account/2. Symbol_Information/symbol_params_many',
      'MT5Account/2. Symbol_Information/symbol_select',
      'MT5Account/2. Symbol_Information/symbols_total',
      'MT5Account/3. Positions_Orders/Positions_Orders.Overview',
      'MT5Account/3. Positions_Orders/opened_orders',
      'MT5Account/3. Positions_Orders/opened_orders_tickets',
      'MT5Account/3. Positions_Orders/order_history',
      'MT5Account/3. Positions_Orders/positions_history',
      'MT5Account/3. Positions_Orders/positions_total',
      'MT5Account/3. Positions_Orders/tick_value_with_size',
      'MT5Account/4. Market_Depth/Market_Depth.Overview',
      'MT5Account/4. Market_Depth/market_book_add',
      'MT5Account/4. Market_Depth/market_book_get',
      'MT5Account/4. Market_Depth/market_book_release',
      'MT5Account/5. Trading_Operations/Trading_Operations.Overview',
      'MT5Account/5. Trading_Operations/order_calc_margin',
      'MT5Account/5. Trading_Operations/order_calc_profit',
      'MT5Account/5. Trading_Operations/order_check',
      'MT5Account/5. Trading_Operations/order_close',
      'MT5Account/5. Trading_Operations/order_modify',
      'MT5Account/5. Trading_Operations/order_send',
      'MT5Account/6. Streaming_Methods/Streaming_Methods.Overview',
      'MT5Account/6. Streaming_Methods/on_position_profit',
      'MT5Account/6. Streaming_Methods/on_positions_and_pending_orders_tickets',
      'MT5Account/6. Streaming_Methods/on_symbol_tick',
      'MT5Account/6. Streaming_Methods/on_trade',
      'MT5Account/6. Streaming_Methods/on_trade_transaction',
      'MT5Account/HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW',
      'MT5Account/HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW',
      'MT5Account/HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW',
      'MT5Account/HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW',
      'MT5Account/HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW',
      'MT5Account/HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW',
      'MT5Account/HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW',
      'MT5Account/HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW',
      'MT5Account/HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW',
      'MT5Account/HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW',
      'MT5Account/HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW',
      'MT5Account/HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW',
      'MT5Account/HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW',
      'MT5Account/HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW',
      'MT5Account/HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW',
      'MT5Account/HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW',
      'MT5Account/HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW',
      'MT5Account/HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW',
      'MT5Account/HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW',
      'MT5Account/HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW',
      'MT5Account/HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW',
      'MT5Account/HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW',
      'MT5Account/HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW',
      'MT5Account/HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW',
      'MT5Account/HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW',
      'MT5Account/MT5Account.Master.Overview'
    ]
  },
  'mt5service': {
    name: 'MT5Service',
    pages: [
      'MT5Service/1. Account_Information',
      'MT5Service/2. Symbol_Information',
      'MT5Service/3. Positions_Orders',
      'MT5Service/4. Market_Depth',
      'MT5Service/5. Trading_Operations',
      'MT5Service/6. Streaming_Methods',
      'MT5Service/MT5Service.Overview'
    ]
  },
  'mt5sugar': {
    name: 'MT5Sugar',
    pages: [
      'MT5Sugar/1. Connection/is_connected',
      'MT5Sugar/1. Connection/ping',
      'MT5Sugar/1. Connection/quick_connect',
      'MT5Sugar/10. Risk_Management/calculate_position_size',
      'MT5Sugar/10. Risk_Management/calculate_required_margin',
      'MT5Sugar/10. Risk_Management/can_open_position',
      'MT5Sugar/10. Risk_Management/get_max_lot_size',
      'MT5Sugar/2. Account_Properties/balance_property',
      'MT5Sugar/2. Account_Properties/get_account_info',
      'MT5Sugar/2. Account_Properties/get_balance',
      'MT5Sugar/2. Account_Properties/get_equity',
      'MT5Sugar/2. Account_Properties/get_floating_profit',
      'MT5Sugar/2. Account_Properties/get_free_margin',
      'MT5Sugar/2. Account_Properties/get_margin',
      'MT5Sugar/2. Account_Properties/get_margin_level',
      'MT5Sugar/3. Prices_Quotes/get_ask',
      'MT5Sugar/3. Prices_Quotes/get_bid',
      'MT5Sugar/3. Prices_Quotes/get_price_info',
      'MT5Sugar/3. Prices_Quotes/get_spread',
      'MT5Sugar/3. Prices_Quotes/wait_for_price',
      'MT5Sugar/4. Simple_Trading/buy_limit',
      'MT5Sugar/4. Simple_Trading/buy_market',
      'MT5Sugar/4. Simple_Trading/buy_stop',
      'MT5Sugar/4. Simple_Trading/sell_limit',
      'MT5Sugar/4. Simple_Trading/sell_market',
      'MT5Sugar/4. Simple_Trading/sell_stop',
      'MT5Sugar/5. Trading_With_SLTP/buy_limit_with_sltp',
      'MT5Sugar/5. Trading_With_SLTP/buy_market_with_sltp',
      'MT5Sugar/5. Trading_With_SLTP/sell_limit_with_sltp',
      'MT5Sugar/5. Trading_With_SLTP/sell_market_with_sltp',
      'MT5Sugar/6. Position_Management/close_all_positions',
      'MT5Sugar/6. Position_Management/close_position',
      'MT5Sugar/6. Position_Management/close_position_partial',
      'MT5Sugar/6. Position_Management/modify_position_sl',
      'MT5Sugar/6. Position_Management/modify_position_sltp',
      'MT5Sugar/6. Position_Management/modify_position_tp',
      'MT5Sugar/7. Position_Information/count_open_positions',
      'MT5Sugar/7. Position_Information/get_open_positions',
      'MT5Sugar/7. Position_Information/get_position_by_ticket',
      'MT5Sugar/7. Position_Information/get_positions_by_symbol',
      'MT5Sugar/7. Position_Information/get_profit_by_symbol',
      'MT5Sugar/7. Position_Information/get_total_profit',
      'MT5Sugar/7. Position_Information/has_open_position',
      'MT5Sugar/8. History_Statistics/get_daily_stats',
      'MT5Sugar/8. History_Statistics/get_deals',
      'MT5Sugar/8. History_Statistics/get_profit',
      'MT5Sugar/9. Symbol_Information/get_all_symbols',
      'MT5Sugar/9. Symbol_Information/get_min_stop_level',
      'MT5Sugar/9. Symbol_Information/get_symbol_digits',
      'MT5Sugar/9. Symbol_Information/get_symbol_info',
      'MT5Sugar/9. Symbol_Information/is_symbol_available',
      'MT5Sugar/MT5Sugar.Master.Overview'
    ]
  },
  'strategies': {
    name: 'Strategies',
    pages: [
      'Strategies/Strategies.Master.Overview',
      'Strategies/Orchestrators/TrailingStop',
      'Strategies/Orchestrators/PositionScaler',
      'Strategies/Orchestrators/GridTrader',
      'Strategies/Orchestrators/RiskManager',
      'Strategies/Orchestrators/PortfolioRebalancer'
    ]
  }
};

function initProgressTracker() {
  // Track current page visit
  trackPageVisit();

  // Create and inject progress bar
  createProgressBar();

  // Update progress display
  updateProgressDisplay();

  // Track link clicks for navigation
  trackLinkClicks();

  // Track browser back/forward navigation
  window.addEventListener('popstate', function() {
    setTimeout(() => {
      trackPageVisit();
      updateProgressDisplay();
    }, 100);
  });

  // Track dynamic content changes (for Material for MkDocs instant loading)
  if (window.MutationObserver) {
    const observer = new MutationObserver(function(mutations) {
      mutations.forEach(function(mutation) {
        if (mutation.type === 'childList' && mutation.target.classList.contains('md-content')) {
          setTimeout(() => {
            trackPageVisit();
            updateProgressDisplay();
          }, 100);
        }
      });
    });

    const contentElement = document.querySelector('.md-content');
    if (contentElement) {
      observer.observe(contentElement, { childList: true, subtree: true });
    }
  }
}

function trackLinkClicks() {
  // Track all internal documentation links
  document.addEventListener('click', function(e) {
    const link = e.target.closest('a[href]');
    if (!link) return;

    const href = link.getAttribute('href');

    // Skip external links, anchors, and non-doc links
    if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:')) {
      return;
    }

    // Wait a bit for navigation to complete, then track
    setTimeout(() => {
      const oldProgress = getProgress();
      const oldCount = oldProgress.visitedPages.length;

      trackPageVisit();

      const newProgress = getProgress();
      const newCount = newProgress.visitedPages.length;

      // Only update display if progress actually changed
      if (newCount > oldCount) {
        updateProgressDisplay();
      }
    }, 200);
  }, true);
}

function trackPageVisit() {
  const currentPath = getCurrentPagePath();
  if (!currentPath) return;

  const progress = getProgress();
  if (!progress.visitedPages.includes(currentPath)) {
    progress.visitedPages.push(currentPath);
    progress.lastVisit = new Date().toISOString();
    saveProgress(progress);
  }
}

function getCurrentPagePath() {
  // Get current page path from URL
  let path = window.location.pathname;

  // Remove .html extension if present
  path = path.replace(/\.html$/, '');

  // Try multiple patterns to extract the page path
  // Pattern 1: GitHub Pages - /PyMT5/path/to/page/
  let match = path.match(/\/PyMT5\/(.+?)(?:\/)?$/);
  if (match && match[1] !== '') {
    // Decode URL encoding (e.g., %20 -> space)
    return decodeURIComponent(match[1].replace(/\/$/, ''));
  }

  // Pattern 2: Local server - /path/to/page/
  match = path.match(/^\/(.+?)(?:\/)?$/);
  if (match && match[1] !== '' && match[1] !== 'index') {
    // Decode URL encoding (e.g., %20 -> space)
    return decodeURIComponent(match[1].replace(/\/$/, ''));
  }

  // Pattern 3: Index page
  if (path === '/' || path === '/PyMT5/' || path === '/index' || path === '/PyMT5/index') {
    return 'index';
  }

  console.log('Could not extract page path from:', path);
  return null;
}

function getProgress() {
  const stored = localStorage.getItem(PROGRESS_STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Failed to parse progress data:', e);
    }
  }

  // Default progress structure
  return {
    visitedPages: [],
    lastVisit: new Date().toISOString()
  };
}

function saveProgress(progress) {
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
}

function createProgressBar() {
  // Check if progress bar already exists
  if (document.getElementById('progress-float-btn')) return;

  const progressHTML = `
    <!-- Mini Header Progress Bar -->
    <div class="header-progress-bar">
      <div class="header-progress-fill" id="header-progress-fill" style="width: 0%"></div>
    </div>

    <!-- Floating Button with Circular Progress -->
    <button id="progress-float-btn" class="progress-float-btn" title="${t('track')}">
      <!-- Circular Progress SVG -->
      <svg class="progress-ring" width="66" height="66">
        <defs>
          <linearGradient id="progress-gradient-light" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0078D4"/>
            <stop offset="100%" stop-color="#00D9C0"/>
          </linearGradient>
          <linearGradient id="progress-gradient-dark" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#00D9C0"/>
            <stop offset="100%" stop-color="#0078D4"/>
          </linearGradient>
        </defs>
        <!-- Background circle -->
        <circle class="progress-ring-circle progress-ring-bg" cx="33" cy="33" r="30"></circle>
        <!-- Progress circle -->
        <circle id="progress-ring-fill" class="progress-ring-circle progress-ring-fill"
                cx="33" cy="33" r="30"
                stroke-dasharray="188.5"
                stroke-dashoffset="188.5"></circle>
      </svg>
      <span class="progress-badge" id="progress-badge">0%</span>
    </button>

    <!-- Milestone Celebration Modal -->
    <div id="milestone-modal" class="milestone-modal">
      <div class="milestone-icon" id="milestone-icon">🎉</div>
      <h2 class="milestone-title" id="milestone-title">${t('msReached')}</h2>
      <p class="milestone-message" id="milestone-message">${t('msGreat')}</p>
      <button class="milestone-close" id="milestone-close">${t('continue')}</button>
    </div>

    <!-- Confetti Container -->
    <div id="confetti-container" class="confetti-container"></div>

    <!-- Side Panel -->
    <div id="progress-panel" class="progress-panel">
      <div class="progress-panel-header">
        <h3>${t('track')}</h3>
        <button id="progress-panel-close" class="progress-panel-close" title="${t('close')}">&times;</button>
      </div>

      <div class="progress-panel-content">
        <div class="progress-overall-section">
          <div class="progress-stats">
            <span class="progress-count" id="overall-progress-text">0 / 0</span>
            <span class="progress-percentage" id="overall-progress-pct">0%</span>
          </div>
          <div class="progress-bar-wrapper">
            <div class="progress-bar-fill" id="overall-progress-fill"></div>
          </div>
          <p class="progress-subtitle">${t('totalPages')}</p>
        </div>

        <div class="progress-categories-section">
          <h4>${t('byCategory')}</h4>
          <div id="progress-categories"></div>
        </div>

        <button id="progress-reset-btn" class="progress-reset-btn-panel">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path>
            <path d="M21 3v5h-5"></path>
            <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path>
            <path d="M3 21v-5h5"></path>
          </svg>
          ${t('reset')}
        </button>
      </div>
    </div>

    <!-- Overlay -->
    <div id="progress-overlay" class="progress-overlay"></div>
  `;

  // Insert at end of body
  document.body.insertAdjacentHTML('beforeend', progressHTML);

  // Add event listeners
  document.getElementById('progress-float-btn').addEventListener('click', openProgressPanel);
  document.getElementById('progress-panel-close').addEventListener('click', closeProgressPanel);
  document.getElementById('progress-overlay').addEventListener('click', closeProgressPanel);
  document.getElementById('progress-reset-btn').addEventListener('click', resetProgress);
  document.getElementById('milestone-close').addEventListener('click', closeMilestoneModal);
}

function openProgressPanel() {
  document.getElementById('progress-panel').classList.add('open');
  document.getElementById('progress-overlay').classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeProgressPanel() {
  document.getElementById('progress-panel').classList.remove('open');
  document.getElementById('progress-overlay').classList.remove('visible');
  document.body.style.overflow = '';
}

function updateProgressDisplay() {
  const progress = getProgress();
  const stats = calculateProgress(progress);

  const percentage = Math.round(stats.overall.percentage);

  // Get old percentage for milestone checking
  const oldPercentage = parseFloat(localStorage.getItem('last_percentage') || '0');
  localStorage.setItem('last_percentage', percentage.toString());

  // Update floating button badge with pulse
  const badge = document.getElementById('progress-badge');
  if (badge) {
    badge.textContent = percentage + '%';
    // Trigger pulse animation
    badge.classList.remove('pulse');
    void badge.offsetWidth; // Force reflow
    badge.classList.add('pulse');
  }

  // Update circular progress ring
  const progressRing = document.getElementById('progress-ring-fill');
  if (progressRing) {
    const circumference = 2 * Math.PI * 30; // radius = 30
    const offset = circumference - (percentage / 100) * circumference;
    progressRing.style.strokeDashoffset = offset;
  }

  // Update header progress bar
  const headerFill = document.getElementById('header-progress-fill');
  if (headerFill) {
    headerFill.style.width = percentage + '%';
  }

  // Update overall progress in panel
  const overallFill = document.getElementById('overall-progress-fill');
  const overallText = document.getElementById('overall-progress-text');
  const overallPct = document.getElementById('overall-progress-pct');

  if (overallFill) {
    overallFill.style.width = percentage + '%';
  }

  if (overallText) {
    overallText.textContent = `${stats.overall.completed} / ${stats.overall.total}`;
  }

  if (overallPct) {
    overallPct.textContent = percentage + '%';
  }

  // Update category progress
  const categoriesContainer = document.getElementById('progress-categories');
  if (categoriesContainer) {
    categoriesContainer.innerHTML = '';

    Object.entries(stats.categories).forEach(([key, cat]) => {
      const catPercentage = Math.round(cat.percentage);
      const categoryHTML = `
        <div class="progress-category">
          <div class="progress-category-header">
            <span class="progress-category-name">${cat.name}</span>
            <span class="progress-category-count">${cat.completed}/${cat.total}</span>
          </div>
          <div class="progress-bar-wrapper small">
            <div class="progress-bar-fill" style="width: ${catPercentage}%"></div>
          </div>
        </div>
      `;
      categoriesContainer.insertAdjacentHTML('beforeend', categoryHTML);
    });
  }

  // Check for milestones
  checkMilestones(oldPercentage, percentage);
}

function calculateProgress(progress) {
  const stats = {
    overall: { completed: 0, total: 0, percentage: 0 },
    categories: {}
  };

  Object.entries(DOC_STRUCTURE).forEach(([key, category]) => {
    const total = category.pages.length;
    const completed = category.pages.filter(page =>
      progress.visitedPages.includes(page)
    ).length;

    stats.categories[key] = {
      name: category.name,
      completed: completed,
      total: total,
      percentage: total > 0 ? (completed / total) * 100 : 0
    };

    stats.overall.completed += completed;
    stats.overall.total += total;
  });

  stats.overall.percentage = stats.overall.total > 0
    ? (stats.overall.completed / stats.overall.total) * 100
    : 0;

  return stats;
}

function checkMilestones(oldPercentage, newPercentage) {
  const milestones = [25, 50, 75, 100];
  const shownMilestones = JSON.parse(localStorage.getItem('shown_milestones') || '[]');

  for (const milestone of milestones) {
    // Check if we just reached this milestone and haven't shown it yet
    if (oldPercentage < milestone && newPercentage >= milestone && !shownMilestones.includes(milestone)) {
      showMilestoneModal(milestone);
      shownMilestones.push(milestone);
      localStorage.setItem('shown_milestones', JSON.stringify(shownMilestones));
      break; // Show only one milestone at a time
    }
  }
}

function showMilestoneModal(percentage) {
  const milestones = {
    25: { icon: '🌟', title: t('m25t'), message: t('m25m') },
    50: { icon: '🎯', title: t('m50t'), message: t('m50m') },
    75: { icon: '🚀', title: t('m75t'), message: t('m75m') },
    100: { icon: '🏆', title: t('m100t'), message: t('m100m') }
  };

  const milestone = milestones[percentage];
  if (!milestone) return;

  const modal = document.getElementById('milestone-modal');
  const icon = document.getElementById('milestone-icon');
  const title = document.getElementById('milestone-title');
  const message = document.getElementById('milestone-message');

  if (modal && icon && title && message) {
    icon.textContent = milestone.icon;
    title.textContent = milestone.title;
    message.textContent = milestone.message;

    modal.classList.add('show');

    // Launch confetti for 100%
    if (percentage === 100) {
      launchConfetti();
    }

    // Auto-close after 5 seconds
    setTimeout(() => {
      closeMilestoneModal();
    }, 5000);
  }
}

function closeMilestoneModal() {
  const modal = document.getElementById('milestone-modal');
  if (modal) {
    modal.classList.remove('show');
  }
}

function launchConfetti() {
  const container = document.getElementById('confetti-container');
  if (!container) return;

  const colors = ['#0078D4', '#00D9C0', '#FFD700', '#FF6B9D', '#C471ED', '#12D8FA'];
  const confettiCount = 150;

  for (let i = 0; i < confettiCount; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.animationDelay = Math.random() * 0.5 + 's';
    confetti.style.animationDuration = (Math.random() * 1 + 2) + 's';

    container.appendChild(confetti);

    // Trigger animation
    setTimeout(() => {
      confetti.classList.add('active');
    }, 10);

    // Remove after animation
    setTimeout(() => {
      confetti.remove();
    }, 3500);
  }
}

function resetProgress() {
  if (confirm(t('confirmReset'))) {
    localStorage.removeItem(PROGRESS_STORAGE_KEY);
    localStorage.removeItem('last_percentage');
    localStorage.removeItem('shown_milestones');
    updateProgressDisplay();
    console.log('Progress reset');
  }
}

// ============================================================================
// CONTACT PANEL - Quick access to support channels
// ============================================================================

function initContactPanel() {
  // Create and inject contact button and panel
  createContactPanel();
}

function createContactPanel() {
  // Check if contact panel already exists
  if (document.getElementById('contact-float-btn')) return;

  const contactHTML = `
    <!-- Floating Contact Button -->
    <button id="contact-float-btn" class="contact-float-btn" title="${t('contact')}">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
      </svg>
    </button>

    <!-- Contact Side Panel -->
    <div id="contact-panel" class="contact-panel">
      <div class="contact-panel-header">
        <h3>💬 ${t('contact')}</h3>
        <button id="contact-panel-close" class="contact-panel-close" title="${t('close')}">&times;</button>
      </div>

      <div class="contact-panel-content">
        <div class="contact-intro">
          <h4>${t('needHelp')}</h4>
          <p>${t('needHelpP')}</p>
        </div>

        <div class="contact-buttons">
          <!-- Telegram Button -->
          <a href="https://t.me/MetaRPC_Support" target="_blank" class="contact-btn contact-btn-telegram">
            <div class="contact-btn-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.562 8.161l-1.84 8.673c-.139.622-.502.775-.998.483l-2.764-2.037-1.332 1.282c-.147.147-.271.271-.556.271l.199-2.815 5.139-4.643c.224-.199-.048-.31-.347-.111l-6.355 4.003-2.737-.856c-.595-.187-.607-.595.125-.881l10.703-4.124c.496-.182.93.114.762.877z"/>
              </svg>
            </div>
            <div class="contact-btn-content">
              <div class="contact-btn-title">Telegram</div>
              <div class="contact-btn-desc">${t('tgDesc')}</div>
            </div>
          </a>

          <!-- WhatsApp Button -->
          <a href="https://wa.me/79956432506" target="_blank" class="contact-btn contact-btn-whatsapp">
            <div class="contact-btn-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </div>
            <div class="contact-btn-content">
              <div class="contact-btn-title">WhatsApp</div>
              <div class="contact-btn-desc">${t('waDesc')}</div>
            </div>
          </a>

          <!-- Email Button -->
          <a href="mailto:metarpc.helpers@gmail.com" class="contact-btn contact-btn-email">
            <div class="contact-btn-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
            </div>
            <div class="contact-btn-content">
              <div class="contact-btn-title">Email</div>
              <div class="contact-btn-desc">${t('emailDesc')}</div>
            </div>
          </a>
        </div>
      </div>
    </div>

    <!-- Contact Overlay -->
    <div id="contact-overlay" class="progress-overlay"></div>
  `;

  // Insert at end of body
  document.body.insertAdjacentHTML('beforeend', contactHTML);

  // Add event listeners
  document.getElementById('contact-float-btn').addEventListener('click', openContactPanel);
  document.getElementById('contact-panel-close').addEventListener('click', closeContactPanel);
  document.getElementById('contact-overlay').addEventListener('click', closeContactPanel);
}

function openContactPanel() {
  document.getElementById('contact-panel').classList.add('open');
  document.getElementById('contact-overlay').classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeContactPanel() {
  document.getElementById('contact-panel').classList.remove('open');
  document.getElementById('contact-overlay').classList.remove('visible');
  document.body.style.overflow = '';
}
