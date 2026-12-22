# NextTeach · Kişisel eğitim çalışma alanı

## İlk yerel sürüm

- Kişi → birden çok eğitim → durum ve not. Çalışma kayıtları tarayıcıdaki IndexedDB'de; ders materyali ile kişisel kayıt iki ayrı veri akışıdır.
- Üstte genel gezinme; içerikte Kişiler, Eğitimler ve Yedekleme menüsü. Sade/Ayrıntılı seçimi paneli ve kişiyi değiştirmez.
- Kişi bazlı, sürümlü JSON yedek. Geçersiz ve fazla büyük dosya reddedilir. Aynı kimlikte içe aktarma bütün işlemi iptal eder; sessiz üzerine yazma yoktur.
- Tarayıcı profili yerel güvenlik sınırıdır. Kişi seçimi giriş veya yetkilendirme değildir; ortak cihazda ayrı işletim sistemi/tarayıcı profilleri kullanılır. Tarayıcı verisi silinirse yerel kayıt gidebilir; farklı port/alan adı farklı depodur. Dışa aktarılan dosya şifreli değildir.
- Açık kaynak dersler ayrı dizinde kalır. Kişisel kayıt, örnek dışa aktarımlar ve kullanıcı notları hiçbir zaman ders deposuna eklenmez. GitHub'da yalnız yayımlama izni olan materyaller bulunur.

## Sonraki aşama: İsteğe bağlı yedekleme

Yerel dosya/klasör, Google Drive ve diğer sağlayıcılar aynı yedekleme arayüzüne bağlanır: hedef seç → açık izin → yedekle → seçilen sürümü önizle → geri yükle. Otomatik mod kapalı başlar. Aralık, son başarılı yedek, hata nedeni ve bağlantıyı kaldırma kullanıcıya görünür olmalı. Başarı yalnız sağlayıcının kaydı doğruladığında gösterilir. Tek bir yazma işlemi yarım dosya bırakmamalı; ani kapanış, dosya çakışması, erişim iptali ve şema sürümü değişimi ayrıca sınanmalı. İlk yerel sürüm dosya el ile aktarımı dışında hiçbir sağlayıcıya bağlanmaz.

## NextLife ortak gezinme standardı

Her modül ortak üst menüyü korur. Çalışma alanının başında modüle özel, tıklanabilir alt menü yer alır; yanında Sade/Ayrıntılı düğmeleri durur. Mod değiştirmek aktif bağlantıyı, kişiyi veya form taslağını değiştirmez. Klavye odağı görünür; küçük ekranda öğeler sarılır. İki görünüm aynı izin kontrollerini kullanır. İlk doğrulama NextTeach'te; ardından NextDesign'da ortak bileşen ve menü kaydıyla portala aktarılır. Mevcut Angular ve bağımsız modüller ayrı uyarlama gerektirir; tamamı güncellenmiş varsayılmaz.

## Çalıştırma ve test

Proje kökünde `python3 -m http.server 8765 --bind 127.0.0.1`, ardından `http://127.0.0.1:8765/workspace/`. Test örnekleri gerçek öğrenci bilgisi içermemelidir. `node --test tests/*.test.mjs` ile yedek biçimini doğrula.
