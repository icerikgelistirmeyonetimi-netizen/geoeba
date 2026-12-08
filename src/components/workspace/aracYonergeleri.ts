/**
 * Etkin araç için tuvalin altındaki yönerge çubuğunda gösterilen kısa başlık ve açıklama.
 * Emoji kullanılmaz (kullanıcı isteği); simge çubuğun kendi rozetinde çizilir.
 *
 * `secilen`: araç için şimdiye kadar tıklanan nokta sayısı (ör. "2/3 seçildi").
 */
export interface AracYonergesi {
  baslik: string;
  aciklama: string;
}

const sayac = (secilen: number, toplam: number) => (secilen > 0 ? ` (${secilen}/${toplam} seçildi)` : '');

/**
 * İlkokul kipindeki yönergeler (alan uzmanları, 2. tur): "x ekseni / ekseni seçin" ve "doğru parçası" geçmez,
 * açıölçer yalnız tanıtılır (ölçme yok), ölçüler tam sayıdır. Burada olmayan araçlar ortak yönergeyi kullanır.
 */
function ilkokulYonergesi(arac: string, secilen: number): AracYonergesi | null {
  switch (arac) {
    case 'measure_angle':
      return {
        baslik: 'Açıölçer',
        aciklama: 'Açıölçeri tanı: Gövdesini sürükleyerek taşı, koldaki tutamaçla kolunu, alttaki oklu tutamaçla tabanını döndür. İlkokulda açıölçerle açı ölçülmez.',
      };
    case 'angle':
      return { baslik: 'Açı Oluştur', aciklama: `Sırayla 3 noktaya dokun: ortadaki nokta köşe olur${sayac(secilen, 3)}.` };
    // 4. tur [177]: ekranda "cm" yok — ekrandaki bir kare gerçek bir santimetre değildir; bütün ölçmeler birimle (br)
    case 'measure_distance':
      return { baslik: 'Uzunluk Ölç', aciklama: `İki köşeye ya da noktaya dokun; uzunluk birim (br) olarak yazılır, tam değilse «yaklaşık» denir${sayac(secilen, 2)}.` };
    case 'unit_measure':
      return { baslik: 'Birimle Ölç (br)', aciklama: `Kareli zeminde iki köşeye ya da noktaya dokun; uzunluk kaç kare kenarı olduğu (birim) yazılır${sayac(secilen, 2)}.` };
    case 'measure_perimeter':
      return { baslik: 'Çevre Hesapla', aciklama: 'Çevresini ölçmek istediğimiz şekle dokunalım. Sonucu birim (br) olarak görelim.' };
    // 4. tur [178]: iki araç ayrı işler — Yansıt simetrik TAMAMLAMA, Simetri Keşfet simetri doğrusunu SINAMA
    case 'reflect':
      return {
        baslik: 'Yansıt',
        aciklama: 'Şekli simetriğiyle tamamla: Şekle dokun; simetri doğrusu şeklin yanına çizilir, simetriği öbür yana konur. Üstteki düğmelerle dikey ya da yatay simetri doğrusunu seç.',
      };
    case 'symmetry':
      return {
        baslik: 'Simetri Keşfet',
        aciklama: 'Şekle dokun, üzerine aday simetri doğrusunun iki ucunu işaretle ve «Katla»ya bas: İki yarı örtüşürse bu bir simetri doğrusudur.',
      };
    // 4. tur [179]: derece yok (TYMM MAT.4.3.5: açı bir dönme miktarıdır)
    case 'rotate':
      return {
        baslik: 'Şekli Döndür',
        aciklama: 'Önce bir şekil seç; altındaki düğmelerle şekli çeyrek dönüş, yarım dönüş ya da tam dönüş döndür. Yönü seç: saat yönünde ya da saat yönünün tersine.',
      };
    // Temel araçlar ilkokulda da araç seçilir seçilmez ne yapılacağını söyler (TEGM geri bildirimi, Kasım 2026)
    case 'point':
      return { baslik: 'Nokta', aciklama: 'Noktanın olacağı yere dokun.' };
    case 'circle':
      return secilen > 0
        ? { baslik: 'Çember', aciklama: 'Şimdi çemberin geçeceği yere dokun (1/2 seçildi).' }
        : { baslik: 'Çember', aciklama: 'Önce merkeze, sonra çemberin geçeceği yere dokun. Merkezden sürükleyerek de çizebilirsin.' };
    case 'polygon':
      return secilen > 0 ? null : { baslik: 'Çokgen', aciklama: 'Köşelere sırayla dokun. Bitirmek için ilk köşeye yeniden dokun.' };
    case 'pen':
      return { baslik: 'Kalem', aciklama: 'Basılı tutup sürükleyerek çiz; bırakınca çizgi tamamlanır.' };
    case 'rectangle':
      return { baslik: 'Dikdörtgen', aciklama: 'Bir köşeden karşı köşeye sürükleyerek çiz. Yalnızca dokunursan hazır bir dikdörtgen eklenir.' };
    case 'image':
      return { baslik: 'Görsel Ekle', aciklama: 'Görselin duracağı yere dokun ve bir görsel seç.' };
    case 'text':
      return { baslik: 'Yazı Ekle', aciklama: 'Yazının duracağı yere dokun ve yazını yaz.' };
    case 'delete':
      return { baslik: 'Sil', aciklama: 'Silmek istediğin şekle dokun. Yanlış sildiysen geri al düğmesine bas.' };
    default:
      return null;
  }
}

/**
 * `uzunlukBirimi`: Uzunluk Ölç'ün o kademedeki birimi (ortaokulda 'br': başlıktaki "(cm)" düşer; olcuYuvarlama.ts).
 */
export function aracYonergesi(
  arac: string, secilen: number, secenek: { ilkokul?: boolean; uzunlukBirimi?: 'cm' | 'br' } = {},
): AracYonergesi | null {
  if (secenek.ilkokul) {
    const ozel = ilkokulYonergesi(arac, secilen);
    if (ozel) return ozel;
  }
  switch (arac) {
    // TEMEL ARAÇLAR: araç seçilir seçilmez (ilk tıklamadan önce) ne yapılacağı yazılır; adım ilerledikçe metin değişir
    // (TEGM geri bildirimi, Kasım 2026: "Doğru aracı seçildiğinde ilk noktayı seçmeden önce 'İki nokta seçiniz'").
    case 'point':
      return {
        baslik: 'Nokta',
        aciklama: 'Noktanın olacağı yere tıklayın. Bir doğrunun, çemberin ya da çokgen kenarının üzerine tıklarsanız nokta o şeklin üzerinde kalır.',
      };
    case 'segment':
      return secilen > 0
        ? { baslik: 'Doğru Parçası', aciklama: 'Şimdi bitiş noktasına tıklayın (1/2 seçildi).' }
        : { baslik: 'Doğru Parçası', aciklama: 'İki nokta seçin: önce başlangıç, sonra bitiş noktasına tıklayın. Sürükleyerek de çizebilirsiniz.' };
    case 'line':
      return secilen > 0
        ? { baslik: 'Doğru', aciklama: 'Şimdi doğrunun geçeceği ikinci noktaya tıklayın (1/2 seçildi).' }
        : { baslik: 'Doğru', aciklama: 'İki nokta seçin; doğru bu iki noktadan geçer.' };
    case 'ray':
      return secilen > 0
        ? { baslik: 'Işın', aciklama: 'Şimdi ışının geçeceği noktaya tıklayın (1/2 seçildi).' }
        : { baslik: 'Işın', aciklama: 'İki nokta seçin: önce ışının başlangıç noktasına, sonra geçeceği noktaya tıklayın.' };
    case 'circle':
      return secilen > 0
        ? { baslik: 'Merkez ve Nokta ile Çember', aciklama: 'Şimdi çemberin geçeceği noktaya tıklayın (1/2 seçildi).' }
        : { baslik: 'Merkez ve Nokta ile Çember', aciklama: 'Önce merkeze, sonra çemberin geçeceği noktaya tıklayın. Merkezden sürükleyerek de çizebilirsiniz.' };
    // Köşe seçilince kendi çubuğu (Tamamla / İptal) çıkar; bu yönerge yalnız ilk tıklamadan önce görünür
    case 'polygon':
      return secilen > 0
        ? null
        : { baslik: 'Çokgen', aciklama: 'Köşelere sırayla tıklayın. Bitirmek için ilk köşeye yeniden tıklayın ya da «Tamamla»ya basın.' };
    case 'pen':
      return { baslik: 'Kalem', aciklama: 'Basılı tutup sürükleyerek serbest çizin; bırakınca çizgi tamamlanır.' };
    case 'rectangle':
      return { baslik: 'Dikdörtgen', aciklama: 'Bir köşeden karşı köşeye sürükleyerek çizin. Yalnızca tıklarsanız 6 × 4 br dikdörtgen eklenir.' };
    case 'image':
      return { baslik: 'Görsel Ekle', aciklama: 'Görselin duracağı yere tıklayın ve bilgisayarınızdan bir görsel seçin.' };
    case 'text':
      return { baslik: 'Yazı Ekle', aciklama: 'Yazının duracağı yere tıklayın; açılan pencereye metni yazın.' };
    case 'delete':
      return { baslik: 'Sil', aciklama: 'Silmek istediğiniz nesneye tıklayın. Geri almak için Ctrl+Z.' };
    case 'measure_angle':
      return {
        baslik: 'Açıölçer',
        aciklama:
          'Gövdeyi sürükleyerek taşıyın; koldaki tutamaçla açıyı ölçün, alttaki oklu tutamaçla tabanı döndürün. Üç noktaya sırayla dokunarak da ölçebilirsiniz. Seçenekler ve Sil için sağ tıklayın ya da basılı tutun.',
      };
    case 'angle':
      return { baslik: 'Açı Oluştur', aciklama: `3 nokta seçin${sayac(secilen, 3)}.` };
    case 'measure_distance':
      return {
        baslik: secenek.uzunlukBirimi === 'br' ? 'Uzunluk Ölç' : 'Uzunluk Ölç (cm)',
        aciklama: `2 köşe/nokta, bir doğru parçası ya da çokgenin bir kenarını seçin${sayac(secilen, 2)}.`,
      };
    case 'measure_area':
      return { baslik: 'Alanı Bul', aciklama: 'Alanını görmek istediğiniz çokgene ya da şekle dokunun.' };
    case 'measure_perimeter':
      return { baslik: 'Çevre Hesapla', aciklama: 'Çevresini görmek istediğiniz çokgene dokunun.' };
    case 'unit_measure':
      return { baslik: 'Birimle Ölç (br)', aciklama: `2 köşe/nokta, bir doğru parçası ya da çokgenin bir kenarını seçin${sayac(secilen, 2)}.` };
    case 'square':
      return {
        baslik: 'Kare',
        aciklama: 'Karenin sol alt köşesine dokunun ve kenar uzunluğunu yazın; ya da köşeden sürükleyerek çizin.',
      };
    case 'area_model':
      return {
        baslik: 'Alanı Modelle',
        aciklama: 'Gövdeyi sürükleyerek taşıyın; sağ üst köşedeki tutamaçla sütun ve satır sayısını değiştirin. Seçenekler ve Sil için sağ tıklayın ya da basılı tutun.',
      };
    case 'ruler':
      return {
        baslik: 'Cetvel',
        aciklama: 'Gövdeyi sürükleyerek taşıyın; sağ uçtaki tutamaçla boyunu, alttaki oklu tutamaçla yönünü değiştirin. Seçenekler ve Sil için sağ tıklayın ya da basılı tutun.',
      };
    case 'setsquare':
      return {
        baslik: 'Gönye',
        aciklama: 'Gövdeyi sürükleyerek taşıyın; oklu tutamaçla dik köşesi etrafında döndürün. Seçenekler ve Sil için sağ tıklayın ya da basılı tutun.',
      };
    case 'circle_radius':
      return { baslik: 'Yarıçapla Çember', aciklama: 'Merkez olacak yere tıklayın; açılan pencereye yarıçapı yazın.' };
    case 'circle_3points':
      return { baslik: 'Üç Noktadan Çember', aciklama: `Üç noktaya tıklayın; bu üç noktadan geçen çember çizilir (${secilen}/3 seçildi).` };
    case 'arc':
      return {
        baslik: 'Yay',
        aciklama: `Önce merkez, sonra başlangıç, sonra bitiş noktasına tıklayın; yay saat yönünün tersine çizilir (${secilen}/3 seçildi).`,
      };
    case 'sector':
      return {
        baslik: 'Daire Dilimi',
        aciklama: `Önce merkez, sonra başlangıç, sonra bitiş noktasına tıklayın; içi dolu dilim çizilir (${secilen}/3 seçildi).`,
      };
    case 'checkbox':
      return {
        baslik: 'İşaret Kutusu',
        aciklama: 'Önce gösterip gizleyeceğiniz nesneleri seçin (Seç ve Taşı + Shift), sonra kutunun duracağı yere tıklayın. Kutuyu kapatmak nesneleri silmez, yalnızca gizler.',
      };
    case 'button':
      return {
        baslik: 'Düğme',
        aciklama: 'Önce etkileyeceği nesneleri ya da sürgüleri seçin, sonra düğmenin yerine tıklayın. Sürgü seçtiyseniz düğme canlandırmayı başlatıp durdurur.',
      };
    case 'input_box':
      return { baslik: 'Girdi Kutusu', aciklama: 'Önce bir sürgü ya da fonksiyon seçin, sonra kutunun yerine tıklayın. Değeri yazıp Enter’a basın.' };
    case 'midpoint':
      return { baslik: 'Orta Nokta', aciklama: `İki noktaya tıklayın; aralarındaki orta nokta oluşur${sayac(secilen, 2)}.` };
    case 'divide_ratio':
      return { baslik: 'Oranda Böl', aciklama: 'İki noktaya tıklayın, sonra m:n oranını girin (örn. 2:1). İlk tıkladığınız uç “m” tarafıdır.' };
    case 'perp_bisector':
      return {
        baslik: 'Orta Dikme',
        aciklama: `İki noktaya tıklayın; orta noktalarından geçen dik doğru çizilir${sayac(secilen, 2)}. Üzerindeki her nokta iki uca eşit uzaklıktadır.`,
      };
    case 'angle_bisector':
      return {
        baslik: 'Açıortay',
        aciklama: `Sırayla bir kola, açının köşesine ve diğer kola tıklayın; açıyı iki eş parçaya bölen ışın çizilir${sayac(secilen, 3)}.`,
      };
    case 'perpendicular':
      return { baslik: 'Dik Doğru', aciklama: 'Önce bir doğruya ya da doğru parçasına (veya doğrultuyu veren iki noktaya), sonra dik doğrunun geçeceği noktaya dokunun.' };
    case 'parallel':
      return { baslik: 'Paralel Doğru', aciklama: 'Önce bir doğruya ya da doğru parçasına (veya doğrultuyu veren iki noktaya), sonra paralel doğrunun geçeceği noktaya dokunun.' };
    case 'segment_length':
      return { baslik: 'Uzunluğu Verilen Doğru Parçası', aciklama: 'Başlangıç noktasına tıklayın, sonra uzunluğu girin.' };
    case 'compass':
      return {
        baslik: 'Pergel',
        aciklama:
          '1) İğneyi saplayın. 2) İmleci iğneden uzaklaştırıp açıklığı ayarlayın, tıklayın. 3) Yayın başlangıcını istediğiniz yere bırakın. 4) İstediğiniz yöne dönerek yayı çizin; tam tura getirirseniz çember olur. Esc ile vazgeçin.',
      };
    case 'intersect':
      return { baslik: 'Kesiştir', aciklama: 'İki şekle sırayla tıklayın; ortak noktaları oluşturulur (doğru, çember, fonksiyon grafiği…). Eksenle kesiştirmek için ilk şekilden sonra üstteki «x ekseni» ya da «y ekseni» düğmesine basın.' };
    case 'translate':
      return {
        baslik: 'Öteleme',
        aciklama: 'Önce ötelenecek şekle ya da fonksiyon grafiğine tıklayın; sonra vektörün başlangıç ve bitiş noktasına ya da vektör olacak bir doğru parçasına tıklayın. Görüntü vektöre bağlıdır: uçlar sürüklenince görüntü de kayar.',
      };
    case 'measure_slope':
      return { baslik: 'Eğim', aciklama: `İki noktaya tıklayın; aradaki doğrunun eğimi m = Δy/Δx olarak gösterilir${sayac(secilen, 2)}.` };
    case 'trig_ratios':
      return {
        baslik: 'Trigonometrik Oranlar',
        aciklama: 'Sırayla bir kola, açının köşesine ve diğer kola tıklayın. Üçgenin dik olması gerekmez; dikse kenar oranları da yazılır.',
      };
    case 'measure_arc':
      return {
        baslik: 'Yay Ölç',
        aciklama: `Aynı çemberin üzerindeki iki noktaya tıklayın${sayac(secilen, 2)}. Aralarındaki küçük yayın uzunluğu ve derecesi yazılır; çember bölünmez. Büyük yay için rozete sağ tıklayın.`,
      };
    case 'ellipse':
      return {
        baslik: 'Elips',
        aciklama: 'Bir köşeden diğerine sürükleyin; kutuya içten teğet elips çizilir. Yarıçapları sonra sağ tık menüsünden değiştirebilirsiniz.',
      };
    case 'rotate':
      return {
        baslik: 'Döndürme',
        aciklama: 'Önce bir şekil seçin. Döndürme merkezini (kırmızı nokta) sürükleyerek ya da bir noktaya tıklayarak taşıyın; sonra tutamacı çevirin, hazır derecelere (30°, 45°, 60°, 90°…) tıklayın ya da «Açı yaz» ile açıyı girin. Merkeze çift tıklayınca şeklin kendi merkezine döner.',
      };
    case 'symmetry':
      // Panelde adı "Simetri Keşfet": çubuk başlığı araçla aynı (lisede "Yansıma" yazıyordu; denetim 2026-12-01)
      return {
        baslik: 'Simetri Keşfet',
        aciklama: 'Önce bir şekle tıklayın, sonra simetri doğrusu olarak denemek istediğiniz aynayı seçin: bir doğru, doğru parçası ya da ışın; ya da yukarıdaki eksen düğmeleri. Şeklin yansıması çizilir: yansıma şekille tam çakışıyorsa seçtiğiniz doğru bir simetri doğrusudur.',
      };
    case 'reflect':
      return {
        baslik: 'Yansıma',
        aciklama: 'Önce yansıtılacak nesneye (nokta, doğru parçası, doğru, çokgen, çember, yay, fonksiyon grafiği, görsel…), sonra aynaya tıklayın: bir doğru, doğru parçası ya da ışın, bir nokta ya da çember; ya da yukarıdaki eksen düğmeleri. Görüntü aynaya bağlıdır: ayna sürüklenince görüntü de değişir.',
      };
    default:
      return null;
  }
}

/** Yönerge çubuğunun gösterildiği araçlar */
export const YONERGELI_ARACLAR = [
  'point', 'segment', 'line', 'ray', 'circle', 'polygon', 'pen', 'rectangle', 'image', 'text', 'delete',
  'measure_angle', 'angle', 'measure_distance', 'measure_area', 'measure_perimeter', 'unit_measure', 'area_model', 'ruler',
  'setsquare', 'rotate', 'reflect', 'symmetry', 'circle_radius', 'circle_3points', 'arc', 'sector', 'ellipse', 'midpoint',
  'divide_ratio', 'perp_bisector', 'angle_bisector', 'perpendicular', 'parallel', 'segment_length', 'compass', 'intersect',
  'translate', 'measure_slope', 'trig_ratios', 'measure_arc', 'checkbox', 'button', 'input_box', 'square',
] as const;
