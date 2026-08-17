from datetime import datetime, timezone, timedelta
from sqlalchemy.orm import Session

from app.models.user import User, UserRole
from app.models.equipment import Equipment, EquipmentStatus
from app.models.rental import Rental, RentalStatus, PaymentStatus
from app.models.maintenance import Maintenance, MaintenanceStatus, MaintenanceType
from app.models.audit_log import AuditLog, RiskLevel, AuditStatus
from app.models.notification import Notification, NotificationType
from app.models.payment import Payment, PaymentMethod, TransactionStatus


def seed_database(db: Session):
    _seed_users(db)
    _seed_equipment(db)
    _seed_rentals(db)
    _seed_maintenance(db)
    _seed_audit_logs(db)
    _seed_notifications(db)
    _seed_payments(db)
    db.commit()


def _seed_users(db: Session):
    users = [
        User(username="alice.johnson", email="alice.johnson@email.com", role=UserRole.PATIENT, full_name="Alice Johnson", avatar_url="https://api.dicebear.com/7.x/avataaars/svg?seed=alice", is_active=True),
        User(username="bob.smith", email="bob.smith@medequip.com", role=UserRole.VENDOR, full_name="Bob Smith", avatar_url="https://api.dicebear.com/7.x/avataaars/svg?seed=bob", is_active=True),
        User(username="sarah.williams", email="sarah.williams@cityhospital.org", role=UserRole.HOSPITAL, full_name="Dr. Sarah Williams", avatar_url="https://api.dicebear.com/7.x/avataaars/svg?seed=sarah", is_active=True),
        User(username="james.brown", email="james.brown@medishare.com", role=UserRole.STAFF, full_name="James Brown", avatar_url="https://api.dicebear.com/7.x/avataaars/svg?seed=james", is_active=True),
        User(username="eva.martinez", email="eva.martinez@auditfirm.com", role=UserRole.AUDITOR, full_name="Eva Martinez", avatar_url="https://api.dicebear.com/7.x/avataaars/svg?seed=eva", is_active=True),
        User(username="david.chen", email="david.chen@medishare.com", role=UserRole.ADMIN, full_name="David Chen", avatar_url="https://api.dicebear.com/7.x/avataaars/svg?seed=david", is_active=True),
        User(username="priya.sharma", email="priya.sharma@medishare.com", role=UserRole.SUPER_ADMIN, full_name="Priya Sharma", avatar_url="https://api.dicebear.com/7.x/avataaars/svg?seed=priya", is_active=True),
    ]
    for user in users:
        existing = db.query(User).filter(User.username == user.username).first()
        if not existing:
            db.add(user)


def _seed_equipment(db: Session):
    equipment_list = [
        Equipment(name="Ventilator V-2000", category="Respiratory", description="Advanced ventilatory support system with volume and pressure control modes, suitable for ICU and emergency care.", manufacturer="Medtronic", model_number="V-2000-XL", serial_number="MTR-V2K-001", specifications={"tidal_volume": "50-2000 mL", "modes": ["VCV", "PCV", "SIMV", "CPAP"], "weight": "12.5 kg"}, status=EquipmentStatus.AVAILABLE, daily_rate=450.00, deposit_amount=2000.00, location="ICU Wing A", vendor_id=2),
        Equipment(name="Infusion Pump IP-500", category="Infusion", description="Programmable volumetric infusion pump for precise fluid and medication delivery in clinical settings.", manufacturer="Baxter", model_number="IP-500-Plus", serial_number="BXT-IP5-002", specifications={"channels": 4, "flow_rate": "0.1-1200 mL/h", "occlusion_pressure": "Adjustable"}, status=EquipmentStatus.AVAILABLE, daily_rate=120.00, deposit_amount=500.00, location="Pharmacy Storage", vendor_id=2),
        Equipment(name="ECG Monitor EM-3000", category="Cardiology", description="Multi-parameter cardiac monitor with 12-lead ECG, SpO2, NIBP, and temperature monitoring capabilities.", manufacturer="Philips", model_number="EM-3000-IntelliVue", serial_number="PHL-EM3-003", specifications={"leads": 12, "display": "15-inch LED", "parameters": ["ECG", "SpO2", "NIBP", "TEMP"]}, status=EquipmentStatus.RENTED, daily_rate=280.00, deposit_amount=1200.00, location="Cardiology Ward B", vendor_id=2),
        Equipment(name="Defibrillator DF-100", category="Emergency", description="Biphasic defibrillator with AED mode, manual override, and integrated pacemaker functionality.", manufacturer="ZOLL Medical", model_number="DF-100-X Series", serial_number="ZLL-DF1-004", specifications={"energy": "1-360 J", "modes": ["AED", "Manual", "Pacing"], "weight": "6.8 kg"}, status=EquipmentStatus.AVAILABLE, daily_rate=350.00, deposit_amount=1500.00, location="Emergency Room", vendor_id=2),
        Equipment(name="MRI Scanner MRI-750", category="Imaging", description="High-field 3.0T MRI system with advanced neuro, cardiac, and musculoskeletal imaging capabilities.", manufacturer="Siemens Healthineers", model_number="MRI-750-Magnetom", serial_number="SIE-MRI-005", specifications={"field_strength": "3.0T", "bore_size": "70 cm", "gradient": "80 mT/m"}, status=EquipmentStatus.MAINTENANCE, daily_rate=2500.00, deposit_amount=10000.00, location="Radiology Suite 1", vendor_id=2),
        Equipment(name="CT Scanner CT-900", category="Imaging", description="128-slice computed tomography scanner with low-dose protocols and spectral imaging for precise diagnosis.", manufacturer="GE Healthcare", model_number="CT-900-Revolution", serial_number="GEH-CT9-006", specifications={"slices": 128, "rotation_time": "0.28s", "detector": "Gemstone" }, status=EquipmentStatus.AVAILABLE, daily_rate=2200.00, deposit_amount=8000.00, location="Radiology Suite 2", vendor_id=2),
        Equipment(name="Ultrasound US-200", category="Imaging", description="Portable ultrasound system with convex, linear, and phased array probes for versatile imaging applications.", manufacturer="Canon Medical", model_number="US-200-Aplio", serial_number="CAN-US2-007", specifications={"probes": ["Convex", "Linear", "Phased Array"], "frequency": "1-18 MHz", "weight": "5.2 kg"}, status=EquipmentStatus.AVAILABLE, daily_rate=380.00, deposit_amount=1500.00, location="Ultrasound Room 3", vendor_id=2),
        Equipment(name="X-Ray System XR-400", category="Imaging", description="Digital radiography system with wireless detectors and automated exposure control for high-quality imaging.", manufacturer="Fujifilm", model_number="XR-400-FDR", serial_number="FUJ-XR4-008", specifications={"detector": "Wireless 35x43 cm", "power": "65 kW", "anode": "Rotating 0.6/1.2 mm"}, status=EquipmentStatus.AVAILABLE, daily_rate=650.00, deposit_amount=2500.00, location="X-Ray Room 1", vendor_id=2),
        Equipment(name="Patient Bed PB-3000", category="Patient Care", description="Electric intensive care bed with integrated scale, CPR release, and Trendelenburg positioning capabilities.", manufacturer="Hill-Rom", model_number="PB-3000-Centric", serial_number="HLR-PB3-009", specifications={"positions": 7, "weight_capacity": "250 kg", "features": ["Scale", "CPR", "Trendelenburg"]}, status=EquipmentStatus.RENTED, daily_rate=85.00, deposit_amount=400.00, location="Ward C Storage", vendor_id=2),
        Equipment(name="Oxygen Concentrator OC-150", category="Respiratory", description="High-flow oxygen concentrator delivering up to 10 L/min with purity monitoring and alarm systems.", manufacturer="Invacare", model_number="OC-150-Plus", serial_number="INV-OC1-010", specifications={"flow_rate": "1-10 L/min", "purity": "87-96%", "weight": "22.7 kg"}, status=EquipmentStatus.AVAILABLE, daily_rate=65.00, deposit_amount=300.00, location="Respiratory Therapy", vendor_id=2),
        Equipment(name="Anesthesia Machine AM-800", category="Surgery", description="Integrated anesthesia workstation with electronic vaporizers, ventilator, and patient monitoring.", manufacturer="Drager", model_number="AM-800-Perseus", serial_number="DRG-AM8-011", specifications={"vaporizers": ["Sevoflurane", "Isoflurane", "Desflurane"], "ventilator": "Volume/Pressure", "display": "18-inch touch"}, status=EquipmentStatus.AVAILABLE, daily_rate=900.00, deposit_amount=4000.00, location="Operating Room 2", vendor_id=2),
        Equipment(name="Dialysis Machine DM-600", category="Nephrology", description="Hemodialysis system with online clearance monitoring and battery backup for uninterrupted treatment.", manufacturer="Fresenius", model_number="DM-600-5008", serial_number="FRS-DM6-012", specifications={"dialysate_flow": "300-800 mL/min", "blood_flow": "50-600 mL/min", "battery": "30 min backup"}, status=EquipmentStatus.MAINTENANCE, daily_rate=550.00, deposit_amount=2000.00, location="Dialysis Unit", vendor_id=2),
        Equipment(name="Surgical Robot SR-2000", category="Surgery", description="Minimally invasive surgical robotic system with 3D HD visualization and wristed instruments.", manufacturer="Intuitive Surgical", model_number="SR-2000-daVinci", serial_number="ISG-SR2-013", specifications={"arms": 4, "vision": "3D HD 1080p", "instruments": 40}, status=EquipmentStatus.AVAILABLE, daily_rate=4500.00, deposit_amount=20000.00, location="Robotic Surgery Suite", vendor_id=2),
        Equipment(name="C-Arm CA-300", category="Imaging", description="Mobile C-arm fluoroscopy system for surgical guidance with flat panel detector and pulsed fluoroscopy.", manufacturer="Shimadzu", model_number="CA-300-Mobile", serial_number="SHM-CA3-014", specifications={"detector": "30x30 cm flat panel", "power": "25 kW", "weight": "385 kg"}, status=EquipmentStatus.AVAILABLE, daily_rate=720.00, deposit_amount=3000.00, location="Orthopedics", vendor_id=2),
        Equipment(name="Blood Analyzer BA-500", category="Diagnostics", description="Fully automated hematology analyzer with 5-part differential, 60 tests per hour throughput.", manufacturer="Sysmex", model_number="BA-500-XN", serial_number="SYM-BA5-015", specifications={"throughput": "60 samples/h", "parameters": 25, "sample_types": ["Whole Blood", "Plasma"]}, status=EquipmentStatus.AVAILABLE, daily_rate=320.00, deposit_amount=1200.00, location="Clinical Lab", vendor_id=2),
        Equipment(name="Centrifuge CF-200", category="Laboratory", description="High-speed refrigerated centrifuge with 24-tube capacity and programmable protocols.", manufacturer="Eppendorf", model_number="CF-200-5810R", serial_number="EPP-CF2-016", specifications={"capacity": "24 x 1.5/2.0 mL", "max_rpm": 14000, "temperature": "-9 to 40 C"}, status=EquipmentStatus.AVAILABLE, daily_rate=95.00, deposit_amount=400.00, location="Research Lab", vendor_id=2),
        Equipment(name="Autoclave AC-100", category="Sterilization", description="Steam sterilizer with pre-vacuum cycle, drying capability, and chamber capacity for surgical instruments.", manufacturer="Getinge", model_number="AC-100-GE", serial_number="GTG-AC1-017", specifications={"chamber": "65 L", "cycles": ["Pre-vacuum", "Gravity", "Liquid"], "temperature": "121-134 C"}, status=EquipmentStatus.AVAILABLE, daily_rate=150.00, deposit_amount=600.00, location="Sterilization Dept", vendor_id=2),
        Equipment(name="Incubator IC-400", category="Neonatal", description="Neonatal intensive care incubator with servo-controlled temperature, humidity, and oxygen regulation.", manufacturer="Dräger", model_number="IC-400-Isolette", serial_number="DRG-IC4-018", specifications={"temperature": "28-39 C", "humidity": "30-95%", "oxygen": "21-65%"}, status=EquipmentStatus.RENTED, daily_rate=320.00, deposit_amount=1400.00, location="NICU Ward", vendor_id=2),
        Equipment(name="Ventilator V-3000", category="Respiratory", description="Portable transport ventilator with invasive and non-invasive modes, suitable for intra-hospital transfers.", manufacturer="Hamilton Medical", model_number="V-3000-C1", serial_number="HAM-V3K-019", specifications={"modes": ["IPPV", "SIMV", "PSV", "CPAP"], "weight": "4.9 kg", "battery": "8 hours"}, status=EquipmentStatus.AVAILABLE, daily_rate=380.00, deposit_amount=1600.00, location="Emergency Transport", vendor_id=2),
        Equipment(name="Patient Monitor PM-5000", category="Monitoring", description="Central station patient monitoring system with multi-parameter telemetry and alarm management.", manufacturer="Mindray", model_number="PM-5000-BeneVision", serial_number="MDR-PM5-020", specifications={"parameters": ["ECG", "SpO2", "NIBP", "IBP", "CO2"], "display": "12-inch", "networking": "Wi-Fi/LAN"}, status=EquipmentStatus.AVAILABLE, daily_rate=180.00, deposit_amount=800.00, location="ICU Central Station", vendor_id=2),
    ]
    for eq in equipment_list:
        existing = db.query(Equipment).filter(Equipment.serial_number == eq.serial_number).first()
        if not existing:
            db.add(eq)


def _seed_rentals(db: Session):
    now = datetime.now(timezone.utc)
    rentals = [
        Rental(equipment_id=3, patient_id=1, hospital_id=3, start_date=now - timedelta(days=14), end_date=now + timedelta(days=16), status=RentalStatus.ACTIVE, total_cost=3920.00, deposit_paid=1200.00, payment_status=PaymentStatus.PAID, notes="Patient recovering from cardiac surgery. Monitoring required for 30 days."),
        Rental(equipment_id=9, patient_id=1, hospital_id=3, start_date=now - timedelta(days=30), end_date=now + timedelta(days=30), status=RentalStatus.ACTIVE, total_cost=5100.00, deposit_paid=400.00, payment_status=PaymentStatus.PAID, notes="Long-term bed rental for post-operative care."),
        Rental(equipment_id=1, patient_id=1, hospital_id=3, start_date=now - timedelta(days=60), end_date=now - timedelta(days=30), actual_return_date=now - timedelta(days=28), status=RentalStatus.COMPLETED, total_cost=13500.00, deposit_paid=2000.00, payment_status=PaymentStatus.PAID, notes="Patient required ventilator support post-COVID complications. Recovery successful."),
        Rental(equipment_id=4, patient_id=1, hospital_id=3, start_date=now - timedelta(days=90), end_date=now - timedelta(days=60), actual_return_date=now - timedelta(days=58), status=RentalStatus.COMPLETED, total_cost=10500.00, deposit_paid=1500.00, payment_status=PaymentStatus.PAID, notes="Emergency defibrillator rental for cardiac rehabilitation unit."),
        Rental(equipment_id=5, patient_id=1, hospital_id=3, start_date=now - timedelta(days=45), end_date=now - timedelta(days=15), status=RentalStatus.OVERDUE, total_cost=75000.00, deposit_paid=10000.00, payment_status=PaymentStatus.PENDING, notes="MRI scanner overdue. Patient scheduled for follow-up imaging."),
        Rental(equipment_id=18, patient_id=1, hospital_id=3, start_date=now - timedelta(days=10), end_date=now + timedelta(days=20), status=RentalStatus.ACTIVE, total_cost=9600.00, deposit_paid=1400.00, payment_status=PaymentStatus.PAID, notes="Neonatal incubator for premature infant care."),
        Rental(equipment_id=8, patient_id=1, hospital_id=3, start_date=now - timedelta(days=120), end_date=now - timedelta(days=90), actual_return_date=now - timedelta(days=88), status=RentalStatus.COMPLETED, total_cost=19500.00, deposit_paid=2500.00, payment_status=PaymentStatus.PAID, notes="X-Ray system rental for mobile screening camp."),
        Rental(equipment_id=2, patient_id=1, hospital_id=3, start_date=now - timedelta(days=5), end_date=now + timedelta(days=25), status=RentalStatus.PENDING, total_cost=3600.00, deposit_paid=0.00, payment_status=PaymentStatus.PENDING, notes="Infusion pump for chemotherapy ward. Awaiting approval."),
        Rental(equipment_id=7, patient_id=1, hospital_id=3, start_date=now - timedelta(days=200), end_date=now - timedelta(days=170), actual_return_date=now - timedelta(days=168), status=RentalStatus.COMPLETED, total_cost=11400.00, deposit_paid=1500.00, payment_status=PaymentStatus.PAID, notes="Ultrasound for prenatal screening program."),
        Rental(equipment_id=11, patient_id=1, hospital_id=3, start_date=now - timedelta(days=15), end_date=now + timedelta(days=15), status=RentalStatus.ACTIVE, total_cost=27000.00, deposit_paid=4000.00, payment_status=PaymentStatus.PAID, notes="Anesthesia machine for scheduled surgical procedures."),
        Rental(equipment_id=13, patient_id=1, hospital_id=3, start_date=now - timedelta(days=180), end_date=now - timedelta(days=150), actual_return_date=now - timedelta(days=148), status=RentalStatus.COMPLETED, total_cost=135000.00, deposit_paid=20000.00, payment_status=PaymentStatus.PAID, notes="Surgical robot for specialized urological procedures."),
        Rental(equipment_id=6, patient_id=1, hospital_id=3, start_date=now - timedelta(days=3), end_date=now + timedelta(days=27), status=RentalStatus.PENDING, total_cost=66000.00, deposit_paid=0.00, payment_status=PaymentStatus.PENDING, notes="CT scanner rental pending insurance approval."),
        Rental(equipment_id=10, patient_id=1, hospital_id=3, start_date=now - timedelta(days=10), end_date=now + timedelta(days=5), status=RentalStatus.ACTIVE, total_cost=975.00, deposit_paid=300.00, payment_status=PaymentStatus.PAID, notes="Oxygen concentrator for home care patient."),
        Rental(equipment_id=16, patient_id=1, hospital_id=3, start_date=now - timedelta(days=60), end_date=now - timedelta(days=30), actual_return_date=now - timedelta(days=29), status=RentalStatus.COMPLETED, total_cost=2850.00, deposit_paid=400.00, payment_status=PaymentStatus.PAID, notes="Centrifuge rental for research study on tropical diseases."),
        Rental(equipment_id=20, patient_id=1, hospital_id=3, start_date=now - timedelta(days=5), end_date=now + timedelta(days=25), status=RentalStatus.ACTIVE, total_cost=5400.00, deposit_paid=800.00, payment_status=PaymentStatus.PAID, notes="Patient monitors for new step-down unit."),
    ]
    for rental in rentals:
        db.add(rental)


def _seed_maintenance(db: Session):
    now = datetime.now(timezone.utc)
    maintenance = [
        Maintenance(equipment_id=5, vendor_id=2, scheduled_date=now - timedelta(days=2), completed_date=None, maintenance_type=MaintenanceType.CORRECTIVE, description="MRI scanner reporting gradient coil error. Requires specialist inspection and potential coil replacement.", cost=12000.00, status=MaintenanceStatus.IN_PROGRESS, notes="Siemens engineer scheduled. Part on order (estimated 5 days)."),
        Maintenance(equipment_id=1, vendor_id=2, scheduled_date=now - timedelta(days=90), completed_date=now - timedelta(days=88), maintenance_type=MaintenanceType.PREVENTIVE, description="Annual preventive maintenance for ventilator V-2000. Calibration and safety check.", cost=850.00, status=MaintenanceStatus.COMPLETED, notes="All parameters within specification. New bacterial filter installed."),
        Maintenance(equipment_id=3, vendor_id=2, scheduled_date=now + timedelta(days=30), completed_date=None, maintenance_type=MaintenanceType.CALIBRATION, description="ECG monitor annual calibration. Verify lead accuracy and alarm thresholds.", cost=450.00, status=MaintenanceStatus.SCHEDULED, notes="Scheduled during low-usage period."),
        Maintenance(equipment_id=12, vendor_id=2, scheduled_date=now - timedelta(days=5), completed_date=None, maintenance_type=MaintenanceType.EMERGENCY, description="Dialysis machine DM-600 reporting pressure alarm during treatment sessions. Fluid leak detected.", cost=3200.00, status=MaintenanceStatus.IN_PROGRESS, notes="Replaced pressure sensor. Testing in progress."),
        Maintenance(equipment_id=4, vendor_id=2, scheduled_date=now - timedelta(days=180), completed_date=now - timedelta(days=178), maintenance_type=MaintenanceType.PREVENTIVE, description="Biannual defibrillator maintenance. Battery replacement and energy output verification.", cost=600.00, status=MaintenanceStatus.COMPLETED, notes="Battery replaced. Energy output within spec."),
        Maintenance(equipment_id=14, vendor_id=2, scheduled_date=now + timedelta(days=60), completed_date=None, maintenance_type=MaintenanceType.INSPECTION, description="C-Arm radiation safety inspection and image quality assessment.", cost=900.00, status=MaintenanceStatus.SCHEDULED, notes="Regulatory inspection required before renewal."),
        Maintenance(equipment_id=8, vendor_id=2, scheduled_date=now - timedelta(days=45), completed_date=now - timedelta(days=44), maintenance_type=MaintenanceType.CORRECTIVE, description="X-Ray system XR-400 exposure switch intermittent. Replaced control panel.", cost=1500.00, status=MaintenanceStatus.COMPLETED, notes="Control panel replaced and tested."),
        Maintenance(equipment_id=19, vendor_id=2, scheduled_date=now - timedelta(days=1), completed_date=None, maintenance_type=MaintenanceType.PREVENTIVE, description="Portable ventilator V-3000 quarterly check. Battery test and flow sensor calibration.", cost=350.00, status=MaintenanceStatus.IN_PROGRESS, notes="Battery health at 92%. Flow sensors recalibrated."),
        Maintenance(equipment_id=18, vendor_id=2, scheduled_date=now + timedelta(days=14), completed_date=None, maintenance_type=MaintenanceType.CALIBRATION, description="Incubator IC-400 temperature and humidity sensor calibration.", cost=400.00, status=MaintenanceStatus.SCHEDULED, notes="Scheduled between patient uses."),
        Maintenance(equipment_id=17, vendor_id=2, scheduled_date=now - timedelta(days=365), completed_date=now - timedelta(days=363), maintenance_type=MaintenanceType.PREVENTIVE, description="Annual autoclave certification. Pressure vessel test and biological indicator validation.", cost=1200.00, status=MaintenanceStatus.COMPLETED, notes="All tests passed. Certification valid for 12 months."),
    ]
    for m in maintenance:
        db.add(m)


def _seed_audit_logs(db: Session):
    now = datetime.now(timezone.utc)
    logs = [
        AuditLog(timestamp=now - timedelta(hours=2), user_id=7, username="priya.sharma", role="SUPER_ADMIN", module="USER", action="LOGIN", description="Super admin logged in from secure workstation", risk_level=RiskLevel.LOW, status=AuditStatus.SUCCESS, ip_address="192.168.1.100", device_type="Workstation", browser="Chrome 120", severity=1),
        AuditLog(timestamp=now - timedelta(hours=1, minutes=45), user_id=6, username="david.chen", role="ADMIN", module="EQUIPMENT", action="UPDATE", description="Updated equipment status for ECG Monitor EM-3000 to RENTED", risk_level=RiskLevel.LOW, status=AuditStatus.SUCCESS, ip_address="192.168.1.101", device_type="Desktop", browser="Firefox 121", severity=1),
        AuditLog(timestamp=now - timedelta(hours=1, minutes=30), user_id=3, username="sarah.williams", role="HOSPITAL", module="RENTAL", action="CREATE", description="Created new rental for Ventilator V-3000 for ICU patient #304", risk_level=RiskLevel.MEDIUM, status=AuditStatus.SUCCESS, ip_address="10.0.0.50", device_type="Tablet", browser="Safari 17", severity=3),
        AuditLog(timestamp=now - timedelta(hours=1), user_id=5, username="eva.martinez", role="AUDITOR", module="ANALYTICS", action="VIEW", description="Auditor viewed revenue analytics report", risk_level=RiskLevel.LOW, status=AuditStatus.SUCCESS, ip_address="192.168.2.200", device_type="Laptop", browser="Chrome 120", severity=1),
        AuditLog(timestamp=now - timedelta(minutes=50), user_id=2, username="bob.smith", role="VENDOR", module="MAINTENANCE", action="SCHEDULE", description="Scheduled preventive maintenance for CT Scanner CT-900", risk_level=RiskLevel.LOW, status=AuditStatus.SUCCESS, ip_address="203.0.113.10", device_type="Mobile", browser="Edge 120", severity=1),
        AuditLog(timestamp=now - timedelta(minutes=40), user_id=1, username="alice.johnson", role="PATIENT", module="RENTAL", action="VIEW", description="Patient viewed their active rental details", risk_level=RiskLevel.LOW, status=AuditStatus.SUCCESS, ip_address="198.51.100.20", device_type="Mobile", browser="Chrome Mobile 120", severity=1),
        AuditLog(timestamp=now - timedelta(minutes=35), user_id=6, username="david.chen", role="ADMIN", module="SECURITY", action="ROLE_CHANGE", description="Attempted unauthorized role escalation", risk_level=RiskLevel.CRITICAL, status=AuditStatus.FAILURE, ip_address="192.168.1.101", device_type="Desktop", browser="Firefox 121", severity=10),
        AuditLog(timestamp=now - timedelta(minutes=30), user_id=4, username="james.brown", role="STAFF", module="EQUIPMENT", action="SEARCH", description="Searched equipment inventory for 'ventilator'", risk_level=RiskLevel.LOW, status=AuditStatus.SUCCESS, ip_address="10.0.0.100", device_type="Desktop", browser="Chrome 120", severity=1),
        AuditLog(timestamp=now - timedelta(minutes=20), user_id=7, username="priya.sharma", role="SUPER_ADMIN", module="SYSTEM", action="CONFIG_CHANGE", description="Modified system privacy settings - epsilon threshold adjusted", risk_level=RiskLevel.HIGH, status=AuditStatus.SUCCESS, ip_address="192.168.1.100", device_type="Workstation", browser="Chrome 120", severity=5),
        AuditLog(timestamp=now - timedelta(minutes=15), user_id=3, username="sarah.williams", role="HOSPITAL", module="PAYMENT", action="PROCESS", description="Processed payment for rental #1024 - $3,920.00", risk_level=RiskLevel.MEDIUM, status=AuditStatus.SUCCESS, ip_address="10.0.0.50", device_type="Desktop", browser="Safari 17", severity=3),
        AuditLog(timestamp=now - timedelta(minutes=10), user_id=2, username="bob.smith", role="VENDOR", module="MAINTENANCE", action="COMPLETE", description="Completed maintenance task #8 for autoclave AC-100", risk_level=RiskLevel.LOW, status=AuditStatus.SUCCESS, ip_address="203.0.113.10", device_type="Mobile", browser="Edge 120", severity=1),
        AuditLog(timestamp=now - timedelta(minutes=8), user_id=5, username="eva.martinez", role="AUDITOR", module="AUDIT", action="EXPORT", description="Exported audit logs for Q4 compliance review", risk_level=RiskLevel.HIGH, status=AuditStatus.SUCCESS, ip_address="192.168.2.200", device_type="Laptop", browser="Chrome 120", severity=5),
        AuditLog(timestamp=now - timedelta(minutes=5), user_id=1, username="alice.johnson", role="PATIENT", module="RENTAL", action="EXTEND", description="Requested rental extension for oxygen concentrator", risk_level=RiskLevel.LOW, status=AuditStatus.SUCCESS, ip_address="198.51.100.20", device_type="Mobile", browser="Chrome Mobile 120", severity=1),
        AuditLog(timestamp=now - timedelta(minutes=3), user_id=4, username="james.brown", role="STAFF", module="NOTIFICATION", action="SEND", description="Sent system notification to all active users about maintenance downtime", risk_level=RiskLevel.LOW, status=AuditStatus.SUCCESS, ip_address="10.0.0.100", device_type="Desktop", browser="Chrome 120", severity=1),
        AuditLog(timestamp=now - timedelta(minutes=1), user_id=6, username="david.chen", role="ADMIN", module="DEVELOPER", action="EXPORT", description="Exported full database backup", risk_level=RiskLevel.HIGH, status=AuditStatus.SUCCESS, ip_address="192.168.1.101", device_type="Desktop", browser="Firefox 121", severity=5),
        AuditLog(timestamp=now - timedelta(days=1), user_id=1, username="alice.johnson", role="PATIENT", module="AUTH", action="LOGIN_FAILED", description="Failed login attempt - incorrect password", risk_level=RiskLevel.MEDIUM, status=AuditStatus.FAILURE, ip_address="198.51.100.25", device_type="Mobile", browser="Safari Mobile", severity=3),
        AuditLog(timestamp=now - timedelta(days=1, hours=6), user_id=3, username="sarah.williams", role="HOSPITAL", module="RENTAL", action="CANCEL", description="Cancelled rental #1020 due to insurance denial", risk_level=RiskLevel.MEDIUM, status=AuditStatus.SUCCESS, ip_address="10.0.0.50", device_type="Desktop", browser="Safari 17", severity=3),
        AuditLog(timestamp=now - timedelta(days=2), user_id=7, username="priya.sharma", role="SUPER_ADMIN", module="USER", action="CREATE", description="Created new auditor account for compliance team", risk_level=RiskLevel.HIGH, status=AuditStatus.SUCCESS, ip_address="192.168.1.100", device_type="Workstation", browser="Chrome 120", severity=5),
        AuditLog(timestamp=now - timedelta(days=2, hours=12), user_id=5, username="eva.martinez", role="AUDITOR", module="SECURITY", action="SCAN", description="Initiated security audit scan of system", risk_level=RiskLevel.HIGH, status=AuditStatus.SUCCESS, ip_address="192.168.2.200", device_type="Laptop", browser="Chrome 120", severity=5),
        AuditLog(timestamp=now - timedelta(days=3), user_id=2, username="bob.smith", role="VENDOR", module="EQUIPMENT", action="ADD", description="Added new equipment: Surgical Robot SR-2000 to inventory", risk_level=RiskLevel.MEDIUM, status=AuditStatus.SUCCESS, ip_address="203.0.113.10", device_type="Mobile", browser="Edge 120", severity=3),
        AuditLog(timestamp=now - timedelta(days=3, hours=8), user_id=4, username="james.brown", role="STAFF", module="RENTAL", action="RETURN", description="Processed return of Patient Bed PB-3000 from Ward C", risk_level=RiskLevel.LOW, status=AuditStatus.SUCCESS, ip_address="10.0.0.100", device_type="Desktop", browser="Chrome 120", severity=1),
        AuditLog(timestamp=now - timedelta(days=4), user_id=6, username="david.chen", role="ADMIN", module="SYSTEM", action="BACKUP", description="Automated daily system backup completed", risk_level=RiskLevel.LOW, status=AuditStatus.SUCCESS, ip_address="192.168.1.101", device_type="Desktop", browser="Firefox 121", severity=1),
        AuditLog(timestamp=now - timedelta(days=5), user_id=1, username="alice.johnson", role="PATIENT", module="PRIVACY", action="CONSENT", description="Patient updated privacy consent preferences", risk_level=RiskLevel.MEDIUM, status=AuditStatus.SUCCESS, ip_address="198.51.100.20", device_type="Mobile", browser="Chrome Mobile 120", severity=3),
        AuditLog(timestamp=now - timedelta(days=7), user_id=7, username="priya.sharma", role="SUPER_ADMIN", module="SECURITY", action="BREACH_ATTEMPT", description="Detected and blocked unauthorized API access attempt from external IP", risk_level=RiskLevel.CRITICAL, status=AuditStatus.WARNING, ip_address="45.33.32.156", device_type="Unknown", browser="Unknown", severity=10),
        AuditLog(timestamp=now - timedelta(days=10), user_id=3, username="sarah.williams", role="HOSPITAL", module="EQUIPMENT", action="MAINTENANCE_REQUEST", description="Requested emergency maintenance for Dialysis Machine DM-600", risk_level=RiskLevel.HIGH, status=AuditStatus.SUCCESS, ip_address="10.0.0.50", device_type="Desktop", browser="Safari 17", severity=5),
        AuditLog(timestamp=now - timedelta(days=14), user_id=5, username="eva.martinez", role="AUDITOR", module="COMPLIANCE", action="REPORT", description="Generated HIPAA compliance report for Q3 2024", risk_level=RiskLevel.MEDIUM, status=AuditStatus.SUCCESS, ip_address="192.168.2.200", device_type="Laptop", browser="Chrome 120", severity=3),
        AuditLog(timestamp=now - timedelta(days=21), user_id=6, username="david.chen", role="ADMIN", module="USER", action="DEACTIVATE", description="Deactivated inactive user account for former staff member", risk_level=RiskLevel.MEDIUM, status=AuditStatus.SUCCESS, ip_address="192.168.1.101", device_type="Desktop", browser="Firefox 121", severity=3),
        AuditLog(timestamp=now - timedelta(days=30), user_id=4, username="james.brown", role="STAFF", module="INVENTORY", action="AUDIT", description="Completed monthly physical inventory audit", risk_level=RiskLevel.LOW, status=AuditStatus.SUCCESS, ip_address="10.0.0.100", device_type="Desktop", browser="Chrome 120", severity=1),
        AuditLog(timestamp=now - timedelta(days=60), user_id=2, username="bob.smith", role="VENDOR", module="CONTRACT", action="RENEW", description="Renewed vendor service contract for 12 months", risk_level=RiskLevel.MEDIUM, status=AuditStatus.SUCCESS, ip_address="203.0.113.10", device_type="Desktop", browser="Edge 120", severity=3),
        AuditLog(timestamp=now - timedelta(days=90), user_id=7, username="priya.sharma", role="SUPER_ADMIN", module="SYSTEM", action="UPGRADE", description="System upgraded to version 1.0.0 - differential privacy module integrated", risk_level=RiskLevel.CRITICAL, status=AuditStatus.SUCCESS, ip_address="192.168.1.100", device_type="Workstation", browser="Chrome 120", severity=10),
    ]
    for log in logs:
        db.add(log)


def _seed_notifications(db: Session):
    now = datetime.now(timezone.utc)
    notifications = [
        Notification(user_id=1, type=NotificationType.RENTAL, title="Rental Active", message="Your ECG Monitor rental is active until 2024-08-23. Enjoy your rental period.", is_read=False),
        Notification(user_id=1, type=NotificationType.RENTAL, title="Rental Reminder", message="Your oxygen concentrator rental is ending in 5 days. Please arrange return.", is_read=False),
        Notification(user_id=1, type=NotificationType.SYSTEM, title="Welcome to MediShare", message="Welcome to MediShare Secure! Your account has been activated.", is_read=True),
        Notification(user_id=3, type=NotificationType.MAINTENANCE, title="Maintenance Scheduled", message="ECG Monitor annual calibration has been scheduled for next month.", is_read=False),
        Notification(user_id=3, type=NotificationType.RENTAL, title="New Rental Request", message="Patient Alice Johnson has requested a new rental for Infusion Pump IP-500.", is_read=False),
        Notification(user_id=3, type=NotificationType.INVENTORY, title="Low Stock Alert", message="Oxygen concentrators are low in inventory. Only 2 units remaining.", is_read=False),
        Notification(user_id=2, type=NotificationType.MAINTENANCE, title="Emergency Maintenance", message="Dialysis Machine DM-600 requires emergency maintenance. Engineer dispatched.", is_read=True),
        Notification(user_id=2, type=NotificationType.SYSTEM, title="Contract Renewal", message="Your vendor contract is up for renewal in 30 days. Please review terms.", is_read=False),
        Notification(user_id=6, type=NotificationType.SECURITY, title="Security Alert", message="Critical security event detected: unauthorized API access attempt blocked.", is_read=False),
        Notification(user_id=6, type=NotificationType.PRIVACY, title="Privacy Settings Changed", message="System privacy parameters have been updated by Super Admin.", is_read=True),
        Notification(user_id=7, type=NotificationType.SYSTEM, title="Database Backup", message="Daily database backup completed successfully. 15.2 MB stored.", is_read=True),
        Notification(user_id=7, type=NotificationType.SECURITY, title="Audit Required", message="Security audit scheduled for next week. Please review pending items.", is_read=False),
        Notification(user_id=5, type=NotificationType.PRIVACY, title="Audit Access Granted", message="You now have access to privacy-preserving analytics views.", is_read=True),
        Notification(user_id=4, type=NotificationType.INVENTORY, title="New Equipment Added", message="Surgical Robot SR-2000 has been added to inventory by vendor.", is_read=False),
        Notification(user_id=4, type=NotificationType.SYSTEM, title="Shift Schedule", message="Your shift schedule for next week has been published. Please confirm.", is_read=True),
    ]
    for n in notifications:
        db.add(n)


def _seed_payments(db: Session):
    now = datetime.now(timezone.utc)
    payments = [
        Payment(rental_id=1, amount=3920.00, payment_method=PaymentMethod.INSURANCE, payment_status=TransactionStatus.COMPLETED, transaction_id="TXN-MDS-2024-001"),
        Payment(rental_id=2, amount=5100.00, payment_method=PaymentMethod.INSURANCE, payment_status=TransactionStatus.COMPLETED, transaction_id="TXN-MDS-2024-002"),
        Payment(rental_id=3, amount=13500.00, payment_method=PaymentMethod.CREDIT_CARD, payment_status=TransactionStatus.COMPLETED, transaction_id="TXN-MDS-2024-003"),
        Payment(rental_id=4, amount=10500.00, payment_method=PaymentMethod.BANK_TRANSFER, payment_status=TransactionStatus.COMPLETED, transaction_id="TXN-MDS-2024-004"),
        Payment(rental_id=6, amount=9600.00, payment_method=PaymentMethod.INSURANCE, payment_status=TransactionStatus.COMPLETED, transaction_id="TXN-MDS-2024-005"),
        Payment(rental_id=7, amount=19500.00, payment_method=PaymentMethod.CREDIT_CARD, payment_status=TransactionStatus.COMPLETED, transaction_id="TXN-MDS-2024-006"),
        Payment(rental_id=10, amount=27000.00, payment_method=PaymentMethod.BANK_TRANSFER, payment_status=TransactionStatus.COMPLETED, transaction_id="TXN-MDS-2024-007"),
        Payment(rental_id=11, amount=135000.00, payment_method=PaymentMethod.INSURANCE, payment_status=TransactionStatus.COMPLETED, transaction_id="TXN-MDS-2024-008"),
    ]
    for p in payments:
        db.add(p)
