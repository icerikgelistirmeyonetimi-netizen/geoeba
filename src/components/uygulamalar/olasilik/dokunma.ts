/**
 * Basık ekranda (yatay telefon) görünen boyu 36 px olan düğmelerin dokunma alanı: yalnız dokunmatik ekranda üstten ve
 * alttan 4'er px taşan görünmez alanla 44 px'e çıkar (36 + 8; kenarlığın içinden ölçüldüğü için kural 5 px yazar).
 * Satırlar arası en az 8 px boşluk ister (alanlar çakışmaz).
 */
export const DOKUNMA_ALANI =
  'relative basik:[@media(pointer:coarse)]:after:absolute basik:[@media(pointer:coarse)]:after:inset-x-0 basik:[@media(pointer:coarse)]:after:-inset-y-[5px]';
