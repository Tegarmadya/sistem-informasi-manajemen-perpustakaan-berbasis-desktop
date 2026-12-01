-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 02, 2026 at 12:48 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.0.30

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `db_perpustakaan`
--

-- --------------------------------------------------------

--
-- Table structure for table `anggota`
--

CREATE TABLE `anggota` (
  `id` int(11) NOT NULL,
  `nim` varchar(15) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(100) DEFAULT NULL,
  `no_hp` varchar(15) NOT NULL,
  `foto` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `anggota`
--

INSERT INTO `anggota` (`id`, `nim`, `nama`, `email`, `no_hp`, `foto`) VALUES
(1, '241712001', 'Tiwy Lamberkat', 'TiwyLamberkat001@gmail.com', '0812241712001', 'anggota_1.png'),
(2, '241712002', 'Tegar Madya Shafwan', 'TegarMadyaShafwan002@gmail.com', '0812241712002', NULL),
(3, '241712003', 'Sultan Tri Ananda', 'SultanTriAnanda003@gmail.com', '0812241712003', NULL),
(4, '241712004', 'Rima Nazwa', 'RimaNazwa004@gmail.com', '0812241712004', NULL),
(5, '241712005', 'Rahma Zulaikha Br Lubis', 'RahmaZulaikhaBrLubis005@gmail.com', '0812241712005', NULL),
(6, '241712006', 'Parida Lubis', 'ParidaLubis006@gmail.com', '0812241712006', NULL),
(7, '241712007', 'Muhammad Ihsan Al Munawar', 'MuhammadIhsanAlMunawar007@gmail.com', '0812241712007', NULL),
(8, '241712008', 'Melati Simanungkalit', 'MelatiSimanungkalit008@gmail.com', '0812241712008', NULL),
(9, '241712009', 'Maulia Revani Putri', 'MauliaRevaniPutri009@gmail.com', '0812241712009', NULL),
(10, '241712010', 'Reza Pahlepi', 'RezaPahlepi010@gmail.com', '0812241712010', NULL),
(11, '241712011', 'Ririn Margaretha Simanjuntak', 'RirinMargarethaSimanjuntak011@gmail.com', '0812241712011', NULL),
(12, '241712012', 'Ruth Angelia Sihombing', 'RuthAngeliaSihombing012@gmail.com', '0812241712012', NULL),
(13, '241712013', 'Aditya Fahreza', 'AdityaFahreza013@gmail.com', '0812241712013', NULL),
(14, '241712014', 'Anggasana Simanullang', 'AnggasanaSimanullang014@gmail.com', '0812241712014', NULL),
(15, '241712015', 'Auzan Taris', 'AuzanTaris015@gmail.com', '0812241712015', NULL),
(16, '241712016', 'Bernita Agustien P Habeahan', 'BernitaAgustienPHabeahan016@gmail.com', '0812241712016', NULL),
(17, '241712017', 'Dhea Tri Lova S.', 'DheaTriLovaS017@gmail.com', '0812241712017', NULL),
(18, '241712018', 'Dimas Surya Darma', 'DimasSuryaDarma018@gmail.com', '0812241712018', NULL),
(19, '241712019', 'Fathi Fadhil', 'FathiFadhil019@gmail.com', '0812241712019', NULL),
(20, '241712020', 'Isyana Putri Mayza', 'IsyanaPutriMayza020@gmail.com', '0812241712020', NULL),
(21, '241712021', 'Ivana Kristina', 'IvanaKristina021@gmail.com', '0812241712021', NULL),
(22, '241712022', 'Jelita Chrisna Zalukhu', 'JelitaChrisnaZalukhu022@gmail.com', '0812241712022', NULL),
(23, '241712023', 'Kabul Manik', 'KabulManik023@gmail.com', '0812241712023', NULL),
(24, '241712024', 'Adeptri Sagala', 'AdeptriSagala024@gmail.com', '0812241712024', NULL),
(25, '241712025', 'Ferlita Kristiani Hulu', 'FerlitaKristianiHulu025@gmail.com', '0812241712025', NULL),
(26, '241712026', 'Khalif Al Malik Yales', 'KhalifAlMalikYales026@gmail.com', '0812241712026', NULL),
(27, '241712027', 'M. Fikri Ramadhan Sembiring', 'MFikriRamadhanSembiring027@gmail.com', '0812241712027', NULL),
(28, '241712028', 'Argya Ariella', 'ArgyaAriella028@gmail.com', '0812241712028', NULL),
(29, '241712029', 'Adriel Gerald Lumban', 'AdrielGeraldLumban029@gmail.com', '0812241712029', NULL),
(30, '241712030', 'Habil Rizky Tazir', 'HabilRizkyTazir030@gmail.com', '0812241712030', NULL),
(31, '241712032', 'Visella Benedicta Simarmata', 'VisellaBenedictaSimarmata032@gmail.com', '0812241712032', NULL),
(32, '241712033', 'Annisa Jannati \'Adnin', 'AnnisaJannatiAdnin033@gmail.com', '0812241712033', NULL),
(33, '241712034', 'Muhammad Ramdhan', 'MuhammadRamdhan034@gmail.com', '0812241712034', NULL),
(34, '241712035', 'Kezia Arneta Patricia Manurung', 'KeziaArnetaPatriciaManurung035@gmail.com', '0812241712035', NULL),
(35, '241712036', 'William Tanu Wijaya', 'WilliamTanuWijaya036@gmail.com', '0812241712036', NULL),
(36, '241712037', 'Syaikhah Az-Zahra Nasir', 'SyaikhahAzZahraNasir037@gmail.com', '0812241712037', NULL),
(37, '241712038', 'Olo Brilliant Simarmata', 'OloBrilliantSimarmata038@gmail.com', '0812241712038', NULL),
(38, '241712039', 'Peter Rangga Situmorang', 'PeterRanggaSitumorang039@gmail.com', '0812241712039', NULL),
(39, '241712040', 'Nadya Putri Anggina Siregar', 'NadyaPutriAngginaSiregar040@gmail.com', '0812241712040', NULL),
(40, '241712041', 'Gabriel Glenn Peter Pardede', 'GabrielGlennPeterPardede041@gmail.com', '0812241712041', NULL),
(41, '241712042', 'Michael Deryl Aaron Matthew', 'MichaelDerylAaronMatthew042@gmail.com', '0812241712042', NULL),
(42, '241712043', 'Rivaldo Nainggolan', 'RivaldoNainggolan043@gmail.com', '0812241712043', NULL),
(44, '241512078', 'jamal al-kaidah', 'jamaludin@gmail.com', '08997755522', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `buku`
--

CREATE TABLE `buku` (
  `id` int(11) NOT NULL,
  `kode_buku` varchar(10) DEFAULT NULL,
  `judul` varchar(150) NOT NULL,
  `penulis` varchar(100) NOT NULL,
  `kategori` varchar(50) DEFAULT NULL,
  `tahun_terbit` int(11) DEFAULT NULL,
  `stok` int(11) NOT NULL DEFAULT 0,
  `cover` varchar(255) DEFAULT NULL
) ;

--
-- Dumping data for table `buku`
--

INSERT INTO `buku` (`id`, `kode_buku`, `judul`, `penulis`, `kategori`, `tahun_terbit`, `stok`, `cover`) VALUES
(1, 'BK001', 'Eula', 'Madya', 'Novel', 2022, 10, 'buku_1.jpg'),
(2, 'BK002', 'Basis Data MySQL', 'Sari Dewi', 'Database', 2020, 2, NULL),
(3, 'BK003', 'Jaringan Komputer', 'Ahmad Fauzi', 'Jaringan', 2019, 4, NULL),
(4, 'BK004', 'Algoritma dan Struktur Data', 'Rina Marlina', 'Pemrograman', 2022, 2, NULL),
(5, 'BK005', 'Sistem Operasi Linux', 'Doni Kusuma', 'Sistem Operasi', 2020, 5, NULL),
(6, 'BK006', 'Web Programming HTML CSS', 'Lestari Putri', 'Web', 2021, 3, NULL),
(7, 'BK007', 'JavaScript Modern', 'Hendra Wijaya', 'Web', 2022, 1, NULL),
(8, 'BK008', 'Kecerdasan Buatan', 'Mega Pratiwi', 'AI', 2023, 4, NULL),
(9, 'BK009', 'Keamanan Jaringan', 'Rizky Aditya', 'Jaringan', 2021, 2, NULL),
(10, 'BK010', 'Manajemen Proyek IT', 'Suci Handayani', 'Manajemen', 2020, 3, NULL),
(11, 'BK011', 'kabuk', 'awwa', 'wwa', 2021, 4, NULL),
(12, 'BK012', 'Friend', 'doom', 'Novel', 2019, 12, 'buku_12.jpg');

-- --------------------------------------------------------

--
-- Table structure for table `peminjaman`
--

CREATE TABLE `peminjaman` (
  `id` int(11) NOT NULL,
  `buku_id` int(11) NOT NULL,
  `anggota_id` int(11) NOT NULL,
  `tgl_pinjam` date NOT NULL,
  `tgl_jatuh_tempo` date NOT NULL,
  `tgl_kembali` date DEFAULT NULL,
  `denda` int(11) NOT NULL DEFAULT 0,
  `status` enum('dipinjam','dikembalikan') NOT NULL DEFAULT 'dipinjam',
  `denda_lunas` tinyint(4) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `peminjaman`
--

INSERT INTO `peminjaman` (`id`, `buku_id`, `anggota_id`, `tgl_pinjam`, `tgl_jatuh_tempo`, `tgl_kembali`, `denda`, `status`, `denda_lunas`) VALUES
(1, 1, 1, '2026-08-24', '2026-08-31', '2026-09-03', 0, 'dikembalikan', 0),
(2, 2, 2, '2026-08-29', '2026-09-05', '2026-09-07', 0, 'dikembalikan', 0),
(3, 3, 3, '2026-09-03', '2026-09-10', '2026-09-12', 0, 'dikembalikan', 0),
(4, 1, 2, '2026-09-23', '2026-09-30', '2026-10-03', 0, 'dikembalikan', 0),
(5, 4, 4, '2026-09-28', '2026-10-05', '2026-10-09', 0, 'dikembalikan', 0),
(6, 6, 1, '2026-10-03', '2026-10-10', '2026-10-10', 0, 'dikembalikan', 0),
(7, 5, 5, '2026-10-08', '2026-10-15', '2026-10-18', 0, 'dikembalikan', 0),
(8, 2, 3, '2026-10-13', '2026-10-20', '2026-10-23', 0, 'dikembalikan', 0),
(9, 7, 1, '2026-10-23', '2026-10-30', '2026-11-02', 0, 'dikembalikan', 0),
(10, 8, 2, '2026-10-28', '2026-11-04', '2026-11-07', 0, 'dikembalikan', 0),
(11, 1, 3, '2026-11-02', '2026-11-09', NULL, 7000, 'dipinjam', 0),
(12, 4, 5, '2026-11-07', '2026-11-14', NULL, 8000, 'dipinjam', 0),
(13, 9, 4, '2026-11-17', '2026-11-24', NULL, 0, 'dipinjam', 0),
(14, 10, 1, '2026-11-19', '2026-11-26', NULL, 0, 'dipinjam', 0),
(15, 3, 2, '2026-11-21', '2026-11-28', NULL, 0, 'dipinjam', 0);

-- --------------------------------------------------------

--
-- Table structure for table `registrasi_pending`
--

CREATE TABLE `registrasi_pending` (
  `id` int(11) NOT NULL,
  `nim` varchar(15) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `no_hp` varchar(15) NOT NULL,
  `password` varchar(200) NOT NULL,
  `status` enum('pending') NOT NULL DEFAULT 'pending',
  `tgl_daftar` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(200) NOT NULL,
  `role` enum('admin','mahasiswa') NOT NULL,
  `anggota_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `role`, `anggota_id`) VALUES
(1, 'admin', '592b9e41ad8fb9eb61691f9aa001b823$732ab043345908389bf416df527449ea800ef23a5cde27591cc1ddbe09ea50c6', 'admin', NULL),
(2, '241712001', '3eb073435444f74ef3614155495915f5$d11e725ef3f6eea302bdd11b7a4b426ad255cf4b07c983669974c0ed00849e80', 'mahasiswa', 1),
(3, '241712002', 'cd314ece715b2e4517b9115ed825fe00$23aae8a5156b57cb348ef829b7557009c8ee39619a51ee72d555ae1d2138a767', 'mahasiswa', 2),
(4, '241712003', 'ef78597d35f415e062f160659262abc5$849279a602f797fe7d3440250bb346144597655ba87b228ade449394a165cd8b', 'mahasiswa', 3),
(5, '241712004', 'c9902d9e35089d1a7af321e647a6ea0e$06eecd6b5eb115960895168aa99f13cbe09a007f25e1171cb84486d38c16bd86', 'mahasiswa', 4),
(6, '241712005', '0e4bb8624fae5a44668268bd505b0fea$b5a758b52742d56e09ae77fcad927578ba87b2c562ad99a96fe770354d151bdd', 'mahasiswa', 5),
(7, '241712006', 'b0af47f57866d31b6d25833fd96726dc$5958a33af4c08e92d391ec7a8efaeedd03cdf16a91758716ecd264043009cba6', 'mahasiswa', 6),
(8, '241712007', '97df5ebdb6440bd354eadb2b4606bd76$69c3cca7681afc14f80f4ce56d1b1658a8bad39d14c788dc65400926bc4b5a09', 'mahasiswa', 7),
(9, '241712008', '93093f556d3fe51c3654a65a0c3fe3b0$891f4d3b3a9e9dc6c10a6927fdb72e4f025137f0bfec7944c4cc63ce38c69290', 'mahasiswa', 8),
(10, '241712009', '1808bc60b3b4187a3c956154c25b9acd$25ba4742735997895621ee835b0d9cfb4cc2bbb745294c0b1aea3d464582597a', 'mahasiswa', 9),
(11, '241712010', 'c54fb4e7bf737f015be466b135c044fb$ee20ef8573e9e5e047aac3f699e8769fed96db3b54087369778eabd611de33ab', 'mahasiswa', 10),
(12, '241712011', 'a980a602c24438dba058bdf9998bb1dd$50f8244f898910d6025f8500249c8209dacb06c68d13457bc9b7418cc1600bcc', 'mahasiswa', 11),
(13, '241712012', 'e4c09af7d94ae0cb64cf996d48cd9fc0$6331ed5169c2b652f2ade24d4f97dee917dbd0040342429f7e80b1449fa6b47f', 'mahasiswa', 12),
(14, '241712013', '6b04725215a383495caa789fca7dc195$725d25531fa9ee296716fceebab445a6aadee7e0d4f482b8a58e998e102f6166', 'mahasiswa', 13),
(15, '241712014', '7d6f60052fb47142fa1ce957f6451ff8$7a8300d415552e83e6b65f9287fa26b65e7c9f22e691827a0b322c086d90f43d', 'mahasiswa', 14),
(16, '241712015', 'b5264da31f0bf3c737529b7866d9bef4$36f5e9a67237c0039383f3c71776b26b0aef2276d345bf183e644c9aa6a312f8', 'mahasiswa', 15),
(17, '241712016', '9dcd39267709cdbfb2447d0a98d44e94$8c86cb4730a8681ba7919f5633a2ed5a0b54d6f1c82d0bef5d194f8408cfc038', 'mahasiswa', 16),
(18, '241712017', '172f76d2b2cdf38318cf186ff69a8c0c$98124a4d9e6ae64d8c8c2b4de5c75e8dc568b8b0bb0deade710b36813f8028c5', 'mahasiswa', 17),
(19, '241712018', '6af7ee64418d07f05fd3b5fe7b23cffc$ab5c94d94f3688416b9114e49e8765aed5669c7e7f59c3d0f8fc24d72b7b1bf7', 'mahasiswa', 18),
(20, '241712019', '0db7bfe8f5e0b70245f7a8b58cf1f6a3$36267c8912ec4fb618b70385e1aed7030ebf199d9cbadb65cd6c363a2a1f2426', 'mahasiswa', 19),
(21, '241712020', '72ee763373e536715156175e7cbec7e1$9443e9dc8f723bbaa7668a1a22cf0a9f23ce25757cdf64a3e73a1271faae3895', 'mahasiswa', 20),
(22, '241712021', 'b38c8ea9560979da3d4ea28e106fa64e$936fde57861a5b0bedd1324b656801743500234c53ae85b375637a4247e1cc27', 'mahasiswa', 21),
(23, '241712022', 'fa1d8a5c3f3a29245e8de64e1235ba3e$9b1528bcc8cfb5e5c1cc8cdacd5bfac5f36b7f2df8ea9525d0f1f7423b64ec28', 'mahasiswa', 22),
(24, '241712023', '5402e466e68dad771ce5f79fd13019d9$3f152347a35718128468bfce52cd0da8ddef17aca0bdec0fc5fb6eff45404888', 'mahasiswa', 23),
(25, '241712024', '4b8ac34b43f9764b283841473cc4fcc9$8a8e7ee131dadb649b1965d050fee0a302336d785d8c28b4f6308aa59dc01364', 'mahasiswa', 24),
(26, '241712025', '0d056246bdcbc39028570bdacb521733$0c95e372bd7ae0475cbd2f83501d83d212e9d4e5f04acd5e48a42d7b142723af', 'mahasiswa', 25),
(27, '241712026', 'd7fc82ca10f1389f6efec78f64ee37f1$984c6c55ed3320ddb1aecb81e512c589b81641d1db0240c22112b5c65116928f', 'mahasiswa', 26),
(28, '241712027', '7f3b914116eeb539d9faa80c873d9983$d1e5253b3094fcb8e3ce78a19fa6d07ca86439c8998eeefa54507dc7768c0acf', 'mahasiswa', 27),
(29, '241712028', '14bda60dc4add38654d46c5fd31ce110$819ebb20902f5eab7ab3a5c725c58f4f6184414c5787d2022033737965a112e0', 'mahasiswa', 28),
(30, '241712029', 'b448e17d76b10b8027c9a9f7477c67ac$411cdcc87a2a4250f0ee325b59d921077ba28065302cd59cf00fa5c7d1c45c93', 'mahasiswa', 29),
(31, '241712030', 'd5d66ff3e52e4c7c25b5e09b2f449688$326d49bbdd4db91f0dd4ebe8b368524a9992980434174092c5e92ca7c91f769d', 'mahasiswa', 30),
(32, '241712032', 'e70eaec25f65c5c6bc6a0bc72b55db3a$6dfc5685b035dba799a3dcecd8ed81e353f58bd9d1c35718670a8a919bd2c5f4', 'mahasiswa', 31),
(33, '241712033', '2135334276ca2319370b1f1159fa6bb2$f65c96c3285ade1e4fe832a21fd843d89a137eae96bb7e20e422651ec6ef0116', 'mahasiswa', 32),
(34, '241712034', '0661f338c4574c07e47e8b3b1ac6cc73$2b34165ea33ceaebe8de440ecb5cee6c6af2c08dc1a6c45e5dec5db554643ddf', 'mahasiswa', 33),
(35, '241712035', '11f4d44f2b005e266a143b51e7301a7f$2d27fd9ac67a88d515c357006af161af02e23a0b1b6cfea6c7a508037ef33445', 'mahasiswa', 34),
(36, '241712036', 'a5c4c8cd3647b5cfe438ae34fab56640$5d3b5f2870ce99ae407ff3b8b2fe03856610f467de2895220d2ef77132588646', 'mahasiswa', 35),
(37, '241712037', '0dc67ec4030cd613dd1fa072e4da434c$30f0ade5238d788866fea84405a7b91ccd6b0b6e3195e6c6070633d3be7a5eb2', 'mahasiswa', 36),
(38, '241712038', '0d419b8889cdcb4b593268d740db6fdc$296ccf8cda918aea415a7e1df5e9cc3cc29a2f72925485ca65c1468d0b3b33d8', 'mahasiswa', 37),
(39, '241712039', '940015ad19462e034b617ad9d0e80399$ba73f9fcc6674db3b3e9c6643bee737c46f86cdd363d721ddcc8900f304e171c', 'mahasiswa', 38),
(40, '241712040', 'ae15e84fb22d6177963dc8d18f0b9fdd$ec5bf1b95fb26048ccb04f1bfd9fc61cc76525eb9383a1f2bdacb191bebce128', 'mahasiswa', 39),
(41, '241712041', 'fc450ae9185e792dcc06b3ca7b2d5ae2$a9d7733564516f704cc3e7809b6c49be703650a6be46b00f3c89ec670f8a6fe3', 'mahasiswa', 40),
(42, '241712042', 'c6cca2b40870d13912d4eafe68baca15$acd478e13ac6ca79025f8f62be6fc37b65040f460697d587d9529e1488ce8148', 'mahasiswa', 41),
(43, '241712043', 'fba781963db00910db0251dce02719b9$2a85eb92410861c1ea3cbabddb7b8d7f9485926d542291a2886e1213bb33f20c', 'mahasiswa', 42),
(45, '241512078', 'd37f4f6ca66789f1bb9ab9ecb9c81d71$459a1fc36c3c1a75c4fe426873d539948a583a1b393a8577b2d25f80c33a5da7', 'mahasiswa', 44);

--
-- Indexes for dumped tables
--

--
-- Indexes for table `anggota`
--
ALTER TABLE `anggota`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nim` (`nim`),
  ADD UNIQUE KEY `no_hp` (`no_hp`);

--
-- Indexes for table `buku`
--
ALTER TABLE `buku`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_judul_penulis` (`judul`,`penulis`),
  ADD UNIQUE KEY `kode_buku` (`kode_buku`);

--
-- Indexes for table `peminjaman`
--
ALTER TABLE `peminjaman`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_buku` (`buku_id`),
  ADD KEY `fk_anggota` (`anggota_id`);

--
-- Indexes for table `registrasi_pending`
--
ALTER TABLE `registrasi_pending`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `nim` (`nim`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `no_hp` (`no_hp`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `anggota_id` (`anggota_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `anggota`
--
ALTER TABLE `anggota`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=45;

--
-- AUTO_INCREMENT for table `buku`
--
ALTER TABLE `buku`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `peminjaman`
--
ALTER TABLE `peminjaman`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `registrasi_pending`
--
ALTER TABLE `registrasi_pending`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=46;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `peminjaman`
--
ALTER TABLE `peminjaman`
  ADD CONSTRAINT `fk_anggota` FOREIGN KEY (`anggota_id`) REFERENCES `anggota` (`id`),
  ADD CONSTRAINT `fk_buku` FOREIGN KEY (`buku_id`) REFERENCES `buku` (`id`);

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`anggota_id`) REFERENCES `anggota` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
