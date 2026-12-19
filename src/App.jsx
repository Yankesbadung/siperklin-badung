import React, { useState, useEffect, useRef } from 'react';
import { 
  Building2, FileText, Clock, AlertCircle, 
  LogOut, Upload, Eye, Download, 
  Trash2, X, ArrowRight, ShieldCheck, RefreshCw, AlertTriangle, FileSpreadsheet, Calendar, Check, Video, ExternalLink, ChevronRight, FileCheck2, Bell, Search, Maximize2, Minimize2 
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import * as XLSX from 'xlsx';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

const MAX_UPLOAD_SIZE = 2 * 1024 * 1024; // 2 MB

const validateUploadFile = (file) => {
  if (!file) return false;
  if (file.type !== 'application/pdf') {
    alert('Hanya file PDF yang diperbolehkan.');
    return false;
  }
  if (file.size > MAX_UPLOAD_SIZE) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
    alert(`Ukuran file ${sizeMb} MB melebihi batas maksimal 2 MB. Silakan kompres file terlebih dahulu.`);
    return false;
  }
  return true;
};

const normalizePhone = (phone = '') => phone.replace(/\D/g, '').replace(/^62/, '0');

const LIST_28_DOKUMEN = [
  { key: 'dok_1', title: '1. Surat Permohonan Rekomendasi Klinik', desc: 'Surat permohonan resmi bermaterai' },
  { key: 'dok_2', title: '2. Foto SLF / PBG', desc: 'Foto SLF / PBG terbit' },
  { key: 'dok_3', title: '3. Foto NIB', desc: 'Foto NIB (Nomor Induk Berusaha)' },
  { key: 'dok_4', title: '4. Salinan / Foto Copy Legalitas Pelaku Usaha', desc: 'Foto Akte Notaris Pendirian Badan Hukum' },
  { key: 'dok_5', title: '5. Bukti Kepemilikan / Penguasaan Tanah & Gedung', desc: 'Sertifikat tanah / Akta sewa bangunan minimal 5 tahun' },
  { key: 'dok_6', title: '6. Dokumen UKL / UPL, SPPL', desc: 'Dokumen Pengelolaan dan Pemantauan Lingkungan Hidup' },
  { key: 'dok_7', title: '7. Daftar Obat dan BHP', desc: 'Daftar Obat dan Barang Habis Pakai' },
  { key: 'dok_8', title: '8. Dokumen Profil Klinik', desc: 'Profil Klinik Lengkap' },
  { key: 'dok_9', title: '9. Daftar SDM', desc: 'Daftar Nama SDM Sesuai Ketentuan' },
  { key: 'dok_10', title: '10. Dokumen Kalibrasi', desc: 'Dokumen Kalibrasi Alkes' },
  { key: 'dok_11', title: '11. Dokumen Self Assessment Klinik', desc: 'Dokumen Self Assessment Klinik Lengkap' },
  { key: 'dok_12', title: '12. MOU Limbah Medis B3', desc: 'Dokumen Perjanjian Kerja Sama' },
  { key: 'dok_13', title: '13. Denah Ruangan', desc: 'Gambar Denah Ruangan Jelas Beserta Ukurannya' },
  { key: 'dok_14', title: '14. Instalasi Kelistrikan', desc: 'Gambar Instalasi Jaringan Kelistrikan' },
  { key: 'dok_15', title: '15. Foto Copy Dokumen Genset', desc: 'Foto Copy Dokumen Genset' },
  { key: 'dok_16', title: '16. Penangung Jawab Klinik', desc: 'Foto KTP, SK Pengajuan Sebagai Penanggung Jawab, Surat Pernyataan Kesanggupan, Foto SKCK, FOTO STR dan SIP' },
  { key: 'dok_17', title: '17. Dokumen STR', desc: 'STR Semua Tenaga Kesehatan' },
  { key: 'dok_18', title: '18. SIP Semua Tenaga Kesehatan', desc: 'Untuk Perpanjangan Klinik' },
  { key: 'dok_19', title: '19. SOP', desc: 'SOP Yang Ditandatangani Penanggung Jawab Klinik' },
  { key: 'dok_20', title: '20. Rekomendasi Puskesmas', desc: 'Surat Pengantar Dari Puskesmas' },
  { key: 'dok_21', title: '21. Peta Lokasi', desc: 'Peta Lokasi Dari Google Map' },
  { key: 'dok_22', title: '22. Dokumen Pelaporan Program Nasional', desc: 'Untuk Perpanjangan Ijin' },
  { key: 'dok_23', title: '23. Dokumen Peraturan Internal Klinik', desc: 'Peraturan Internal Klinik' },
  { key: 'dok_24', title: '24. Bukti Registrasi Klinik', desc: 'Untuk Perpanjang Ijin' },
  { key: 'dok_25', title: '25. Surat Komitmen Akan Akreditasi', desc: 'Surat Resmi Bermaterai' },
  { key: 'dok_26', title: '26. Surat Komitmen Menggunakn RME', desc: 'Surat Resmi Bermaterai' },
  { key: 'dok_27', title: '27. MOU RME', desc: 'MOU Rekam Medis elektronik' },
  { key: 'dok_28', title: '28. Surat Komitmen Pengimputan INM', desc: 'Surat Komitmen Akan Pengimputan dan Pelaporan INM' },
];

const generateInitialDocuments = () => {
  const docs = {};
  const currentDateStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  LIST_28_DOKUMEN.forEach((item, index) => {
    docs[item.key] = {
      name: index === 0 ? 'Surat_Permohonan_Operasional.pdf' : 'Belum diunggah',
      url: '',
      status: index === 0 ? 'Sudah Terverifikasi' : 'Menunggu Verifikasi',
      note: '',
      verifiedAt: index === 0 ? currentDateStr : '-',
      uploadedAt: index === 0 ? currentDateStr : '-'
    };
  });
  return docs;
};

const safeParseStoredUser = () => {
  try {
    const raw = localStorage.getItem('siperklin_current_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const splitClinicsByStatus = (list = []) => {
  const verified = [];
  const revision = [];
  const inReview = [];

  list.forEach((u) => {
    if (u.status === 'Sudah Terverifikasi') {
      verified.push(u);
    } else if (u.status === 'Catatan Perbaikan' || u.status === 'Catatan Perbaikan Visitasi') {
      revision.push(u);
    } else {
      inReview.push(u);
    }
  });

  return { verified, revision, inReview };
};

const getClinicVerifiedDate = (clinic) => {
  const visitVerifiedAt = clinic.visitRevision?.verifiedAt;
  if (visitVerifiedAt && visitVerifiedAt !== '-') {
    return visitVerifiedAt;
  }
  const docDates = LIST_28_DOKUMEN
    .map((item) => clinic.documents?.[item.key]?.verifiedAt)
    .filter((dt) => dt && dt !== '-');
  return docDates.length > 0 ? docDates[docDates.length - 1] : '-';
};

const statusBadgeClass = (status) => {
  if (status === 'Sudah Terverifikasi') return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
  if (status === 'Catatan Perbaikan') return 'bg-red-100 text-red-800 border border-red-200';
  return 'bg-amber-100 text-amber-800 border border-amber-200';
};

function NoteInputWithButton({ initialNote, onSaveNote, onDeleteNote, docTitle = 'Catatan Perbaikan Dokumen' }) {
  const [text, setText] = useState(initialNote || '');
  const [isDirty, setIsDirty] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isDirty) {
      setText(initialNote || '');
    }
  }, [initialNote, isDirty]);

  const handleClearNote = () => {
    setText('');
    setIsDirty(false);
    if (onDeleteNote) {
      onDeleteNote();
    } else {
      onSaveNote('');
    }
  };

  const handleSave = (val) => {
    setIsDirty(false);
    onSaveNote(val);
  };

  return (
    <div className="space-y-2 mt-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-gray-500">Catatan Verifikator</span>
        <div className="flex items-center space-x-1.5">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="text-[11px] font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-lg flex items-center space-x-1 cursor-pointer transition"
          >
            {isExpanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
            <span>{isExpanded ? 'Perkecil' : 'Perbesar'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="text-[11px] font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2 py-1 rounded-lg flex items-center space-x-1 cursor-pointer transition"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Mode Luas</span>
          </button>
        </div>
      </div>

      <textarea
        rows={isExpanded ? 5 : 2}
        placeholder="Tulis catatan perbaikan dokumen secara detail di sini..."
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setIsDirty(true);
        }}
        className="w-full text-xs bg-gray-50 border border-gray-300 rounded-xl p-2 focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none transition resize-y"
      />

      <div className="flex justify-end items-center gap-2">
        <button
          type="button"
          onClick={handleClearNote}
          className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center space-x-1 cursor-pointer transition"
        >
          <Trash2 className="w-3 h-3" />
          <span>Hapus Catatan</span>
        </button>

        <button
          type="button"
          onClick={() => handleSave(text)}
          className="bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center space-x-1 shadow-xs cursor-pointer transition"
        >
          <Check className="w-3 h-3" />
          <span>Simpan Catatan</span>
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl border border-emerald-100 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <p className="text-[11px] font-bold text-emerald-700 uppercase">Editor Catatan Besar</p>
                <h4 className="text-sm sm:text-base font-extrabold text-gray-900">{docTitle}</h4>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <textarea
              rows={10}
              placeholder="Tuliskan rincian catatan perbaikan dokumen secara lengkap..."
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setIsDirty(true);
              }}
              className="w-full text-sm bg-gray-50 border border-gray-300 rounded-2xl p-3.5 focus:ring-2 focus:ring-emerald-500 focus:bg-white focus:outline-none transition"
            />

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  handleClearNote();
                  setIsModalOpen(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 flex items-center space-x-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Hapus Catatan</span>
              </button>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  handleSave(text);
                  setIsModalOpen(false);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 flex items-center space-x-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Simpan & Tutup</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => safeParseStoredUser());
  const [, setCurrentView] = useState(() => {
    const parsed = safeParseStoredUser();
    if (!parsed) return 'login';
    return parsed.role === 'admin' ? 'admin-dashboard' : 'user-dashboard';
  });

  const [authTab, setAuthTab] = useState('login');
  const [loginInput, setLoginInput] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regClinicName, setRegClinicName] = useState('');
  const [regClinicType, setRegClinicType] = useState('Klinik Pratama');
  const [regSuccess, setRegSuccess] = useState('');

  const [users, setUsers] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [uploadingDocKey, setUploadingDocKey] = useState(null);
  const [videoLinkInput, setVideoLinkInput] = useState('');
  const [userDocFilter, setUserDocFilter] = useState('all');
  const [userDocSearch, setUserDocSearch] = useState('');

  const [selectedAdminClinicId, setSelectedAdminClinicId] = useState(null);
  const lastSyncedVisitClinicIdRef = useRef(null);
  const [visitNoteInput, setVisitNoteInput] = useState('');
  const [adminActiveTab, setAdminActiveTab] = useState('documents');
  const [adminSearchQuery, setAdminSearchQuery] = useState('');
  const [adminClinicTypeFilter, setAdminClinicTypeFilter] = useState('all');
  const [adminDocFilter, setAdminDocFilter] = useState('all');
  const [adminDocSearch, setAdminDocSearch] = useState('');
  const [openAdminNoteKeys, setOpenAdminNoteKeys] = useState({});

  const [showMobileClinicSelector, setShowMobileClinicSelector] = useState(false);
  const [notification, setNotification] = useState(null);
  const [showPeriodicPopup, setShowPeriodicPopup] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setShowPeriodicPopup(true);
      setTimeout(() => setShowPeriodicPopup(false), 6000);
    }, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 4000);
  };

  const toggleAdminNote = (docKey) => {
    setOpenAdminNoteKeys((prev) => ({ ...prev, [docKey]: !prev[docKey] }));
  };

  const fetchProfiles = async () => {
    if (!supabase) return;
    setIsRefreshing(true);
    try {
      const { data, error } = await supabase
        .from('SIPERKLIN')
        .select('id, name, email, phone, clinic_name, clinic_type, password, status, documents, visit_revision, video_link, created_at');
      if (error) {
        console.error('Supabase error:', error.message);
      } else if (data) {
        const formatted = data.map(item => ({
          id: item.id,
          name: item.name,
          email: item.email,
          phone: item.phone,
          clinicName: item.clinic_name,
          clinicType: item.clinic_type || 'Klinik Pratama',
          password: item.password,
          status: item.status || 'Menunggu Verifikasi',
          documents: item.documents || generateInitialDocuments(),
          visitRevision: item.visit_revision || { name: 'Belum diunggah', url: '', status: 'Menunggu Verifikasi Visitasi', note: '', verifiedAt: '-', uploadedAt: '-' },
          videoLink: item.video_link || '',
          created_at: item.created_at || null
        }));
        setUsers(formatted);

        if (formatted.length > 0 && !selectedAdminClinicId) {
          setSelectedAdminClinicId(formatted[0].id);
          setVisitNoteInput(formatted[0].visitRevision?.note || '');
          lastSyncedVisitClinicIdRef.current = formatted[0].id;
        }

        const parsedUser = safeParseStoredUser();
        if (parsedUser && parsedUser.role !== 'admin') {
          const latestSelf = formatted.find(u => u.id === parsedUser.id);
          if (latestSelf) {
            setCurrentUser(latestSelf);
            setVideoLinkInput(latestSelf.videoLink || '');
            localStorage.setItem('siperklin_current_user', JSON.stringify(latestSelf));
          }
        }
      }
    } catch (err) {
      console.error('Error fetching profiles:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  useEffect(() => {
    if (currentUser && currentUser.role !== 'admin') {
      setVideoLinkInput(currentUser.videoLink || '');
    }
  }, [currentUser]);

  useEffect(() => {
    if (selectedAdminClinicId && selectedAdminClinicId !== lastSyncedVisitClinicIdRef.current) {
      const sel = users.find(u => u.id === selectedAdminClinicId);
      if (sel) {
        setVisitNoteInput(sel.visitRevision?.note || '');
        lastSyncedVisitClinicIdRef.current = selectedAdminClinicId;
      }
    }
  }, [selectedAdminClinicId, users]);

  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');
    const trimmed = loginInput.trim();
    const normalizedInputPhone = normalizePhone(trimmed);

    if ((trimmed === 'yankesbadung' || trimmed === 'yankesbadung@badungkab.go.id') && loginPassword === 'Pelayanankesehatan1') {
      const adminData = { role: 'admin', name: 'Administrator Bidang Yankes', email: 'yankesbadung' };
      setCurrentUser(adminData);
      setCurrentView('admin-dashboard');
      localStorage.setItem('siperklin_current_user', JSON.stringify(adminData));
      if (users.length > 0) {
        setSelectedAdminClinicId(users[0].id);
        setVisitNoteInput(users[0].visitRevision?.note || '');
        lastSyncedVisitClinicIdRef.current = users[0].id;
      }
      showNotification('Berhasil masuk sebagai Administrator.');
      return;
    }

    const foundUser = users.find(
      u =>
        (u.email?.toLowerCase() === trimmed.toLowerCase() ||
          u.name?.toLowerCase() === trimmed.toLowerCase() ||
          (normalizedInputPhone && normalizePhone(u.phone) === normalizedInputPhone)) &&
        u.password === loginPassword
    );

    if (foundUser) {
      setCurrentUser(foundUser);
      setVideoLinkInput(foundUser.videoLink || '');
      setCurrentView('user-dashboard');
      localStorage.setItem('siperklin_current_user', JSON.stringify(foundUser));
      showNotification(`Selamat datang kembali, ${foundUser.clinicName}!`);
    } else {
      setLoginError('Username/Email/No. Telp atau Password salah, atau akun belum terdaftar.');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView('login');
    localStorage.removeItem('siperklin_current_user');
    showNotification('Anda telah keluar dari sistem.');
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setRegSuccess('');

    if (!regName || !regEmail || !regPhone || !regPassword || !regClinicName || !regClinicType) {
      alert('Semua kolom wajib diisi!');
      return;
    }

    if (users.some(u => u.email.toLowerCase() === regEmail.trim().toLowerCase())) {
      alert('Email sudah terdaftar. Silakan gunakan email lain.');
      return;
    }

    const newId = 'u_' + Date.now();
    const newDocuments = generateInitialDocuments();
    const newVisitRevision = { name: 'Belum diunggah', url: '', status: 'Menunggu Verifikasi Visitasi', note: '', verifiedAt: '-', uploadedAt: '-' };
    const currentTimestamp = new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Makassar' }).replace(' ', ' ');

    if (supabase) {
      const { error } = await supabase.from('SIPERKLIN').insert([{
        id: newId,
        name: regName.trim(),
        email: regEmail.trim(),
        phone: regPhone.trim(),
        clinic_name: regClinicName.trim(),
        clinic_type: regClinicType,
        password: regPassword,
        status: 'Menunggu Verifikasi',
        documents: newDocuments,
        visit_revision: newVisitRevision,
        video_link: '',
        created_at: currentTimestamp
      }]);
      if (error) {
        alert('Gagal menyimpan ke database cloud: ' + error.message);
        return;
      }
    }

    setRegSuccess('Pendaftaran berhasil! Silakan masuk.');
    showNotification('Pendaftaran akun klinik berhasil!');
    setRegName(''); setRegEmail(''); setRegPhone(''); setRegPassword(''); setRegClinicName(''); setRegClinicType('Klinik Pratama');
    fetchProfiles();
    setTimeout(() => { setAuthTab('login'); setRegSuccess(''); }, 2000);
  };

  const handleUploadDoc = async (docKey, file) => {
    if (!supabase || !validateUploadFile(file)) return;
    setUploadingDocKey(docKey);

    try {
      const fileName = `${currentUser.id}_${docKey}_${Date.now()}.pdf`;
      const { error: uploadError } = await supabase.storage
        .from('siperklin-files')
        .upload(fileName, file, { cacheControl: '3600', upsert: true });

      if (uploadError) {
        alert('Gagal mengunggah file ke Storage: ' + uploadError.message);
        return;
      }

      const { data: publicUrlData } = supabase.storage.from('siperklin-files').getPublicUrl(fileName);
      const uploadDateFormatted = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
      const existingDoc = currentUser.documents?.[docKey] || {};

      const updatedDocs = {
        ...currentUser.documents,
        [docKey]: {
          ...existingDoc,
          name: file.name,
          url: publicUrlData.publicUrl,
          status: 'Menunggu Verifikasi',
          note: existingDoc.note || '',
          verifiedAt: existingDoc.verifiedAt || '-',
          uploadedAt: uploadDateFormatted
        }
      };

      const { error: dbError } = await supabase
        .from('SIPERKLIN')
        .update({ documents: updatedDocs, status: 'Sedang Diperiksa' })
        .eq('id', currentUser.id);

      if (dbError) {
        alert('Gagal menyimpan tautan dokumen ke database: ' + dbError.message);
      } else {
        const updatedSelf = { ...currentUser, documents: updatedDocs, status: 'Sedang Diperiksa' };
        setCurrentUser(updatedSelf);
        localStorage.setItem('siperklin_current_user', JSON.stringify(updatedSelf));
        showNotification('Dokumen PDF berhasil diunggah! Catatan verifikator tetap tersimpan.');
        fetchProfiles();
      }
    } finally {
      setUploadingDocKey(null);
    }
  };

  const handleUploadVisitRevision = async (file) => {
    if (!supabase || !validateUploadFile(file)) return;

    const fileName = `${currentUser.id}_visit_${Date.now()}.pdf`;
    const { error: uploadError } = await supabase.storage
      .from('siperklin-files')
      .upload(fileName, file, { cacheControl: '3600', upsert: true });

    if (uploadError) {
      alert('Gagal mengunggah berkas perbaikan: ' + uploadError.message);
      return;
    }

    const { data: publicUrlData } = supabase.storage.from('siperklin-files').getPublicUrl(fileName);
    const uploadDateFormatted = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const existingVisit = currentUser.visitRevision || {};

    const revisionData = {
      ...existingVisit,
      name: file.name,
      url: publicUrlData.publicUrl,
      status: 'Menunggu Verifikasi Visitasi',
      note: existingVisit.note || '',
      verifiedAt: existingVisit.verifiedAt || '-',
      uploadedAt: uploadDateFormatted
    };

    const { error: dbError } = await supabase
      .from('SIPERKLIN')
      .update({ visit_revision: revisionData, status: 'Menunggu Verifikasi Visitasi' })
      .eq('id', currentUser.id);

    if (!dbError) {
      const updatedSelf = { ...currentUser, visitRevision: revisionData, status: 'Menunggu Verifikasi Visitasi' };
      setCurrentUser(updatedSelf);
      localStorage.setItem('siperklin_current_user', JSON.stringify(updatedSelf));
      showNotification('Berkas perbaikan visitasi berhasil diunggah!');
      fetchProfiles();
    }
  };

  const handleSaveVideoLink = async () => {
    if (!supabase) return;
    const trimmed = videoLinkInput.trim();
    if (trimmed && !/^https?:\/\//i.test(trimmed)) {
      alert('Masukkan tautan video yang valid diawali https:// atau http://');
      return;
    }
    const { error } = await supabase.from('SIPERKLIN').update({ video_link: trimmed }).eq('id', currentUser.id);
    if (!error) {
      const updatedSelf = { ...currentUser, videoLink: trimmed };
      setCurrentUser(updatedSelf);
      localStorage.setItem('siperklin_current_user', JSON.stringify(updatedSelf));
      showNotification('Tautan video berhasil disimpan!');
      fetchProfiles();
    }
  };

  const handleAdminUpdateDocStatus = async (userId, docKey, newStatus, newNote) => {
    const targetUser = users.find(u => u.id === userId);
    if (!targetUser) return;

    const formattedDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const verificationTimestamp = (newStatus === 'Sudah Terverifikasi' || newStatus === 'Catatan Perbaikan') ? formattedDate : '-';
    const finalNote = newStatus === 'Sudah Terverifikasi' ? '' : newNote;

    const updatedDocs = {
      ...targetUser.documents,
      [docKey]: {
        ...targetUser.documents[docKey],
        status: newStatus,
        note: finalNote,
        verifiedAt: verificationTimestamp
      }
    };

    const statuses = Object.values(updatedDocs).map(d => d.status);
    const visitVerified = targetUser.visitRevision?.status === 'Sudah Terverifikasi';
    let overallStatus = 'Sedang Diperiksa';
    if (statuses.every(s => s === 'Sudah Terverifikasi') && (targetUser.visitRevision?.name === 'Belum diunggah' || visitVerified)) {
      overallStatus = 'Sudah Terverifikasi';
    } else if (statuses.some(s => s === 'Catatan Perbaikan')) {
      overallStatus = 'Catatan Perbaikan';
    }

    setUsers(prev => prev.map(u => u.id === userId ? { ...u, documents: updatedDocs, status: overallStatus } : u));

    if (supabase) {
      const { error } = await supabase.from('SIPERKLIN').update({ documents: updatedDocs, status: overallStatus }).eq('id', userId);
      if (error) {
        alert('Gagal memperbarui ke database: ' + error.message);
        return;
      }
    }
    showNotification(finalNote === '' && newNote !== '' ? 'Catatan verifikator dihapus.' : `Status dokumen diperbarui: ${newStatus}`);
  };

  const handleAdminUpdateVisitStatus = async (userId, newStatus) => {
    const targetUser = users.find(u => u.id === userId);
    if (!targetUser || !targetUser.visitRevision || targetUser.visitRevision.name === 'Belum diunggah') {
      alert('Belum ada berkas perbaikan visitasi yang diunggah oleh pemohon.');
      return;
    }

    const formattedDate = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
    const finalVisitNote = newStatus === 'Sudah Terverifikasi' ? '' : visitNoteInput;

    const updatedVisit = {
      ...targetUser.visitRevision,
      status: newStatus,
      note: finalVisitNote,
      verifiedAt: formattedDate
    };

    const docsAllVerified = Object.values(targetUser.documents || {}).every(d => d.status === 'Sudah Terverifikasi');
    let overallStatus = targetUser.status;
    if (newStatus === 'Sudah Terverifikasi' && docsAllVerified) {
      overallStatus = 'Sudah Terverifikasi';
    } else if (newStatus === 'Catatan Perbaikan Visitasi') {
      overallStatus = 'Catatan Perbaikan Visitasi';
    }

    setUsers(prev => prev.map(u => u.id === userId ? { ...u, visitRevision: updatedVisit, status: overallStatus } : u));
    setVisitNoteInput(finalVisitNote);

    if (supabase) {
      const { error } = await supabase.from('SIPERKLIN').update({ visit_revision: updatedVisit, status: overallStatus }).eq('id', userId);
      if (error) {
        alert('Gagal memperbarui status perbaikan visitasi: ' + error.message);
        return;
      }
    }
    showNotification(`Verifikasi visitasi diperbarui: ${newStatus}`);
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Yakin ingin menghapus pemohon ini?')) return;
    if (supabase) await supabase.from('SIPERKLIN').delete().eq('id', userId);
    if (selectedAdminClinicId === userId) {
      const remaining = users.filter(u => u.id !== userId);
      const nextId = remaining.length > 0 ? remaining[0].id : null;
      setSelectedAdminClinicId(nextId);
      lastSyncedVisitClinicIdRef.current = nextId;
    }
    showNotification('Data pemohon klinik berhasil dihapus.');
    fetchProfiles();
  };

  const handleExportExcel = () => {
    if (users.length === 0) return alert('Tidak ada data rekapitulasi untuk diunduh.');

    const mapClinicRow = (u, index) => {
      const totalUploaded = Object.values(u.documents || {}).filter(d => d.name !== 'Belum diunggah').length;
      const totalVerified = Object.values(u.documents || {}).filter(d => d.status === 'Sudah Terverifikasi').length;
      return {
        No: index + 1,
        'Tanggal Pendaftaran': u.created_at ? new Date(u.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-',
        'Tanggal Terverifikasi': getClinicVerifiedDate(u),
        'Nama Klinik': u.clinicName,
        'Jenis Klinik': u.clinicType || 'Klinik Pratama',
        'Penanggung Jawab': u.name,
        'Email': u.email,
        'No. WhatsApp': u.phone,
        'Status Pengajuan': u.status,
        'Dokumen Terverifikasi': `${totalVerified} / 28 Dokumen`,
        'Dokumen Terunggah': `${totalUploaded} / 28 Dokumen`,
        'Berkas Perbaikan Visitasi': u.visitRevision?.name && u.visitRevision.name !== 'Belum diunggah' ? `${u.visitRevision.name} (${u.visitRevision.status})` : 'Belum Ada',
        'Link Video': u.videoLink || '-'
      };
    };

    const pratamaList = users.filter(u => (u.clinicType || 'Klinik Pratama') === 'Klinik Pratama');
    const utamaList = users.filter(u => u.clinicType === 'Klinik Utama');

    const pratamaGroups = splitClinicsByStatus(pratamaList);
    const utamaGroups = splitClinicsByStatus(utamaList);

    const workbook = XLSX.utils.book_new();

    const sheetsToCreate = [
      { name: 'Pratama - Diperiksa', rows: pratamaGroups.inReview },
      { name: 'Pratama - Perbaikan', rows: pratamaGroups.revision },
      { name: 'Pratama - Terverifikasi', rows: pratamaGroups.verified },
      { name: 'Utama - Diperiksa', rows: utamaGroups.inReview },
      { name: 'Utama - Perbaikan', rows: utamaGroups.revision },
      { name: 'Utama - Terverifikasi', rows: utamaGroups.verified },
    ];

    sheetsToCreate.forEach(({ name, rows }) => {
      const formattedRows = rows.length > 0
        ? rows.map((u, idx) => mapClinicRow(u, idx))
        : [{
            No: '-',
            'Tanggal Pendaftaran': '-',
            'Tanggal Terverifikasi': '-',
            'Nama Klinik': 'Belum ada data',
            'Jenis Klinik': name.startsWith('Pratama') ? 'Klinik Pratama' : 'Klinik Utama',
            'Penanggung Jawab': '-',
            'Email': '-',
            'No. WhatsApp': '-',
            'Status Pengajuan': '-',
            'Dokumen Terverifikasi': '-',
            'Dokumen Terunggah': '-',
            'Berkas Perbaikan Visitasi': '-',
            'Link Video': '-'
          }];
      const worksheet = XLSX.utils.json_to_sheet(formattedRows);
      XLSX.utils.book_append_sheet(workbook, worksheet, name);
    });

    XLSX.writeFile(workbook, `Rekap_Pengajuan_SIPERKLIN_${new Date().toISOString().split('T')[0]}.xlsx`);
    showNotification('Rekap Excel terpisah (Pratama/Utama & Status) berhasil diunduh!');
  };

  const totalPengajuan = users.length;
  const sedangDiperiksaCount = users.filter(u => u.status !== 'Sudah Terverifikasi').length;
  const sudahTerverifikasiCount = users.filter(u => u.status === 'Sudah Terverifikasi').length;
  const pratamaCount = users.filter(u => (u.clinicType || 'Klinik Pratama') === 'Klinik Pratama').length;
  const utamaCount = users.filter(u => u.clinicType === 'Klinik Utama').length;
  const currentDateFormatted = new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const filteredAdminUsers = users.filter((u) => {
    const matchesQuery =
      u.clinicName.toLowerCase().includes(adminSearchQuery.toLowerCase()) ||
      u.name.toLowerCase().includes(adminSearchQuery.toLowerCase());
    const clinicType = u.clinicType || 'Klinik Pratama';
    const matchesType = adminClinicTypeFilter === 'all' ? true : clinicType === adminClinicTypeFilter;
    return matchesQuery && matchesType;
  });

  const allGroups = splitClinicsByStatus(filteredAdminUsers);
  const pratamaGroups = splitClinicsByStatus(
    filteredAdminUsers.filter(u => (u.clinicType || 'Klinik Pratama') === 'Klinik Pratama')
  );
  const utamaGroups = splitClinicsByStatus(
    filteredAdminUsers.filter(u => u.clinicType === 'Klinik Utama')
  );

  const selectedClinic = users.find(u => u.id === selectedAdminClinicId) || users[0];

  const userDocsList = LIST_28_DOKUMEN.map((item) => ({
    ...item,
    info: currentUser?.documents?.[item.key] || {
      name: 'Belum diunggah',
      url: '',
      status: 'Menunggu Verifikasi',
      note: '',
      verifiedAt: '-',
      uploadedAt: '-'
    }
  }));
  const userUploadedCount = userDocsList.filter(d => d.info.name !== 'Belum diunggah').length;
  const userVerifiedCount = userDocsList.filter(d => d.info.status === 'Sudah Terverifikasi').length;
  const userProgressPct = Math.round((userVerifiedCount / LIST_28_DOKUMEN.length) * 100);

  const filteredUserDocs = userDocsList.filter(({ title, desc, info }) => {
    const q = userDocSearch.trim().toLowerCase();
    const matchesQuery = !q || title.toLowerCase().includes(q) || desc.toLowerCase().includes(q);
    if (!matchesQuery) return false;
    if (userDocFilter === 'pending') return info.name === 'Belum diunggah';
    if (userDocFilter === 'revision') return info.status === 'Catatan Perbaikan';
    if (userDocFilter === 'verified') return info.status === 'Sudah Terverifikasi';
    return true;
  });

  const filteredAdminDocs = LIST_28_DOKUMEN.filter((listItem) => {
    const docVal = selectedClinic?.documents?.[listItem.key] || { name: 'Belum diunggah', status: 'Menunggu Verifikasi' };
    const q = adminDocSearch.trim().toLowerCase();
    const matchesQuery = !q || listItem.title.toLowerCase().includes(q) || listItem.desc.toLowerCase().includes(q);
    if (!matchesQuery) return false;
    if (adminDocFilter === 'pending') return docVal.name === 'Belum diunggah';
    if (adminDocFilter === 'revision') return docVal.status === 'Catatan Perbaikan';
    if (adminDocFilter === 'verified') return docVal.status === 'Sudah Terverifikasi';
    return true;
  });

  const renderClinicItem = (u) => {
    const isSelected = selectedClinic && selectedClinic.id === u.id;
    const verifiedCount = Object.values(u.documents || {}).filter(d => d.status === 'Sudah Terverifikasi').length;
    const isRevision = u.status === 'Catatan Perbaikan' || u.status === 'Catatan Perbaikan Visitasi';
    return (
      <div
        key={u.id}
        onClick={() => { setSelectedAdminClinicId(u.id); setShowMobileClinicSelector(false); }}
        className={`p-3.5 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
          isSelected ? 'bg-emerald-700 text-white border-emerald-700 shadow-md' : 'bg-gray-50/90 hover:bg-emerald-50/70 border-gray-200 text-gray-800'
        }`}
      >
        <div className="truncate pr-2">
          <p className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-gray-900'}`}>{u.clinicName}</p>
          <p className={`text-[11px] truncate mt-0.5 ${isSelected ? 'text-emerald-100' : 'text-gray-500'}`}>PJ: {u.name}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
              isSelected
                ? 'bg-emerald-800 text-emerald-100 border border-emerald-600'
                : u.status === 'Sudah Terverifikasi'
                  ? 'bg-emerald-100 text-emerald-800'
                  : isRevision
                    ? 'bg-red-100 text-red-800'
                    : 'bg-amber-100 text-amber-800'
            }`}>{u.status}</span>
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${isSelected ? 'bg-emerald-800/80 text-white' : 'bg-gray-200 text-gray-700'}`}>
              Doc: {verifiedCount}/28
            </span>
          </div>
        </div>
        <ChevronRight className={`w-4 h-4 flex-shrink-0 ${isSelected ? 'text-white' : 'text-gray-400'}`} />
      </div>
    );
  };

  const renderStatusSubgroups = (groups) => (
    <div className="space-y-3 pl-1">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-extrabold text-amber-800 uppercase">Sedang Diperiksa</span>
          <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">{groups.inReview.length}</span>
        </div>
        {groups.inReview.length > 0 ? (
          <div className="space-y-1.5">{groups.inReview.map(renderClinicItem)}</div>
        ) : (
          <p className="text-[10px] text-gray-400 italic px-1">Tidak ada.</p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-extrabold text-red-700 uppercase">Catatan Perbaikan</span>
          <span className="text-[10px] font-bold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">{groups.revision.length}</span>
        </div>
        {groups.revision.length > 0 ? (
          <div className="space-y-1.5">{groups.revision.map(renderClinicItem)}</div>
        ) : (
          <p className="text-[10px] text-gray-400 italic px-1">Tidak ada.</p>
        )}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between px-1">
          <span className="text-[10px] font-extrabold text-emerald-800 uppercase">Terverifikasi</span>
          <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">{groups.verified.length}</span>
        </div>
        {groups.verified.length > 0 ? (
          <div className="space-y-1.5">{groups.verified.map(renderClinicItem)}</div>
        ) : (
          <p className="text-[10px] text-gray-400 italic px-1">Belum ada.</p>
        )}
      </div>
    </div>
  );

  const renderSeparatedClinicSections = () => {
    const allTotal = allGroups.verified.length + allGroups.revision.length + allGroups.inReview.length;
    const pratamaTotal = pratamaGroups.verified.length + pratamaGroups.revision.length + pratamaGroups.inReview.length;
    const utamaTotal = utamaGroups.verified.length + utamaGroups.revision.length + utamaGroups.inReview.length;

    if (adminClinicTypeFilter === 'all') {
      return (
        <div className="space-y-5 overflow-y-auto pr-1 flex-grow">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1 py-1 bg-emerald-50 rounded-xl border border-emerald-200">
              <span className="text-[11px] font-extrabold text-emerald-900 uppercase tracking-wider">SEMUA DAFTAR KLINIK</span>
              <span className="text-[10px] font-bold bg-emerald-700 text-white px-2 py-0.5 rounded-full">{allTotal}</span>
            </div>
            {renderStatusSubgroups(allGroups)}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-5 overflow-y-auto pr-1 flex-grow">
        {adminClinicTypeFilter === 'Klinik Pratama' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1 py-1 bg-emerald-50 rounded-xl border border-emerald-200">
              <span className="text-[11px] font-extrabold text-emerald-900 uppercase tracking-wider">KHUSUS KLINIK PRATAMA</span>
              <span className="text-[10px] font-bold bg-emerald-700 text-white px-2 py-0.5 rounded-full">{pratamaTotal}</span>
            </div>
            {renderStatusSubgroups(pratamaGroups)}
          </div>
        )}

        {adminClinicTypeFilter === 'Klinik Utama' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between px-1 py-1 bg-teal-50 rounded-xl border border-teal-200">
              <span className="text-[11px] font-extrabold text-teal-900 uppercase tracking-wider">KHUSUS KLINIK UTAMA</span>
              <span className="text-[10px] font-bold bg-teal-700 text-white px-2 py-0.5 rounded-full">{utamaTotal}</span>
            </div>
            {renderStatusSubgroups(utamaGroups)}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 text-gray-800 flex flex-col justify-between relative">
      {notification && (
        <div className="fixed top-20 right-2 left-2 sm:left-auto sm:right-4 z-50 bg-gray-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-500/50 flex items-center space-x-3">
          <div className="w-8 h-8 bg-emerald-600 rounded-xl flex items-center justify-center text-white flex-shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-emerald-300">Pemberitahuan Sistem</p>
            <p className="text-xs text-gray-100">{notification}</p>
          </div>
        </div>
      )}

      {showPeriodicPopup && (
        <div className="fixed bottom-5 right-5 z-50 animate-bounce bg-gradient-to-r from-emerald-700 via-teal-700 to-cyan-800 text-white p-4 rounded-3xl shadow-2xl border-2 border-emerald-300 max-w-xs flex items-start space-x-3">
          <div className="w-11 h-11 bg-white/20 rounded-2xl flex items-center justify-center text-xl flex-shrink-0">👨‍⚕️</div>
          <div className="flex-grow">
            <p className="text-xs font-extrabold text-emerald-200 uppercase">Pengingat SIPERKLIN</p>
            <p className="text-[11px] text-gray-100 mt-0.5 leading-relaxed">
              Periksa dan perbarui kelengkapan dokumen persyaratan klinik Anda agar proses verifikasi berjalan lancar.
            </p>
          </div>
          <button onClick={() => setShowPeriodicPopup(false)} className="text-white/70 hover:text-white text-xs font-bold p-1 cursor-pointer">✕</button>
        </div>
      )}

      {showMobileClinicSelector && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-lg w-full max-h-[85vh] p-5 shadow-2xl flex flex-col">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100 mb-3">
              <h3 className="text-sm font-extrabold text-gray-900 uppercase">Pilih Klinik Pemohon</h3>
              <button onClick={() => setShowMobileClinicSelector(false)} className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-700 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mb-3 space-y-2">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Cari nama klinik atau PJ..."
                  value={adminSearchQuery}
                  onChange={(e) => setAdminSearchQuery(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="flex gap-1.5">
                {[
                  { id: 'all', label: `Semua (${users.length})` },
                  { id: 'Klinik Pratama', label: `Pratama (${pratamaCount})` },
                  { id: 'Klinik Utama', label: `Utama (${utamaCount})` },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setAdminClinicTypeFilter(tab.id)}
                    className={`flex-1 py-1.5 px-2 rounded-xl text-[10px] font-extrabold transition cursor-pointer ${
                      adminClinicTypeFilter === tab.id ? 'bg-emerald-700 text-white' : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {renderSeparatedClinicSections()}
          </div>
        </div>
      )}

      <header className="bg-white border-b border-emerald-100 shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => { if (!currentUser) setCurrentView('login'); }}>
            <img src="/logo-badung.png" alt="Logo Pemkab Badung" className="w-10 h-10 sm:w-12 sm:h-12 object-contain" onError={(e) => { e.target.style.display = 'none'; }} />
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-base sm:text-xl text-emerald-900 tracking-tight">SIPERKLIN</span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] sm:text-xs font-semibold px-2 py-0.5 rounded-full border border-emerald-200">v2.1</span>
              </div>
              <p className="text-[10px] sm:text-xs text-gray-500 font-medium hidden xs:block">Sistem Informasi Pendaftaran Rekomendasi Klinik</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {currentUser && (
              <button onClick={() => { fetchProfiles(); showNotification('Data berhasil disinkronkan.'); }} disabled={isRefreshing} className="flex items-center space-x-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl text-xs font-bold transition border border-emerald-200 cursor-pointer">
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Sinkronkan</span>
              </button>
            )}

            {currentUser ? (
              <div className="flex items-center space-x-2">
                <div className="text-right hidden md:block">
                  <p className="text-sm font-bold text-gray-800">{currentUser.name}</p>
                  <p className="text-xs text-emerald-600 font-medium">{currentUser.role === 'admin' ? 'Administrator Bidang Yankes' : currentUser.clinicName}</p>
                </div>
                <button onClick={handleLogout} className="flex items-center space-x-1 bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold transition border border-red-200 cursor-pointer">
                  <LogOut className="w-4 h-4" />
                  <span className="hidden xs:inline">Keluar</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-1.5 text-[11px] text-emerald-800 font-medium bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200">
                <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span className="hidden sm:inline">Dinas Kesehatan Badung</span>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-3 sm:p-6 lg:p-8">
        {!currentUser && (
          <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-emerald-100">
            <div className="lg:col-span-5 bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-900 p-6 sm:p-12 text-white flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center mb-4 sm:mb-6 border border-white/20">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight mb-2 sm:mb-3">SIPERKLIN YANKES</h1>
                <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed mb-4">
                  Portal pengurusan rekomendasi perizinan klinik Pratama dan Utama dengan persyaratan lengkap dokumen resmi.
                </p>
              </div>
              <div className="pt-4 border-t border-emerald-700/60 text-[11px] sm:text-xs text-emerald-200">
                Bidang Pelayanan Kesehatan Dinas Kesehatan Kabupaten Badung
              </div>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-12 flex flex-col justify-center">
              <div className="flex bg-gray-100 p-1 rounded-xl sm:rounded-2xl mb-6 sm:mb-8 max-w-sm">
                <button onClick={() => setAuthTab('login')} className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl transition cursor-pointer ${authTab === 'login' ? 'bg-white text-emerald-900 shadow-sm' : 'text-gray-500'}`}>Masuk Akun</button>
                <button onClick={() => setAuthTab('register')} className={`flex-1 py-2 text-xs sm:text-sm font-semibold rounded-lg sm:rounded-xl transition cursor-pointer ${authTab === 'register' ? 'bg-white text-emerald-900 shadow-sm' : 'text-gray-500'}`}>Pendaftaran Baru</button>
              </div>

              {authTab === 'login' && (
                <form onSubmit={handleLogin} className="space-y-4 sm:space-y-5">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">Selamat Datang Kembali</h2>
                  {loginError && <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center space-x-2"><AlertCircle className="w-4 h-4 flex-shrink-0" /><span>{loginError}</span></div>}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 sm:mb-2">Username / Email / No. Telp</label>
                    <input type="text" required value={loginInput} onChange={(e) => setLoginInput(e.target.value)} placeholder="yankesbadung / 081234567890" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 sm:mb-2">Password</label>
                    <input type="password" required value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} placeholder="••••••••" className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3 px-4 rounded-xl shadow-md transition flex items-center justify-center space-x-2 cursor-pointer text-sm">
                    <span>Masuk Sekarang</span><ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}

              {authTab === 'register' && (
                <form onSubmit={handleRegister} className="space-y-3 sm:space-y-4">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">Pendaftaran Akun Klinik</h2>
                  {regSuccess && <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3 rounded-xl"><span>{regSuccess}</span></div>}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Nama Pemohon</label>
                      <input type="text" required value={regName} onChange={(e) => setRegName(e.target.value)} placeholder="Dr. Nama & Gelar" className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Nama Klinik</label>
                      <input type="text" required value={regClinicName} onChange={(e) => setRegClinicName(e.target.value)} placeholder="Klinik Pratama Satya ..." className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Jenis Klinik</label>
                    <select value={regClinicType} onChange={(e) => setRegClinicType(e.target.value)} className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm cursor-pointer">
                      <option value="Klinik Pratama">Klinik Pratama</option>
                      <option value="Klinik Utama">Klinik Utama</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Email</label>
                      <input type="email" required value={regEmail} onChange={(e) => setRegEmail(e.target.value)} placeholder="email@klinik.com" className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">No. WhatsApp</label>
                      <input type="text" required value={regPhone} onChange={(e) => setRegPhone(e.target.value)} placeholder="081234567890" className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Password</label>
                    <input type="password" required value={regPassword} onChange={(e) => setRegPassword(e.target.value)} placeholder="Minimal 6 karakter" className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm" />
                  </div>
                  <button type="submit" className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3 px-4 rounded-xl shadow-md transition cursor-pointer text-sm">Daftar Sekarang</button>
                </form>
              )}
            </div>
          </div>
        )}

        {currentUser && currentUser.role !== 'admin' && (
          <div className="w-full max-w-6xl space-y-5">
            <div className="bg-gradient-to-r from-emerald-800 to-teal-800 rounded-3xl p-5 sm:p-8 text-white shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="bg-emerald-700 text-emerald-100 text-[10px] sm:text-xs font-semibold px-2.5 py-1 rounded-full border border-emerald-600">Dashboard Pemohon ({currentUser.clinicType})</span>
                <h1 className="text-xl sm:text-3xl font-extrabold mt-2">{currentUser.clinicName}</h1>
                <p className="text-emerald-100 text-xs sm:text-sm mt-0.5">PJ: {currentUser.name} | WA: {currentUser.phone}</p>
              </div>
              <div className="bg-white/10 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-white/25">
                <p className="text-[10px] sm:text-xs text-emerald-200 font-medium">Status Pengajuan</p>
                <p className="text-xs sm:text-sm font-bold flex items-center space-x-1.5 mt-0.5">
                  <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 flex-shrink-0" />
                  <span>{currentUser.status}</span>
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl shadow-sm border border-amber-200 p-5 sm:p-8 bg-amber-50/30 space-y-5">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <div className="flex items-center space-x-2 text-amber-800 font-bold mb-1">
                    <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 flex-shrink-0" />
                    <h2 className="text-sm sm:text-base">Menu Perbaikan / Tindak Lanjut Setelah Visitasi Lapangan</h2>
                  </div>
                  <p className="text-xs text-gray-600">Unggah dokumen/berkas perbaikan Anda di sini (PDF, maksimal 2 MB).</p>
                </div>
                <div className="flex items-center space-x-2 w-full sm:w-auto">
                  {currentUser.visitRevision?.name && currentUser.visitRevision.name !== 'Belum diunggah' && (
                    <button onClick={() => setPreviewDoc({ title: 'Berkas Perbaikan Visitasi', name: currentUser.visitRevision.name, url: currentUser.visitRevision.url, status: currentUser.visitRevision.status, note: currentUser.visitRevision.note })} className="text-xs bg-white text-emerald-700 border border-emerald-300 px-3 py-2.5 rounded-xl font-bold flex items-center space-x-1 cursor-pointer flex-shrink-0">
                      <Eye className="w-3.5 h-3.5" /><span>Lihat</span>
                    </button>
                  )}
                  <label className="cursor-pointer bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow transition flex items-center justify-center space-x-1.5 flex-grow sm:flex-grow-0">
                    <Upload className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{currentUser.visitRevision?.name === 'Belum diunggah' ? 'Unggah Berkas Perbaikan' : 'Ganti Berkas Perbaikan'}</span>
                    <input type="file" accept="application/pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) handleUploadVisitRevision(f); }} />
                  </label>
                </div>
              </div>

              {currentUser.visitRevision?.name && currentUser.visitRevision.name !== 'Belum diunggah' && (
                <div className="p-3 bg-white border border-amber-200 rounded-xl space-y-1">
                  <p className="text-xs text-emerald-700 font-bold">
                    ✓ Berkas terunggah: {currentUser.visitRevision.name} (Diunggah: {currentUser.visitRevision.uploadedAt || '-'}) — <span className="underline">{currentUser.visitRevision.status}</span>
                  </p>
                  {currentUser.visitRevision.note && (
                    <p className="text-xs text-red-700 font-medium"><strong>Catatan Admin:</strong> {currentUser.visitRevision.note}</p>
                  )}
                </div>
              )}

              <div className="pt-4 border-t border-amber-200/60">
                <div className="flex items-center space-x-2 text-emerald-900 font-bold mb-1">
                  <Video className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-700 flex-shrink-0" />
                  <h3 className="text-sm sm:text-base">Link Video Dokumentasi / Tinjauan Lapangan</h3>
                </div>
                <div className="flex flex-col sm:flex-row gap-2 mt-2">
                  <input type="url" placeholder="https://youtube.com/... atau https://drive.google.com/..." value={videoLinkInput} onChange={(e) => setVideoLinkInput(e.target.value)} className="flex-grow px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none" />
                  <button type="button" onClick={handleSaveVideoLink} className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow transition cursor-pointer flex items-center justify-center space-x-1 flex-shrink-0">
                    <Check className="w-4 h-4" /><span>Simpan Link Video</span>
                  </button>
                </div>
                {currentUser.videoLink && (
                  <div className="mt-2 flex items-center space-x-2 text-xs">
                    <span className="text-gray-500">Tautan aktif:</span>
                    <a href={currentUser.videoLink} target="_blank" rel="noopener noreferrer" className="text-emerald-700 font-bold hover:underline flex items-center space-x-1">
                      <span>Buka Tautan Video</span><ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* DASHBOARD PEMOHON — Tabel Compact Desktop & Kartu Ringkas Mobile */}
            <div className="bg-white rounded-3xl shadow-sm border border-emerald-100 p-4 sm:p-7 space-y-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-gray-900">Daftar 28 Berkas Persyaratan Perizinan Klinik</h2>
                  <p className="text-xs text-gray-500">
                    Terunggah: <strong>{userUploadedCount}/28</strong> • Terverifikasi: <strong>{userVerifiedCount}/28</strong> (PDF maks. 2 MB)
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: 'Semua (28)' },
                    { id: 'pending', label: 'Belum Diunggah' },
                    { id: 'revision', label: 'Perbaikan' },
                    { id: 'verified', label: 'Terverifikasi' }
                  ].map((tab) => (
                    <button key={tab.id} type="button" onClick={() => setUserDocFilter(tab.id)} className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ${userDocFilter === tab.id ? 'bg-emerald-700 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center bg-emerald-50/60 p-3 rounded-2xl border border-emerald-100">
                <div className="sm:col-span-7 space-y-1">
                  <div className="flex justify-between text-[11px] font-bold text-emerald-900">
                    <span>Progres Verifikasi</span>
                    <span>{userProgressPct}%</span>
                  </div>
                  <div className="w-full h-2 bg-emerald-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-600 transition-all" style={{ width: `${userProgressPct}%` }} />
                  </div>
                </div>
                <div className="sm:col-span-5 relative">
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={userDocSearch}
                    onChange={(e) => setUserDocSearch(e.target.value)}
                    placeholder="Cari no. atau nama dokumen..."
                    className="w-full bg-white border border-emerald-200 rounded-xl pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Desktop: Tabel Compact */}
              <div className="hidden md:block border border-gray-200 rounded-2xl overflow-hidden">
                <div className="max-h-[640px] overflow-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-emerald-900 text-white text-[11px] uppercase tracking-wider sticky top-0 z-10">
                      <tr>
                        <th className="py-2.5 px-3.5 w-[34%]">Dokumen Persyaratan</th>
                        <th className="py-2.5 px-3 w-[22%]">Berkas PDF</th>
                        <th className="py-2.5 px-3 w-[16%]">Tanggal</th>
                        <th className="py-2.5 px-3 w-[14%]">Status</th>
                        <th className="py-2.5 px-3.5 w-[14%] text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-xs">
                      {filteredUserDocs.map((item) => {
                        const docInfo = item.info;
                        const isUploading = uploadingDocKey === item.key;
                        const isUploaded = docInfo.name !== 'Belum diunggah';
                        return (
                          <tr key={item.key} className="hover:bg-emerald-50/40 align-top">
                            <td className="py-2.5 px-3.5">
                              <p className="font-bold text-gray-900 leading-snug">{item.title}</p>
                              <p className="text-[11px] text-gray-500 line-clamp-1">{item.desc}</p>
                              {docInfo.note && (
                                <p className="mt-1 text-[11px] text-red-700 bg-red-50 border border-red-100 rounded-lg px-2 py-1">
                                  <strong>Catatan:</strong> {docInfo.note}
                                </p>
                              )}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-1.5">
                                <FileText className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                                <span className="truncate max-w-[160px] text-gray-700" title={docInfo.name}>{docInfo.name}</span>
                              </div>
                              {isUploaded && (
                                <button
                                  type="button"
                                  onClick={() => setPreviewDoc({ title: item.title, name: docInfo.name, url: docInfo.url, status: docInfo.status, note: docInfo.note })}
                                  className="mt-1 text-[11px] text-emerald-700 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                                >
                                  <Eye className="w-3 h-3" /><span>Pratinjau</span>
                                </button>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-[11px] text-gray-600 whitespace-nowrap">
                              <div>Unggah: <strong className="text-gray-800">{docInfo.uploadedAt || '-'}</strong></div>
                              <div>Verif: <strong className="text-emerald-800">{docInfo.verifiedAt || '-'}</strong></div>
                            </td>
                            <td className="py-2.5 px-3 whitespace-nowrap">
                              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${statusBadgeClass(docInfo.status)}`}>
                                {docInfo.status}
                              </span>
                            </td>
                            <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                              <label className={`inline-flex cursor-pointer bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold py-1.5 px-2.5 rounded-xl transition items-center gap-1 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                <Upload className="w-3 h-3" />
                                <span>{isUploading ? 'Proses...' : isUploaded ? 'Ganti' : 'Unggah'}</span>
                                <input type="file" accept="application/pdf" disabled={isUploading} className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) handleUploadDoc(item.key, f); }} />
                              </label>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile: Kartu Ringkas */}
              <div className="block md:hidden space-y-2.5 max-h-[600px] overflow-y-auto pr-0.5">
                {filteredUserDocs.map((item) => {
                  const docInfo = item.info;
                  const isUploading = uploadingDocKey === item.key;
                  const isUploaded = docInfo.name !== 'Belum diunggah';
                  return (
                    <div key={item.key} className="bg-gray-50 border border-gray-200 rounded-2xl p-3 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-gray-900 text-xs leading-snug">{item.title}</h3>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold flex-shrink-0 ${statusBadgeClass(docInfo.status)}`}>
                          {docInfo.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-xl border border-gray-200">
                        <span className="text-[11px] text-gray-700 truncate">{docInfo.name}</span>
                        {isUploaded && (
                          <button type="button" onClick={() => setPreviewDoc({ title: item.title, name: docInfo.name, url: docInfo.url, status: docInfo.status, note: docInfo.note })} className="text-[11px] text-emerald-700 font-bold flex items-center gap-1 flex-shrink-0 cursor-pointer">
                            <Eye className="w-3 h-3" /><span>Lihat</span>
                          </button>
                        )}
                      </div>
                      {docInfo.note && (
                        <p className="text-[11px] text-red-700 bg-red-50 border border-red-100 rounded-xl px-2.5 py-1.5">
                          <strong>Catatan:</strong> {docInfo.note}
                        </p>
                      )}
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="text-[10px] text-gray-500 truncate">
                          Unggah: <strong>{docInfo.uploadedAt || '-'}</strong> • Verif: <strong>{docInfo.verifiedAt || '-'}</strong>
                        </span>
                        <label className={`cursor-pointer bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold py-1.5 px-3 rounded-xl flex items-center gap-1 flex-shrink-0 ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                          <Upload className="w-3 h-3" />
                          <span>{isUploading ? '...' : isUploaded ? 'Ganti' : 'Unggah'}</span>
                          <input type="file" accept="application/pdf" disabled={isUploading} className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) handleUploadDoc(item.key, f); }} />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {currentUser && currentUser.role === 'admin' && (
          <div className="w-full max-w-7xl space-y-6">
            <div className="bg-gradient-to-r from-gray-900 via-emerald-950 to-teal-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="bg-emerald-800/80 text-emerald-200 text-xs font-semibold px-3 py-1 rounded-full border border-emerald-700">Panel Administrator</span>
                <h1 className="text-xl sm:text-3xl font-extrabold mt-2">Verifikasi Berkas & Kelayakan Klinik</h1>
                <p className="text-gray-300 text-xs mt-1">Dinas Kesehatan Kabupaten Badung • {currentDateFormatted}</p>
              </div>
              <button onClick={handleExportExcel} className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-2xl font-bold text-xs shadow-lg transition flex items-center justify-center space-x-2 border border-emerald-500 cursor-pointer">
                <FileSpreadsheet className="w-4 h-4" /><span>Unduh Rekap Excel (.xlsx)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white rounded-3xl p-5 shadow-xs border border-emerald-100 flex items-center space-x-4">
                <div className="w-14 h-14 bg-emerald-50 text-emerald-700 rounded-2xl flex items-center justify-center font-bold text-xl">{totalPengajuan}</div>
                <div><p className="text-xs font-bold text-gray-400 uppercase">Total Pengajuan</p><p className="text-lg font-extrabold text-gray-900">{totalPengajuan} Klinik</p></div>
              </div>
              <div className="bg-white rounded-3xl p-5 shadow-xs border border-amber-100 flex items-center space-x-4">
                <div className="w-14 h-14 bg-amber-50 text-amber-700 rounded-2xl flex items-center justify-center font-bold text-xl">{sedangDiperiksaCount}</div>
                <div><p className="text-xs font-bold text-gray-400 uppercase">Sedang Diperiksa</p><p className="text-lg font-extrabold text-amber-700">{sedangDiperiksaCount} Klinik</p></div>
              </div>
              <div className="bg-white rounded-3xl p-5 shadow-xs border border-teal-100 flex items-center space-x-4">
                <div className="w-14 h-14 bg-teal-50 text-teal-700 rounded-2xl flex items-center justify-center font-bold text-xl">{sudahTerverifikasiCount}</div>
                <div><p className="text-xs font-bold text-gray-400 uppercase">Sudah Terverifikasi</p><p className="text-lg font-extrabold text-teal-700">{sudahTerverifikasiCount} Klinik</p></div>
              </div>
            </div>

            <div className="block lg:hidden">
              <button onClick={() => setShowMobileClinicSelector(true)} className="w-full bg-emerald-700 text-white font-bold p-4 rounded-2xl shadow-md flex items-center justify-between text-xs cursor-pointer">
                <div className="flex items-center space-x-2 truncate pr-2">
                  <Building2 className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">Klinik Dipilih: <strong>{selectedClinic ? selectedClinic.clinicName : 'Pilih Klinik'}</strong></span>
                </div>
                <span className="bg-emerald-900 text-emerald-100 px-3 py-1 rounded-xl text-[10px]">Ganti Klinik ▾</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="hidden lg:flex lg:col-span-4 bg-white rounded-3xl shadow-xs border border-emerald-100 p-5 flex-col sticky top-24 max-h-[760px]">
                <div className="mb-4 pb-3 border-b border-gray-100 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <h2 className="text-xs font-extrabold text-gray-900 uppercase tracking-wider">Daftar Klinik Pemohon</h2>
                    <span className="text-xs font-bold bg-emerald-50 text-emerald-800 px-2.5 py-1 rounded-xl border border-emerald-200">{users.length} Total</span>
                  </div>
                  <div className="relative">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                    <input type="text" placeholder="Cari nama klinik atau PJ..." value={adminSearchQuery} onChange={(e) => setAdminSearchQuery(e.target.value)} className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div className="flex gap-1.5">
                    {[
                      { id: 'all', label: `Semua (${users.length})` },
                      { id: 'Klinik Pratama', label: `Pratama (${pratamaCount})` },
                      { id: 'Klinik Utama', label: `Utama (${utamaCount})` },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setAdminClinicTypeFilter(tab.id)}
                        className={`flex-1 py-1.5 px-2 rounded-xl text-[10px] font-extrabold transition cursor-pointer ${
                          adminClinicTypeFilter === tab.id ? 'bg-emerald-700 text-white shadow-xs' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {renderSeparatedClinicSections()}
              </div>

              <div className="lg:col-span-8 bg-white rounded-3xl shadow-xs border border-emerald-100 p-4 sm:p-7 space-y-5">
                {selectedClinic ? (
                  <>
                    <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 rounded-2xl p-5 border border-emerald-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div className="space-y-1 truncate">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base sm:text-xl font-extrabold text-emerald-950 truncate">{selectedClinic.clinicName}</h2>
                          <span className="bg-teal-200 text-teal-900 text-xs px-2.5 py-0.5 rounded-full font-bold">{selectedClinic.clinicType || 'Klinik Pratama'}</span>
                        </div>
                        <p className="text-xs text-gray-700 truncate"><strong>Penanggung Jawab:</strong> {selectedClinic.name} &bull; <strong>WhatsApp:</strong> {selectedClinic.phone}</p>
                      </div>
                      <button onClick={() => handleDeleteUser(selectedClinic.id)} className="bg-red-50 hover:bg-red-100 text-red-700 px-3.5 py-2 rounded-xl text-xs font-bold border border-red-200 flex items-center space-x-1.5 cursor-pointer flex-shrink-0">
                        <Trash2 className="w-4 h-4" /><span>Hapus Pemohon</span>
                      </button>
                    </div>

                    <div className="flex border-b border-gray-200 space-x-6">
                      <button onClick={() => setAdminActiveTab('documents')} className={`pb-3 text-xs font-extrabold transition border-b-2 cursor-pointer flex items-center space-x-2 ${adminActiveTab === 'documents' ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-gray-400 hover:text-gray-700'}`}>
                        <FileCheck2 className="w-4 h-4" /><span>Verifikasi 28 Dokumen Syarat</span>
                      </button>
                      <button onClick={() => setAdminActiveTab('visit')} className={`pb-3 text-xs font-extrabold transition border-b-2 cursor-pointer flex items-center space-x-2 ${adminActiveTab === 'visit' ? 'border-emerald-700 text-emerald-800' : 'border-transparent text-gray-400 hover:text-gray-700'}`}>
                        <Video className="w-4 h-4" /><span>Visitasi Lapangan & Video</span>
                      </button>
                    </div>

                    {/* PANEL ADMIN — Tabel Compact Desktop & Kartu Ringkas Mobile */}
                    {adminActiveTab === 'documents' && (
                      <div className="space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-gray-50 p-3 rounded-2xl border border-gray-200">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {[
                              { id: 'all', label: 'Semua' },
                              { id: 'pending', label: 'Belum Unggah' },
                              { id: 'revision', label: 'Perbaikan' },
                              { id: 'verified', label: 'Valid' }
                            ].map((fTab) => (
                              <button
                                key={fTab.id}
                                type="button"
                                onClick={() => setAdminDocFilter(fTab.id)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                  adminDocFilter === fTab.id ? 'bg-emerald-700 text-white' : 'bg-white text-gray-600 border border-gray-200'
                                }`}
                              >
                                {fTab.label}
                              </button>
                            ))}
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="relative flex-grow sm:w-48">
                              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2" />
                              <input
                                type="text"
                                value={adminDocSearch}
                                onChange={(e) => setAdminDocSearch(e.target.value)}
                                placeholder="Filter dokumen..."
                                className="w-full bg-white border border-gray-200 rounded-xl pl-8 pr-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              />
                            </div>
                            <span className="text-[11px] font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-xl flex-shrink-0">
                              {Object.values(selectedClinic.documents || {}).filter(d => d.status === 'Sudah Terverifikasi').length}/28
                            </span>
                          </div>
                        </div>

                        {/* Desktop: Tabel Compact */}
                        <div className="hidden md:block border border-gray-200 rounded-2xl overflow-hidden">
                          <div className="max-h-[640px] overflow-auto">
                            <table className="w-full text-left border-collapse">
                              <thead className="bg-gray-900 text-white text-[11px] uppercase tracking-wider sticky top-0 z-10">
                                <tr>
                                  <th className="py-2.5 px-3 w-[34%]">Dokumen</th>
                                  <th className="py-2.5 px-2.5 w-[18%]">File & Tgl</th>
                                  <th className="py-2.5 px-2.5 w-[14%]">Status</th>
                                  <th className="py-2.5 px-3 w-[34%] text-right">Verifikasi & Catatan</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-gray-100 text-xs">
                                {filteredAdminDocs.map((listItem) => {
                                  const docVal = selectedClinic.documents[listItem.key] || { name: 'Belum diunggah', url: '', status: 'Menunggu Verifikasi', note: '', verifiedAt: '-', uploadedAt: '-' };
                                  const isVerified = docVal.status === 'Sudah Terverifikasi';
                                  const isRevision = docVal.status === 'Catatan Perbaikan';
                                  const showNoteEditor = Boolean(openAdminNoteKeys[listItem.key] || docVal.note || isRevision);
                                  return (
                                    <React.Fragment key={listItem.key}>
                                      <tr className={`align-top ${isVerified ? 'bg-emerald-50/20' : isRevision ? 'bg-red-50/20' : 'hover:bg-gray-50'}`}>
                                        <td className="py-2.5 px-3 font-bold text-gray-900 leading-snug">{listItem.title}</td>
                                        <td className="py-2.5 px-2.5 text-[11px]">
                                          <div className="truncate max-w-[155px] text-gray-700" title={docVal.name}>{docVal.name}</div>
                                          <div className="text-[10px] text-gray-500">Unggah: {docVal.uploadedAt || '-'}</div>
                                          {docVal.verifiedAt !== '-' && <div className="text-[10px] text-emerald-700">Verif: {docVal.verifiedAt}</div>}
                                          {docVal.name !== 'Belum diunggah' && (
                                            <button type="button" onClick={() => setPreviewDoc({ title: listItem.title, name: docVal.name, url: docVal.url, status: docVal.status, note: docVal.note, clinic: selectedClinic.clinicName })} className="mt-1 text-[10px] text-emerald-700 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer">
                                              <Eye className="w-3 h-3" /><span>PDF</span>
                                            </button>
                                          )}
                                        </td>
                                        <td className="py-2.5 px-2.5 whitespace-nowrap">
                                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${statusBadgeClass(docVal.status)}`}>
                                            {docVal.status}
                                          </span>
                                        </td>
                                        <td className="py-2.5 px-3 text-right">
                                          <div className="inline-flex items-center gap-1.5">
                                            <button type="button" onClick={() => handleAdminUpdateDocStatus(selectedClinic.id, listItem.key, 'Sudah Terverifikasi', docVal.note)} className={`py-1 px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${isVerified ? 'bg-emerald-700 text-white' : 'bg-white text-emerald-800 border border-emerald-300 hover:bg-emerald-50'}`}>
                                              <Check className="w-3 h-3" /><span>Valid</span>
                                            </button>
                                            <button type="button" onClick={() => handleAdminUpdateDocStatus(selectedClinic.id, listItem.key, 'Catatan Perbaikan', docVal.note)} className={`py-1 px-2.5 rounded-lg text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${isRevision ? 'bg-red-600 text-white' : 'bg-white text-red-700 border border-red-300 hover:bg-red-50'}`}>
                                              <X className="w-3 h-3" /><span>Revisi</span>
                                            </button>
                                            <button type="button" onClick={() => toggleAdminNote(listItem.key)} className="py-1 px-2.5 rounded-lg text-[11px] font-bold bg-white text-gray-700 border border-gray-300 hover:bg-gray-100 cursor-pointer">
                                              {showNoteEditor ? 'Tutup' : 'Catatan'}
                                            </button>
                                          </div>
                                        </td>
                                      </tr>
                                      {showNoteEditor && (
                                        <tr className="bg-gray-50/90">
                                          <td colSpan={4} className="px-3.5 pb-3 pt-1">
                                            <NoteInputWithButton
                                              initialNote={docVal.note}
                                              docTitle={listItem.title}
                                              onSaveNote={(text) => handleAdminUpdateDocStatus(selectedClinic.id, listItem.key, docVal.status, text)}
                                              onDeleteNote={() => handleAdminUpdateDocStatus(selectedClinic.id, listItem.key, docVal.status, '')}
                                            />
                                          </td>
                                        </tr>
                                      )}
                                    </React.Fragment>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Mobile: Kartu Ringkas */}
                        <div className="block md:hidden space-y-2.5 max-h-[600px] overflow-y-auto pr-0.5">
                          {filteredAdminDocs.map((listItem) => {
                            const docVal = selectedClinic.documents[listItem.key] || { name: 'Belum diunggah', url: '', status: 'Menunggu Verifikasi', note: '', verifiedAt: '-', uploadedAt: '-' };
                            const isVerified = docVal.status === 'Sudah Terverifikasi';
                            const isRevision = docVal.status === 'Catatan Perbaikan';
                            const showNoteEditor = Boolean(openAdminNoteKeys[listItem.key] || docVal.note || isRevision);
                            return (
                              <div key={listItem.key} className={`rounded-2xl p-3 border space-y-2 ${isVerified ? 'bg-emerald-50/20 border-emerald-200' : isRevision ? 'bg-red-50/20 border-red-200' : 'bg-gray-50 border-gray-200'}`}>
                                <div className="flex items-start justify-between gap-2">
                                  <span className="text-xs font-extrabold text-gray-900 leading-snug">{listItem.title}</span>
                                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold flex-shrink-0 ${statusBadgeClass(docVal.status)}`}>{docVal.status}</span>
                                </div>
                                <div className="flex items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-xl border border-gray-100">
                                  <span className="text-[11px] text-gray-700 truncate">{docVal.name}</span>
                                  {docVal.name !== 'Belum diunggah' ? (
                                    <button type="button" onClick={() => setPreviewDoc({ title: listItem.title, name: docVal.name, url: docVal.url, status: docVal.status, note: docVal.note, clinic: selectedClinic.clinicName })} className="text-[11px] text-emerald-700 font-bold flex items-center gap-1 flex-shrink-0 cursor-pointer">
                                      <Eye className="w-3 h-3" /><span>PDF</span>
                                    </button>
                                  ) : <span className="text-[10px] text-gray-400 italic flex-shrink-0">Kosong</span>}
                                </div>
                                <p className="text-[10px] text-gray-500">Unggah: <strong>{docVal.uploadedAt || '-'}</strong> • Verif: <strong>{docVal.verifiedAt || '-'}</strong></p>
                                <div className="grid grid-cols-3 gap-1.5">
                                  <button type="button" onClick={() => handleAdminUpdateDocStatus(selectedClinic.id, listItem.key, 'Sudah Terverifikasi', docVal.note)} className={`py-1.5 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${isVerified ? 'bg-emerald-700 text-white' : 'bg-white text-emerald-800 border border-emerald-300'}`}>
                                    <Check className="w-3 h-3" /><span>Valid</span>
                                  </button>
                                  <button type="button" onClick={() => handleAdminUpdateDocStatus(selectedClinic.id, listItem.key, 'Catatan Perbaikan', docVal.note)} className={`py-1.5 px-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer ${isRevision ? 'bg-red-600 text-white' : 'bg-white text-red-700 border border-red-300'}`}>
                                    <X className="w-3 h-3" /><span>Revisi</span>
                                  </button>
                                  <button type="button" onClick={() => toggleAdminNote(listItem.key)} className="py-1.5 px-2 rounded-xl text-[11px] font-bold bg-white text-gray-700 border border-gray-300 cursor-pointer">
                                    {showNoteEditor ? 'Tutup' : 'Catatan'}
                                  </button>
                                </div>
                                {showNoteEditor && (
                                  <NoteInputWithButton
                                    initialNote={docVal.note}
                                    docTitle={listItem.title}
                                    onSaveNote={(text) => handleAdminUpdateDocStatus(selectedClinic.id, listItem.key, docVal.status, text)}
                                    onDeleteNote={() => handleAdminUpdateDocStatus(selectedClinic.id, listItem.key, docVal.status, '')}
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {adminActiveTab === 'visit' && (
                      <div className="space-y-5 bg-gray-50/80 p-5 rounded-3xl border border-gray-200">
                        <div>
                          <h3 className="text-sm font-extrabold text-gray-900 mb-1">Verifikasi Tindak Lanjut Visitasi Lapangan</h3>
                          <p className="text-xs text-gray-500">Periksa dokumen koreksi hasil kunjungan lapangan serta tautan video dokumentasi klinik.</p>
                        </div>
                        <div className="bg-white p-5 rounded-2xl border border-gray-200 space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-gray-800">Berkas PDF Perbaikan Visitasi</span>
                            <span className={`text-[10px] px-3 py-1 rounded-full font-bold ${selectedClinic.visitRevision?.status === 'Sudah Terverifikasi' ? 'bg-emerald-100 text-emerald-900' : 'bg-amber-100 text-amber-900'}`}>
                              {selectedClinic.visitRevision?.status || 'Belum Ada'}
                            </span>
                          </div>
                          {selectedClinic.visitRevision?.name && selectedClinic.visitRevision.name !== 'Belum diunggah' ? (
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-100 gap-3">
                              <div>
                                <span className="text-xs font-medium text-gray-700 block truncate">{selectedClinic.visitRevision.name}</span>
                                <span className="text-[10px] text-gray-500">Diunggah: {selectedClinic.visitRevision.uploadedAt || '-'}</span>
                              </div>
                              <button onClick={() => setPreviewDoc({ title: 'Perbaikan Visitasi — ' + selectedClinic.clinicName, name: selectedClinic.visitRevision.name, url: selectedClinic.visitRevision.url, status: selectedClinic.visitRevision.status, note: selectedClinic.visitRevision.note })} className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-xl font-bold flex items-center space-x-1.5 cursor-pointer">
                                <Eye className="w-4 h-4" /><span>Lihat Berkas</span>
                              </button>
                            </div>
                          ) : <p className="text-xs text-gray-400 italic">Pemohon belum mengunggah berkas perbaikan visitasi.</p>}

                          {selectedClinic.visitRevision?.name && selectedClinic.visitRevision.name !== 'Belum diunggah' && (
                            <div className="space-y-3 pt-3 border-t border-gray-100">
                              <textarea rows={3} placeholder="Tulis catatan perbaikan visitasi secara detail di sini..." value={visitNoteInput} onChange={(e) => setVisitNoteInput(e.target.value)} className="w-full text-xs bg-white border border-gray-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none resize-none" />
                              <div className="flex flex-col sm:flex-row gap-2.5">
                                <button type="button" onClick={() => handleAdminUpdateVisitStatus(selectedClinic.id, 'Sudah Terverifikasi')} className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-3 rounded-xl cursor-pointer flex items-center justify-center space-x-1.5">
                                  <Check className="w-4 h-4" /><span>Valid / Terverifikasi</span>
                                </button>
                                <button type="button" onClick={() => handleAdminUpdateVisitStatus(selectedClinic.id, 'Catatan Perbaikan Visitasi')} className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-3 rounded-xl cursor-pointer flex items-center justify-center space-x-1.5">
                                  <X className="w-4 h-4" /><span>Minta Perbaikan</span>
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="bg-white p-5 rounded-2xl border border-gray-200 space-y-3">
                          <span className="text-xs font-bold text-gray-800">Tautan Video Dokumentasi Lapangan</span>
                          {selectedClinic.videoLink ? (
                            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gray-50 p-3.5 rounded-xl border border-gray-200 gap-3">
                              <span className="text-xs text-emerald-900 font-medium truncate">{selectedClinic.videoLink}</span>
                              <a href={selectedClinic.videoLink} target="_blank" rel="noopener noreferrer" className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-xl font-bold flex items-center space-x-1.5">
                                <span>Buka Video</span><ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          ) : <p className="text-xs text-gray-400 italic">Pemohon belum mencantumkan link video.</p>}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-center py-20 text-gray-400 text-xs">Pilih salah satu klinik pada panel di sebelah kiri untuk mulai memverifikasi berkas.</div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div className="bg-white rounded-3xl max-w-4xl w-full h-[90vh] p-4 sm:p-6 shadow-2xl border border-emerald-100 flex flex-col justify-between">
            <div className="flex justify-between items-center pb-3 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">Pratinjau Dokumen PDF</span>
                <h3 className="text-sm sm:text-lg font-extrabold text-gray-900 mt-1 truncate max-w-xs sm:max-w-xl">{previewDoc.title}</h3>
                {previewDoc.clinic && <p className="text-xs text-gray-500">Klinik: {previewDoc.clinic}</p>}
              </div>
              <button onClick={() => setPreviewDoc(null)} className="w-9 h-9 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center text-gray-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="my-3 flex-grow bg-gray-100 rounded-2xl overflow-y-auto border border-gray-200 flex flex-col">
              {previewDoc.url ? (
                <>
                  <div className="bg-emerald-900 text-white text-[11px] p-2 px-3 sm:px-4 flex justify-between items-center gap-2">
                    <span className="truncate">Geser atau buka layar penuh untuk melihat seluruh halaman.</span>
                    <a href={previewDoc.url} target="_blank" rel="noopener noreferrer" className="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg font-bold flex items-center space-x-1">
                      <Download className="w-3 h-3" /><span>Layar Penuh</span>
                    </a>
                  </div>
                  <iframe src={`${previewDoc.url}#view=FitH`} title="PDF Preview" className="w-full flex-grow min-h-[450px]" />
                </>
              ) : (
                <div className="text-center p-6 text-gray-500 my-auto">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm font-bold">File PDF belum diunggah atau menggunakan file bawaan demo.</p>
                </div>
              )}
            </div>
            {previewDoc.note && (
              <div className="p-2.5 bg-red-50 border border-red-100 rounded-xl text-xs text-red-800 mb-2">
                <span className="font-bold">Catatan Perbaikan:</span> {previewDoc.note}
              </div>
            )}
            <div className="pt-2 border-t border-gray-100 flex justify-between items-center">
              <span className="text-xs text-gray-500">Status: <strong className="text-emerald-700">{previewDoc.status}</strong></span>
              <button onClick={() => setPreviewDoc(null)} className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold px-5 py-2 rounded-xl text-xs cursor-pointer">Tutup</button>
            </div>
          </div>
        </div>
      )}

      <footer className="bg-white border-t border-emerald-100 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© 2026 Dinas Kesehatan Kabupaten Badung. Seluruh hak cipta dilindungi.</p>
        </div>
      </footer>
    </div>
  );
}
