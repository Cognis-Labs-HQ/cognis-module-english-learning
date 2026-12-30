# Referensi Teknis

Paket bahasa Inggris menyediakan konten bahasa, pengayaan kamus, pola tulisan, dan rekaman melalui penyedia Study publik.

## Antarmuka

`bootstrapModule(ctx)` memerlukan `study:library:provider` dengan `transformationModel: "generated"`, `ingestContentPack`, `registerLookupProvider`, dan `deleteContentPack`, serta `study:audio:provider`. Bootstrap mendaftarkan pencarian konten/media, mengingesti `data/library/`, dan menerbitkan `study:language:en`. Deskripsi bahasa memuat paket serta dek awal; Cognis memiliki navigasi, otorisasi, dan antarmuka belajar.

Rute khusus administrator `GET`, `PUT`, dan `DELETE /api/v1/modules/study-language-en/config` menjalankan alur baca, simpan, dan hapus modul. PUT menerima string `voiceId`: kosong menghapus penggantian suara; nilai tidak kosong berisi 1–128 huruf, angka, garis bawah, atau tanda hubung. Badan permintaan dibatasi 2048 byte. Modul tidak mendeklarasikan titik masuk API saat nonaktif.

Saat dimulai, modul menerbitkan kontrak versi 1 `study-language-en:gamePack` melalui `system:contracts` untuk katalog Permainan opsional dan pencarian global. `data/games.json` memilih kelompok dan aturan transformasi publik dengan `source.set` dan `source.rule`. Setelah paket dimasukkan, `study:library:provider.resolvePracticeForms("english", records)` menerima kata bawaan dan mengembalikan transformasi kanonis yang dihasilkan. Penyedia permainan memilih kelompok dan aturan langsung dari hasil tersebut tanpa menafsirkan penanda, pengecualian, atau operasi akhiran. Tanpa penyelesai itu, hanya teka-teki pelabuhan mandiri yang diterbitkan. Hanya teka-teki ini menyimpan pasangan latihan langsung. Semua judul permainan publik dan pustaka, termasuk judul paket terfokus, menggunakan kunci bernama dari sumber XML modul dan dikirim sebagai judul terlokalkan. Kunci non-Inggris yang hilang atau kosong memakai bahasa Inggris; jika bahasa Inggris juga tidak tersedia, penyelesaian gagal secara eksplisit.

Jika penyedia pustaka menyediakan `readPracticeContent`, modul juga menerbitkan `study-language-en:gameSource` versi 1 dengan `read(actor)`. Alur `study-language-en:readLibraryGames` menjalankan tahap `readContent` dan `buildGames`. Pustaka menerima pelaku yang terautentikasi dan ID skema bahasa Inggris; pustaka memeriksa akses ke konten global, pribadi, dan kelas, lalu mengembalikan entri kanonis serta transformasi yang sudah diselesaikan. Data mentah tidak disimpan dalam cache. `data/library-games.json` memilih bentuk kata, isian kalimat berdasarkan rujukan kata yang ditransformasikan, makna kosakata dan kalimat dari definisi tertaut, latihan mengeja dari IPA, serta susunan kalimat berdasarkan terjemahan yang ada. Isian memerlukan satu kemunculan utuh yang tepat dari bentuk kata yang diselesaikan. Pasangan tidak lengkap, ambigu, atau tidak layak dilewati; paket membutuhkan sedikitnya dua pasangan berbeda. Paket pribadi & kelas hanya memakai kartu pribadi dan kelas yang dapat dibaca, tetapi dapat merujuk definisi global. Paket pustaka gabungan mengutamakan kartu tersebut ketika memilih contoh untuk tiap jawaban. Lokasi pribadi dan tiap kelas yang dapat dibaca bergantian sebelum konten global saat memilih satu konteks untuk tiap jawaban. Semua pasangan berbeda yang layak dikembalikan tanpa batas ukuran paket tersirat. Penyedia hanya mengembalikan metadata permainan dan pasangan, bukan pemilih konten, ID kelas, atau data otorisasi. Pada setiap mulai atau mulai ulang, Permainan mengambil cuplikan dengan otorisasi yang tidak disimpan dalam cache untuk latihan solo lokal di peramban tanpa XP. Permainan bertanggung jawab atas batas ruang berbagi serta hadiah peringkat; konten pribadi dan kelas tidak masuk paket publik. Study tetap dapat digunakan tanpa modul Permainan atau kontrak pembacaan langsung.

Tata bahasa campuran memakai rujukan kata yang telah ditransformasikan dari berbagai kelompok aturan, tanpa memilih satu aturan tunggal. Kosakata dalam konteks juga menerima rujukan kata tanpa transformasi dan memerlukan arti kata serta terjemahan kalimat tertaut dalam bahasa terpilih. Kata yang ditransformasikan selalu memakai bentuk kanonis hasil penyelesaian. Paket susunan kalimat juga mendukung pengetikan tepat terhadap kalimat yang terdaftar.

Permainan adalah dependensi Marketplace opsional, bukan syarat aktivasi. Paket bahasa mendaftarkan penyedia Study dan menerbitkan kontrak permainannya secara independen dari pemasangan atau pengaktifan Permainan. Modul Permainan yang diaktifkan kemudian dapat menemukan kontrak tersebut tanpa memuat ulang paket bahasa.

## Konfigurasi

`voiceId` opsional memilih suara yang dihasilkan tanpa mengubah asal rekaman bawaan. Konfigurasi disimpan melalui `db:executor` dalam tabel milik modul `module_study_language_en_config`, bertahan saat nonaktif/dimulai ulang, dan dibersihkan saat pencopotan. Skema Pustaka, manifes konten, dek awal, serta inventaris referensi berada di `data/`; ketersediaan berasal dari inventaris tersebut, bukan jumlah tetap dalam manual.

## Perilaku

### Konten dan hubungan

`data/library/schema.json` mendeklarasikan `alphabet`, `composites`, `definitions`, `words`, `particles`, `sentences`. Rekaman memakai ID lokal paket yang stabil dan makna empat bahasa. Referensi berurutan menunjuk rekaman nyata dan mempertahankan urutan komposisi. Study memiliki resolusi UUID, validasi skema, ACL, impor, penulisan, dan antarmuka yang dihasilkan. Kode bahasa, UUID modul tetap, serta ID penyelesaian tutorial bukan kunci terjemahan.

Bentuk yang dihasilkan memerlukan flag kartu dasar yang sesuai dan diresolusikan melalui model transformasi host. Bentuk tersebut adalah tampilan berdasarkan identitas dasar dan jalur transformasi, bukan kartu terpisah dalam paket. Transformasi tidak dikenal atau tidak berlaku ditolak, bukan diganti diam-diam dengan bentuk dasar.

### Rekaman dan tulisan

`data/audio/recordings.json` mendeklarasikan format inventaris 2. Indeks tujuan dalam `data/audio/indexes/` menunjuk shard ber-checksum di `data/audio/inventories/`; pemuat memverifikasi digest serta jumlah sebelum menyediakan audio. `data/audio/unavailable.json` mencatat audio bawaan yang tidak tersedia. Pencocokan memakai bacaan dan jalur transformasi yang ditulis; audio transformasi yang tidak tersedia tidak diganti rekaman bentuk dasar. Komposisi kalimat memakai audio unsur penyusun. `elevenlabs-tts:synthesis` opsional dipakai hanya jika dikonfigurasi; otorisasi Study tetap tanggung jawab pemanggil.

Pola tulisan mempertahankan urutan goresan serta kelompok per karakter. Media bawaan dilayani melalui aset paket berizin milik host. Penonaktifan melepaskan penyedia pencarian/audio dan kontribusi statis; kegagalan bootstrap membatalkan pendaftaran parsial. Pencopotan mempertahankan konten belajar kecuali `deleteContent` bernilai benar, lalu memanggil kontrak Pustaka `deleteContentPack`.

### Kamus dan data referensi

Free Dictionary memperkaya kueri kosakata Inggris terbatas melalui `https://api.dictionaryapi.dev/api/v2/entries/en/`. Permintaan dibatasi 15 detik, menolak pengalihan, dan memvalidasi respons terbatas. Bacaan serta definisi berurutan dideduplikasi dan dibatasi sepuluh. Shard Open English WordNet mempertahankan sumber serta lisensinya. Cognis memiliki cache kueri persisten dan jadwal pembaruan; modul hanya menyimpan indeks tetap.

### Siklus hidup tutorial

Panduan bahasa memerlukan pendaftaran belajar secara tegas dan memakai `study:libraryTutorials`. Host memiliki target serta siklus hidup editor. Penemuan tidak menavigasi; peluncuran eksplisit boleh membuka konten bahasa. Penyelesaian disimpan host per akun dan ID tutorial tetap; Back, Restart, serta pelepasan penyedia menutup permukaan milik panduan tanpa mengirim kartu.

## Keamanan

Izin Pustaka tetap berlaku meskipun paket memiliki hak istimewa. Kueri dan media harus berada dalam lingkup penyedia yang dideklarasikan. Atribusi kamus serta lisensi sumber melekat pada hasil; bacaan atau makna tak lengkap tetap tidak diketahui, bukan direka. Log memuat metadata aman, bukan kredensial, muatan lengkap, atau konten belajar pribadi.

## Referensi

Sumber implementasi dan data berikut mendefinisikan kontrak runtime yang didukung. Manual host menjelaskan batas rendering dan persistensi bersama.

- [bootstrap.js](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/bootstrap.js)
- [api/routes/config/index.js](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/api/routes/config/index.js)
- [api/dictionary/index.js](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/api/dictionary/index.js)
- [data/library/schema.json](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/data/library/schema.json)
- [data/audio/recordings.json](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/data/audio/recordings.json)
- [data/reference/manifest.json](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/blob/HEAD/data/reference/manifest.json)

- [Standar modul dan dokumentasi host](https://github.com/Cognis-Labs-HQ/Cognis/blob/HEAD/src/docs/standard/TECHNICAL.id.md)
