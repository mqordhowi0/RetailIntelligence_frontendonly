import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getDatasetById, updateDatasetMapping } from '../utils/storage';

const Mapping = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [dataset, setDataset] = useState(null);
    const [headers, setHeaders] = useState([]);
    const [previewRow, setPreviewRow] = useState({});
    
    // State Config: { "nama_kolom": { role: "feature", type: "numeric" } }
    const [config, setConfig] = useState({});

    useEffect(() => {
        const data = getDatasetById(id);
        if (!data) {
            alert("Dataset tidak ditemukan!");
            navigate('/data');
            return;
        }

        setDataset(data);
        
        // Ambil Header dari baris pertama (key object)
        if (data.data.length > 0) {
            const firstRow = data.data[0];
            const keys = Object.keys(firstRow);
            setHeaders(keys);
            setPreviewRow(firstRow);

            // Auto-Detect Role Awal
            const initialConfig = {};
            keys.forEach(key => {
                const lowerKey = key.toLowerCase();
                let role = 'feature';
                let type = 'numeric';

                // Deteksi Tanggal sederhana
                if (lowerKey.includes('date') || lowerKey.includes('tgl') || lowerKey.includes('waktu')) {
                    role = 'date';
                    type = 'auto'; // Tanggal biasanya string/object
                }

                // Cek apakah data isinya teks (bukan angka)
                if (isNaN(Number(firstRow[key]))) {
                    type = 'categorical';
                }

                initialConfig[key] = { role, type };
            });
            setConfig(initialConfig);
        }
    }, [id, navigate]);

    const handleConfigChange = (header, field, value) => {
        // --- LOGIKA PERINGATAN (BARU) ---
        // Jika user mencoba memilih role "target"
        if (field === 'role' && value === 'target') {
            // Cek apakah sudah ada kolom lain yang role-nya "target"
            const existingTarget = Object.keys(config).find(
                key => config[key].role === 'target' && key !== header
            );

            // Jika ketemu, tampilkan peringatan dan BATALKAN perubahan
            if (existingTarget) {
                alert(`⚠️ PERINGATAN: Variabel Target (Y) Lebih dari Satu!\n\nVariabel "${existingTarget}" saat ini sudah dipilih sebagai Target.\nSatu dataset hanya boleh memiliki 1 Target Output.\n\nSilakan ubah "${existingTarget}" menjadi 'Input (X)' atau 'Abaikan' terlebih dahulu.`);
                return; // Keluar fungsi, jangan update state
            }
        }
        // --------------------------------

        setConfig(prev => ({
            ...prev,
            [header]: {
                ...prev[header],
                [field]: value
            }
        }));
    };

    const handleSave = () => {
        // Validasi: Harus ada 1 Target
        const targets = Object.values(config).filter(c => c.role === 'target');
        if (targets.length !== 1) {
            alert("⚠️ Wajib memilih SATU kolom sebagai Target Output (Y)!");
            return;
        }

        // Simpan
        updateDatasetMapping(id, config);
        alert("✅ Mapping berhasil disimpan! Mengarahkan ke Dashboard...");
        navigate('/'); // Pindah ke Dashboard (nanti kita buat)
    };

    if (!dataset) return <div>Loading...</div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">🛠 Mapping Variabel</h2>
                    <p className="text-gray-500">File: <span className="font-bold text-blue-600">{dataset.filename}</span></p>
                </div>
                <button onClick={() => navigate('/data')} className="text-gray-500 hover:text-gray-700 font-medium">
                    &larr; Kembali
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
                    <h5 className="font-bold">Konfigurasi Kolom</h5>
                    <span className="text-xs bg-white/20 px-3 py-1 rounded-full">Pilih 1 Target (Y)</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="p-4 font-bold text-gray-500 uppercase">Nama Kolom</th>
                                <th className="p-4 font-bold text-gray-500 uppercase">Contoh Data</th>
                                <th className="p-4 font-bold text-gray-500 uppercase">Peran (Role)</th>
                                <th className="p-4 font-bold text-gray-500 uppercase">Tipe Data</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {headers.map(header => {
                                const cfg = config[header] || {};
                                const isTarget = cfg.role === 'target';
                                const isIgnore = cfg.role === 'ignore';
                                const rowClass = isTarget ? 'bg-green-50' : (isIgnore ? 'opacity-50 bg-gray-50' : '');

                                return (
                                    <tr key={header} className={`transition hover:bg-gray-50 ${rowClass}`}>
                                        <td className="p-4 font-bold text-gray-700">{header}</td>
                                        <td className="p-4 font-mono text-xs text-gray-500 bg-gray-50/50 rounded">
                                            {String(previewRow[header]).substring(0, 30)}
                                        </td>
                                        <td className="p-4">
                                            <select 
                                                className={`border rounded px-3 py-2 w-full font-medium focus:ring-2 focus:ring-blue-500 outline-none ${isTarget ? 'border-green-500 text-green-700' : 'border-gray-300'}`}
                                                value={cfg.role}
                                                onChange={(e) => handleConfigChange(header, 'role', e.target.value)}
                                            >
                                                <option value="feature">⚙️ Input (X)</option>
                                                <option value="target">🎯 Target (Y)</option>
                                                <option value="date">📅 Time Series</option>
                                                <option value="ignore">⛔ Abaikan</option>
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            <select 
                                                className="border border-gray-300 rounded px-3 py-2 w-full text-gray-600"
                                                value={cfg.type}
                                                onChange={(e) => handleConfigChange(header, 'type', e.target.value)}
                                                disabled={isIgnore || cfg.role === 'date'}
                                            >
                                                <option value="numeric">🔢 Angka</option>
                                                <option value="categorical">🔠 Kategori (Teks)</option>
                                                <option value="auto">✨ Auto</option>
                                            </select>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                <div className="p-6 bg-gray-50 border-t flex justify-end">
                    <button 
                        onClick={handleSave}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-full shadow-lg transform transition hover:-translate-y-1"
                    >
                        SIMPAN & PROSES AI 🚀
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Mapping;