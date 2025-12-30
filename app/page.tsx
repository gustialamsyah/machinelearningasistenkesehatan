"use client";
import { useState, useMemo } from "react";
import axios from "axios";
import {
  Activity,
  Search,
  AlertCircle,
  CheckCircle2,
  Stethoscope,
  RefreshCcw,
  Lightbulb,
  HeartPulse,
  ChevronRight,
} from "lucide-react";

export default function Home() {
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState({ disease: "", action: "" });
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const symptomMapping: { [key: string]: string } = {
    Gatal: "itching",
    "Ruam Kulit": "skin_rash",
    "Bintil Kulit": "nodal_skin_eruptions",
    "Bersin Terus-menerus": "continuous_sneezing",
    Menggigil: "shivering",
    Kedinginan: "chills",
    "Nyeri Sendi": "joint_pain",
    "Sakit Perut": "stomach_pain",
    "Asam Lambung": "acidity",
    "Luka di Lidah": "ulcers_on_tongue",
    "Otot Menyusut": "muscle_wasting",
    Muntah: "vomiting",
    "Nyeri Saat Buang Air Kecil": "burning_micturition",
    "Kencing Berdarah": "spotting_urination",
    Kelelahan: "fatigue",
    "Berat Badan Naik": "weight_gain",
    Kecemasan: "anxiety",
    "Tangan & Kaki Dingin": "cold_hands_and_feets",
    "Perubahan Suasana Hati": "mood_swings",
    "Berat Badan Turun": "weight_loss",
    Gelisah: "restlessness",
    "Lemas/Lesu": "lethargy",
    "Bercak di Tenggorokan": "patches_in_throat",
    "Gula Darah Tidak Stabil": "irregular_sugar_level",
    Batuk: "cough",
    "Demam Tinggi": "high_fever",
    "Mata Cekung": "sunken_eyes",
    "Sesak Napas": "breathlessness",
    Berkeringat: "sweating",
    Dehidrasi: "dehydration",
    "Gangguan Pencernaan": "indigestion",
    "Sakit Kepala": "headache",
  };

  const symptomsList = Object.keys(symptomMapping);

  const filteredSymptoms = useMemo(() => {
    return symptomsList.filter((s) =>
      s.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, symptomsList]);

  const handlePredict = async () => {
    setLoading(true);
    const englishSymptoms = selected.map((s) => symptomMapping[s]);
    try {
      const res = await axios.post("http://127.0.0.1:8000/predict", {
        symptoms: englishSymptoms,
      });
      setResult({ disease: res.data.prediction, action: res.data.action });
      // Scroll otomatis ke hasil di mobile setelah klik proses
      if (window.innerWidth < 768) {
        window.scrollTo({
          top: document.body.scrollHeight,
          behavior: "smooth",
        });
      }
    } catch (err) {
      alert("Koneksi gagal! Pastikan Server Python sudah menyala.");
    }
    setLoading(false);
  };

  const resetForm = () => {
    setSelected([]);
    setResult({ disease: "", action: "" });
    setSearchTerm("");
  };

  return (
    <div className="relative min-h-screen bg-[#f0f4f8] font-sans">
      {/* Background Blobs - Disederhanakan untuk performa mobile */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-20%] w-[80%] h-[40%] bg-blue-200 rounded-full blur-[100px] opacity-40 animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-20%] w-[80%] h-[40%] bg-indigo-200 rounded-full blur-[100px] opacity-40 animate-pulse delay-700"></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 py-8 md:p-12">
        {/* Header - Lebih Ringkas di Mobile */}
        <header className="flex flex-col md:flex-row items-center justify-between mb-10 gap-6 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="bg-white p-3 rounded-2xl shadow-lg border border-blue-50">
              <HeartPulse className="text-blue-600 w-8 h-8 md:w-10 md:h-10" />
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight">
                Med<span className="text-blue-600">Scan</span> AI
              </h1>
              <p className="text-slate-500 text-sm md:text-base font-medium">
                Asisten Medis Digital Anda
              </p>
            </div>
          </div>
          <button
            onClick={resetForm}
            className="flex items-center gap-2 px-5 py-2.5 bg-white/70 backdrop-blur-md text-slate-600 rounded-xl text-sm font-bold border border-slate-200 active:scale-95 transition-all"
          >
            <RefreshCcw className="w-4 h-4" /> Reset
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sisi Input Gejala */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white/90 backdrop-blur-xl p-6 md:p-8 rounded-[2rem] shadow-xl border border-white">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
                <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">
                  <Stethoscope className="text-blue-500 w-5 h-5" /> Pilih Gejala
                </h2>
                <div className="inline-block px-4 py-1.5 bg-blue-600 text-white rounded-full font-bold text-xs self-start sm:self-auto">
                  {selected.length} Gejala Dipilih
                </div>
              </div>

              {/* Search bar lebih ramping */}
              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Cari gejala..."
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 ring-blue-500/20 text-slate-700"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Grid Gejala - Di Mobile menjadi list 1 kolom agar jari mudah menekan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[350px] overflow-y-auto pr-1 custom-scrollbar">
                {filteredSymptoms.map((s) => (
                  <button
                    key={s}
                    onClick={() =>
                      setSelected((prev) =>
                        prev.includes(s)
                          ? prev.filter((i) => i !== s)
                          : [...prev, s]
                      )
                    }
                    className={`flex items-center justify-between p-4 rounded-xl font-bold text-sm transition-all border ${
                      selected.includes(s)
                        ? "bg-blue-600 border-blue-600 text-white shadow-md scale-[0.98]"
                        : "bg-slate-50 border-slate-100 text-slate-600"
                    }`}
                  >
                    <span>{s}</span>
                    <CheckCircle2
                      className={`w-4 h-4 ${
                        selected.includes(s) ? "text-white" : "text-slate-200"
                      }`}
                    />
                  </button>
                ))}
              </div>

              {/* Tombol Proses - Lebar Penuh & Besar untuk jempol */}
              <button
                onClick={handlePredict}
                disabled={loading || selected.length === 0}
                className="w-full mt-8 bg-slate-900 text-white py-5 rounded-2xl font-black text-lg hover:bg-blue-600 active:scale-95 disabled:opacity-30 transition-all shadow-lg flex items-center justify-center gap-3"
              >
                {loading ? (
                  <RefreshCcw className="animate-spin" />
                ) : (
                  "Analisis Sekarang"
                )}
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Sisi Hasil - Di mobile akan muncul di bawah */}
          <div id="result-section" className="lg:col-span-5">
            <div
              className={`transition-all duration-700 ${
                result.disease ? "scale-100" : "scale-95 opacity-70"
              }`}
            >
              <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-10 shadow-2xl relative overflow-hidden text-white border border-slate-800">
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-blue-400 mb-8 text-[10px] font-black uppercase tracking-widest">
                    <Activity className="w-4 h-4" /> Hasil Diagnosa AI
                  </div>

                  {result.disease ? (
                    <div className="space-y-8 animate-in slide-in-from-bottom-5">
                      <div>
                        <span className="text-slate-400 text-xs font-bold block mb-1">
                          Kemungkinan Penyakit:
                        </span>
                        <h3 className="text-3xl md:text-4xl font-black text-white leading-tight">
                          {result.disease}
                        </h3>
                      </div>

                      <div className="space-y-4">
                        <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs">
                          <Lightbulb className="w-4 h-4" /> PERTOLONGAN PERTAMA:
                        </div>
                        <div className="p-5 bg-white/5 border border-white/10 rounded-2xl">
                          <p className="text-slate-200 text-base md:text-lg leading-relaxed">
                            {result.action}
                          </p>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-white/10 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
                        <p className="text-[11px] text-slate-400 leading-relaxed italic">
                          Hasil ini bersifat edukasi. Segera hubungi dokter jika
                          gejala memburuk.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="py-16 text-center">
                      <p className="text-slate-500 font-bold text-sm">
                        Laporan kesehatan Anda akan muncul di sini setelah
                        dianalisis.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
