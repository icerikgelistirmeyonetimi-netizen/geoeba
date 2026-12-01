/**
 * Vektör PDF'e gömülen Manrope (public/fonts/manrope-geoeba-500.ttf ve -700.ttf; woff2'den fontTools ile çevrildi)
 * iki kalınlıkta da bulunan karakterler. Bu kümenin dışında karakter içeren yazı PDF'e yazı olarak değil, yüksek
 * çözünürlüklü küçük görüntü olarak konur (ör. ∠, ⇒): eksik glif boş kutu olarak basılmasın. ÜRETİLMİŞ DOSYA.
 */
export const PDF_YAZI_KAPSAMI: ReadonlySet<string> = new Set<string>([..." !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿĀāĂăĄąĆćĈĉĊċČčĎďĐđĒēĖėĘęĚěĜĝĞğĠġĢģĤĥĦħĨĩĪīĮįİıĴĵĶķĹĺĻļĽľŁłŃńŅņŇňŊŋŌōŐőŒœŔŕŖŗŘřŚśŜŝŞşŠšŢţŤťŦŧŨũŪūŬŭŮůŰűŲųŴŵŶŷŸŹźŻżŽžƒƠơƯưȘșȚțəˆˇ˘˙˚˛˜˝ʹ͵;΄΅Ά·ΈΉΊΌΎΏΐΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩΪΫάέήίΰαβγδεζηθικλμνξοπρςστυφχψωϊϋόύώẀẁẂẃẄẅẞẠạẢảẤấẦầẨẩẪẫẬậẮắẰằẲẳẴẵẶặẸẹẺẻẼẽẾếỀềỂểỄễỆệỈỉỊịỌọỎỏỐốỒồỔổỖỗỘộỚớỜờỞởỠỡỢợỤụỦủỨứỪừỬửỮữỰựỲỳỴỵỶỷỸỹ‑–—‘’‚“”„‟†‡•…‰‹›⁄⁠⁰⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉₣₩₪₫€₮₱₴₹₺₽₿№™←↑→↓↵∂∅∏∑−∕√∞∫≈≠≤≥◊ﬁﬂ"]);
