import React, { useState } from 'react';

const DoctorDashboard = ({ account, contract }) => {
  const [patientAddr, setPatientAddr] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [treatment, setTreatment] = useState('');
  
  const [records, setRecords] = useState([]);
  const [txStatus, setTxStatus] = useState({ state: '', message: '' });

  const fetchPatientRecords = async () => {
    if (!contract || !patientAddr) return;
    try {
      setTxStatus({ state: 'pending', message: "Kutib turing, Audit qilinmoqda..." });
      // Bu `.send()` amaliyoti sababi `DataAccessed` audit event'ini yozish uchun ketadi
      // Real muhitda View ishlatiladi, ammo topshiriqda Audit muhim bo'lgani uchun tranzaksiya olinadi
      const rx = await contract.methods.getRecords(patientAddr).send({ from: account });
      
      // Muvaffaqiyatli ruxsat (Access error bermadi): endi ma'lumotni `.call()` bilan ko'rsatamiz
      const data = await contract.methods.getRecords(patientAddr).call({ from: account });
      setRecords(data);
      
      setTxStatus({ state: 'success', message: '✅ Bemor xotirasi muvaffaqiyatli o`qildi!' });
    } catch (err) {
      setTxStatus({ state: 'error', message: '❌ Ruxsat yo`q yoki topilmadi!' });
      setRecords([]);
    }
  };

  const handleAddRecord = async () => {
    if (!patientAddr || !diagnosis || !treatment) return;
    try {
      setTxStatus({ state: 'pending', message: 'Yangi yozuv kiritilmoqda...' });
      await contract.methods.addRecord(patientAddr, diagnosis, treatment).send({ from: account });
      setTxStatus({ state: 'success', message: '✅ Tashxis qo`shildi!' });
      setDiagnosis('');
      setTreatment('');
      // Refresh
      fetchPatientRecords();
    } catch (err) {
      setTxStatus({ state: 'error', message: '❌ Xatolik yuz berdi.' });
    }
  };

  return (
    <div className="dashboard-grid">
      <div className="card">
        <h3 className="card-title">🔍 Bemor Karta O'qish (Audit)</h3>
        <p style={{fontSize: '12px', color: 'gray', marginBottom: '10px'}}>
          *Siz ma'lumotni har bir o'qiganingizda tizim ma'lumotlar bazasida "O'qildi" degan audit-iz qoldiradi.
        </p>
        <input 
          className="input-field" 
          placeholder="Bemor Manzili (Patient Address)" 
          value={patientAddr}
          onChange={(e) => setPatientAddr(e.target.value)}
        />
        <button className="btn" onClick={fetchPatientRecords}>Bemorni Qidirish</button>

        <div className={`tx-status ${txStatus.state} ${txStatus.state ? 'show' : ''}`} style={{marginTop: '15px'}}>
          {txStatus.message}
        </div>

        {records.length > 0 && (
          <div style={{marginTop: '20px', maxHeight: '200px', overflowY: 'auto'}}>
            {records.map((r, i) => (
              <div key={i} className="record-item">
                <strong style={{color: 'var(--primary)'}}>[Tashxis]:</strong> {r.diagnosis}<br/>
                <strong style={{color: 'var(--success)'}}>[Davolash]:</strong> {r.treatment}<br/>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3 className="card-title">🩺 Yangi Tashxis Qo'shish</h3>
        <p style={{fontSize: '12px', color: 'gray', marginBottom: '10px'}}>
          *Tashxis yozishdan avval bemor ro'yxatini chapdagi paraldan qidirib ruxsatingiz borligiga ishonch hosil qiling.
        </p>
        <input 
          className="input-field" 
          placeholder="Tashxis (Masalan: Gripp)" 
          value={diagnosis}
          onChange={(e) => setDiagnosis(e.target.value)}
        />
        <textarea 
          className="input-field" 
          placeholder="Davolash protokoli..." 
          value={treatment}
          onChange={(e) => setTreatment(e.target.value)}
          style={{minHeight: '80px'}}
        />
        <button className="btn" onClick={handleAddRecord} style={{background: '#8b5cf6'}}>
          Xotiraga Saqlash (Blockchain)
        </button>
      </div>
    </div>
  );
};

export default DoctorDashboard;
