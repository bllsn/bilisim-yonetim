import {
  AppState,
  ClassGroup,
  CurriculumTopic,
  GradeLevel,
  PeriodTime,
  SeatAssignment,
  WeeklyTimetable,
} from '../types/classroom';

const TURKISH_STUDENT_POOLS: Record<string, string[]> = {
  '5-A': [
    'Zeynep Yılmaz', 'Emirhan Kaya', 'Elif Demir', 'Kerem Şahin',
    'Defne Çelik', 'Yusuf Aydın', 'Ecrin Arslan', 'Mert Öztürk',
    'Azra Yıldız', 'Ömer Faruk Koç', 'Nehir Doğan', 'Berat Kurt',
    'Hira Özdemir', 'Eymen Aksoy', 'Miray Erdoğan', 'Kaan Yavuz',
    'İkra Polat', 'Ege Can Aslan', 'Yağmur Karaca', 'Doruk Taş',
    'Ada Güneş', 'Alperen Kılıç', 'Beren Sönmez', 'Aras Bulut',
  ],
  '5-B': [
    'Asya Tekin', 'Çınar Korkmaz', 'Melis Yalçın', 'Rüzgar Aktaş',
    'Duru Ünal', 'Emre Güler', 'Sudenaz Erdem', 'Umut Can Çetin',
    'Nisanur Keskin', 'Yiğit Alp Sarı', 'Buse Karahan', 'Tuna Avcı',
    'Lina Bayram', 'Poyraz Şimşek', 'Ela Dinç', 'Efe Özkan',
    'Selin Vural', 'Metehan Turan', 'Ceren Başar', 'Ayaz Işık',
    'Esma Nur Güngör', 'Kuzey Acar', 'Belinay Oral', 'Toprak Yüksel',
  ],
  '6-A': [
    'İrem Nur Balcı', 'Furkan Topçu', 'Tuana Çakır', 'Batuhan Sezer',
    'Cemre Köse', 'Talha Özcan', 'Sude İnan', 'Oğuzhan Kaplan',
    'Aylin Mutlu', 'Muhammed Ali Erol', 'Damla Karakuş', 'Berkay Uslu',
    'Melisa Akın', 'Hüseyin Ege Bozkurt', 'Beyza Güney', 'Semih Taşkın',
    'Nisa Yılmazer', 'Utku Çolak', 'Şevval Kılınç', 'Alihan Ateş',
    'Eylül Karataş', 'Onur Can Özer', 'Rana Sağlam', 'Melih Duman',
  ],
  '6-B': [
    'Büşra Coşkun', 'Taha Yasin Gök', 'Sena Demirci', 'Burak Güzel',
    'Ece Nergis', 'Kadir Eren', 'Nazlıcan Tok', 'İsmail Hakkı Tunç',
    'Zehra Alkan', 'Arda Şen', 'Gökçe Durmuş', 'Sefa Yiğit',
    'Hilal Öztürk', 'Cihan Altun', 'Merve Uysal', 'Ensar Kalkan',
    'Yaren Soylu', 'Caner Bilgin', 'Asude Çiftçi', 'Emirhan Barış',
    'İlayda Özmen', 'Gökhan Mert', 'Sıla Karaman', 'Ozan Dağ',
  ],
  '7-A': [
    'Dilara Yalçınkaya', 'Muhammet Hamza', 'Nursena Baş', 'Sinan Çağlar',
    'Berfin Aydınlık', 'Kıvanç Ergin', 'Gamze Savaş', 'Tuğrul Kılıçarslan',
    'Öykü Yücel', 'Volkan Öz', 'Hazal Bayraktar', 'Ahmet Selim Varol',
    'Rümeysa Kara', 'Koray Peker', 'Sevgi Gül', 'Görkem Çevik',
    'Pınar Doğanay', 'Barışcan Akçay', 'Esra Yıldırım', 'Tolga Kısacık',
    'Kübra Demirtaş', 'Serhat Gündüz', 'Neslihan Ak', 'Erdem Solmaz',
  ],
  '8-A': [
    'Begüm Arıkan', 'Kaan Berat Çiçek', 'Mina Gürbüz', 'Hakan Taşdemir',
    'Buse Nur Özbek', 'Alper Kağan', 'Sinem Albayrak', 'Doğukan Şeker',
    'Cansu Ekinci', 'Yiğitcan Uçar', 'Feyza Koçak', 'Oğuz Emre Öz',
    'Nergis Yılmazoğlu', 'Mustafa Efe', 'Tuğçe Karagöz', 'Selçuk Ay',
    'Zeynep Sude Kır', 'Berkcan Oral', 'İpek Kısa', 'Enes Malik Şen',
    'Melike Nur Tan', 'Uğurcan Kartal', 'Sümeyye Akbulut', 'Denizhan İpek',
  ],
};

function buildSeats(names: string[], totalPcs = 24, classPrefix = ''): SeatAssignment[] {
  return Array.from({ length: totalPcs }, (_, idx) => {
    const pcNumber = idx + 1;
    const studentName = names[idx] ?? '';
    return {
      pcNumber,
      studentName,
      studentNumber: studentName ? `${classPrefix}${String(101 + idx)}` : '',
      status: pcNumber === 18 && classPrefix === '5A' ? 'maintenance' : 'active',
    };
  });
}

export const DEFAULT_PERIODS: PeriodTime[] = [
  { period: 1, label: '1. Ders', start: '08:30', end: '09:10' },
  { period: 2, label: '2. Ders', start: '09:20', end: '10:00' },
  { period: 3, label: '3. Ders', start: '10:10', end: '10:50' },
  { period: 4, label: '4. Ders', start: '11:00', end: '11:40' },
  { period: 5, label: '5. Ders', start: '11:50', end: '12:30' },
  { period: 6, label: '6. Ders', start: '13:20', end: '14:00' },
  { period: 7, label: '7. Ders', start: '14:10', end: '14:50' },
];

export const DEFAULT_TIMETABLE: WeeklyTimetable = {
  pazartesi: {
    1: { classId: '5-A', note: 'Haftalık Ders' },
    2: { classId: '5-A', note: 'Uygulama' },
    3: { classId: '6-A', note: 'Haftalık Ders' },
    4: { classId: '6-A', note: 'Uygulama' },
    5: { classId: null },
    6: { classId: '7-A', note: 'Seçmeli BTY' },
    7: { classId: '7-A', note: 'Proje Saati' },
  },
  sali: {
    1: { classId: '5-B', note: 'Haftalık Ders' },
    2: { classId: '5-B', note: 'Uygulama' },
    3: { classId: null },
    4: { classId: '6-B', note: 'Haftalık Ders' },
    5: { classId: '6-B', note: 'Uygulama' },
    6: { classId: '8-A', note: 'Seçmeli Robotik' },
    7: { classId: '8-A', note: 'Uygulama' },
  },
  carsamba: {
    1: { classId: '6-A', note: 'Tekrar & EBA' },
    2: { classId: '6-A', note: 'Uygulama' },
    3: { classId: '5-A', note: 'Etkinlik' },
    4: { classId: '5-A', note: 'Değerlendirme' },
    5: { classId: null },
    6: { classId: '6-B', note: 'EBA Çalışması' },
    7: { classId: null },
  },
  persembe: {
    1: { classId: '7-A', note: 'Kodlama' },
    2: { classId: '7-A', note: 'Kodlama' },
    3: { classId: '5-B', note: 'EBA Modülü' },
    4: { classId: '5-B', note: 'Uygulama' },
    5: { classId: null },
    6: { classId: '5-A', note: 'Kulüp / Etkinlik' },
    7: { classId: '5-A', note: 'Kulüp / Etkinlik' },
  },
  cuma: {
    1: { classId: '6-B', note: 'Haftalık Ders' },
    2: { classId: '6-B', note: 'Uygulama' },
    3: { classId: '8-A', note: 'Yapay Zekâ & Python' },
    4: { classId: '8-A', note: 'Uygulama' },
    5: { classId: null },
    6: { classId: '5-B', note: 'Tekrar & EBA' },
    7: { classId: null },
  },
};

export const DEFAULT_CLASSES: ClassGroup[] = [
  { id: '5-A', name: '5-A', grade: 5, seats: buildSeats(TURKISH_STUDENT_POOLS['5-A'], 24, '5A') },
  { id: '5-B', name: '5-B', grade: 5, seats: buildSeats(TURKISH_STUDENT_POOLS['5-B'], 24, '5B') },
  { id: '6-A', name: '6-A', grade: 6, seats: buildSeats(TURKISH_STUDENT_POOLS['6-A'], 24, '6A') },
  { id: '6-B', name: '6-B', grade: 6, seats: buildSeats(TURKISH_STUDENT_POOLS['6-B'], 24, '6B') },
  { id: '7-A', name: '7-A', grade: 7, seats: buildSeats(TURKISH_STUDENT_POOLS['7-A'], 24, '7A') },
  { id: '8-A', name: '8-A', grade: 8, seats: buildSeats(TURKISH_STUDENT_POOLS['8-A'], 24, '8A') },
];

type RawTopic = Omit<CurriculumTopic, 'id' | 'completed'>;

const RAW_CURRICULUM: RawTopic[] = [
  // 5. SINIF MEB Bilişim Teknolojileri ve Yazılım
  {
    grade: 5, week: 1,
    unit: 'Ünite 1: Bilişim Teknolojileri',
    topic: 'Bilişim Teknolojilerinin Günlük Hayattaki Yeri',
    outcomeCode: 'BT.5.1.1.1',
    outcomeText: 'Bilişim teknolojilerinin günlük yaşamdaki önemini ve kullanım alanlarını açıklar.',
    activity: 'Laboratuvar kurallarını tanıma, bilgisayarları güvenli açma-kapatma ve EBA girişi kontrolü.',
    ebaKeyword: 'bilişim teknolojileri günlük yaşam',
  },
  {
    grade: 5, week: 2,
    unit: 'Ünite 1: Bilişim Teknolojileri',
    topic: 'Bilgisayar Sistemleri: Donanım ve Yazılım',
    outcomeCode: 'BT.5.1.2.1',
    outcomeText: 'Bilgisayarın temel donanım birimlerini ve yazılım türlerini ayırt eder.',
    activity: 'Kasa içi bileşenler (CPU, RAM, Anakart, Depolama) ve çevre birimlerini sınıflandırma etkinliği.',
    ebaKeyword: 'donanım ve yazılım',
  },
  {
    grade: 5, week: 3,
    unit: 'Ünite 1: Bilişim Teknolojileri',
    topic: 'İşletim Sistemleri ve Dosya Yönetimi',
    outcomeCode: 'BT.5.1.3.1',
    outcomeText: 'Dosya ve klasör oluşturma, kopyalama, taşıma ve adlandırma işlemlerini uygular.',
    activity: 'Masaüstünde kendi sınıf/numara klasörünü oluşturma ve dosya uzantılarını inceleme.',
    ebaKeyword: 'dosya ve klasör yönetimi',
  },
  {
    grade: 5, week: 4,
    unit: 'Ünite 2: Etik ve Güvenlik',
    topic: 'Dijital Vatandaşlık ve Bilişim Etiği',
    outcomeCode: 'BT.5.2.1.1',
    outcomeText: 'Etik değerlerin bilişim dünyasındaki önemini ve telif haklarını tartışır.',
    activity: 'EBA üzerinden "Dijital Vatandaşlık" videosunu izleme ve sınıf içi örnek senaryo tartışması.',
    ebaKeyword: 'bilişim etiği',
  },
  {
    grade: 5, week: 5,
    unit: 'Ünite 2: Etik ve Güvenlik',
    topic: 'Güçlü Parola Oluşturma ve Siber Güvenlik',
    outcomeCode: 'BT.5.2.2.1',
    outcomeText: 'Kişisel verilerin korunması için güçlü parola oluşturur ve gizlilik ayarlarını uygular.',
    activity: 'Parola güvenliği simülasyonu ile en az 12 karakterli güvenli parola tasarlama.',
    ebaKeyword: 'siber güvenlik parola',
  },
  {
    grade: 5, week: 13,
    unit: 'Ünite 3: İletişim, Araştırma ve İş Birliği',
    topic: 'EBA ve Güvenli Çevrim İçi İletişim Araçları',
    outcomeCode: 'BT.5.3.2.1',
    outcomeText: 'Eğitsel amaçlı çevrim içi ortamları (EBA, e-posta) kurallarına uygun şekilde kullanır.',
    activity: 'EBA ders içeriklerine erişim, grup çalışması paylaşımı ve güvenli arama teknikleri uygulaması.',
    ebaKeyword: 'eba iletişim iş birliği',
  },
  {
    grade: 5, week: 14,
    unit: 'Ünite 3: İletişim, Araştırma ve İş Birliği',
    topic: 'Bilgiyi Doğrulama ve Güvenilir Kaynak Arama',
    outcomeCode: 'BT.5.3.1.2',
    outcomeText: 'Arama motorlarında doğru anahtar kelimelerle araştırma yapar ve kaynak güvenirliğini sorgular.',
    activity: 'Verilen 3 farklı web sayfasının kaynak güvenirliğini (.gov.tr, .edu.tr) kontrol etme çalışması.',
    ebaKeyword: 'güvenli arama motoru',
  },
  {
    grade: 5, week: 15,
    unit: 'Ünite 4: Ürün Oluşturma',
    topic: 'Kelime İşlemci Programları ile Belge Biçimlendirme',
    outcomeCode: 'BT.5.4.1.1',
    outcomeText: 'Kelime işlemci programında metin, tablo ve görsel ekleyerek düzenli belge oluşturur.',
    activity: 'Okul bilişim bülteni için başlık, madde işaretleri ve tablo içeren 1 sayfalık belge hazırlama.',
    ebaKeyword: 'kelime işlemci belgesi',
  },
  {
    grade: 5, week: 20,
    unit: 'Ünite 5: Problem Çözme ve Programlama',
    topic: 'Problem Çözme Adımları ve Algoritma Kavramı',
    outcomeCode: 'BT.5.5.1.1',
    outcomeText: 'Günlük hayattaki bir problemi adım adım çözerek akış şeması ve algoritma oluşturur.',
    activity: 'Okula hazırlık veya çay demleme algoritmasını akış şeması sembolleriyle çizme.',
    ebaKeyword: 'algoritma ve akış şeması',
  },
  {
    grade: 5, week: 25,
    unit: 'Ünite 5: Problem Çözme ve Programlama',
    topic: 'Blok Tabanlı Kodlama: Scratch ile İlk Oyunum',
    outcomeCode: 'BT.5.5.2.1',
    outcomeText: 'Blok tabanlı programlama ortamında hareket, görünüm ve döngü bloklarını kullanır.',
    activity: 'Scratch ortamında kuklayı yön tuşlarıyla hareket ettirme ve puan toplama uygulaması.',
    ebaKeyword: 'scratch blok kodlama',
  },

  // 6. SINIF MEB Bilişim Teknolojileri ve Yazılım
  {
    grade: 6, week: 1,
    unit: 'Ünite 1: Bilişim Teknolojileri',
    topic: 'Bilişim Teknolojilerinin Sosyal ve Kültürel Etkileri',
    outcomeCode: 'BT.6.1.1.1',
    outcomeText: 'Bilişim teknolojilerinin toplum, sağlık ve çevre üzerindeki olumlu/olumsuz etkilerini değerlendirir.',
    activity: 'Ergonomik oturuş kurallarını inceleme ve dijital denge planı hazırlama.',
    ebaKeyword: 'teknoloji ve sağlık ergonomi',
  },
  {
    grade: 6, week: 4,
    unit: 'Ünite 2: Etik ve Güvenlik',
    topic: 'Dijital Ayak İzi ve Siber Zorbalıkla Mücadele',
    outcomeCode: 'BT.6.2.1.2',
    outcomeText: 'Çevrim içi ortamlarda bıraktığı dijital ayak izini yönetir ve siber zorbalığa karşı önlem alır.',
    activity: 'Örnek sosyal medya senaryoları üzerinden gizlilik ve bildirim mekanizmalarını uygulama.',
    ebaKeyword: 'dijital ayak izi',
  },
  {
    grade: 6, week: 13,
    unit: 'Ünite 3: İletişim, Araştırma ve İş Birliği',
    topic: 'Bulut Depolama ve Ortak Belge Düzenleme',
    outcomeCode: 'BT.6.3.2.1',
    outcomeText: 'Bulut tabanlı iş birliği araçlarıyla eş zamanlı içerik üretir ve paylaşım izinlerini ayarlar.',
    activity: 'EBA ve ortak çalışma klasöründe 3 kişilik grup sunusu hazırlama ve yorum ekleme.',
    ebaKeyword: 'bulut bilişim iş birliği',
  },
  {
    grade: 6, week: 14,
    unit: 'Ünite 4: Ürün Oluşturma',
    topic: 'Elektronik Tablolama: Formüller ve Grafikler',
    outcomeCode: 'BT.6.4.2.1',
    outcomeText: 'Elektronik tablo programında TOPLA, ORTALAMA, MİN, MAK fonksiyonlarını kullanır ve grafik oluşturur.',
    activity: 'Sınıf ders notu ve devamsızlık tablosunu formüllerle hesaplayıp sütun grafiğe dönüştürme.',
    ebaKeyword: 'elektronik tablo formüller',
  },
  {
    grade: 6, week: 15,
    unit: 'Ünite 4: Ürün Oluşturma',
    topic: 'Ses ve Video İşleme Temelleri',
    outcomeCode: 'BT.6.4.3.1',
    outcomeText: 'Çoklu ortam araçlarını kullanarak ses ve görüntü dosyalarını düzenler.',
    activity: 'Kısa bir eğitim videosuna alt yazı, ses seviyesi ayarı ve geçiş efekti ekleme.',
    ebaKeyword: 'çoklu ortam video düzenleme',
  },
  {
    grade: 6, week: 22,
    unit: 'Ünite 5: Problem Çözme ve Programlama',
    topic: 'Koşul Yapıları ve Karar Mekanizmaları',
    outcomeCode: 'BT.6.5.1.2',
    outcomeText: 'Programlamada Eğer-İse-Değilse koşul bloklarını kullanarak karar veren programlar yazar.',
    activity: 'Scratch veya Blockly ile trafik lambası ve not hesaplama uygulaması geliştirme.',
    ebaKeyword: 'koşul yapıları programlama',
  },
  {
    grade: 6, week: 28,
    unit: 'Ünite 5: Problem Çözme ve Programlama',
    topic: 'Değişkenler ve Listeler ile Veri Saklama',
    outcomeCode: 'BT.6.5.2.1',
    outcomeText: 'Program içinde veri tutmak için değişken tanımlar ve değerini günceller.',
    activity: 'Sayaç, süre ve can değişkenleri barındıran etkileşimli bilgi yarışması yapımı.',
    ebaKeyword: 'programlama değişkenler',
  },

  // 7. SINIF Seçmeli BTY / Kodlama
  {
    grade: 7, week: 1,
    unit: 'Ünite 1: Bilgi İşlemsel Düşünme',
    topic: 'Ayrıştırma, Örüntü Tanıma ve Soyutlama',
    outcomeCode: 'BT.7.1.1.1',
    outcomeText: 'Karmaşık problemleri alt problemlere bölerek örüntüleri ve temel kuralları çıkarır.',
    activity: 'Labirent bulmacalarını en kısa yol algoritmasıyla çözme.',
    ebaKeyword: 'bilgi işlemsel düşünme',
  },
  {
    grade: 7, week: 13,
    unit: 'Ünite 2: Metin Tabanlı Programlamaya Giriş',
    topic: 'Python Temelleri: Değişkenler, Girdi ve Çıktı',
    outcomeCode: 'BT.7.2.1.1',
    outcomeText: 'Metin tabanlı programlama dilinde print(), input() ve veri tiplerini kullanır.',
    activity: 'Kullanıcıdan ad, yaş ve sınav puanı alıp ortalama hesaplayan Python betiği yazma.',
    ebaKeyword: 'python giriş değişkenler',
  },
  {
    grade: 7, week: 14,
    unit: 'Ünite 2: Metin Tabanlı Programlamaya Giriş',
    topic: 'Python Koşul İfadeleri (if / elif / else)',
    outcomeCode: 'BT.7.2.2.1',
    outcomeText: 'Karşılaştırma ve mantıksal operatörlerle koşullu dallanma yapıları kurar.',
    activity: 'Vücut kitle indeksi ve takdir-teşekkür hesaplama programı kodlama.',
    ebaKeyword: 'python koşul ifadeleri',
  },
  {
    grade: 7, week: 20,
    unit: 'Ünite 3: Fiziksel Programlama ve Sensörler',
    topic: 'Mikrodenetleyici Kartlar (Arduino / mBlock) ile LED ve Sensör',
    outcomeCode: 'BT.7.3.1.1',
    outcomeText: 'Simülasyon ortamında dijital pinlere bağlı LED ve mesafe sensörünü programlar.',
    activity: 'Tinkercad Circuits üzerinde park sensörü devresi kurma ve kodlama.',
    ebaKeyword: 'arduino simülasyon sensör',
  },

  // 8. SINIF Seçmeli Robotik & Yapay Zekâ
  {
    grade: 8, week: 1,
    unit: 'Ünite 1: Web Tasarımı ve İnternet Teknolojileri',
    topic: 'HTML5 Yapısı ve Anlamsal Etiketler',
    outcomeCode: 'BT.8.1.1.1',
    outcomeText: 'Temel HTML5 etiketlerini kullanarak yapılandırılmış bir web sayfası oluşturur.',
    activity: 'Kişisel okul portfolyo iskeletini HTML ile kodlama.',
    ebaKeyword: 'html web tasarımı',
  },
  {
    grade: 8, week: 13,
    unit: 'Ünite 2: Python ile Veri ve Döngüler',
    topic: 'Python Döngüler (for / while) ve Listeler',
    outcomeCode: 'BT.8.2.1.1',
    outcomeText: 'Tekrarlanan işlemleri for/while döngüleri ve liste veri yapısı ile otomatikleştirir.',
    activity: 'Sınıf yoklama listesinden rastgele öğrenci seçen ve istatistik çıkaran Python uygulaması.',
    ebaKeyword: 'python döngüler listeler',
  },
  {
    grade: 8, week: 14,
    unit: 'Ünite 3: Yapay Zekâ ve Makine Öğrenmesi Okuryazarlığı',
    topic: 'Yapay Zekâ Nedir? Veri Seti ve Sınıflandırma',
    outcomeCode: 'BT.8.3.1.1',
    outcomeText: 'Makine öğrenmesinde eğitim verisi, etiketleme ve tahmin kavramlarını örnekler üzerinden açıklar.',
    activity: 'Görüntü veya ses sınıflandırma deneyi ile model doğruluğunu test etme ve etik sınırları tartışma.',
    ebaKeyword: 'yapay zeka makine öğrenmesi',
  },
];

// Fill missing weeks smoothly so every week 1..36 and every grade 5..8 has an authentic MEB topic
function buildFullCurriculum(): CurriculumTopic[] {
  const result: CurriculumTopic[] = [];
  const grades: GradeLevel[] = [5, 6, 7, 8];

  const fallbackUnitsByGrade: Record<GradeLevel, { range: [number, number]; unit: string; topic: string; code: string; text: string; activity: string; eba: string }[]> = {
    5: [
      { range: [1, 6], unit: 'Ünite 1: Bilişim Teknolojileri ve Güvenlik', topic: 'Donanım, Yazılım ve Dijital Güvenlik Uygulamaları', code: 'BT.5.1.3', text: 'Temel bilgisayar bileşenlerini, dosya yönetimini ve güvenli kullanım ilkelerini uygular.', activity: 'Dosya klasör düzenleme ve EBA görevlerini tamamlama.', eba: 'bilişim teknolojileri 5. sınıf' },
      { range: [7, 16], unit: 'Ünite 3: İletişim, Araştırma ve Ürün Oluşturma', topic: 'Güvenli Araştırma, EBA ve Dijital Belge Hazırlama', code: 'BT.5.3.1', text: 'Bilgi kaynaklarını değerlendirir ve kelime işlemci ile düzenli içerik üretir.', activity: 'EBA kaynaklarından araştırma yapıp özet belge hazırlama.', eba: 'kelime işlemci eba' },
      { range: [17, 26], unit: 'Ünite 5: Problem Çözme ve Algoritma', topic: 'Algoritmik Düşünme ve Akış Şeması Uygulamaları', code: 'BT.5.5.1', text: 'Günlük yaşam problemleri için adım adım çözüm algoritmaları ve akış şemaları geliştirir.', activity: 'Verilen problem senaryosu için akış şeması çizme ve test etme.', eba: 'algoritma 5. sınıf' },
      { range: [27, 36], unit: 'Ünite 5: Blok Tabanlı Programlama', topic: 'Scratch ile Etkileşimli Hikâye ve Oyun Geliştirme', code: 'BT.5.5.2', text: 'Döngü, olay ve hareket bloklarını birleştirerek özgün dijital ürünler tasarlar.', activity: 'Dönem sonu Scratch mini oyun projesi geliştirme ve sunma.', eba: 'scratch proje' },
    ],
    6: [
      { range: [1, 8], unit: 'Ünite 1–2: Teknoloji, Etik ve Siber Güvenlik', topic: 'Dijital Ayak İzi, Gizlilik ve Telif Hakları', code: 'BT.6.2.1', text: 'Dijital ortamlarda güvenli, etik ve sorumlu davranış ilkelerini uygular.', activity: 'Telif hakları ve Creative Commons lisanslarını inceleme.', eba: 'dijital vatandaşlık 6. sınıf' },
      { range: [9, 18], unit: 'Ünite 3–4: Bulut Araçları ve Elektronik Tablolar', topic: 'Veri Analizi, Elektronik Tablolar ve Çoklu Ortam', code: 'BT.6.4.2', text: 'Verileri elektronik tablolarda formülize eder, grafiklere dönüştürür ve sunar.', activity: 'EBA anket verilerini tabloya aktarıp grafik oluşturma.', eba: 'elektronik tablo 6. sınıf' },
      { range: [19, 28], unit: 'Ünite 5: Problem Çözme ve Programlama', topic: 'Koşul Yapıları, Döngüler ve Değişkenler', code: 'BT.6.5.1', text: 'Karar yapıları ve değişkenler kullanarak etkileşimli programlar kodlar.', activity: 'Koşullu bloklarla puan ve seviye sistemi ekleme.', eba: 'blok kodlama koşul' },
      { range: [29, 36], unit: 'Ünite 5: Proje ve Ürün Sunumu', topic: 'Özgün Programlama Projesi Tasarımı', code: 'BT.6.5.3', text: 'Problem tanımlama, kodlama ve hata ayıklama süreçlerini tamamlayarak ürün sunar.', activity: 'Eşli grup çalışması ile final projesinin hata ayıklamasını yapma.', eba: 'proje geliştirme' },
    ],
    7: [
      { range: [1, 10], unit: 'Ünite 1: Bilgi İşlemsel Düşünme ve Tasarım', topic: 'Algoritma Analizi ve Veri Temsili (İkili Sistem)', code: 'BT.7.1.2', text: 'Bilgisayarda verilerin ikili (0-1) sayı sistemiyle nasıl temsil edildiğini açıklar.', activity: 'Onluk sayıdan ikili sayı sistemine dönüşüm kartları etkinliği.', eba: 'ikili sayı sistemi' },
      { range: [11, 22], unit: 'Ünite 2: Metin Tabanlı Programlama (Python)', topic: 'Python ile Koşullar, Döngüler ve Fonksiyonlar', code: 'BT.7.2.2', text: 'Python programlama dilinde temel kontrol yapılarını kullanarak problem çözer.', activity: 'Sayı tahmin oyunu ve hesap makinesi kodlama.', eba: 'python programlama' },
      { range: [23, 36], unit: 'Ünite 3: Fiziksel Programlama ve Web', topic: 'Sensör Tabanlı Devre Tasarımı ve Kontrol', code: 'BT.7.3.2', text: 'Girdi/çıktı bileşenlerini yazılımla kontrol eden prototipler tasarlar.', activity: 'Akıllı sınıf aydınlatma simülasyonu tasarlama.', eba: 'fiziksel programlama' },
    ],
    8: [
      { range: [1, 10], unit: 'Ünite 1: Web Geliştirme Temelleri', topic: 'HTML5 ve CSS3 ile Duyarlı Sayfa Tasarımı', code: 'BT.8.1.2', text: 'HTML ve CSS kurallarını kullanarak estetik ve okunabilir web sayfaları oluşturur.', activity: 'Okul kulübü tanıtım sayfasını CSS kutu modeliyle biçimlendirme.', eba: 'html css web' },
      { range: [11, 22], unit: 'Ünite 2: İleri Python ve Algoritmalar', topic: 'Fonksiyonlar, Sözlükler ve Dosya İşlemleri', code: 'BT.8.2.2', text: 'Modüler fonksiyonlar ve veri yapılarıyla gerçek yaşam problemlerini modeller.', activity: 'Kütüphane kitap takip konsol uygulaması geliştirme.', eba: 'python fonksiyonlar' },
      { range: [23, 36], unit: 'Ünite 3: Yapay Zekâ, Veri Bilimi ve Siber Güvenlik', topic: 'Yapay Zekâ Uygulamaları ve Etik Değerlendirme', code: 'BT.8.3.2', text: 'Yapay zekâ modellerinin çalışma mantığını ve toplumsal etkilerini analiz eder.', activity: 'Örnek veri seti üzerinde önyargı analizi ve sunum hazırlığı.', eba: 'yapay zeka okuryazarlığı' },
    ],
  };

  for (const grade of grades) {
    for (let week = 1; week <= 36; week++) {
      const explicit = RAW_CURRICULUM.find((t) => t.grade === grade && t.week === week);
      if (explicit) {
        result.push({
          ...explicit,
          id: `g${grade}-w${week}`,
          completed: week < 13,
        });
      } else {
        const tmpl =
          fallbackUnitsByGrade[grade].find((b) => week >= b.range[0] && week <= b.range[1]) ??
          fallbackUnitsByGrade[grade][0];
        result.push({
          id: `g${grade}-w${week}`,
          grade,
          week,
          unit: tmpl.unit,
          topic: `${tmpl.topic} (${week}. Hafta Uygulaması)`,
          outcomeCode: tmpl.code,
          outcomeText: tmpl.text,
          activity: tmpl.activity,
          ebaKeyword: tmpl.eba,
          completed: week < 13,
        });
      }
    }
  }

  return result;
}

export const DEFAULT_APP_STATE: AppState = {
  lab: {
    schoolName: 'Atatürk Ortaokulu',
    labName: 'Bilişim Teknolojileri Sınıfı (BT-1)',
    teacherName: 'Bilişim Teknolojileri Öğretmeni',
    totalPcs: 24,
    columns: 6,
    autoOpenEbaOnWeekdays: true,
    boardUrl: 'https://www.eba.gov.tr',
  },
  periods: DEFAULT_PERIODS,
  timetable: DEFAULT_TIMETABLE,
  classes: DEFAULT_CLASSES,
  curriculum: buildFullCurriculum(),
  currentWeekOverride: null,
};
