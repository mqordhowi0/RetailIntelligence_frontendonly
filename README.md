# 🚀 Predixi AI Intelligence

> Sistem Analisis Data Retail dan Forecasting AI Murni Berbasis Frontend (No-Backend).

## 📌 Deskripsi
Predixi adalah aplikasi web inovatif yang memungkinkan pengguna melakukan analisis data kompleks dan prediksi (*forecasting*) sepenuhnya di dalam browser. Tanpa memerlukan setup *backend* atau server Python, Predixi memanfaatkan library Machine Learning JavaScript untuk memproses file CSV secara real-time, memberikan *insight* bisnis yang akurat dan interaktif.

## ✨ Fitur Utama
* **📂 Data Manager & Dynamic Mapping:** Upload dataset CSV dengan mudah dan petakan peran setiap kolom secara dinamis (Target Y, Fitur X, atau Kategori) lengkap dengan validasi error.
* **🤖 Multi-Model AI Engine:** Memilih model terbaik secara otomatis antara **Random Forest**, **Linear Regression**, dan **Polynomial Trend**. Lengkap dengan metrik evaluasi seperti MAE (Mean Absolute Error) dan persentase Akurasi Pelatihan.
* **📊 Advanced Data Visualization:** Grafik interaktif tingkat lanjut yang menggabungkan:
    * *Smooth Line Chart* untuk melihat tren nilai Target.
    * *Scatter Plot (Icons)* berskala khusus untuk memetakan kejadian variabel numerik.
    * *Stacked Bar/Bands* untuk memvisualisasikan variabel kategori (String) sebagai blok warna dinamis.
* **⚡ Real-Time Simulator:** Modul simulasi di mana pengguna dapat memasukkan kondisi variabel *X* (*dropdown* kategori maupun input angka) untuk merubah garis prediksi masa depan (*Forecast +1*) secara langsung.
* **💾 Local Storage Database:** Menggunakan arsitektur *frontend-only* di mana semua *state* dan riwayat dataset disimpan dengan aman di *Local Storage* pengguna.

## 🛠️ Teknologi yang Digunakan
* **Framework:** React.js + Vite
* **Styling:** Tailwind CSS
* **Machine Learning:** `ml-random-forest`, `regression`
* **Data Parsing:** `papaparse`
* **Charting:** `react-chartjs-2`, `Chart.js`


