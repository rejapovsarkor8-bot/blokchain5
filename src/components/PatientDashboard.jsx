import React, { useState, useEffect } from 'react';

const PatientDashboard = ({ account, contract }) => {
  const [records, setRecords] = useState([]);
  const [doctorAddr, setDoctorAddr] = useState('');
  const [batchId, setBatchId] = useState('');
  const [medResult, setMedResult] = useState('');
  const [txStatus, setTxStatus] = useState({ state: '', message: '' });

  useEffect(() => {
    fetchMyRecords();
  }, [account, contract]);

  const fetchMyRecords = async () => {
    if (!contract) return;
    try {
      const data = await contract.methods.viewMyRecords().call({ from: account });
      setRecords(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleGrant = async () => {
    if (!doctorAddr) return;
    try {
      setTxStatus({ state: 'pending', message: 'Ruxsat berilmoqda...' });
      await contract.methods.grantAccess(doctorAddr).send({ from: account });
      setTxStatus({ state: 'success', message: '✅ Shifokorga ruxsat berildi!' });
      setDoctorAddr('');
    } catch (err) {
      setTxStatus({ state: 'error', message: '❌ Xatolik: ' + err.message });
    }
  };

  const handleVerifyMed = async () => {
    if (!batchId) return;
    try {
      const result = await contract.methods.verifyMedicine(batchId).call();
      if (result[2]) {
        setMedResult(`Dori haqiqiy! Nomi: ${result[0]}, Ishlab chiqaruvchi: ${result[1]}`);
      } else {
        setMedResult("Bunday dori bazada topilmadi (Qalbaki bo'lishi mumkin!)");
      }
    } catch (err) {
      setMedResult("Kiritishda xatolik.");
    }
  };

  return (
    <div className="dashboard-grid">
      <div className="card">
        <h3 className="card-title">📖 Mening Tibbiy Kartam</h3>
        {records.length === 0 ? <p>Tarix bo'sh...</p> : (
          <div style={{maxHeight: '300px', overflowY: 'auto'}}>
            {records.map((r, i) => (
              <div key={i} className="record-item">
                <strong style={{color: 'var(--primary)'}}>Kasallik tasxisi:</strong> {r.diagnosis}<br/>
                <strong style={{color: 'var(--success)'}}>Davolash:</strong> {r.treatment}<br/>
                <small style={{color: '#94a3b8'}}>Sana: {new Date(Number(r.timestamp) * 1000).toLocaleString()}</small><br/>
                <small style={{color: '#94a3b8'}}>Qo'shgan Shifokor: {r.doctor.substring(0,8)}...</small>
              </div>
            ))}
          </div>
        )}
        <button className="btn" onClick={fetchMyRecords} style={{marginTop: '15px'}}>Yangilash</button>
      </div>

      <div style={{display: 'flex', flexDirection: 'column', gap: '20px'}}>
        <div className="card">
          <h3 className="card-title">🔐 Shifokorga Ruxsat Berish</h3>
          <input 
            className="input-field" 
            placeholder="Shifokorning hamyon manzili (0x...)" 
            value={doctorAddr}
            onChange={(e) => setDoctorAddr(e.target.value)}
          />
          <button className="btn" onClick={handleGrant}>Ruxsatni Ochiq Qilish</button>
          
          <div className={`tx-status ${txStatus.state} ${txStatus.state ? 'show' : ''}`}>
            {txStatus.message}
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">💊 Dori Haqiqiyligini Tekshirish</h3>
          <input 
            className="input-field" 
            placeholder="Dorining Batch ID si..." 
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
          />
          <button className="btn" onClick={handleVerifyMed} style={{background: 'var(--success)'}}>Tekshirish</button>
          {medResult && <p style={{marginTop: '10px', color: 'var(--warning)'}}>{medResult}</p>}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
