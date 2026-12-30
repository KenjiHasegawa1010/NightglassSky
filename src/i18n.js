const LANGS = {
  ja: ['日本語','ja-JP'], en: ['English','en-GB'], zh_CN: ['简体中文','zh-CN'], zh_TW: ['繁體中文','zh-TW'],
  ko: ['한국어','ko-KR'], fr: ['Français','fr-FR'], de: ['Deutsch','de-DE'], es: ['Español','es-ES'],
  it: ['Italiano','it-IT'], pt_BR: ['Português','pt-BR'], ru: ['Русский','ru-RU'], ar: ['العربية','ar'],
  hi: ['हिन्दी','hi-IN'], id: ['Bahasa Indonesia','id-ID'], th: ['ไทย','th-TH']
};
const KEYS = 'eyebrow|title|subtitle|chart|chartHint|settings|date|time|now|live|paused|location|city|lat|lon|zone|advanced|display|lines|labels|grid|find|choose|clear|above|below|alt|az|mag|star|day|night|legend|hint|data|close|language|local|north|east|south|west|ne|se|sw|nw|stepBack|stepForward|custom|selected|noMatch|reset|note'.split('|');
const WORDS = {
ja: '観測ツール|星座早見盤|日時と場所を合わせて、空の星座を見つけましょう。|全天星図|天頂を中心とした方位図|観測設定|日付|時刻|現在時刻に戻す|自動更新中|時刻を固定|観測地点|都市|緯度|経度|タイムゾーン|座標を編集|表示設定|星座線|星座名|高度・方位線|星座を探す|星座を選択|選択を解除|地平線の上|地平線の下|高度|方位|等級|恒星|昼の空|夜の空|星の明るさ|星を選択すると詳細を表示します|データと出典|閉じる|言語|現地時刻|北|東|南|西|北東|南東|南西|北西|前日|翌日|カスタム|選択中|見つかりません|初期設定に戻す|星図は昼間も表示されます',
en: 'Observation tools|Planisphere|Explore the constellations for any date, time and place.|Sky chart|Zenith-centred azimuthal view|Observation settings|Date|Time|Return to now|Live time|Time fixed|Observation site|City|Latitude|Longitude|Time zone|Edit coordinates|Display settings|Constellation lines|Constellation names|Altitude and azimuth grid|Find a constellation|Select a constellation|Clear selection|Above horizon|Below horizon|Altitude|Azimuth|Magnitude|Star|Day sky|Night sky|Star brightness|Select a star to see its details|Data and credits|Close|Language|Local time|N|E|S|W|NE|SE|SW|NW|Previous day|Next day|Custom|Selected|No match|Reset settings|The chart remains visible during daylight',
zh_CN: '观测工具|星座速览图|选择日期、时间和地点，寻找天空中的星座。|全天星图|以天顶为中心的方位图|观测设置|日期|时间|返回当前时间|实时更新|时间固定|观测地点|城市|纬度|经度|时区|编辑坐标|显示设置|星座连线|星座名称|高度方位网格|寻找星座|选择星座|清除选择|地平线上方|地平线下方|高度|方位|星等|恒星|白昼天空|夜间天空|恒星亮度|选择恒星查看详情|数据与来源|关闭|语言|当地时间|北|东|南|西|东北|东南|西南|西北|前一天|后一天|自定义|已选择|没有匹配|重置设置|白天也会显示星图',
zh_TW: '觀測工具|星座速覽圖|選擇日期、時間和地點，尋找天空中的星座。|全天星圖|以天頂為中心的方位圖|觀測設定|日期|時間|返回目前時間|即時更新|時間固定|觀測地點|城市|緯度|經度|時區|編輯座標|顯示設定|星座連線|星座名稱|高度方位網格|尋找星座|選擇星座|清除選擇|地平線上方|地平線下方|高度|方位|星等|恆星|白晝天空|夜間天空|恆星亮度|選擇恆星查看詳情|資料與來源|關閉|語言|當地時間|北|東|南|西|東北|東南|西南|西北|前一天|後一天|自訂|已選擇|沒有符合項目|重設設定|白天也會顯示星圖',
ko: '관측 도구|별자리 관측판|날짜와 장소를 맞추고 하늘의 별자리를 찾아보세요.|전체 하늘 지도|천정 중심 방위도|관측 설정|날짜|시간|현재 시간으로|실시간 갱신|시간 고정|관측 장소|도시|위도|경도|시간대|좌표 편집|표시 설정|별자리 선|별자리 이름|고도 방위 격자|별자리 찾기|별자리 선택|선택 해제|지평선 위|지평선 아래|고도|방위|등급|항성|낮하늘|밤하늘|별의 밝기|별을 선택해 자세히 보기|자료 및 출처|닫기|언어|현지 시간|북|동|남|서|북동|남동|남서|북서|이전 날|다음 날|사용자 지정|선택됨|검색 결과 없음|설정 초기화|낮에도 별 지도가 표시됩니다',
fr: 'Outils d’observation|Carte du ciel|Explorez les constellations selon la date, l’heure et le lieu.|Carte céleste|Vue azimutale centrée sur le zénith|Réglages d’observation|Date|Heure|Revenir à l’heure actuelle|Heure en direct|Heure fixe|Lieu d’observation|Ville|Latitude|Longitude|Fuseau horaire|Modifier les coordonnées|Affichage|Lignes des constellations|Noms des constellations|Grille altitude et azimut|Chercher une constellation|Choisir une constellation|Effacer la sélection|Au-dessus de l’horizon|Sous l’horizon|Altitude|Azimut|Magnitude|Étoile|Ciel de jour|Ciel de nuit|Éclat des étoiles|Sélectionnez une étoile pour voir ses détails|Données et crédits|Fermer|Langue|Heure locale|N|E|S|O|NE|SE|SO|NO|Jour précédent|Jour suivant|Personnalisé|Sélectionné|Aucun résultat|Réinitialiser|La carte reste visible en journée',
de: 'Beobachtungswerkzeuge|Sternkarte|Entdecken Sie Sternbilder für jedes Datum und jeden Ort.|Himmelskarte|Azimutansicht mit Zenit im Zentrum|Beobachtungseinstellungen|Datum|Uhrzeit|Zur aktuellen Zeit|Live-Zeit|Zeit fixiert|Beobachtungsort|Stadt|Breitengrad|Längengrad|Zeitzone|Koordinaten bearbeiten|Anzeige|Sternbildlinien|Sternbildnamen|Höhen- und Azimutgitter|Sternbild suchen|Sternbild auswählen|Auswahl aufheben|Über dem Horizont|Unter dem Horizont|Höhe|Azimut|Helligkeit|Stern|Taghimmel|Nachthimmel|Sternhelligkeit|Stern auswählen, um Details zu sehen|Daten und Quellen|Schließen|Sprache|Ortszeit|N|O|S|W|NO|SO|SW|NW|Vorheriger Tag|Nächster Tag|Benutzerdefiniert|Ausgewählt|Kein Treffer|Einstellungen zurücksetzen|Die Karte bleibt tagsüber sichtbar',
es: 'Herramientas de observación|Planisferio celeste|Explora las constelaciones según la fecha, hora y lugar.|Mapa del cielo|Vista acimutal centrada en el cenit|Ajustes de observación|Fecha|Hora|Volver a la hora actual|Hora en vivo|Hora fija|Lugar de observación|Ciudad|Latitud|Longitud|Zona horaria|Editar coordenadas|Visualización|Líneas de constelación|Nombres de constelaciones|Cuadrícula de altura y acimut|Buscar constelación|Elegir constelación|Borrar selección|Sobre el horizonte|Bajo el horizonte|Altitud|Acimut|Magnitud|Estrella|Cielo diurno|Cielo nocturno|Brillo estelar|Selecciona una estrella para ver detalles|Datos y créditos|Cerrar|Idioma|Hora local|N|E|S|O|NE|SE|SO|NO|Día anterior|Día siguiente|Personalizado|Seleccionado|Sin resultados|Restablecer ajustes|El mapa sigue visible de día',
it: 'Strumenti di osservazione|Planisfero celeste|Esplora le costellazioni per ogni data, ora e luogo.|Mappa del cielo|Vista azimutale centrata sullo zenit|Impostazioni di osservazione|Data|Ora|Torna all’ora attuale|Ora in tempo reale|Ora fissa|Luogo di osservazione|Città|Latitudine|Longitudine|Fuso orario|Modifica coordinate|Visualizzazione|Linee delle costellazioni|Nomi delle costellazioni|Griglia altezza e azimut|Cerca costellazione|Scegli costellazione|Cancella selezione|Sopra l’orizzonte|Sotto l’orizzonte|Altezza|Azimut|Magnitudine|Stella|Cielo diurno|Cielo notturno|Luminosità stellare|Seleziona una stella per i dettagli|Dati e fonti|Chiudi|Lingua|Ora locale|N|E|S|O|NE|SE|SO|NO|Giorno precedente|Giorno successivo|Personalizzato|Selezionato|Nessun risultato|Ripristina impostazioni|La mappa resta visibile di giorno',
pt_BR: 'Ferramentas de observação|Planisfério celeste|Explore as constelações para qualquer data, hora e lugar.|Mapa do céu|Vista azimutal centrada no zênite|Configurações de observação|Data|Hora|Voltar à hora atual|Hora ao vivo|Hora fixa|Local de observação|Cidade|Latitude|Longitude|Fuso horário|Editar coordenadas|Exibição|Linhas das constelações|Nomes das constelações|Grade de altitude e azimute|Buscar constelação|Escolher constelação|Limpar seleção|Acima do horizonte|Abaixo do horizonte|Altitude|Azimute|Magnitude|Estrela|Céu diurno|Céu noturno|Brilho das estrelas|Selecione uma estrela para ver detalhes|Dados e créditos|Fechar|Idioma|Hora local|N|L|S|O|NE|SE|SO|NO|Dia anterior|Dia seguinte|Personalizado|Selecionado|Nenhum resultado|Restaurar configurações|O mapa permanece visível de dia',
ru: 'Инструменты наблюдения|Карта звёздного неба|Изучайте созвездия для любой даты, времени и места.|Карта неба|Азимутальная проекция с зенитом в центре|Настройки наблюдения|Дата|Время|Вернуться к текущему времени|Точное время|Время зафиксировано|Место наблюдения|Город|Широта|Долгота|Часовой пояс|Изменить координаты|Отображение|Линии созвездий|Названия созвездий|Сетка высоты и азимута|Найти созвездие|Выбрать созвездие|Снять выбор|Над горизонтом|Под горизонтом|Высота|Азимут|Звёздная величина|Звезда|Дневное небо|Ночное небо|Яркость звёзд|Выберите звезду для просмотра деталей|Данные и источники|Закрыть|Язык|Местное время|С|В|Ю|З|СВ|ЮВ|ЮЗ|СЗ|Предыдущий день|Следующий день|Свой вариант|Выбрано|Нет совпадений|Сбросить настройки|Карта видна и днём',
ar: 'أدوات الرصد|خريطة النجوم|استكشف الكوكبات حسب التاريخ والوقت والمكان.|خريطة السماء|إسقاط سمتي مركزه سمت الرأس|إعدادات الرصد|التاريخ|الوقت|العودة إلى الوقت الحالي|الوقت مباشر|الوقت ثابت|موقع الرصد|المدينة|خط العرض|خط الطول|المنطقة الزمنية|تعديل الإحداثيات|إعدادات العرض|خطوط الكوكبات|أسماء الكوكبات|شبكة الارتفاع والسمت|البحث عن كوكبة|اختر كوكبة|إلغاء التحديد|فوق الأفق|تحت الأفق|الارتفاع|السمت|القدر الظاهري|نجم|سماء النهار|سماء الليل|سطوع النجوم|اختر نجماً لعرض التفاصيل|البيانات والمصادر|إغلاق|اللغة|التوقيت المحلي|ش|ق|ج|غ|ش ق|ج ق|ج غ|ش غ|اليوم السابق|اليوم التالي|مخصص|محدد|لا توجد نتائج|إعادة ضبط الإعدادات|تبقى الخريطة ظاهرة نهاراً',
hi: 'अवलोकन उपकरण|तारामंडल मानचित्र|तारीख, समय और स्थान के अनुसार तारामंडल खोजें।|आकाश मानचित्र|खम केंद्रित दिगंशीय दृश्य|अवलोकन सेटिंग|तारीख|समय|वर्तमान समय पर लौटें|लाइव समय|समय स्थिर|अवलोकन स्थान|शहर|अक्षांश|देशांतर|समय क्षेत्र|निर्देशांक बदलें|प्रदर्शन सेटिंग|तारामंडल रेखाएँ|तारामंडल नाम|उन्नतांश और दिगंश ग्रिड|तारामंडल खोजें|तारामंडल चुनें|चयन हटाएँ|क्षितिज के ऊपर|क्षितिज के नीचे|उन्नतांश|दिगंश|कांतिमान|तारा|दिन का आकाश|रात का आकाश|तारों की चमक|विवरण के लिए तारा चुनें|डेटा और स्रोत|बंद करें|भाषा|स्थानीय समय|उ|पू|द|प|उपू|दपू|दप|उप|पिछला दिन|अगला दिन|कस्टम|चयनित|कोई परिणाम नहीं|सेटिंग रीसेट करें|मानचित्र दिन में भी दिखाई देता है',
id: 'Alat pengamatan|Peta bintang|Jelajahi rasi bintang menurut tanggal, waktu, dan lokasi.|Peta langit|Tampilan azimut berpusat di zenit|Pengaturan pengamatan|Tanggal|Waktu|Kembali ke waktu kini|Waktu langsung|Waktu tetap|Lokasi pengamatan|Kota|Lintang|Bujur|Zona waktu|Ubah koordinat|Pengaturan tampilan|Garis rasi|Nama rasi|Kisi ketinggian dan azimut|Cari rasi|Pilih rasi|Hapus pilihan|Di atas cakrawala|Di bawah cakrawala|Ketinggian|Azimut|Magnitudo|Bintang|Langit siang|Langit malam|Kecerlangan bintang|Pilih bintang untuk melihat detail|Data dan sumber|Tutup|Bahasa|Waktu setempat|U|T|S|B|TL|TG|BD|BL|Hari sebelumnya|Hari berikutnya|Kustom|Dipilih|Tidak ditemukan|Atur ulang|Peta tetap terlihat pada siang hari',
th: 'เครื่องมือสังเกตการณ์|แผนที่ดาว|สำรวจกลุ่มดาวตามวันที่ เวลา และสถานที่|แผนที่ท้องฟ้า|มุมมองอะซิมัทที่มีจุดเหนือศีรษะเป็นศูนย์กลาง|การตั้งค่าการสังเกต|วันที่|เวลา|กลับสู่เวลาปัจจุบัน|เวลาเดินสด|เวลาคงที่|สถานที่สังเกต|เมือง|ละติจูด|ลองจิจูด|เขตเวลา|แก้ไขพิกัด|การแสดงผล|เส้นกลุ่มดาว|ชื่อกลุ่มดาว|ตารางมุมเงยและมุมทิศ|ค้นหากลุ่มดาว|เลือกกลุ่มดาว|ล้างการเลือก|เหนือขอบฟ้า|ใต้ขอบฟ้า|มุมเงย|มุมทิศ|โชติมาตร|ดาวฤกษ์|ท้องฟ้ากลางวัน|ท้องฟ้ากลางคืน|ความสว่างดาว|เลือกดาวเพื่อดูรายละเอียด|ข้อมูลและแหล่งที่มา|ปิด|ภาษา|เวลาท้องถิ่น|เหนือ|ตะวันออก|ใต้|ตะวันตก|ตะวันออกเฉียงเหนือ|ตะวันออกเฉียงใต้|ตะวันตกเฉียงใต้|ตะวันตกเฉียงเหนือ|วันก่อนหน้า|วันถัดไป|กำหนดเอง|เลือกแล้ว|ไม่พบ|คืนค่าการตั้งค่า|แผนที่ยังแสดงในเวลากลางวัน'
};
const I18N = Object.fromEntries(Object.entries(WORDS).map(([l,s])=>[l,Object.fromEntries(KEYS.map((k,i)=>[k,s.split('|')[i] || k]))]));
const DRAG_HINT = {
  ja:'ドラッグで時刻を変更・星を選択して詳細を表示',
  en:'Drag to change time · Select a star for details',
  zh_CN:'拖动调整时间，选择恒星查看详情',
  zh_TW:'拖曳調整時間，選取恆星查看詳情',
  ko:'드래그로 시간 변경 · 별을 선택해 상세 보기',
  fr:'Glissez pour changer l’heure · Sélectionnez une étoile',
  de:'Ziehen ändert die Zeit · Stern für Details wählen',
  es:'Arrastra para cambiar la hora · Selecciona una estrella',
  it:'Trascina per cambiare l’ora · Seleziona una stella',
  pt_BR:'Arraste para mudar a hora · Selecione uma estrela',
  ru:'Перетащите для смены времени · Выберите звезду',
  ar:'اسحب لتغيير الوقت واختر نجماً للتفاصيل',
  hi:'समय बदलने के लिए खींचें · विवरण के लिए तारा चुनें',
  id:'Seret untuk mengubah waktu · Pilih bintang untuk detail',
  th:'ลากเพื่อเปลี่ยนเวลา · เลือกดาวเพื่อดูรายละเอียด'
};
for(const l of Object.keys(I18N)) I18N[l].hint=DRAG_HINT[l];
const LIMIT_LABEL = {
 ja:'限界等級',en:'Limiting magnitude',zh_CN:'极限星等',zh_TW:'極限星等',ko:'한계 등급',
 fr:'Magnitude limite',de:'Grenzgröße',es:'Magnitud límite',it:'Magnitudine limite',
 pt_BR:'Magnitude limite',ru:'Предельная величина',ar:'القدر الحدي',hi:'सीमांत कांतिमान',
 id:'Magnitudo batas',th:'โชติมาตรจำกัด'
};
for(const l of Object.keys(I18N)) I18N[l].limit=LIMIT_LABEL[l];
const GROUND_KEYS=['mapView','groundView','heading','lookHeight','fov','groundHint','groundNote'];
const GROUND_WORDS={
 ja:'星図|地上から見る|向いている方角|視線の高さ|水平視野|ドラッグで見回す・矢印キーでも操作できます|水平な地平線を使用しています。地形や建物は表示しません。',
 en:'Sky map|Ground view|Heading|Look elevation|Horizontal field of view|Drag to look around · Arrow keys also work|The horizon is level. Terrain and buildings are omitted.',
 zh_CN:'星图|地面视角|朝向|视线仰角|水平视野|拖动环顾四周，也可使用方向键|地平线为水平线，不显示地形和建筑。',
 zh_TW:'星圖|地面視角|朝向|視線仰角|水平視野|拖曳環顧四周，也可使用方向鍵|地平線為水平線，不顯示地形和建築。',
 ko:'별 지도|지상에서 보기|방향|시선 고도|수평 시야각|드래그하거나 방향키로 둘러보세요|수평 지평선을 사용하며 지형과 건물은 표시하지 않습니다.',
 fr:'Carte du ciel|Vue au sol|Cap|Élévation du regard|Champ horizontal|Glissez pour regarder autour · Flèches disponibles|L’horizon est horizontal. Le relief et les bâtiments sont omis.',
 de:'Sternkarte|Bodenansicht|Blickrichtung|Blickhöhe|Horizontaler Sichtwinkel|Ziehen oder Pfeiltasten zum Umsehen|Der Horizont ist eben. Gelände und Gebäude fehlen.',
 es:'Mapa celeste|Vista desde el suelo|Rumbo|Elevación de la mirada|Campo horizontal|Arrastra o usa las flechas para mirar alrededor|El horizonte es plano. Se omiten el terreno y los edificios.',
 it:'Mappa celeste|Vista da terra|Direzione|Elevazione dello sguardo|Campo orizzontale|Trascina o usa le frecce per guardarti intorno|L’orizzonte è pianeggiante. Terreno ed edifici sono esclusi.',
 pt_BR:'Mapa celeste|Vista do solo|Direção|Elevação do olhar|Campo horizontal|Arraste ou use as setas para olhar ao redor|O horizonte é plano. Terrenos e edifícios não aparecem.',
 ru:'Карта неба|Вид с земли|Направление|Высота взгляда|Горизонтальный угол обзора|Перетаскивайте или используйте стрелки|Горизонт ровный. Рельеф и здания не показаны.',
 ar:'خريطة السماء|من سطح الأرض|الاتجاه|ارتفاع النظر|مجال الرؤية الأفقي|اسحب أو استخدم الأسهم للنظر حولك|الأفق مستوٍ. لا تظهر التضاريس والمباني.',
 hi:'आकाश मानचित्र|जमीन से दृश्य|दिशा|दृष्टि की ऊँचाई|क्षैतिज दृष्टि क्षेत्र|चारों ओर देखने के लिए खींचें या तीर कुंजियाँ दबाएँ|क्षितिज समतल है। भूभाग और इमारतें नहीं दिखाई गई हैं।',
 id:'Peta langit|Tampilan dari tanah|Arah|Elevasi pandangan|Bidang pandang horizontal|Seret atau gunakan tombol panah untuk melihat sekitar|Cakrawala dibuat datar. Medan dan bangunan tidak ditampilkan.',
 th:'แผนที่ดาว|มุมมองจากพื้นดิน|ทิศที่มอง|มุมเงยของสายตา|มุมมองแนวนอน|ลากหรือใช้ปุ่มลูกศรเพื่อมองรอบตัว|ใช้ขอบฟ้าระดับราบ ไม่แสดงภูมิประเทศและอาคาร'
};
for(const l of Object.keys(I18N))GROUND_KEYS.forEach((k,i)=>I18N[l][k]=GROUND_WORDS[l].split('|')[i]);
const VIEW_EXTRA={
 ja:'星座ガイド|全画面表示|全画面を終了',en:'Constellation guides|Full screen|Exit full screen',
 zh_CN:'星座辅助线|全屏|退出全屏',zh_TW:'星座輔助線|全螢幕|離開全螢幕',ko:'별자리 안내|전체 화면|전체 화면 종료',
 fr:'Guides des constellations|Plein écran|Quitter le plein écran',de:'Sternbild-Hilfen|Vollbild|Vollbild verlassen',
 es:'Guías de constelaciones|Pantalla completa|Salir de pantalla completa',it:'Guide delle costellazioni|Schermo intero|Esci da schermo intero',
 pt_BR:'Guias das constelações|Tela cheia|Sair da tela cheia',ru:'Подсказки созвездий|Полный экран|Выйти из полноэкранного режима',
 ar:'إرشادات الكوكبات|ملء الشاشة|الخروج من ملء الشاشة',hi:'तारामंडल मार्गदर्शक|पूर्ण स्क्रीन|पूर्ण स्क्रीन से बाहर',
 id:'Panduan rasi|Layar penuh|Keluar dari layar penuh',th:'เส้นนำกลุ่มดาว|เต็มหน้าจอ|ออกจากเต็มหน้าจอ'
};
for(const l of Object.keys(I18N))['guides','fullscreen','exitFullscreen'].forEach((k,i)=>I18N[l][k]=VIEW_EXTRA[l].split('|')[i]);
const SPHERE_KEYS=['sphereView','rotateSphere','ra','dec','zoom','equator','ecliptic','horizon','farSide','northPole','southPole','earth','sphereNote','resetView','equatorialGrid'];
const SPHERE_WORDS={
 ja:'天球|ドラッグで天球を回転・ホイールで拡大縮小|赤経|赤緯|拡大率|天の赤道|黄道|地平線|裏側を表示|天の北極|天の南極|地球|天球は方向を示す模式図です。恒星の距離は反映しません。|視点を戻す|赤経・赤緯の網',
 en:'Celestial sphere|Drag to rotate · Scroll to zoom|Right ascension|Declination|Zoom|Celestial equator|Ecliptic|Horizon|Show far side|North celestial pole|South celestial pole|Earth|The sphere represents directions. Stellar distances are not shown.|Reset view|Equatorial grid',
 zh_CN:'天球|拖动旋转，滚动缩放|赤经|赤纬|缩放|天赤道|黄道|地平线|显示背面|北天极|南天极|地球|天球表示方向，不显示恒星距离。|重置视角|赤经赤纬网格',
 zh_TW:'天球|拖曳旋轉，滾動縮放|赤經|赤緯|縮放|天赤道|黃道|地平線|顯示背面|北天極|南天極|地球|天球表示方向，不顯示恆星距離。|重設視角|赤經赤緯網格',
 ko:'천구|드래그로 회전 · 휠로 확대 및 축소|적경|적위|확대율|천구 적도|황도|지평선|뒷면 표시|천구 북극|천구 남극|지구|천구는 방향을 나타내며 별의 거리는 반영하지 않습니다.|시점 초기화|적경 적위 격자',
 fr:'Sphère céleste|Glissez pour tourner · Molette pour zoomer|Ascension droite|Déclinaison|Zoom|Équateur céleste|Écliptique|Horizon|Afficher l’arrière|Pôle nord céleste|Pôle sud céleste|Terre|La sphère représente les directions. Les distances stellaires sont omises.|Réinitialiser la vue|Grille équatoriale',
 de:'Himmelskugel|Ziehen zum Drehen · Mausrad zum Zoomen|Rektaszension|Deklination|Zoom|Himmelsäquator|Ekliptik|Horizont|Rückseite anzeigen|Himmelsnordpol|Himmelssüdpol|Erde|Die Kugel zeigt Richtungen. Sternentfernungen werden nicht dargestellt.|Ansicht zurücksetzen|Äquatorgitter',
 es:'Esfera celeste|Arrastra para girar · Rueda para ampliar|Ascensión recta|Declinación|Zoom|Ecuador celeste|Eclíptica|Horizonte|Mostrar reverso|Polo norte celeste|Polo sur celeste|Tierra|La esfera representa direcciones. No muestra distancias estelares.|Restablecer vista|Rejilla ecuatorial',
 it:'Sfera celeste|Trascina per ruotare · Rotella per lo zoom|Ascensione retta|Declinazione|Zoom|Equatore celeste|Eclittica|Orizzonte|Mostra il retro|Polo nord celeste|Polo sud celeste|Terra|La sfera rappresenta direzioni. Le distanze stellari sono omesse.|Ripristina vista|Griglia equatoriale',
 pt_BR:'Esfera celeste|Arraste para girar · Use a roda para ampliar|Ascensão reta|Declinação|Zoom|Equador celeste|Eclíptica|Horizonte|Mostrar verso|Polo norte celeste|Polo sul celeste|Terra|A esfera representa direções. As distâncias estelares não são mostradas.|Restaurar vista|Grade equatorial',
 ru:'Небесная сфера|Перетаскивайте для вращения · Колесо для масштаба|Прямое восхождение|Склонение|Масштаб|Небесный экватор|Эклиптика|Горизонт|Показать обратную сторону|Северный полюс мира|Южный полюс мира|Земля|Сфера показывает направления. Расстояния до звёзд не отображаются.|Сбросить вид|Экваториальная сетка',
 ar:'الكرة السماوية|اسحب للدوران · استخدم العجلة للتكبير|المطلع المستقيم|الميل|التكبير|الاستواء السماوي|مسار البروج|الأفق|إظهار الجانب البعيد|القطب السماوي الشمالي|القطب السماوي الجنوبي|الأرض|تمثل الكرة الاتجاهات. لا تظهر مسافات النجوم.|إعادة ضبط المنظر|شبكة الإحداثيات الاستوائية',
 hi:'खगोलीय गोला|घुमाने के लिए खींचें · ज़ूम के लिए स्क्रॉल करें|विषुवांश|क्रांति|ज़ूम|खगोलीय विषुवत रेखा|क्रांतिवृत्त|क्षितिज|पिछला भाग दिखाएँ|उत्तर खगोलीय ध्रुव|दक्षिण खगोलीय ध्रुव|पृथ्वी|गोला दिशाएँ दर्शाता है। तारों की दूरी नहीं दिखाई जाती।|दृश्य रीसेट करें|विषुवतीय जाल',
 id:'Bola langit|Seret untuk memutar · Gulir untuk memperbesar|Asensio rekta|Deklinasi|Zoom|Ekuator langit|Ekliptika|Cakrawala|Tampilkan sisi jauh|Kutub langit utara|Kutub langit selatan|Bumi|Bola menunjukkan arah. Jarak bintang tidak ditampilkan.|Atur ulang tampilan|Kisi ekuatorial',
 th:'ทรงกลมท้องฟ้า|ลากเพื่อหมุน · เลื่อนเพื่อซูม|ไรต์แอสเซนชัน|เดคลิเนชัน|ซูม|ศูนย์สูตรฟ้า|สุริยวิถี|ขอบฟ้า|แสดงด้านหลัง|ขั้วฟ้าเหนือ|ขั้วฟ้าใต้|โลก|ทรงกลมแสดงทิศทาง ไม่แสดงระยะทางของดาว|คืนค่ามุมมอง|ตารางศูนย์สูตร'
};
for(const l of Object.keys(I18N))SPHERE_KEYS.forEach((k,i)=>I18N[l][k]=SPHERE_WORDS[l].split('|')[i]);
const ROLL_LABEL={ja:'回転角',en:'Roll',zh_CN:'滚转角',zh_TW:'滾轉角',ko:'회전각',fr:'Roulis',de:'Rollwinkel',es:'Alabeo',it:'Rollio',pt_BR:'Rolagem',ru:'Крен',ar:'زاوية الدوران',hi:'रोल',id:'Rotasi',th:'มุมหมุน'};
for(const l of Object.keys(I18N))I18N[l].roll=ROLL_LABEL[l];
const GROUND_MAG_NOTE={
 en:'Up to magnitude 10. Naked-eye visibility is typically around 6.5 under dark skies.',
 ja:'10等星まで表示できます。暗い空での肉眼観測は一般に約6.5等星が目安です。',
 zh_CN:'可显示至10等星。黑暗天空下肉眼极限通常约为6.5等。',
 zh_TW:'可顯示至10等星。黑暗天空下肉眼極限通常約為6.5等。',
 ko:'10등급까지 표시합니다. 어두운 하늘에서 맨눈 한계는 보통 약 6.5등급입니다.',
 fr:'Affichage jusqu’à la magnitude 10. À l’œil nu, la limite est souvent proche de 6,5 sous un ciel sombre.',
 de:'Anzeige bis Größe 10. Unter dunklem Himmel liegt die Sichtgrenze mit bloßem Auge meist bei etwa 6,5.',
 es:'Muestra hasta magnitud 10. A simple vista, el límite en cielos oscuros suele ser de 6,5.',
 it:'Mostra fino alla magnitudine 10. A occhio nudo, sotto un cielo buio, il limite è spesso circa 6,5.',
 pt_BR:'Exibe até magnitude 10. A olho nu, o limite em céus escuros costuma ser cerca de 6,5.',
 ru:'Показ до 10-й величины. Предел невооружённого глаза в тёмном небе обычно около 6,5.',
 ar:'يعرض حتى القدر 10. يبلغ حد الرؤية بالعين المجردة في السماء المظلمة نحو 6.5 عادةً.',
 hi:'10वें कांतिमान तक दिखाएँ। अँधेरे आकाश में नंगी आँख की सीमा आम तौर पर लगभग 6.5 है।',
 id:'Tampilkan hingga magnitudo 10. Batas mata telanjang di langit gelap biasanya sekitar 6,5.',
 th:'แสดงถึงโชติมาตร 10 ขีดจำกัดตาเปล่าในท้องฟ้ามืดโดยทั่วไปอยู่ราว 6.5'
};
for(const l of Object.keys(I18N))I18N[l].groundMagnitudeNote=GROUND_MAG_NOTE[l];
