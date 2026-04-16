import Web3 from 'web3';
import ABI from '../contracts/MedicalRecordsABI.json';

// Testnet Contract Address
const CONTRACT_ADDRESS = "0x8a791620dd6260079bf849dc5567adc3f2fdc318"; 

export const connectWallet = async () => {
  if (window.ethereum) {
    const web3 = new Web3(window.ethereum);
    await window.ethereum.request({ method: 'eth_requestAccounts' });
    const accounts = await web3.eth.getAccounts();
    const contract = new web3.eth.Contract(ABI, CONTRACT_ADDRESS);
    return { web3, account: accounts[0], contract };
  } else {
    throw new Error('MetaMask topilmadi. Iltimos brauzer kengaytmasini o`rnating.');
  }
};
