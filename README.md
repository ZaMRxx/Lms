# LearnY - Modern Learning Management System (LMS)

Platform LMS canggih yang dibangun dengan teknologi Modern Web (Next.js 14) untuk memfasilitasi pembelajaran online yang efektif, interaktif, dan mudah dikelola.

## 🌟 Fitur Utama (Detailed Features)

Berikut adalah rincian lengkap fitur yang tersedia dalam aplikasi Learning Management System ini:

### 1. 🔐 Autentikasi & Keamanan
Sistem keamanan yang kuat untuk melindungi data pengguna dan memastikan akses yang tepat.
*   **Secure Login & Register**: Pendaftaran dan masuk akun dengan validasi data yang ketat.
*   **Role-Based Access Control (RBAC)**: Pembagian hak akses yang jelas antara **Admin**, **Instructor**, dan **Student**.
*   **Middleware Protection**: Rute halaman dilindungi secara server-side, mencegah akses tidak sah ke halaman khusus role tertentu.
*   **JWT Session**: Manajemen sesi menggunakan JSON Web Token yang aman dan efisien.
*   **Password Encryption**: Password pengguna dienkripsi menggunakan Bcrypt untuk keamanan maksimal.

### 2. 👨‍🎓 Fitur Siswa (Student)
Antarmuka pembelajaran yang intuitif agarsiswa dapat fokus pada materi.
*   **Katalog Kursus**: Menjelajahi berbagai kursus yang tersedia dengan fitur pencarian dan filter kategori.
*   **Student Dashboard**: Halaman khusus untuk melihat kursus yang sedang diikuti, progres belajar, dan nilai.
*   **Pembelajaran Interaktif**:
    *   **Video Player**: Menonton materi video pembelajaran secara langsung.
    *   **Rich Text Lessons**: Membaca materi teks dengan format yang rapi dan mudah dipahami.
    *   **Progress Tracking**: Menandai materi yang sudah selesai dan melihat persentase penyelesaian kursus secara real-time.
*   **Sistem Ujian & Tugas**:
    *   **Kuis Interaktif**: Mengerjakan kuis pilihan ganda (MCQ) atau esai dengan batasan waktu.
    *   **Submission Tugas**: Mengumpulkan tugas dalam bentuk file atau teks.
    *   **Lihat Nilai**: Melihat hasil kuis dan umpan balik (feedback) dari instruktur secara instan.

### 3. 👨‍🏫 Fitur Instruktur (Instructor)
Alat lengkap bagi pengajar untuk membuat dan mengelola konten kursus.
*   **Manajemen Kursus**: Membuat, mengedit, dan menghapus kursus. Mengatur status kursus (Draft/Published).
*   **Curriculum Builder**:
    *   Jalan pintas mudah untuk membuat **Modul** dan **Pelajaran (Lessons)**.
    *   Mengatur urutan materi kurikulum.
*   **Rich Content Editor**: Membuat materi pelajaran dengan teks kaya format (bold, list, link, gambar).
*   **Pembuat Kuis & Tugas**:
    *   Menambahkan pertanyaan kuis ke dalam pelajaran.
    *   Membuat tugas dengan tenggat waktu (deadline).
*   **Manajemen Siswa & Penilaian**:
    *   Melihat daftar siswa yang terdaftar di kursus.
    *   Memeriksa dan memberi nilai pada tugas siswa.
    *   Memberikan feedback personal kepada siswa.

### 4. 👮 Fitur Admin
Kontrol penuh atas seluruh ekosistem platform.
*   **Dashboard Analitik**: Melihat ringkasan data platform (Total User, Total Kursus, Kursus Aktif, dll).
*   **Manajemen Pengguna (User Management)**:
    *   Melihat daftar seluruh pengguna.
    *   Menambah pengguna baru, mengedit data, atau menghapus pengguna.
    *   Mengubah role pengguna (misal: upgrade murid menjadi instruktur).
*   **Moderasi Kursus**: Memantau semua kursus yang dibuat di platform.

---

## 🛠️ Teknologi yang Digunakan (Tech Stack)

Aplikasi ini dibangun menggunakan  teknologi terkini untuk performa dan skalabilitas terbaik:

*   **Frontend**: Next.js 14, React, Tailwind CSS
*   **Backend**: Next.js API Routes (Serverless functions)
*   **Database**: MySQL (via Prisma ORM)
*   **Bahasa**: TypeScript (Full type-safety)
*   **Auth**: JWT, Bcrypt
*   **UI Components**: Custom components dengan desain modern dan responsif.

## 🚀 Cara Menjalankan Project (Local Development)

Ikuti langkah ini untuk menjalankan aplikasi di komputer Anda:

1.  **Clone Repository**
    ```bash
    git clone https://github.com/username/repo-name.git
    cd learningmanagement
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Setup Environment Variables**
    Buat file `.env` dan isi dengan konfigurasi database Anda (contoh ada di `.env.example`).

4.  **Setup Database**0
    ```bash
    npx prisma db push
    npx prisma db seed
    ```

5.  **Jalankan Server**
    ```bash
    npm run dev
    ```

Buka [http://localhost:3000](http://localhost:3000) di browser Anda.

## 👤 Akun Demo

*   **Admin**: `admin@lms.com` / `password123`
*   **Instructor**: `sarah@lms.com` / `password123`
*   **Student**: `alex@lms.com` / `password123`
