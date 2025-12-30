from fastapi import FastAPI
from pydantic import BaseModel
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

app = FastAPI()

# IZIN AKSES UNTUK NEXT.JS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# KAMUS TERJEMAHAN PENYAKIT
id_prognosis = {
    'Fungal infection': 'Infeksi Jamur',
    'Allergy': 'Alergi',
    'GERD': 'Asam Lambung (GERD)',
    'Chronic cholestasis': 'Kolestasis Kronis',
    'Drug Reaction': 'Reaksi Obat',
    'Peptic ulcer diseae': 'Tukak Lambung',
    'AIDS': 'AIDS',
    'Diabetes ': 'Diabetes',
    'Gastroenteritis': 'Gastroenteritis',
    'Bronchial Asthma': 'Asma Bronkial',
    'Hypertension ': 'Hipertensi (Darah Tinggi)',
    'Migraine': 'Migrain',
    'Cervical spondylosis': 'Spondilosis Servikal',
    'Paralysis (brain hemorrhage)': 'Kelumpuhan (Perdarahan Otak)',
    'Jaundice': 'Penyakit Kuning (Ikterus)',
    'Malaria': 'Malaria',
    'Chicken pox': 'Cacar Air',
    'Dengue': 'Demam Berdarah (Dengue)',
    'Typhoid': 'Tifus',
    'Hepatitis A': 'Hepatitis A',
    'Hepatitis B': 'Hepatitis B',
    'Hepatitis C': 'Hepatitis C',
    'Hepatitis D': 'Hepatitis D',
    'Hepatitis E': 'Hepatitis E',
    'Alcoholic hepatitis': 'Hepatitis Alkoholik',
    'Tuberculosis': 'TBC (Tuberkulosis)',
    'Common Cold': 'Flu / Batuk Pilek',
    'Pneumonia': 'Pneumonia (Paru-paru Basah)',
    'Dimorphic hemmorhoids(piles)': 'Ambeien / Wasir',
    'Heart attack': 'Serangan Jantung',
    'Varicose veins': 'Varises',
    'Hypothyroidism': 'Hipotiroidisme',
    'Hyperthyroidism': 'Hipertiroidisme',
    'Hypoglycemia': 'Hipoglikemia (Gula Darah Rendah)',
    'Osteoarthristis': 'Osteoartritis (Radang Sendi)',
    'Arthritis': 'Artritis',
    '(vertigo) Paroxysmal Positional Vertigo': 'Vertigo',
    'Acne': 'Jerawat',
    'Urinary tract infection': 'Infeksi Saluran Kemih',
    'Psoriasis': 'Psoriasis',
    'Impetigo': 'Impetigo'
}

# KAMUS LANGKAH PERTOLONGAN PERTAMA
saran_kesehatan = {
    'Infeksi Jamur': 'Gunakan salep antijamur, jaga kulit tetap kering, dan ganti pakaian secara rutin.',
    'Alergi': 'Hindari pemicu alergi, gunakan antihistamin jika perlu, dan jangan menggaruk area gatal.',
    'Asam Lambung (GERD)': 'Hindari makan pedas dan asam, jangan langsung berbaring setelah makan, minum air hangat.',
    'Kolestasis Kronis': 'Batasi asupan lemak, konsumsi vitamin larut lemak, dan segera konsultasi ke spesialis liver.',
    'Reaksi Obat': 'Hentikan penggunaan obat yang dicurigai dan segera hubungi dokter atau IGD.',
    'Tukak Lambung': 'Makan dalam porsi kecil tapi sering, hindari alkohol, kopi, dan obat pereda nyeri non-resep.',
    'AIDS': 'Fokus pada penguatan imun, hindari makanan mentah, dan rutin kontrol ke dokter spesialis.',
    'Diabetes': 'Pantau gula darah, kurangi karbohidrat, dan perbanyak aktivitas fisik ringan.',
    'Gastroenteritis': 'Minum oralit/cairan lebih banyak untuk cegah dehidrasi dan konsumsi makanan lunak.',
    'Asma Bronkial': 'Gunakan inhaler jika ada, hindari debu/asap, dan atur pernapasan dengan tenang.',
    'Hipertensi (Darah Tinggi)': 'Kurangi garam, hindari stres, istirahat cukup, dan rutin cek tekanan darah.',
    'Migrain': 'Istirahat di ruangan gelap dan tenang, hindari layar HP/laptop, dan minum banyak air.',
    'Spondilosis Servikal': 'Lakukan peregangan leher ringan, gunakan bantal yang nyaman, dan perbaiki postur duduk.',
    'Kelumpuhan (Perdarahan Otak)': 'Ini kondisi darurat! Segera bawa ke IGD rumah sakit terdekat.',
    'Penyakit Kuning (Ikterus)': 'Perbanyak istirahat, hindari makanan berlemak, dan segera cek fungsi hati.',
    'Malaria': 'Segera hubungi dokter untuk obat antimalaria dan gunakan kelambu untuk cegah penularan.',
    'Cacar Air': 'Jangan memecahkan bintil, gunakan bedak salisil/kalamin, dan isolasi diri di rumah.',
    'Demam Berdarah (Dengue)': 'Minum cairan sebanyak mungkin, pantau trombosit, dan konsumsi parasetamol untuk demam.',
    'Tifus': 'Makan makanan lunak (bubur), istirahat total (bedrest), dan minum antibiotik sesuai resep.',
    'Hepatitis A': 'Istirahat total, hindari makanan berminyak, dan pastikan alat makan tidak berbagi.',
    'Hepatitis B': 'Hindari alkohol, makan makanan bergizi, dan konsultasikan penanganan antiviral.',
    'Hepatitis C': 'Hindari zat toksik bagi hati, konsumsi nutrisi seimbang, dan cek lab rutin.',
    'Hepatitis D': 'Sama seperti Hepatitis B, memerlukan pengawasan medis yang sangat ketat.',
    'Hepatitis E': 'Biasanya sembuh sendiri, namun pastikan asupan cairan terjaga dan kebersihan terjaga.',
    'Hepatitis Alkoholik': 'Hentikan konsumsi alkohol sepenuhnya dan segera perbaiki nutrisi hati.',
    'TBC (Tuberkulosis)': 'Wajib minum obat rutin sesuai resep dokter tanpa putus selama 6 bulan.',
    'Flu / Batuk Pilek': 'Minum air hangat, konsumsi vitamin C, istirahat cukup, dan gunakan masker.',
    'Pneumonia (Paru-paru Basah)': 'Segera konsultasi dokter untuk bantuan oksigen atau antibiotik jika perlu.',
    'Ambeien / Wasir': 'Perbanyak konsumsi serat, jangan mengejan terlalu keras, dan rendam air hangat.',
    'Serangan Jantung': 'Segera panggil bantuan medis/ambulans, jangan biarkan penderita banyak bergerak.',
    'Varises': 'Hindari berdiri terlalu lama, posisikan kaki lebih tinggi saat tidur, gunakan stocking kompresi.',
    'Hipotiroidisme': 'Penuhi asupan yodium dan konsultasikan terapi penggantian hormon tiroid.',
    'Hipertiroidisme': 'Kurangi asupan yodium berlebih dan perbanyak istirahat jantung (hindari kafein).',
    'Hipoglikemia (Gula Darah Rendah)': 'Segera konsumsi permen atau minuman manis dan makan karbohidrat kompleks.',
    'Osteoartritis (Radang Sendi)': 'Lakukan olahraga low-impact seperti renang dan jaga berat badan ideal.',
    'Artritis': 'Kompres hangat pada sendi, kurangi makanan tinggi purin (emping, jeroan).',
    'Vertigo': 'Duduk diam, jangan melakukan gerakan kepala mendadak, dan pastikan lingkungan terang.',
    'Jerawat': 'Jangan memencet jerawat, bersihkan wajah rutin, dan hindari makanan berminyak.',
    'Infeksi Saluran Kemih': 'Minum banyak air putih, jangan menahan kencing, dan bersihkan area setelah BAK.',
    'Psoriasis': 'Gunakan pelembab kulit, kelola stres, dan hindari paparan cuaca yang terlalu kering.',
    'Impetigo': 'Bersihkan luka dengan air sabun, gunakan salep antibiotik, dan jangan berbagi barang pribadi.'
}

# Load Data
try:
    train_data = pd.read_csv('Training.csv')
    X = train_data.drop('prognosis', axis=1)
    X = X.loc[:, ~X.columns.str.contains('^Unnamed')]
    y = train_data['prognosis']
    model = RandomForestClassifier(n_estimators=100).fit(X, y)
    print("✅ Backend AI Siap!")
except Exception as e:
    print(f"❌ Error Load Data: {e}")

class SymptomInput(BaseModel):
    symptoms: list[str]

@app.post("/predict")
async def predict(data: SymptomInput):
    try:
        input_vector = pd.DataFrame(0, index=[0], columns=X.columns)
        
        for s in data.symptoms:
            if s in input_vector.columns:
                input_vector[s] = 1
        
        prediction_raw = model.predict(input_vector)[0]
        prediction_indo = id_prognosis.get(prediction_raw, prediction_raw)
        
        # Ambil langkah awal berdasarkan hasil prediksi
        langkah_awal = saran_kesehatan.get(prediction_indo, "Segera konsultasikan dengan tenaga medis untuk diagnosis lebih lanjut.")
        
        return {
            "prediction": prediction_indo,
            "action": langkah_awal
        }
    except Exception as e:
        return {"error": str(e)}

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)