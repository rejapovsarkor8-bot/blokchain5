import React, { useState } from 'react';
import { connectWallet } from './utils/web3Provider.js';
import PatientDashboard from './components/PatientDashboard.jsx';
import DoctorDashboard from './components/DoctorDashboard.jsx';

function App() {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [web3, setWeb3] = useState(null);
  const [role, setRole] = useState('patient'); // patient | doctor
  const [error, setError] = useState('');

  const initConnection = async () => {
    try {
      setError('');
      const data = await connectWallet();
      setAccount(data.account);
      setContract(data.contract);
      setWeb3(data.web3);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container">
      <h1>🏥 Poliklinika EMR (Blockchain)</h1>
      
      {!account ? (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
          <p style={{marginBottom: '20px', color: '#94a3b8'}}>
            Elektron tibbiy karta tizimiga kirish uchun hamyoningizni ulang.
          </p>
          <button className="btn" style={{maxWidth: '300px'}} onClick={initConnection}>
            Hamyonni Ulaş (MetaMask)
          </button>
          {error && <p style={{color: '#ef4444', marginTop: '10px'}}>{error}</p>}
        </div>
      ) : (
        <div>
          <div style={{ textAlign: 'center', marginBottom: '30px', color: '#38bdf8' }}>
            <span>Tizimga ulangan hamyon: {account.substring(0,6)}...{account.substring(38)}</span>
          </div>

          <div className="role-selector">
            <button 
              className={`btn role-btn ${role === 'patient' ? 'active' : ''}`}
              onClick={() => setRole('patient')}
            >
              👤 Men BEMORMAN
            </button>
            <button 
              className={`btn role-btn ${role === 'doctor' ? 'active' : ''}`}
              onClick={() => setRole('doctor')}
            >
              🩺 Men SHIFOKORMAN
            </button>
          </div>

          {role === 'patient' && <PatientDashboard account={account} contract={contract} />}
          {role === 'doctor' && <DoctorDashboard account={account} contract={contract} />}
        </div>
      )}
    </div>
  );
}

export default App;
