# Dokumentasi dan Kontrak Host

**Cabang Fitur:** feature-documentation-core-alignment

## Struktur Panduan Kontributor Bersama

Panduan kontributor mengikuti acuan X SSO yang telah digabungkan, dengan persyaratan khusus modul di bagian tersendiri. Kerangka penulisan dan validasi dokumentasi memakai struktur yang sama untuk setiap jenis dokumen. Format XML memakai indentasi empat spasi tanpa mengubah nilai terjemahan. Validasi metadata rute mewajibkan keterangan jalur dan akses secara eksplisit; pemeriksaan keamanan khusus modul yang sudah ada tetap dipertahankan.

## Templat Penulisan per Jenis

Kerangka kontributor menyebut README, USAGE, dan TECHNICAL pada judul serta petunjuk penulisan yang terlihat. Setiap bagian menjelaskan pembaca dan isi yang diperlukan. Validasi menolak penanda penulisan yang belum diisi dalam dokumen terbit, termasuk komentar dan contoh kode; pengujian juga menolak petunjuk berulang atau untuk jenis dokumen yang keliru.

## Dokumentasi Khusus Modul

Tampilan Info, Penggunaan, dan Teknis menjelaskan tugas, penyiapan, antarmuka publik, dan batas operasional modul ini dalam empat bahasa. Penggunaan memuat prosedur dan hasil; Teknis mencantumkan kolom administrator, sintaks perintah terpasang, dan sumber milik modul. Tautan Marketplace menuju bundel yang sama. Validasi menolak teks pengisi dan membandingkan kolom serta perintah dengan manifes dan registrasi CLI sebenarnya.

## Dokumentasi terstruktur

Info, Penggunaan, dan Teknis menjadi keluarga dokumen terlokalisasi lengkap yang dideklarasikan manifes modul. Pengantar pengguna, prosedur praktis, serta kontrak API/konfigurasi memiliki tampilan terpisah. Pemeriksaan ketat susunan, referensi, dan nama berkas berjalan dalam pengujian mandiri serta CI. Tautan sumber mengikuti cabang bawaan; label tautan changelog memakai referensi komit singkat.

## Diagnostik gateway

Diagnostik runtime memakai gerbang logging host beserta kebijakan keluarannya. Laporan perintah memakai aliran terminal, dan pemeriksaan konsol native mencakup JavaScript modul, alias, serta akses terhitung. Kepemilikan penyedia, otorisasi, dan identitas penyelesaian tutorial tetap dipertahankan.

## Nama binding deskriptif

Validasi nama berbasis pohon sintaks memindai sumber JavaScript dan TypeScript, perkakas, pengujian, dan fixture tanpa daftar pengecualian lama atau pengecualian per berkas. Pemeriksaan mencakup binding waktu jalan, label parameter tanda tangan, anggota privat, serta nama tipe dan metode gabungan milik komponen. Bentuk singkat lazim tetap sah sebagai nama langsung seperti `db`, `this.db`, `args`, dan LDAP `dn`. Nama gabungan memperluas singkatan selain satuan ukuran, termasuk nama dari upstream: `DatabaseExecutor`, `KeyringDatabaseExecutor`, `createDatabaseExecutor`, `baseDistinguishedName`, dan `registerStaticDirectory`. Singkatan tidak jelas, pengganti bernomor, dan penggunaan binding yang diabaikan menggagalkan validasi. `_` yang tidak digunakan dan tidak diekspor, `id`, serta penghitung aritmetika `i`/`j`/`k` mempertahankan peran yang ditentukan. Parameter tipe generik, nama dependensi/platform kanonis, dan kunci muatan publik mempertahankan kontraknya. Deklarasi API, impor, ekspor, dan pemanggil milik komponen memakai nama yang konsisten; alias yang hanya mengganti nama, termasuk alias tipe, menggagalkan validasi. Fixture regresi melindungi perbedaan nama langsung/gabungan dan API platform kanonis. Manual teknis terlokalisasi, petunjuk kontribusi, versi modul, berkas kunci, dan hash paket diselaraskan. Token satuan ukuran seperti `ms`, `sec`, `px`, `rad`, dan `deg` tetap disingkat dalam nama gabungan; perluasan nama waktu dan piksel dikembalikan ke bentuk seperti `INVITE_EXPIRY_MS`, `timeoutMs`, dan `widthPx`. Fixture regresi menegakkan pengecualian satuan tanpa mengizinkan kata tetangga yang tidak jelas.

## Commit

- [8cf705a](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/8cf705a517b08306ab14c312a18810db52fa6293)
- [d775450](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/d775450e8570dd9246f87075309ff357de16bef7)
- [a1a8bd1](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/a1a8bd1504f8f035d6c1d7620c353bf231c4e86a)
- [7604293](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/76042930779787849a91b697dcc2de869e89232c)
- [51c8df2](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/51c8df2722df4156cc68dfe3d00fb0214cebd099)
- [55b6356](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/55b6356689dd689b1377473738b86fe472a564bc)
- [8048957](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/80489571020c856d9caf6b74ebaac7e599e9b863)
- [349a530](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/349a530307afb663405336e00f2d519643419f04)
- [466cfd1](https://github.com/Cognis-Labs-HQ/cognis-module-english-learning/commit/466cfd1e1ceda97655662e2fc7547997b0cb782d)
