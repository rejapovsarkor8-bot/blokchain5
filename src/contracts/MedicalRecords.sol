// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract MedicalRecords {
    struct Record {
        string diagnosis;
        string treatment;
        uint256 timestamp;
        address doctor;
    }

    struct Medicine {
        string name;
        string manufacturer;
        bool isVerified;
    }

    // Har bir bemorning tibbiy kartasi (Array)
    mapping(address => Record[]) private patientRecords;
    
    // Bemor qaysi shifokorlarga ruxsat berganini ko'rsatuvchi xarita
    mapping(address => mapping(address => bool)) public doctorAccess;
    
    // Dori-darmon haqiqiyligini tekshirish uchun baza
    mapping(string => Medicine) public medicines;

    event AccessGranted(address indexed patient, address indexed doctor);
    event AccessRevoked(address indexed patient, address indexed doctor);
    event RecordAdded(address indexed patient, address indexed doctor, uint256 timestamp);
    event DataAccessed(address indexed viewer, address indexed patient, uint256 timestamp);
    event MedicineAdded(string batchId, string name, string manufacturer);

    modifier onlyGrantedDoctor(address patient) {
        require(doctorAccess[patient][msg.sender] || patient == msg.sender, "Ruxsat etilmagan foydalanuvchi!");
        _;
    }

    // 1. BEMOR UCHUN: Ruxsat berish
    function grantAccess(address doctor) public {
        doctorAccess[msg.sender][doctor] = true;
        emit AccessGranted(msg.sender, doctor);
    }

    // BEMOR UCHUN: Ruxsatni bekor qilish
    function revokeAccess(address doctor) public {
        doctorAccess[msg.sender][doctor] = false;
        emit AccessRevoked(msg.sender, doctor);
    }

    // 2. SHIFOKOR UCHUN (Yoki bemor o'ziga): Karta ma'lumotlarini yuklash
    function addRecord(address patient, string memory _diagnosis, string memory _treatment) public onlyGrantedDoctor(patient) {
        patientRecords[patient].push(Record({
            diagnosis: _diagnosis,
            treatment: _treatment,
            timestamp: block.timestamp,
            doctor: msg.sender
        }));
        emit RecordAdded(patient, msg.sender, block.timestamp);
    }

    // SHIFOKOR UCHUN (Yoki bemor): Barcha varaqlarni o'qish (Audit event chiqaruvchi)
    // Ogohlantirish: Holatni o'zgartiruvchi bo'lgani sababli bu 'view' tipida emas! (Gas saqlash kerak)
    function getRecords(address patient) public onlyGrantedDoctor(patient) returns (Record[] memory) {
        // Tizim Auditi: ma'lumot tekshirildi (Kim, Qachon, Qayerdan)
        emit DataAccessed(msg.sender, patient, block.timestamp);
        return patientRecords[patient];
    }
    
    // Optimallashtirilgan sof ko'rish (Gas talab qilmaydi) audit yozishlarsiz (Faqat Bemor uchun tavsiya qilinadi)
    function viewMyRecords() public view returns (Record[] memory) {
        return patientRecords[msg.sender];
    }

    // 3. ZAVOD UCHUN: Dori qo'shish
    function addMedicine(string memory batchId, string memory name, string memory manufacturer) public {
        medicines[batchId] = Medicine({
            name: name,
            manufacturer: manufacturer,
            isVerified: true
        });
        emit MedicineAdded(batchId, name, manufacturer);
    }

    // BEMOR/FARM UCHUN: Dorini tekshirish
    function verifyMedicine(string memory batchId) public view returns (string memory, string memory, bool) {
        Medicine memory med = medicines[batchId];
        return (med.name, med.manufacturer, med.isVerified);
    }
}
