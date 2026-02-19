import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getDatasets } from '../utils/storage';
import { runForecast } from '../utils/aiEngine';
import { Chart } from 'react-chartjs-2';

// 👇 TAMBAHKAN LineController dan BarController DI SINI 👇
import { 
    Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, 
    LineController, BarController, // <--- INI TAMBAHANNYA
    Title, Tooltip, Legend, Filler 
} from 'chart.js';

// 👇 DAFTARKAN JUGA DI SINI 👇
ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement, BarElement, 
    LineController, BarController, // <--- INI TAMBAHANNYA
    Title, Tooltip, Legend, Filler
);
const Dashboard = () => {
    const [activeData, setActiveData] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [activeMethod, setActiveMethod] = useState('Random Forest');
    
    const [simInputs, setSimInputs] = useState({});
    const [simResult, setSimResult] = useState(null);
    const [activeXAxis, setActiveXAxis] = useState('sequence');
    const [hiddenLines, setHiddenLines] = useState({});

    // --- PALET WARNA & BENTUK ---
    const categoryColors = [
        'rgba(246, 194, 62, 0.4)', 'rgba(78, 115, 223, 0.4)', 'rgba(28, 200, 138, 0.4)',
        'rgba(231, 74, 59, 0.4)', 'rgba(54, 185, 204, 0.4)', 'rgba(102, 16, 242, 0.4)',
        'rgba(253, 126, 20, 0.4)', 'rgba(32, 201, 151, 0.4)'
    ];
    const numericColors = ['#f6c23e', '#e74a3b', '#36b9cc', '#6610f2', '#fd7e14'];
    
    // Bentuk Titik/Ikon untuk variabel Angka di Sumbu Kanan
    const pointShapes = ['circle', 'triangle', 'rect', 'star', 'rectRot', 'crossRot'];
    
    const [valColorMap, setValColorMap] = useState({});

    useEffect(() => {
        const datasets = getDatasets();
        const active = datasets.find(d => d.isActive === true);
        
        if (active) {
            setActiveData(active);
            const res = runForecast(active.data, active.mapping, 1);
            setAnalysis(res);
            
            const initSim = {};
            const initHidden = { [res.targetName]: false, 'Prediksi': false };
            const tempColorMap = {};
            let catColorIdx = 0;
            
            res.featureCols.forEach(col => {
                initHidden[col] = true; 
                if(res.featureMeta[col].type === 'categorical') {
                    initSim[col] = res.featureMeta[col].options[0];
                    res.featureMeta[col].options.forEach(opt => {
                        const labelName = `${col}: ${opt}`;
                        if (!tempColorMap[labelName]) {
                            tempColorMap[labelName] = categoryColors[catColorIdx % categoryColors.length];
                            catColorIdx++;
                        }
                    });
                } else {
                    initSim[col] = 0;
                }
            });

            setSimInputs(initSim);
            setHiddenLines(initHidden);
            setValColorMap(tempColorMap);
            if (res.dateCols.length > 0) setActiveXAxis(res.dateCols[0]);
        }
    }, []);

    const handleSimChange = (col, val) => setSimInputs(prev => ({ ...prev, [col]: val }));

    const runSimulation = (e) => {
        e.preventDefault();
        if (!analysis || !analysis.models.rf) return;
        const inputArray = analysis.featureCols.map(col => {
            const val = simInputs[col];
            if (analysis.featureMeta[col].type === 'categorical') return analysis.featureMeta[col].options.indexOf(val);
            return parseFloat(val) || 0;
        });
        const prediction = analysis.models.rf.predict([inputArray]);
        setSimResult(prediction[0]);
    };

    const toggleLine = (label) => setHiddenLines(prev => ({ ...prev, [label]: !prev[label] }));
    const formatNumber = (num) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(num);

    if (!activeData || !analysis) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[75vh] text-center p-6 animate-fade-in">
                <div className="bg-white p-12 rounded-3xl shadow-xl border border-gray-100 max-w-lg relative overflow-hidden">
                    {/* Hiasan Cahaya di Background */}
                    <div className="absolute top-0 right-0 w-40 h-40 bg-blue-100 rounded-full mix-blend-multiply filter blur-2xl opacity-70"></div>
                    <div className="absolute bottom-0 left-0 w-40 h-40 bg-purple-100 rounded-full mix-blend-multiply filter blur-2xl opacity-70"></div>

                    <div className="relative z-10">
                        {/* Menampilkan Logo di Welcome Screen */}
                        <img 
                            src="/predixi-logo.png" 
                            alt="Predixi Logo" 
                            className="w-28 h-28 mx-auto mb-6 object-contain drop-shadow-xl animate-bounce-slow" 
                        />
                        
                        <h2 className="text-3xl font-extrabold text-gray-800 mb-4">Selamat Datang di Predixi</h2>
                        <p className="text-gray-500 mb-8 leading-relaxed">
                            Sistem belum mendeteksi dataset yang aktif.<br/>
                            Silakan upload dan proses data CSV Anda untuk mulai mendapatkan insight masa depan.
                        </p>
                        <Link to="/data" className="inline-flex items-center justify-center px-8 py-4 text-base font-bold text-white transition-all duration-200 bg-blue-600 border border-transparent rounded-full shadow-lg hover:bg-blue-700 hover:scale-105">
                            <i className="fas fa-rocket me-2"></i> Mulai Sekarang
                        </Link>
                    </div>
                </div>
            </div>
        );
    }
    // --- LOGIKA DATA GRAFIK ---
    const getChartData = () => {
        // Tentukan Label Sumbu X yang aktif (Bisa Date, Sequence, atau Fitur X itu sendiri)
        let baseLabels = [];
        if (activeXAxis === 'sequence') {
            baseLabels = analysis.seqLabels;
        } else if (analysis.dateCols.includes(activeXAxis)) {
            baseLabels = analysis.dateLabels[activeXAxis];
        } else if (analysis.featureCols.includes(activeXAxis)) {
            baseLabels = analysis.featureData[activeXAxis];
        }
        
        const labels = [...baseLabels, ...analysis.future.map((_, i) => `Forecast +${i+1}`)];
        const datasets = [];

        // 1. GARIS PREDIKSI (KIRI)
        // 1. GARIS PREDIKSI (KIRI)
        datasets.push({
            type: 'line', label: 'Prediksi',
            data: [
                ...Array(analysis.historical.length - 1).fill(null), 
                analysis.historical[analysis.historical.length - 1], 
                ...analysis.future.map(f => {
                    // --- PERBAIKAN: Hubungkan Random Forest dengan Simulator ---
                    if (activeMethod === 'Random Forest') {
                        // Jika simulator sudah dihitung, pakai hasil simulator. 
                        // Jika belum, pakai tebakan default dari metrics.
                        return simResult ? parseFloat(simResult) : parseFloat(analysis.metrics['Random Forest'].predictionNext);
                    }
                    // Untuk Linear & Polynomial, langsung pakai nilai future-nya
                    return f[activeMethod === 'Linear Regression' ? 'Linear' : 'Polynomial'];
                })
            ],
            borderColor: '#1cc88a', borderWidth: 3, pointRadius: 4, tension: 0.4,
            borderDash: activeMethod !== 'Random Forest' ? [5, 5] : [], // Random Forest garis solid, yg lain putus-putus
            hidden: hiddenLines['Prediksi'],
            yAxisID: 'y'
        });

        // 2. GARIS TARGET Y (KIRI)
        datasets.push({
            type: 'line', label: analysis.targetName,
            data: [...analysis.historical, ...Array(analysis.future.length).fill(null)],
            borderColor: '#4e73df', backgroundColor: 'rgba(78, 115, 223, 0.1)',
            borderWidth: 3, pointRadius: 3, fill: true, tension: 0.4,
            hidden: hiddenLines[analysis.targetName],
            yAxisID: 'y'
        });

        // 3. FITUR X
        let numIdx = 0;
        analysis.featureCols.forEach(col => {
            // EKSKLUSIF MUTUAL: Jika kolom ini sedang jadi Sumbu X Bawah, lewati (jangan digambar di dalam grafik)
            if (col === activeXAxis) return; 

            const isHidden = hiddenLines[col] !== false;

            if (analysis.featureMeta[col].type === 'categorical') {
                const bgColorsHist = analysis.featureData[col].map(val => valColorMap[`${col}: ${val}`]);
                const bgColorsFuture = analysis.future.map(() => valColorMap[`${col}: ${simInputs[col]}`]); 
                
                datasets.push({
                    type: 'bar', label: col,
                    data: Array(labels.length).fill(1),
                    backgroundColor: [...bgColorsHist, ...bgColorsFuture],
                    barPercentage: 1, categoryPercentage: 0.95,
                    hidden: isHidden,
                    yAxisID: 'yCategory'
                });
            } else {
                // --- UPDATE: SKALA KANAN & TITIK IKON UNTUK ANGKA ---
                datasets.push({
                    type: 'line', label: col,
                    data: [...analysis.featureData[col], ...Array(analysis.future.length).fill(null)],
                    borderColor: numericColors[numIdx % numericColors.length],
                    backgroundColor: numericColors[numIdx % numericColors.length],
                    showLine: false, // Menghilangkan garis lurus, menyisakan titik (scatter)
                    pointStyle: pointShapes[numIdx % pointShapes.length], // Bentuk unik
                    pointRadius: 6, // Ukuran titik
                    pointHoverRadius: 8,
                    hidden: isHidden,
                    yAxisID: 'yRight' // Pakai Sumbu Kanan
                });
                numIdx++;
            }
        });

        return { labels, datasets };
    };

    const chartOptions = {
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } },
        scales: {
            x: { grid: { display: true, color: 'rgba(0,0,0,0.03)', drawBorder: false }, stacked: false },
            y: { 
                type: 'linear', position: 'left',
                grid: { borderDash: [4, 4] },
                title: { display: true, text: 'Nilai Target (Y)', color: '#4e73df', font: { weight: 'bold' } }
            },
            // --- SUMBU Y BARU (KANAN) UNTUK FITUR X ANGKA ---
            yRight: {
                type: 'linear', position: 'right',
                grid: { display: false }, // Jangan tampilkan garis grid agar tidak semrawut
                title: { display: true, text: 'Skala Indikator X', color: '#858796', font: { weight: 'bold' } }
            },
            yCategory: { type: 'linear', display: false, stacked: false, min: 0, max: 1 }
        }
    };

    const currentMetrics = analysis.metrics[activeMethod === 'Polynomial Trend' ? 'Polynomial' : activeMethod === 'Linear Regression' ? 'Linear' : 'Random Forest'];

    return (
        <div className="space-y-6 animate-fade-in pb-20">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-100 text-blue-600 p-2 rounded-lg"><i className="fas fa-file-csv"></i></div>
                    <div>
                        <h1 className="font-bold text-gray-800 text-lg">{activeData.filename}</h1>
                        <p className="text-xs text-gray-500">Target: <span className="font-bold">{analysis.targetName}</span></p>
                    </div>
                </div>
                <div className="flex bg-gray-100 p-1 rounded-lg">
                    {['Random Forest', 'Linear Regression', 'Polynomial Trend'].map(method => (
                        <button key={method} onClick={() => setActiveMethod(method)} className={`px-4 py-2 text-sm font-bold rounded-md transition-all relative ${activeMethod === method ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
                            {method}
                            {method === 'Random Forest' && <span className="absolute -top-2 -right-2 bg-yellow-400 text-white text-[9px] px-1.5 py-0.5 rounded-full shadow-sm">★ Rekomendasi</span>}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                 <div className="bg-white p-5 rounded-xl shadow-sm border flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center text-xl"><i className="fas fa-robot"></i></div>
                    <div><p className="text-xs text-gray-400 font-bold uppercase">Metode Aktif</p><h4 className="font-bold text-gray-800">{activeMethod}</h4></div>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border flex items-center gap-4">
                    <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-xl flex items-center justify-center text-xl"><i className="fas fa-chart-bar"></i></div>
                    <div><p className="text-xs text-gray-400 font-bold uppercase">Error (MAE)</p><h4 className="font-bold text-gray-800 text-xl">{formatNumber(currentMetrics.mae)}</h4></div>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-100 text-green-600 rounded-xl flex items-center justify-center text-xl"><i className="fas fa-check-circle"></i></div>
                    <div><p className="text-xs text-gray-400 font-bold uppercase">Akurasi Pelatihan</p><h4 className="font-bold text-gray-800 text-xl">{currentMetrics.accuracy}</h4></div>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center text-xl"><i className="fas fa-clock"></i></div>
                    <div><p className="text-xs text-gray-400 font-bold uppercase">Prediksi (1 Step)</p><h4 className="font-bold text-gray-800 text-xl">{formatNumber(activeMethod === 'Random Forest' ? currentMetrics.predictionNext : analysis.future[0][activeMethod === 'Linear Regression' ? 'Linear' : 'Polynomial'])}</h4></div>
                </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex flex-col md:flex-row justify-between md:items-center mb-6 gap-4">
                    <h3 className="font-bold text-blue-600 flex items-center gap-2"><i className="fas fa-chart-line"></i> Grafik Analisis Terpadu</h3>
                    
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-gray-400 uppercase">Sumbu X Bawah:</span>
                        <select value={activeXAxis} onChange={(e) => setActiveXAxis(e.target.value)} className="text-sm border-gray-300 rounded-md font-bold focus:ring-blue-500 focus:border-blue-500">
                            <option value="sequence">Urutan Data (Default)</option>
                            <optgroup label="Tanggal / Waktu">
                                {analysis.dateCols.map(col => <option key={col} value={col}>{col}</option>)}
                            </optgroup>
                            <optgroup label="Variabel X (Angka/Kategori)">
                                {analysis.featureCols.map(col => <option key={col} value={col}>{col}</option>)}
                            </optgroup>
                        </select>
                    </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                    <button onClick={() => toggleLine(analysis.targetName)} className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-2 transition-all ${hiddenLines[analysis.targetName] ? 'bg-gray-50 text-gray-400 border-gray-200' : 'bg-white text-gray-700 shadow-sm border-gray-300'}`}>
                        <span className="w-3 h-3 rounded-sm bg-[#4e73df]"></span> Y: {analysis.targetName}
                    </button>
                    <button onClick={() => toggleLine('Prediksi')} className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-2 transition-all ${hiddenLines['Prediksi'] ? 'bg-gray-50 text-gray-400 border-gray-200' : 'bg-white text-gray-700 shadow-sm border-gray-300'}`}>
                        <span className="w-3 h-3 rounded-sm bg-[#1cc88a]"></span> Prediksi
                    </button>

                    {(() => {
                        let numCounter = 0;
                        return analysis.featureCols.map((col) => {
                            // JIKA fitur X ini sedang dipakai sebagai Sumbu X bawah, SEMBUNYIKAN tombolnya
                            if (col === activeXAxis) return null;

                            const isCat = analysis.featureMeta[col].type === 'categorical';
                            const btnColor = isCat ? 'bg-gray-200' : numericColors[numCounter % numericColors.length];
                            if (!isCat) numCounter++;

                            return (
                                <button key={col} onClick={() => toggleLine(col)} className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-2 transition-all ${hiddenLines[col] !== false ? 'bg-gray-50 text-gray-400 border-gray-200' : 'bg-white text-gray-700 shadow-sm border-gray-300'}`}>
                                    {isCat ? <i className="fas fa-columns text-gray-400"></i> : <span className="w-3 h-3 rounded-full" style={{ backgroundColor: btnColor }}></span>} 
                                    {col} {isCat ? '(Warna)' : '(Ikon Kanan)'}
                                </button>
                            );
                        });
                    })()}
                </div>

                <div className="h-[400px] w-full relative">
                    <div className="absolute top-0 bottom-7 right-[8%] border-r-2 border-dashed border-gray-400 pointer-events-none z-10 hidden md:block" title="Batas Masa Depan"></div>
                    <Chart type="bar" data={getChartData()} options={chartOptions} />
                </div>

                {Object.keys(valColorMap).length > 0 && (
                    <div className="mt-6 p-5 bg-gray-50 rounded-xl border border-gray-200">
                        <p className="text-xs font-bold text-gray-500 uppercase mb-3"><i className="fas fa-info-circle me-1"></i> Legenda Variabel Kategori (Background Visual):</p>
                        <div className="flex flex-wrap gap-4">
                            {Object.entries(valColorMap).map(([labelName, color]) => (
                                <div key={labelName} className="flex items-center gap-2 text-sm font-bold text-gray-700 bg-white px-3 py-1.5 rounded-lg border border-gray-100 shadow-sm">
                                    <span className="w-4 h-4 rounded border border-black/10" style={{ backgroundColor: color }}></span>
                                    {labelName}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <div className="bg-slate-800 text-white p-8 rounded-xl shadow-lg">
                <div className="flex items-center gap-2 mb-6 border-b border-slate-700 pb-4">
                    <i className="fas fa-bolt text-yellow-400"></i>
                    <h3 className="font-bold text-lg text-yellow-400">Simulator Prediksi</h3>
                </div>

                <form onSubmit={runSimulation}>
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-6">
                        {analysis.featureCols.map(col => (
                            <div key={col}>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">{col}</label>
                                {analysis.featureMeta[col].type === 'categorical' ? (
                                    <select className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:border-yellow-400 focus:outline-none" value={simInputs[col]} onChange={(e) => handleSimChange(col, e.target.value)}>
                                        {analysis.featureMeta[col].options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                    </select>
                                ) : (
                                    <input type="number" step="any" className="w-full bg-slate-700 border border-slate-600 rounded px-3 py-2 text-sm text-white focus:border-yellow-400 focus:outline-none font-mono" value={simInputs[col]} onChange={(e) => handleSimChange(col, e.target.value)} />
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end items-center gap-4">
                        {simResult && (
                            <div className="text-right">
                                <span className="block text-xs text-slate-400">Hasil Prediksi:</span>
                                <span className="text-3xl font-bold text-white">{formatNumber(simResult)}</span>
                            </div>
                        )}
                        <button type="submit" className="bg-yellow-500 hover:bg-yellow-400 text-slate-900 font-bold py-3 px-8 rounded-lg shadow-lg transition transform hover:scale-105">
                            HITUNG
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Dashboard;