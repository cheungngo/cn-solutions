/* CN Solutions Clinic Management System v2.0.0 — Standalone SPA Bundle */
(function () {
  "use strict";
  window.__CNS_LOCALES__ = {"zh-Hant":{"app":{"name":"CN Solutions","subtitle":"綜合診所管理及電子病歷系統","version":"版本 2.0.0","compatibilityNotice":"CN Solutions 支援現代桌面及平板瀏覽器（建議解像度 1366×768 或以上），全程強制 HTTPS 加密連線。","statusHealthy":"系統正常 · HTTPS 安全保護"},"auth":{"username":"用戶名","password":"密 碼","forgotPassword":"忘記密碼","login":"登 錄","mfaTitle":"多重身份驗證 (MFA)","mfaPrompt":"請輸入驗證器應用程式 (TOTP) 或短訊一次性密碼","mfaCode":"一次性密碼","verify":"驗證並登入","changePassword":"更改密碼","oldPassword":"現有密碼","newPassword":"新密碼","logout":"退出","demoAccounts":"測試帳戶"},"nav":{"clinic":"診所","doctor":"醫生","allDoctors":"全部醫生 (ALL)","language":"語言","notifications":"消息列表","help":"快捷鍵及系統說明","close":"關閉","more":"更多","home":"首頁"},"modules":{"appointments":"預約資料","consultations":"診症","pharmacy":"藥庫資料","reports":"報告","patients":"病人資料","expenses":"支出資料","warehouse":"倉庫資料","settings":"管理設定"},"dashboard":{"todayQueue":"今日排隊","waiting":"等候中","consulting":"診症中","postConsult":"待取藥／收費","completed":"已完成","notifications":"消息列表","lowStock":"低庫存警報","procurement":"採購建議","viewInventory":"查看藥庫 →","noMessages":"暫無數據","consultationGatedNotice":"此帳戶沒有直接讀取醫療記錄權限，請以醫生帳戶登入或由等候隊列進入。"},"appointments":{"tab1":"等候中","tab2":"今天預約","tab3":"預約日誌","tab4":"每周一覽表","tab5":"新病人資料","tab6":"預先批核","tab7":"語音訊息","tab8":"公眾假期","tab9":"召回","tab10":"化驗","tab11":"預約提醒","findPatient":"尋找病人","searchPlaceholder":"身份證號/其他證件編號/病人編號/英文名稱/中文名稱/無線電話/電話","patientCode":"病人編號","docNumber":"證件號","otherDocNumber":"其他證件號","ehrssId":"電子健康紀錄編號","insuranceNo":"保險單號","remark":"備註","mobile":"無線電話 (M)","tel":"電話 (T)","dob":"出生日期","name":"姓名","date":"日期","time":"時間","duration":"所需時間","voucherNo":"保險券號碼","memo":"備忘","completionFilter":"病人完成狀態","incompletePatients":"未完成病人","completedPatients":"已完成病人","patientCount":"個病人","queueNo":"隊列編號","source":"來源","apptTime":"預約時間","arrivalTime":"到達時間","status":"狀態","tasks":"待辦工序","useModernView":"使用新版","today":"今天","prevDay":"前一天","nextDay":"後一天","weekdays":["一","二","三","四","五","六","日"],"estimatedWait":"預計等候"},"patients":{"totalPatients":"病人資料總數","lastPatientCode":"最後使用病人編號","modifiedDate":"修改日期","advancedSearch":"高級搜索","reset":"重置","search":"搜索","newPatient":"新增病人","sectionBasic":"1. 基本資料","sectionOther":"2. 其他資料（地址、介紹人及關聯病人）","sectionEmergency":"3. 緊急聯絡人","sectionConsent":"4. 推廣訊息同意","sectionInsurance":"5. 保險資料","englishName":"英文名稱","chineseName":"中文名稱","gender":"性別","genderFemale":"女性","genderMale":"男性","genderUnknown":"不明性別","salutation":"稱呼","docType":"證件類型","email":"電郵","occupation":"職業","category":"類別","bloodType":"血型","residentialAddress":"住宅地址","officeAddress":"辦公室地址","referrerCategory":"介紹人類別","referrer":"介紹人","primaryDoctor":"負責醫生","familyHistory":"家族歷史","relatedPatients":"關聯病人","relationship":"與病人關係","acceptMarketing":"接受推廣及健康資訊訊息","insurer":"保險公司","policyNo":"保單編號","memberNo":"會員編號","insuranceRemark":"保險備註","setDefault":"預設","age":"年齡","registeredAt":"註冊時間"},"consultation":{"worklist":"診症工作清單","medicalHistory":"病歷紀錄及過往版本","allergies":"藥物及過敏紀錄","healthData":"健康數據 (生命表徵)","presentingComplaint":"主訴 (Presenting Complaint)","examination":"臨床檢查 (Examination)","assessment":"評估及診斷 (Assessment / HKCTT)","plan":"治療計劃 (Treatment Plan)","prescription":"處方藥物 (Prescription)","labOrder":"化驗申請 (Laboratory)","documents":"醫療證明書／轉介信","billing":"診金及收費項目","saveDraft":"儲存草稿","finalize":"完成並鎖定病歷","amend":"授權修訂病歷","amendReason":"修訂原因（必填）","versionHistory":"版本紀錄"},"inventory":{"drugName":"藥物名稱","itemName":"貨品名稱","strength":"強度","unit":"單位","stockOnHand":"存量","reorderLevel":"訂購水平","unitCost":"單位成本","unitPrice":"單位售價","totalPrice":"總售價","totalCost":"總成本","ddFlag":"危險藥物 (DD)","includeInactive":"包括停用項目","stockIn":"入貨","stockOut":"出貨","stockInHistory":"入貨紀錄","stockOutHistory":"出貨紀錄","ddRegister":"顯示危險藥物登記冊","reorderFilter":"顯示訂貨清單","itemLabel":"貨品標籤","dispense":"配藥核發 (FEFO)"},"expenses":{"expensesTab":"支出帳 (X)","payableTab":"應付帳 (U)","payee":"收款人","category":"種類","paymentMethod":"支付方式","amount":"金額","entryDate":"輸入日期","settledDate":"成交日期","settled":"已成交","unsettledOnly":"未成交","showMonth":"顯示月份"},"reports":{"tab1":"診所每日報告","tab2":"診所每月報告","tab3":"診所自訂時段報告","tab4":"醫生每日報告","tab5":"醫生每月報告","tab6":"醫生自訂時段報告","tab7":"管理人員報告","tab8":"審查記錄報告","tab9":"POS機報告","exportCsv":"匯出","print":"列印","view":"檢視"},"settings":{"clinicInfo":"診所資料","doctorInfo":"醫生資料","userManagement":"用戶管理","roleManagement":"權限模板管理","printers":"印表機","chargeAccounts":"收費帳戶","chargeItems":"收費項目","appointmentNotes":"預約備註","laboratoryCatalog":"化驗目錄","doctorThesaurus":"醫生醫學詞庫","addressBook":"通訊錄","medicalThesaurus":"醫學詞庫","fileTemplates":"文件範本","programSettings":"程式設定","operationalIntegrity":"數據完整性及安全監控"},"common":{"save":"存檔","new":"新增","edit":"編輯","delete":"刪除","cancel":"取消","confirm":"確認","search":"搜索","print":"列印","export":"匯出","home":"首頁","back":"返回","showAll":"顯示所有","active":"活躍","inactive":"停用","noPermission":"沒有存取權限","noRecords":"暫無記錄","unsavedConfirm":"尚有未儲存更改，確定切換診所並清除目前選取狀態？"}},"zh-Hans":{"app":{"name":"CN Solutions","subtitle":"综合诊所管理及电子病历系统","version":"版本 2.0.0","compatibilityNotice":"CN Solutions 支持现代桌面及平板浏览器（建议分辨率 1366×768 或以上），全程强制 HTTPS 加密连接。","statusHealthy":"系统正常 · HTTPS 安全保护"},"auth":{"username":"用户名","password":"密 码","forgotPassword":"忘记密码","login":"登 录","mfaTitle":"多重身份验证 (MFA)","mfaPrompt":"请输入验证器应用程序 (TOTP) 或短信一次性密码","mfaCode":"一次性密码","verify":"验证并登录","changePassword":"更改密码","oldPassword":"现有密码","newPassword":"新密码","logout":"退出","demoAccounts":"测试账户"},"nav":{"clinic":"诊所","doctor":"医生","allDoctors":"全部医生 (ALL)","language":"语言","notifications":"消息列表","help":"快捷键及系统说明","close":"关闭","more":"更多","home":"首页"},"modules":{"appointments":"预约资料","consultations":"诊症","pharmacy":"药库资料","reports":"报告","patients":"病人资料","expenses":"支出资料","warehouse":"仓库资料","settings":"管理设定"},"dashboard":{"todayQueue":"今日排队","waiting":"等候中","consulting":"诊症中","postConsult":"待取药／收费","completed":"已完成","notifications":"消息列表","lowStock":"低库存警报","procurement":"采购建议","viewInventory":"查看药库 →","noMessages":"暂无数据","consultationGatedNotice":"此账户没有直接读取医疗记录权限，请以医生账户登录或由等候队列进入。"},"appointments":{"tab1":"等候中","tab2":"今天预约","tab3":"预约日志","tab4":"每周一览表","tab5":"新病人资料","tab6":"预先批核","tab7":"语音讯息","tab8":"公众假期","tab9":"召回","tab10":"化验","tab11":"预约提醒","findPatient":"寻找病人","searchPlaceholder":"身份证号/其他证件编号/病人编号/英文名称/中文名称/无线电话/电话","patientCode":"病人编号","docNumber":"证件号","otherDocNumber":"其他证件号","ehrssId":"电子健康纪录编号","insuranceNo":"保险单号","remark":"备注","mobile":"无线电话 (M)","tel":"电话 (T)","dob":"出生日期","name":"姓名","date":"日期","time":"时间","duration":"所需时间","voucherNo":"保险券号码","memo":"备忘","completionFilter":"病人完成状态","incompletePatients":"未完成病人","completedPatients":"已完成病人","patientCount":"个病人","queueNo":"队列编号","source":"来源","apptTime":"预约时间","arrivalTime":"到达时间","status":"状态","tasks":"待办工序","useModernView":"使用新版","today":"今天","prevDay":"前一天","nextDay":"后一天","weekdays":["一","二","三","四","五","六","日"],"estimatedWait":"预计等候"},"patients":{"totalPatients":"病人资料总数","lastPatientCode":"最后使用病人编号","modifiedDate":"修改日期","advancedSearch":"高级搜索","reset":"重置","search":"搜索","newPatient":"新增病人","sectionBasic":"1. 基本资料","sectionOther":"2. 其他资料（地址、介绍人及关联病人）","sectionEmergency":"3. 紧急联络人","sectionConsent":"4. 推广讯息同意","sectionInsurance":"5. 保险资料","englishName":"英文名称","chineseName":"中文名称","gender":"性别","genderFemale":"女性","genderMale":"男性","genderUnknown":"不明性别","salutation":"称呼","docType":"证件类型","email":"电邮","occupation":"职业","category":"类别","bloodType":"血型","residentialAddress":"住宅地址","officeAddress":"办公室地址","referrerCategory":"介绍人类别","referrer":"介绍人","primaryDoctor":"负责医生","familyHistory":"家族历史","relatedPatients":"关联病人","relationship":"与病人关系","acceptMarketing":"接受推广及健康资讯讯息","insurer":"保险公司","policyNo":"保单编号","memberNo":"会员编号","insuranceRemark":"保险备注","setDefault":"预设","age":"年龄","registeredAt":"注册时间"},"consultation":{"worklist":"诊症工作清单","medicalHistory":"病历纪录及过往版本","allergies":"药物及过敏纪录","healthData":"健康数据 (生命体征)","presentingComplaint":"主诉 (Presenting Complaint)","examination":"临床检查 (Examination)","assessment":"评估及诊断 (Assessment / HKCTT)","plan":"治疗计划 (Treatment Plan)","prescription":"处方药物 (Prescription)","labOrder":"化验申请 (Laboratory)","documents":"医疗证明书／转介信","billing":"诊金及收费项目","saveDraft":"保存草稿","finalize":"完成并锁定病历","amend":"授权修订病历","amendReason":"修订原因（必填）","versionHistory":"版本纪录"},"inventory":{"drugName":"药物名称","itemName":"货品名称","strength":"强度","unit":"单位","stockOnHand":"存量","reorderLevel":"订购水平","unitCost":"单位成本","unitPrice":"单位售价","totalPrice":"总售价","totalCost":"总成本","ddFlag":"危险药物 (DD)","includeInactive":"包括停用项目","stockIn":"入货","stockOut":"出货","stockInHistory":"入货纪录","stockOutHistory":"出货纪录","ddRegister":"显示危险药物登记册","reorderFilter":"显示订货清单","itemLabel":"货品标签","dispense":"配药核发 (FEFO)"},"expenses":{"expensesTab":"支出帐 (X)","payableTab":"应付帐 (U)","payee":"收款人","category":"种类","paymentMethod":"支付方式","amount":"金额","entryDate":"输入日期","settledDate":"成交日期","settled":"已成交","unsettledOnly":"未成交","showMonth":"显示月份"},"reports":{"tab1":"诊所每日报告","tab2":"诊所每月报告","tab3":"诊所自订时段报告","tab4":"医生每日报告","tab5":"医生每月报告","tab6":"医生自订时段报告","tab7":"管理人员报告","tab8":"审查记录报告","tab9":"POS机报告","exportCsv":"汇出","print":"打印","view":"检视"},"settings":{"clinicInfo":"诊所资料","doctorInfo":"医生资料","userManagement":"用户管理","roleManagement":"权限模板管理","printers":"打印机","chargeAccounts":"收费账户","chargeItems":"收费项目","appointmentNotes":"预约备注","laboratoryCatalog":"化验目录","doctorThesaurus":"医生医学词库","addressBook":"通讯录","medicalThesaurus":"医学词库","fileTemplates":"文件范本","programSettings":"程式设定","operationalIntegrity":"数据完整性及安全监控"},"common":{"save":"存档","new":"新增","edit":"编辑","delete":"删除","cancel":"取消","confirm":"确认","search":"搜索","print":"打印","export":"汇出","home":"首页","back":"返回","showAll":"显示所有","active":"活跃","inactive":"停用","noPermission":"没有访问权限","noRecords":"暂无记录","unsavedConfirm":"尚有未保存更改，确定切换诊所并清除当前选取状态？"}},"en":{"app":{"name":"CN Solutions","subtitle":"Clinic Management & Electronic Medical Record Platform","version":"Version 2.0.0","compatibilityNotice":"CN Solutions is optimized for modern desktop and tablet browsers (recommended >= 1366×768) over HTTPS-only transport.","statusHealthy":"System Healthy · HTTPS Protected"},"auth":{"username":"Username","password":"Password","forgotPassword":"Forgot Password","login":"Log In","mfaTitle":"Multi-Factor Authentication (MFA)","mfaPrompt":"Enter your authenticator app (TOTP) or SMS one-time passcode","mfaCode":"One-Time Code","verify":"Verify & Sign In","changePassword":"Change Password","oldPassword":"Current Password","newPassword":"New Password","logout":"Sign Out","demoAccounts":"Demo Accounts"},"nav":{"clinic":"Clinic","doctor":"Doctor","allDoctors":"All Doctors (ALL)","language":"Language","notifications":"Notifications","help":"Keyboard Shortcuts & Help","close":"Close","more":"More","home":"Home"},"modules":{"appointments":"Appointments","consultations":"Consultation","pharmacy":"Pharmacy","reports":"Reports","patients":"Patients","expenses":"Expenses","warehouse":"Warehouse","settings":"Administration"},"dashboard":{"todayQueue":"Today's Queue","waiting":"Waiting","consulting":"Consulting","postConsult":"Post-Consult / Billing","completed":"Completed","notifications":"Notifications","lowStock":"Low Stock Alerts","procurement":"Procurement","viewInventory":"View Inventory →","noMessages":"No messages","consultationGatedNotice":"Medical record access is restricted for this account. Sign in as an authorized clinician or dispatch from the queue."},"appointments":{"tab1":"Current Queue","tab2":"Today's Appointments","tab3":"Appointment Log","tab4":"Weekly Calendar","tab5":"New Patient","tab6":"Preapproval","tab7":"Voice Messages","tab8":"Public Holidays","tab9":"Patient Recall","tab10":"Laboratory","tab11":"Reminders","findPatient":"Find Patient","searchPlaceholder":"HKID / Other ID / Patient Code / English Name / Chinese Name / Mobile / Tel","patientCode":"Patient Code","docNumber":"Document ID","otherDocNumber":"Other Document ID","ehrssId":"eHRSS ID","insuranceNo":"Policy No.","remark":"Remarks","mobile":"Mobile (M)","tel":"Telephone (T)","dob":"Date of Birth","name":"Patient Name","date":"Date","time":"Time","duration":"Duration","voucherNo":"Voucher No.","memo":"Memo","completionFilter":"Completion Status","incompletePatients":"Incomplete Patients","completedPatients":"Completed Patients","patientCount":"patients","queueNo":"Queue #","source":"Source","apptTime":"Appt Time","arrivalTime":"Arrived At","status":"Status","tasks":"Tasks","useModernView":"Enhanced View","today":"Today","prevDay":"Prev Day","nextDay":"Next Day","weekdays":["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],"estimatedWait":"Est. Wait"},"patients":{"totalPatients":"Total Patients","lastPatientCode":"Last Patient Code","modifiedDate":"Last Modified","advancedSearch":"Advanced Search","reset":"Reset","search":"Search","newPatient":"New Patient","sectionBasic":"1. Core Demographics","sectionOther":"2. Addresses, Referral & Linked Patients","sectionEmergency":"3. Emergency Contact","sectionConsent":"4. Marketing Consent","sectionInsurance":"5. Insurance Policies","englishName":"English Name","chineseName":"Chinese Name","gender":"Gender","genderFemale":"Female","genderMale":"Male","genderUnknown":"Unknown","salutation":"Salutation","docType":"ID Type","email":"Email","occupation":"Occupation","category":"Category","bloodType":"Blood Type","residentialAddress":"Residential Address","officeAddress":"Office Address","referrerCategory":"Referrer Type","referrer":"Referrer","primaryDoctor":"Primary Doctor","familyHistory":"Family History","relatedPatients":"Linked Patients","relationship":"Relationship","acceptMarketing":"Accept clinic communications & health updates","insurer":"Insurer","policyNo":"Policy No.","memberNo":"Member No.","insuranceRemark":"Remarks","setDefault":"Default","age":"Age","registeredAt":"Registered"},"consultation":{"worklist":"Consultation Worklist","medicalHistory":"Medical History & Versions","allergies":"Recorded Allergies","healthData":"Health Data (Vitals)","presentingComplaint":"Presenting Complaint","examination":"Clinical Examination","assessment":"Assessment / Diagnosis (HKCTT)","plan":"Treatment Plan","prescription":"Prescription","labOrder":"Laboratory Orders","documents":"Certificates & Letters","billing":"Consultation & Service Charges","saveDraft":"Save Draft","finalize":"Finalize & Lock Record","amend":"Authorized Amendment","amendReason":"Amendment Reason (Required)","versionHistory":"Version History"},"inventory":{"drugName":"Drug Name","itemName":"Item Name","strength":"Strength","unit":"Unit","stockOnHand":"Stock on Hand","reorderLevel":"Reorder Level","unitCost":"Unit Cost","unitPrice":"Unit Selling Price","totalPrice":"Total Selling Value","totalCost":"Total Cost","ddFlag":"Dangerous Drug (DD)","includeInactive":"Include Inactive","stockIn":"Stock In","stockOut":"Stock Out","stockInHistory":"Stock-In History","stockOutHistory":"Stock-Out History","ddRegister":"Dangerous Drugs Register","reorderFilter":"Show Reorder List","itemLabel":"Item Label","dispense":"Dispense (FEFO)"},"expenses":{"expensesTab":"Expenses Ledger (X)","payableTab":"Accounts Payable (U)","payee":"Payee","category":"Category","paymentMethod":"Payment Method","amount":"Amount","entryDate":"Entry Date","settledDate":"Settled Date","settled":"Settled","unsettledOnly":"Unsettled Only","showMonth":"Show Month"},"reports":{"tab1":"Clinic Daily","tab2":"Clinic Monthly","tab3":"Clinic Custom Range","tab4":"Doctor Daily","tab5":"Doctor Monthly","tab6":"Doctor Custom Range","tab7":"Management","tab8":"Audit Trail","tab9":"POS Report","exportCsv":"Export","print":"Print","view":"Inspect"},"settings":{"clinicInfo":"Clinic Information","doctorInfo":"Doctor Information","userManagement":"User Management","roleManagement":"Role Templates","printers":"Printers","chargeAccounts":"Payment Accounts","chargeItems":"Charge Items","appointmentNotes":"Appointment Presets","laboratoryCatalog":"Laboratory Catalog","doctorThesaurus":"Doctor Medical Dictionary","addressBook":"Address Book","medicalThesaurus":"Global Medical Dictionary","fileTemplates":"Document Templates","programSettings":"Program Settings","operationalIntegrity":"Operational Integrity & Security"},"common":{"save":"Save","new":"New","edit":"Edit","delete":"Delete","cancel":"Cancel","confirm":"Confirm","search":"Search","print":"Print","export":"Export","home":"Home","back":"Return","showAll":"Show All","active":"Active","inactive":"Inactive","noPermission":"Access not permitted","noRecords":"No records found","unsavedConfirm":"You have unsaved work. Switch clinic and clear active patient/queue context?"}}};
  // --- Module: config/modules.mjs ---
const APP_MODULES = Object.freeze([
  {
    id: '01',
    key: 'appointments',
    titleKey: 'modules.appointments',
    zh: '預約資料',
    en: 'Appointments',
    shortcut: 'A',
    hashRoute: '#/Appointment/CurrentQueue?fromFirst=true',
    cleanRoute: '/appointments',
    permission: 'queue.read'
  },
  {
    id: '02',
    key: 'consultations',
    titleKey: 'modules.consultations',
    zh: '診症',
    en: 'Consultation',
    shortcut: 'C',
    hashRoute: '#/Consultation',
    cleanRoute: '/consultations',
    permission: 'consultations.read',
    medicalRecordScoped: true
  },
  {
    id: '03',
    key: 'pharmacy',
    titleKey: 'modules.pharmacy',
    zh: '藥庫資料',
    en: 'Pharmacy',
    shortcut: 'D',
    hashRoute: '#/DrugBook?fromFirst=true',
    cleanRoute: '/pharmacy',
    permission: 'pharmacy.read'
  },
  {
    id: '04',
    key: 'reports',
    titleKey: 'modules.reports',
    zh: '報告',
    en: 'Reports',
    shortcut: 'R',
    hashRoute: '#/Report/ClinicDayReport',
    cleanRoute: '/reports',
    permission: 'reports.read'
  },
  {
    id: '05',
    key: 'patients',
    titleKey: 'modules.patients',
    zh: '病人資料',
    en: 'Patients',
    shortcut: 'P',
    hashRoute: '#/PatientInformation?fromFirst=true',
    cleanRoute: '/patients',
    permission: 'patients.read'
  },
  {
    id: '06',
    key: 'expenses',
    titleKey: 'modules.expenses',
    zh: '支出資料',
    en: 'Expenses',
    shortcut: 'E',
    hashRoute: '#/Expenses/ExpensesPanel',
    cleanRoute: '/expenses',
    permission: 'expenses.read'
  },
  {
    id: '07',
    key: 'warehouse',
    titleKey: 'modules.warehouse',
    zh: '倉庫資料',
    en: 'Warehouse',
    shortcut: 'I',
    hashRoute: '#/WareHouseBook?fromFirst=true',
    cleanRoute: '/warehouse',
    permission: 'warehouse.read'
  },
  {
    id: '08',
    key: 'settings',
    titleKey: 'modules.settings',
    zh: '管理設定',
    en: 'Administration',
    shortcut: 'G',
    hashRoute: '#/ManagementSettings/ClinicInformation',
    cleanRoute: '/settings',
    permission: 'settings.read'
  }
]);

  // --- Module: router/routes.mjs ---
// Complete Route Registry supporting all 35+ verified CSX hash routes & clean aliases
const ROUTE_REGISTRY = Object.freeze([
  { pattern: '/login', view: 'auth.login' },
  { pattern: '/', view: 'dashboard.home' },
  { pattern: '/forbidden', view: 'system.forbidden' },

  // Module 1: Appointments (11 sub-tabs)
  { pattern: '/Appointment/CurrentQueue', view: 'appointments', tab: '1' },
  { pattern: '/appointments', view: 'appointments', tab: '1' },
  { pattern: '/appointments/queue', view: 'appointments', tab: '1' },
  { pattern: '/Appointment/TodayAppointment', view: 'appointments', tab: '2' },
  { pattern: '/Appointment/AppointmentLog', view: 'appointments', tab: '3' },
  { pattern: '/Appointment/WeeklyView', view: 'appointments', tab: '4' },
  { pattern: '/appointment/newpatient/newpatient', view: 'appointments', tab: '5' },
  { pattern: '/Appointment/Preapproval', view: 'appointments', tab: '6' },
  { pattern: '/Appointment/VoiceMessage', view: 'appointments', tab: '7' },
  { pattern: '/Appointment/PublicHoliday', view: 'appointments', tab: '8' },
  { pattern: '/Appointment/Recall', view: 'appointments', tab: '9' },
  { pattern: '/Appointment/Laboratory', view: 'appointments', tab: '0' },
  { pattern: '/Appointment/AppointReminder', view: 'appointments', tab: '-' },

  // Module 2: Consultation & EMR
  { pattern: '/Consultation', view: 'consultation' },
  { pattern: '/consultations', view: 'consultation' },

  // Module 3: Pharmacy
  { pattern: '/DrugBook', view: 'pharmacy' },
  { pattern: '/pharmacy', view: 'pharmacy' },

  // Module 4: Reports (9 sub-tabs)
  { pattern: '/Report/ClinicDayReport', view: 'reports', tab: '1' },
  { pattern: '/reports', view: 'reports', tab: '1' },
  { pattern: '/Report/ClinicMonthReport', view: 'reports', tab: '2' },
  { pattern: '/Report/ClinicTimeReport', view: 'reports', tab: '3' },
  { pattern: '/Report/DoctorDayReport', view: 'reports', tab: '4' },
  { pattern: '/Report/DoctorMonthReport', view: 'reports', tab: '5' },
  { pattern: '/Report/DoctorTimeReport', view: 'reports', tab: '6' },
  { pattern: '/Report/ManagementReport', view: 'reports', tab: '7' },
  { pattern: '/Report/AuditTrailReport', view: 'reports', tab: '8' },
  { pattern: '/Report/PosReport', view: 'reports', tab: '9' },

  // Module 5: Patients
  { pattern: '/PatientInformation', view: 'patients.directory' },
  { pattern: '/patients', view: 'patients.directory' },
  { pattern: '/patient/index/addpatient', view: 'patients.form' },
  { pattern: '/patients/new', view: 'patients.form' },

  // Module 6: Expenses & Accounts Payable
  { pattern: '/Expenses/ExpensesPanel', view: 'expenses', tab: 'X' },
  { pattern: '/expenses', view: 'expenses', tab: 'X' },
  { pattern: '/Expenses/AccountPayable', view: 'expenses', tab: 'U' },

  // Module 7: Warehouse
  { pattern: '/WareHouseBook', view: 'warehouse' },
  { pattern: '/warehouse', view: 'warehouse' },

  // Module 8: Administration (14 leaf pages)
  { pattern: '/ManagementSettings/ClinicInformation', view: 'settings', page: 'clinic' },
  { pattern: '/settings', view: 'settings', page: 'clinic' },
  { pattern: '/ManagementSettings/DoctorInformation', view: 'settings', page: 'doctor' },
  { pattern: '/ManagementSettings/UserInformation/UserManagement', view: 'settings', page: 'userManagement' },
  { pattern: '/ManagementSettings/UserInformation/RoleManagement', view: 'settings', page: 'roleManagement' },
  { pattern: '/ManagementSettings/PrinterTemplate', view: 'settings', page: 'printers' },
  { pattern: '/ManagementSettings/ChargeAccount', view: 'settings', page: 'chargeAccounts' },
  { pattern: '/ManagementSettings/ChargeProject', view: 'settings', page: 'chargeItems' },
  { pattern: '/ManagementSettings/AppointmentNotes', view: 'settings', page: 'appointmentNotes' },
  { pattern: '/ManagementSettings/analysis', view: 'settings', page: 'laboratoryCatalog' },
  { pattern: '/ManagementSettings/DoctorMedicalThesaurus', view: 'settings', page: 'doctorThesaurus' },
  { pattern: '/ManagementSettings/AddressBook', view: 'settings', page: 'addressBook' },
  { pattern: '/ManagementSettings/MedicalThesaurus', view: 'settings', page: 'medicalThesaurus' },
  { pattern: '/ManagementSettings/FileTemplate', view: 'settings', page: 'fileTemplates' },
  { pattern: '/ManagementSettings/ProgramSettings', view: 'settings', page: 'programSettings' },
  { pattern: '/ManagementSettings/OperationalIntegrity', view: 'settings', page: 'operationalIntegrity' }
]);

function resolveHashRoute(rawHash) {
  const cleaned = String(rawHash || '#/').replace(/^#/, '') || '/';
  const [pathPart, queryString = ''] = cleaned.split('?');
  const params = Object.fromEntries(new URLSearchParams(queryString).entries());
  const normalizedPath = pathPart.toLowerCase();
  const matched = ROUTE_REGISTRY.find((r) => r.pattern.toLowerCase() === normalizedPath);
  return matched
    ? { ...matched, path: pathPart, query: params }
    : { pattern: '/', view: 'dashboard.home', path: '/', query: params };
}

  // --- Module: composables/useShortcuts.mjs ---
function shouldIgnoreShortcutEvent(event, shortcutsEnabled = true) {
  if (!shortcutsEnabled) return true;
  if (
    event.isComposing ||
    event.keyCode === 229 ||
    event.repeat ||
    event.ctrlKey ||
    event.altKey ||
    event.metaKey ||
    event.defaultPrevented
  ) {
    return true;
  }
  const target = event.target;
  if (
    target &&
    typeof target.closest === 'function' &&
    target.closest("input, textarea, select, [contenteditable], [role='textbox'], [role='combobox']")
  ) {
    return true;
  }
  return false;
}

function dispatchScopedShortcut(event, scopeStack, shortcutsEnabled = true) {
  if (shouldIgnoreShortcutEvent(event, shortcutsEnabled)) return false;
  const key = String(event.key || '').toUpperCase();
  if (!key) return false;
  // Priority order (Section 26.2): 1. Confirm dialog -> 2. Active modal -> 3. Current page -> 4. Current module -> 5. Global
  for (const scopeMap of scopeStack) {
    if (scopeMap && Object.prototype.hasOwnProperty.call(scopeMap, key)) {
      event.preventDefault();
      scopeMap[key]();
      return true;
    }
  }
  return false;
}

  // --- Module: composables/usePatientContext.mjs ---
// Section 26: Patient Context Consistency Guard
// Discards stale asynchronous responses if the clinician switches from Patient A to Patient B mid-flight.

class PatientContextGuard {
  constructor() {
    this.activePatientId = null;
    this.generation = 0;
    this.abortController = null;
  }

  switchPatient(nextPatientId) {
    if (this.abortController) {
      try { this.abortController.abort(); } catch {}
    }
    this.activePatientId = nextPatientId || null;
    this.generation += 1;
    this.abortController = typeof AbortController !== 'undefined' ? new AbortController() : null;
    return {
      patientId: this.activePatientId,
      generation: this.generation,
      signal: this.abortController?.signal
    };
  }

  isCurrent(ticket) {
    return Boolean(ticket && ticket.generation === this.generation && ticket.patientId === this.activePatientId);
  }
}

function computeVirtualWindow(items = [], { scrollTop = 0, rowHeight = 40, viewportHeight = 480, overscan = 5 } = {}) {
  const total = items.length;
  const startIndex = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
  const visibleCount = Math.ceil(viewportHeight / rowHeight) + overscan * 2;
  const endIndex = Math.min(total, startIndex + visibleCount);
  return {
    visibleItems: items.slice(startIndex, endIndex),
    startIndex,
    endIndex,
    topPaddingPx: startIndex * rowHeight,
    bottomPaddingPx: Math.max(0, (total - endIndex) * rowHeight),
    totalHeightPx: total * rowHeight
  };
}

function createDebouncer(fn, delayMs = 1500) {
  let timer = null;
  return {
    schedule(...args) {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        fn(...args);
      }, delayMs);
    },
    cancel() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
    }
  };
}

  // --- Module: stores/clinicContext.mjs ---
function createClinicContextState(availableClinics = [], availableDoctors = []) {
  const defaultClinic = availableClinics.find((c) => c.code === 'PH303A') || availableClinics[0] || null;
  return {
    activeClinicId: defaultClinic ? defaultClinic.id : null,
    activeDoctorId: 'ALL',
    availableClinics,
    availableDoctors,
    selectedPatient: null,
    selectedQueueEntry: null,
    hasUnsavedWork: false
  };
}

function switchActiveClinic(ctx, nextClinicId, allDoctors = []) {
  const allowed = ctx.availableClinics.some((c) => c.id === nextClinicId);
  if (!allowed) {
    throw new Error('Clinic is not available for current user.');
  }
  ctx.activeClinicId = nextClinicId;
  ctx.activeDoctorId = 'ALL';
  // Section 27.1: Clear current patient & queue selection when changing clinic
  ctx.selectedPatient = null;
  ctx.selectedQueueEntry = null;
  ctx.hasUnsavedWork = false;
  ctx.availableDoctors = allDoctors.filter(
    (d) => !Array.isArray(d.clinicIds) || d.clinicIds.includes(nextClinicId)
  );
  return ctx;
}

  // --- Module: services/api.mjs ---
class CnsApiClient {
  constructor() {
    this.csrfToken = '';
    this.eventSource = null;
  }

  setCsrfToken(token) {
    this.csrfToken = token || '';
  }

  async request(path, { method = 'GET', body = undefined, idempotencyKey = undefined, signal = undefined } = {}) {
    const headers = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (this.csrfToken && ['POST', 'PATCH', 'PUT', 'DELETE'].includes(method)) {
      headers['X-CSRF-Token'] = this.csrfToken;
    }
    if (idempotencyKey) {
      headers['Idempotency-Key'] = idempotencyKey;
    }

    const res = await fetch(path, {
      method,
      headers,
      credentials: 'same-origin',
      signal,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || `Request failed (${res.status})`;
      const err = new Error(msg);
      err.status = res.status;
      err.code = data?.error?.code || 'HTTP_ERROR';
      throw err;
    }
    if (data?.csrfToken) this.csrfToken = data.csrfToken;
    return data;
  }

  connectRealtime(onClinicEvent) {
    this.disconnectRealtime();
    if (typeof EventSource === 'undefined') return;
    try {
      const es = new EventSource('/api/v1/events');
      const events = [
        'queue.created', 'queue.updated', 'queue.completed',
        'appointment.created', 'appointment.updated',
        'bill.created', 'bill.paid', 'stock.low',
        'lab.result.ready', 'notification.created'
      ];
      for (const evName of events) {
        es.addEventListener(evName, (e) => {
          try {
            onClinicEvent(evName, JSON.parse(e.data || '{}'));
          } catch {}
        });
      }
      this.eventSource = es;
    } catch {}
  }

  disconnectRealtime() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }
}

  // --- Module: App.mjs ---






function esc(v) {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hkd(cents) {
  const val = Number(cents || 0) / 100;
  return 'HK$' + val.toLocaleString('en-HK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function calcAge(dob) {
  if (!dob) return '-';
  const diff = Date.now() - new Date(dob).getTime();
  return Math.max(0, Math.floor(diff / (365.25 * 24 * 3600 * 1000)));
}

function newIdemKey(prefix = 'cns') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function todayStr() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hong_Kong' }).format(new Date());
}

function mountCnsApp(rootEl, locales) {
  const api = new CnsApiClient();
  const patientGuard = new PatientContextGuard();

  const state = {
    locale: 'zh-Hant',
    compatDismissed: false,
    user: null,
    mfaChallenge: null,
    clinicCtx: createClinicContextState([], []),
    route: resolveHashRoute(window.location.hash),
    showNotificationsPopover: false,
    notificationCategory: '所有',
    showUserPopover: false,
    modal: null,
    toast: null,
    dashboard: { queueCounts: { waiting: 0, consulting: 0, postConsult: 0, completed: 0, totalActive: 0 }, lowStock: [], notifications: [] },
    appointments: [],
    queue: [],
    queueIncludeCompleted: false,
    selectedDate: todayStr(),
    modernLogView: true,
    frontDesk: { preapprovals: [], voiceMessages: [], publicHolidays: [], recalls: [], labOrders: [], reminders: [], appointmentNotes: [] },
    patientLookupResults: [],
    patientDirectory: { items: [], total: 0, page: 1, pageSize: 20, totalDirectoryPatients: 0, lastPatientCode: 'CNS-00000000' },
    showAdvancedPatientSearch: false,
    editingPatient: null,
    consultations: [],
    activeConsultation: null,
    rxDraftItems: [],
    labDraftItems: [],
    billDraftItems: [],
    inventory: { items: [], grandTotalCostCents: 0 },
    inventoryFlags: { keyword: '', includeInactive: false, dangerousOnly: false, reorderOnly: false, pageSize: 20 },
    expensesData: { items: [], totalCents: 0, payees: [], categories: [], paymentMethods: [] },
    payablesData: { items: [], totalOutstandingCents: 0, unsettledOnly: false },
    expenseFilter: { year: new Date().getFullYear(), month: new Date().getMonth() + 1 },
    reportCatalog: [],
    selectedReportKey: 'detailed-revenue',
    reportResult: null,
    auditLogs: [],
    adminBundle: null,
    autosaveState: 'SAVED', // SAVED | SAVING | DIRTY | INTERRUPTED | CONFLICT
    draftRevision: 0,
    systemIntegrity: null
  };

  function t(keyPath) {
    const dict = locales[state.locale] || locales['zh-Hant'];
    let cur = dict;
    for (const part of String(keyPath).split('.')) cur = cur?.[part];
    if (typeof cur === 'string' || Array.isArray(cur)) return cur;
    let fb = locales.en;
    for (const part of String(keyPath).split('.')) fb = fb?.[part];
    return typeof fb === 'string' || Array.isArray(fb) ? fb : keyPath;
  }

  function hasPerm(perm) {
    return Boolean(state.user?.permissions?.includes(perm));
  }

  function showToast(msg, isError = false) {
    state.toast = { msg, isError };
    render();
    setTimeout(() => {
      if (state.toast?.msg === msg) {
        state.toast = null;
        render();
      }
    }, 3600);
  }

  function navigate(hash) {
    if (window.location.hash === hash) {
      onRouteChange();
    } else {
      window.location.hash = hash;
    }
  }

  async function bootstrapSession() {
    try {
      const me = await api.request('/api/v1/auth/me');
      onAuthenticated(me.user);
    } catch {
      state.user = null;
      if (state.route.view !== 'auth.login') navigate('#/login');
      else render();
    }
  }

  function onAuthenticated(user) {
    state.user = user;
    state.mfaChallenge = null;
    state.clinicCtx = createClinicContextState(user.availableClinics || [], user.availableDoctors || []);
    if (state.clinicCtx.activeClinicId) {
      switchActiveClinic(state.clinicCtx, state.clinicCtx.activeClinicId, user.availableDoctors || []);
    }
    api.connectRealtime(() => {
      refreshCurrentViewData();
    });
    if (state.route.view === 'auth.login') navigate('#/');
    else refreshCurrentViewData();
  }

  async function refreshCurrentViewData() {
    if (!state.user || !state.clinicCtx.activeClinicId) {
      render();
      return;
    }
    const cid = state.clinicCtx.activeClinicId;
    const did = state.clinicCtx.activeDoctorId || 'ALL';
    const v = state.route.view;

    try {
      if (v === 'dashboard.home') {
        state.dashboard = await api.request(`/api/v1/dashboard?clinicId=${encodeURIComponent(cid)}`);
      } else if (v === 'appointments') {
        const tab = state.route.tab || '1';
        if (tab === '1') {
          state.queue = await api.request(`/api/v1/queue?clinicId=${cid}&doctorId=${did}&includeCompleted=${state.queueIncludeCompleted}`);
          state.frontDesk = await api.request(`/api/v1/front-desk?clinicId=${cid}`);
        } else if (['2', '3', '4'].includes(tab)) {
          const range = tab === '4' ? '' : `&date=${state.selectedDate}`;
          state.appointments = await api.request(`/api/v1/appointments?clinicId=${cid}&doctorId=${did}${range}`);
          state.frontDesk = await api.request(`/api/v1/front-desk?clinicId=${cid}`);
        } else if (tab === '5') {
          state.patientDirectory = await api.request('/api/v1/patients/search', { method: 'POST', body: { clinicId: cid, page: 1, pageSize: 5 } });
          if (!state.editingPatient) state.editingPatient = createBlankPatientForm(cid);
        } else {
          state.frontDesk = await api.request(`/api/v1/front-desk?clinicId=${cid}`);
          if (tab === '-') {
            state.appointments = await api.request(`/api/v1/appointments?clinicId=${cid}&doctorId=${did}&date=${state.selectedDate}`);
          }
        }
      } else if (v === 'consultation') {
        if (state.user.restrictMedicalRecords || !hasPerm('consultations.read')) {
          showToast(t('dashboard.consultationGatedNotice'), true);
          navigate('#/');
          return;
        }
        state.consultations = await api.request(`/api/v1/consultations?clinicId=${cid}&doctorId=${did}`);
        state.queue = await api.request(`/api/v1/queue?clinicId=${cid}&doctorId=${did}&includeCompleted=false`);
        state.inventory = await api.request(`/api/v1/inventory/items?clinicId=${cid}&domain=PHARMACY`);
        if (hasPerm('settings.read')) {
          state.adminBundle = await api.request(`/api/v1/settings?clinicId=${cid}`);
        }
      } else if (v === 'pharmacy' || v === 'warehouse') {
        const domain = v === 'warehouse' ? 'WAREHOUSE' : 'PHARMACY';
        const f = state.inventoryFlags;
        state.inventory = await api.request(
          `/api/v1/inventory/items?clinicId=${cid}&domain=${domain}&keyword=${encodeURIComponent(f.keyword)}&includeInactive=${f.includeInactive}&dangerousOnly=${f.dangerousOnly}&reorderOnly=${f.reorderOnly}`
        );
      } else if (v === 'patients.directory') {
        state.patientDirectory = await api.request('/api/v1/patients/search', {
          method: 'POST',
          body: { clinicId: cid, page: state.patientDirectory.page, pageSize: state.patientDirectory.pageSize }
        });
      } else if (v === 'patients.form') {
        const pid = state.route.query?.patientId;
        state.patientDirectory = await api.request('/api/v1/patients/search', { method: 'POST', body: { clinicId: cid, page: 1, pageSize: 5 } });
        if (pid) {
          state.editingPatient = await api.request(`/api/v1/patients/${encodeURIComponent(pid)}?clinicId=${cid}`);
        } else if (!state.editingPatient || state.editingPatient.id) {
          state.editingPatient = createBlankPatientForm(cid);
        }
      } else if (v === 'expenses') {
        const { year, month } = state.expenseFilter;
        if (state.route.tab === 'U') {
          state.payablesData = {
            ...(await api.request(`/api/v1/accounts-payable?clinicId=${cid}&year=${year}&month=${month}&unsettledOnly=${state.payablesData.unsettledOnly}`)),
            unsettledOnly: state.payablesData.unsettledOnly
          };
          state.expensesData = await api.request(`/api/v1/expenses?clinicId=${cid}`);
        } else {
          state.expensesData = await api.request(`/api/v1/expenses?clinicId=${cid}&year=${year}&month=${month}`);
        }
      } else if (v === 'reports') {
        const tab = state.route.tab || '1';
        if (tab === '8') {
          state.auditLogs = await api.request(`/api/v1/audit-logs?clinicId=${cid}`);
        } else if (tab === '9') {
          state.reportResult = await api.request('/api/v1/reports/generate', {
            method: 'POST',
            body: { reportKey: 'pos-reconciliation', scope: 'POS', period: 'CUSTOM', clinicId: cid, startDate: '2026-01-01', endDate: '2027-12-31' }
          });
        } else if (tab === '7') {
          if (!['clinic-income', 'doctor-income', 'income-summary'].includes(state.selectedReportKey)) {
            state.selectedReportKey = 'clinic-income';
          }
          state.reportResult = await api.request('/api/v1/reports/generate', {
            method: 'POST',
            body: { reportKey: state.selectedReportKey, scope: 'MANAGEMENT', period: 'CUSTOM', clinicId: cid, doctorId: did, startDate: '2026-01-01', endDate: '2027-12-31' }
          });
        } else {
          const scope = ['1', '2', '3'].includes(tab) ? 'CLINIC' : 'DOCTOR';
          const period = ['1', '4'].includes(tab) ? 'DAILY' : (['2', '5'].includes(tab) ? 'MONTHLY' : 'CUSTOM');
          const cat = await api.request(`/api/v1/reports/catalog?scope=${scope}&period=${period}`);
          state.reportCatalog = cat.available || [];
          if (!state.reportCatalog.some((r) => r.key === state.selectedReportKey) && state.reportCatalog[0]) {
            state.selectedReportKey = state.reportCatalog[0].key;
          }
          if (state.selectedReportKey) {
            state.reportResult = await api.request('/api/v1/reports/generate', {
              method: 'POST',
              body: {
                reportKey: state.selectedReportKey,
                scope,
                period,
                clinicId: cid,
                doctorId: did,
                date: state.selectedDate,
                year: new Date(state.selectedDate).getFullYear(),
                month: new Date(state.selectedDate).getMonth() + 1,
                startDate: '2026-01-01',
                endDate: '2027-12-31'
              }
            });
          }
        }
      } else if (v === 'settings') {
        state.adminBundle = await api.request(`/api/v1/settings?clinicId=${cid}`);
        if (state.route.page === 'operationalIntegrity') {
          state.systemIntegrity = await api.request('/api/v1/system/integrity');
        }
      }
    } catch (err) {
      showToast(err.message, true);
    }
    render();
  }

  function createBlankPatientForm(clinicId) {
    return {
      clinicId,
      patientCode: '',
      englishName: '',
      chineseName: '',
      salutation: 'Mr',
      gender: state.user?.settings?.defaultGender || 'FEMALE',
      dateOfBirth: '',
      documentType: 'HKID',
      documentNumber: '',
      otherDocumentNumber: '',
      mobileAreaCode: '+852',
      mobile: '',
      telephoneAreaCode: '+852',
      telephone: '',
      email: '',
      occupation: '',
      category: 'Private',
      bloodType: '',
      primaryDoctorId: state.user?.availableDoctors?.[0]?.id || '',
      referrerCategory: '',
      referrerName: '',
      familyHistory: '',
      remarks: '',
      ehrssId: '',
      addresses: [
        { addressType: 'RESIDENTIAL', district: '', region: '', fullAddress: '' },
        { addressType: 'OFFICE', district: '', region: '', fullAddress: '' }
      ],
      emergencyContacts: [{ name: '', mobile: '', relationship: '', remarks: '' }],
      relationships: [],
      insurances: [],
      marketingConsent: false
    };
  }

  function onRouteChange() {
    state.route = resolveHashRoute(window.location.hash);
    state.showNotificationsPopover = false;
    state.showUserPopover = false;
    if (!state.user && state.route.view !== 'auth.login') {
      navigate('#/login');
      return;
    }
    refreshCurrentViewData();
  }

  window.addEventListener('hashchange', onRouteChange);

  // Context-aware Keyboard Shortcut Dispatcher (Section 26)
  window.addEventListener('keydown', (event) => {
    const shortcutsEnabled = state.user?.settings?.enableSingleKeyShortcuts !== false;
    const stack = [];

    if (state.modal) {
      stack.push({
        ESCAPE: () => { state.modal = null; render(); }
      });
    } else if (!state.user && state.route.view === 'auth.login') {
      stack.push({
        L: () => rootEl.querySelector('#cns-login-submit')?.click(),
        Y: () => { state.compatDismissed = true; render(); }
      });
    } else if (state.user) {
      // Current Page / Module Shortcuts
      if (state.route.view === 'appointments') {
        const apptTabs = {
          '1': '#/Appointment/CurrentQueue?fromFirst=true',
          '2': '#/Appointment/TodayAppointment?fromFirst=true',
          '3': '#/Appointment/AppointmentLog?fromFirst=true',
          '4': '#/Appointment/WeeklyView?fromFirst=true',
          '5': '#/appointment/newpatient/newpatient',
          '6': '#/Appointment/Preapproval',
          '7': '#/Appointment/VoiceMessage',
          '8': '#/Appointment/PublicHoliday',
          '9': '#/Appointment/Recall',
          '0': '#/Appointment/Laboratory',
          '-': '#/Appointment/AppointReminder',
          M: '#/'
        };
        const map = {};
        for (const [k, h] of Object.entries(apptTabs)) map[k] = () => navigate(h);
        if (state.route.tab === '1') {
          map.Q = () => rootEl.querySelector('[data-action="queue-checkin"]')?.click();
          map.B = () => rootEl.querySelector('[data-action="queue-bill"]')?.click();
          map.C = () => rootEl.querySelector('[data-action="queue-consult"]')?.click();
          map.P = () => window.print();
        }
        stack.push(map);
      } else if (state.route.view === 'reports') {
        const repTabs = {
          '1': '#/Report/ClinicDayReport',
          '2': '#/Report/ClinicMonthReport',
          '3': '#/Report/ClinicTimeReport',
          '4': '#/Report/DoctorDayReport',
          '5': '#/Report/DoctorMonthReport',
          '6': '#/Report/DoctorTimeReport',
          '7': '#/Report/ManagementReport',
          '8': '#/Report/AuditTrailReport',
          '9': '#/Report/PosReport',
          M: '#/'
        };
        const map = {};
        for (const [k, h] of Object.entries(repTabs)) map[k] = () => navigate(h);
        stack.push(map);
      } else if (state.route.view === 'patients.directory') {
        stack.push({
          N: () => navigate('#/patient/index/addpatient'),
          M: () => navigate('#/')
        });
      } else if (state.route.view === 'expenses') {
        stack.push({
          X: () => navigate('#/Expenses/ExpensesPanel'),
          U: () => navigate('#/Expenses/AccountPayable'),
          M: () => navigate('#/')
        });
      }

      // Global Dashboard Module Shortcuts (A, C, D, R, P, E, I, G)
      stack.push({
        A: () => navigate('#/Appointment/CurrentQueue?fromFirst=true'),
        C: () => openModuleTile(APP_MODULES[1]),
        D: () => navigate('#/DrugBook?fromFirst=true'),
        R: () => navigate('#/Report/ClinicDayReport'),
        P: () => navigate('#/PatientInformation?fromFirst=true'),
        E: () => navigate('#/Expenses/ExpensesPanel'),
        I: () => navigate('#/WareHouseBook?fromFirst=true'),
        G: () => navigate('#/ManagementSettings/ClinicInformation')
      });
    }

    dispatchScopedShortcut(event, stack, shortcutsEnabled);
  });

  function openModuleTile(mod) {
    const permitted = hasPerm(mod.permission) && (!mod.medicalRecordScoped || !state.user?.restrictMedicalRecords);
    if (!permitted) {
      showToast(mod.medicalRecordScoped ? t('dashboard.consultationGatedNotice') : t('common.noPermission'), true);
      return;
    }
    navigate(mod.hashRoute);
  }

  // ==========================================================================
  // VIEW RENDERERS
  // ==========================================================================
  function renderLoginView() {
    if (state.mfaChallenge) {
      return `
        <div class="cns-login-wrap">
          <div class="cns-login-card">
            <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;">
              <span class="cns-brand-badge">CN</span>
              <div>
                <h2 style="margin:0;color:var(--cns-navy);">${esc(t('auth.mfaTitle'))}</h2>
                <small style="color:var(--cns-muted);">${esc(t('auth.mfaPrompt'))}</small>
              </div>
            </div>
            <form id="cns-mfa-form" style="display:flex;flex-direction:column;gap:12px;">
              <div class="cns-field">
                <label>${esc(t('auth.mfaCode'))} (6 digits)</label>
                <input name="code" required maxlength="6" placeholder="246810 / TOTP" autocomplete="one-time-code" />
              </div>
              <div style="display:flex;gap:8px;">
                <button type="submit" class="cns-btn cns-btn-primary" style="flex:1;">${esc(t('auth.verify'))}</button>
                <button type="button" class="cns-btn" data-action="cancel-mfa">${esc(t('common.cancel'))}</button>
              </div>
            </form>
          </div>
        </div>`;
    }

    return `
      <div class="cns-login-wrap">
        <div class="cns-login-card">
          ${!state.compatDismissed ? `
            <div class="cns-compat-banner">
              <span>${esc(t('app.compatibilityNotice'))}</span>
              <button type="button" class="cns-btn" data-action="dismiss-compat">是 <span class="cns-keycap">Y</span></button>
            </div>` : ''}
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;">
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="cns-brand-badge">CN</span>
              <div>
                <h1 style="margin:0;font-size:21px;color:var(--cns-navy);">CN Solutions</h1>
                <small style="color:var(--cns-muted);">${esc(t('app.subtitle'))}</small>
              </div>
            </div>
            <select data-action="switch-locale" style="padding:5px 8px;border-radius:6px;border:1px solid #cbd5e1;">
              <option value="zh-Hant" ${state.locale === 'zh-Hant' ? 'selected' : ''}>中文繁體</option>
              <option value="zh-Hans" ${state.locale === 'zh-Hans' ? 'selected' : ''}>中文简体</option>
              <option value="en" ${state.locale === 'en' ? 'selected' : ''}>English</option>
            </select>
          </div>
          <form id="cns-login-form" style="display:flex;flex-direction:column;gap:12px;">
            <div class="cns-field">
              <label>${esc(t('auth.username'))}</label>
              <input id="cns-login-user" name="username" required value="drcheung" autocomplete="username" />
            </div>
            <div class="cns-field">
              <label>${esc(t('auth.password'))}</label>
              <input id="cns-login-pass" name="password" type="password" required value="CnsDemo!2026" autocomplete="current-password" />
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;">
              <a href="javascript:void(0)" data-action="forgot-password" style="color:var(--cns-primary);font-size:12.5px;">${esc(t('auth.forgotPassword'))}</a>
              <button id="cns-login-submit" type="submit" class="cns-btn cns-btn-primary">
                ${esc(t('auth.login'))} <span class="cns-keycap" style="background:rgba(255,255,255,0.22);color:#fff;">L</span>
              </button>
            </div>
          </form>
          <div style="margin-top:18px;padding-top:12px;border-top:1px solid var(--cns-border);font-size:12px;color:var(--cns-muted);">
            <div style="margin-bottom:6px;font-weight:700;">${esc(t('auth.demoAccounts'))} (Password: <code>CnsDemo!2026</code>):</div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;">
              ${['drcheung', 'admin', 'reception', 'pharmacist', 'accountant', 'mfauser'].map((u) => `
                <button type="button" class="cns-btn" style="padding:3px 8px;font-size:11.5px;" data-fill-user="${u}">${u}</button>
              `).join('')}
            </div>
          </div>
        </div>
      </div>`;
  }

  function renderTopBar() {
    const clinics = state.clinicCtx.availableClinics || [];
    const doctors = state.clinicCtx.availableDoctors || [];
    const unreadCount = (state.dashboard.notifications || []).length;

    return `
      <header class="cns-topbar">
        <a class="cns-brand" href="#/">
          <span class="cns-brand-badge">CN</span>
          <span>CN Solutions</span>
        </a>
        <div class="cns-topbar-controls">
          <label style="font-size:12px;opacity:0.85;">${esc(t('nav.clinic'))}</label>
          <select data-action="select-clinic" aria-label="Clinic Selector">
            ${clinics.map((c) => `<option value="${esc(c.id)}" ${c.id === state.clinicCtx.activeClinicId ? 'selected' : ''}>${esc(c.code)}</option>`).join('')}
          </select>

          <label style="font-size:12px;opacity:0.85;">${esc(t('nav.doctor'))}</label>
          <select data-action="select-doctor" aria-label="Doctor Selector">
            <option value="ALL" ${state.clinicCtx.activeDoctorId === 'ALL' ? 'selected' : ''}>${esc(t('nav.allDoctors'))}</option>
            ${doctors.map((d) => `<option value="${esc(d.id)}" ${d.id === state.clinicCtx.activeDoctorId ? 'selected' : ''}>${esc(d.nameEn)}</option>`).join('')}
          </select>

          <select data-action="switch-locale" aria-label="Language Switcher">
            <option value="zh-Hant" ${state.locale === 'zh-Hant' ? 'selected' : ''}>中文繁體</option>
            <option value="zh-Hans" ${state.locale === 'zh-Hans' ? 'selected' : ''}>中文简体</option>
            <option value="en" ${state.locale === 'en' ? 'selected' : ''}>English</option>
          </select>

          <button type="button" class="cns-icon-btn" data-action="toggle-notifications" title="${esc(t('nav.notifications'))}">
            🔔<span class="cns-badge-dot">${unreadCount}</span>
          </button>
          <button type="button" class="cns-icon-btn" data-action="open-help" title="${esc(t('nav.help'))}">?</button>
          <button type="button" class="cns-icon-btn" data-action="toggle-user-menu">
            ⚙ ${esc(state.user.username)} (${esc(state.user.roles.join(','))})
          </button>
        </div>
      </header>
      ${state.showNotificationsPopover ? renderNotificationPopover() : ''}
      ${state.showUserPopover ? renderUserPopover() : ''}
    `;
  }

  function renderNotificationPopover() {
    const cats = ['所有', '待開賬單', '預約請求', '新隊列', '推廣優惠', '系統通知', 'Waybill', 'HealsPayment', '預付額支付'];
    const list = (state.dashboard.notifications || []).filter(
      (n) => state.notificationCategory === '所有' || n.category === state.notificationCategory
    );
    return `
      <div class="cns-popover">
        <div class="cns-card-title">
          <span>${esc(t('nav.notifications'))}</span>
          <button type="button" class="cns-btn" style="padding:3px 8px;" data-action="toggle-notifications">${esc(t('nav.close'))}</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:10px;">
          ${cats.map((c) => `
            <button type="button" class="cns-btn ${state.notificationCategory === c ? 'cns-btn-primary' : ''}" style="padding:3px 7px;font-size:11.5px;" data-notif-cat="${esc(c)}">${esc(c)}</button>
          `).join('')}
        </div>
        <div style="max-height:260px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;">
          ${list.length ? list.map((n) => `
            <div style="padding:8px;border:1px solid var(--cns-border);border-radius:8px;font-size:12.5px;">
              <div style="display:flex;justify-content:space-between;"><strong>${esc(n.title)}</strong><span class="cns-pill cns-pill-info">${esc(n.category)}</span></div>
              <div style="color:var(--cns-muted);margin-top:3px;">${esc(n.body)}</div>
            </div>
          `).join('') : `<div style="padding:18px;text-align:center;color:var(--cns-muted);">${esc(t('dashboard.noMessages'))}</div>`}
        </div>
        <div style="margin-top:10px;padding-top:8px;border-top:1px solid var(--cns-border);font-size:11.5px;color:var(--cns-muted);display:flex;justify-content:space-between;">
          <span>CN Solutions</span>
          <span>${esc(t('app.version'))}</span>
        </div>
      </div>`;
  }

  function renderUserPopover() {
    return `
      <div class="cns-popover cns-popover-user">
        <div style="margin-bottom:10px;">
          <strong>${esc(state.user.displayName)}</strong>
          <div style="font-size:12px;color:var(--cns-muted);">@${esc(state.user.username)} · ${esc(state.user.roles.join(', '))}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;">
          <button type="button" class="cns-btn" data-action="open-change-password">${esc(t('auth.changePassword'))}</button>
          <button type="button" class="cns-btn cns-btn-danger" data-action="logout">${esc(t('auth.logout'))}</button>
        </div>
      </div>`;
  }

  function renderDashboardView() {
    const q = state.dashboard.queueCounts || {};
    const lowStock = state.dashboard.lowStock || [];
    const notifs = (state.dashboard.notifications || []).filter(
      (n) => state.notificationCategory === '所有' || n.category === state.notificationCategory
    );

    return `
      <main class="cns-dashboard">
        <section class="cns-module-grid">
          ${APP_MODULES.map((m) => {
            const permitted = hasPerm(m.permission) && (!m.medicalRecordScoped || !state.user.restrictMedicalRecords);
            return `
              <button type="button" class="cns-module-tile ${!permitted ? 'is-gated' : ''}" data-open-module="${esc(m.key)}">
                <div style="display:flex;justify-content:space-between;align-items:center;width:100%;">
                  <span class="cns-keycap">${esc(m.shortcut)}</span>
                  <span style="font-size:11.5px;color:var(--cns-muted);">${esc(m.id)}</span>
                </div>
                <div>
                  <div style="font-size:19px;font-weight:800;margin-top:10px;">${esc(t(m.titleKey))}</div>
                  <div style="font-size:12px;color:var(--cns-muted);">${esc(m.en)}</div>
                  ${!permitted ? `<div style="font-size:11.5px;color:var(--cns-danger);margin-top:4px;">${esc(t('common.noPermission'))}</div>` : ''}
                </div>
              </button>`;
          }).join('')}
        </section>

        <aside class="cns-sidebar">
          <div class="cns-card" style="margin-bottom:0;">
            <h3 class="cns-card-title">
              <span>${esc(t('dashboard.todayQueue'))}</span>
              <span class="cns-pill cns-pill-info">${q.totalActive ?? 0}</span>
            </h3>
            <div class="cns-grid-2" style="gap:8px;font-size:13px;">
              <div style="padding:8px;background:#f8fafc;border-radius:8px;">${esc(t('dashboard.waiting'))}: <strong>${q.waiting ?? 0}</strong></div>
              <div style="padding:8px;background:#f8fafc;border-radius:8px;">${esc(t('dashboard.consulting'))}: <strong>${q.consulting ?? 0}</strong></div>
              <div style="padding:8px;background:#f8fafc;border-radius:8px;">${esc(t('dashboard.postConsult'))}: <strong>${q.postConsult ?? 0}</strong></div>
              <div style="padding:8px;background:#f8fafc;border-radius:8px;">${esc(t('dashboard.completed'))}: <strong>${q.completed ?? 0}</strong></div>
            </div>
          </div>

          <div class="cns-card" style="margin-bottom:0;">
            <h3 class="cns-card-title"><span>${esc(t('dashboard.notifications'))}</span></h3>
            <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">
              ${['所有', '待開賬單', '新隊列', '系統通知', 'HealsPayment'].map((c) => `
                <button type="button" class="cns-btn ${state.notificationCategory === c ? 'cns-btn-primary' : ''}" style="padding:2px 7px;font-size:11px;" data-notif-cat="${esc(c)}">${esc(c)}</button>
              `).join('')}
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;max-height:170px;overflow-y:auto;">
              ${notifs.length ? notifs.slice(0, 4).map((n) => `
                <div style="font-size:12px;padding:6px 8px;background:#f8fafc;border-radius:6px;">
                  <strong>${esc(n.title)}</strong>
                  <div style="color:var(--cns-muted);">${esc(n.body)}</div>
                </div>
              `).join('') : `<div style="color:var(--cns-muted);font-size:12.5px;">${esc(t('dashboard.noMessages'))}</div>`}
            </div>
          </div>

          <div class="cns-card" style="margin-bottom:0;">
            <h3 class="cns-card-title">
              <span>${esc(t('dashboard.lowStock'))}</span>
              <a href="#/DrugBook?fromFirst=true" style="font-size:12px;color:var(--cns-primary);">${esc(t('nav.more'))} / ${esc(t('dashboard.viewInventory'))}</a>
            </h3>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${lowStock.length ? lowStock.map((item) => `
                <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;padding:6px 8px;border-radius:6px;background:${item.available <= 0 ? 'var(--cns-danger-soft)' : 'var(--cns-warn-soft)'};">
                  <span style="font-weight:600;">${esc(item.name)}</span>
                  <span class="cns-pill ${item.available <= 0 ? 'cns-pill-danger' : 'cns-pill-warn'}">${item.available} / ${item.reorderLevel}</span>
                </div>
              `).join('') : '<div style="font-size:12.5px;color:var(--cns-ok);">All formulary items above reorder level.</div>'}
            </div>
          </div>
        </aside>
      </main>`;
  }

  // ==========================================================================
  // MODULE 1: APPOINTMENTS & FRONT-DESK OPERATIONS (All 11 Tabs)
  // ==========================================================================
  function renderAppointmentsView() {
    const tab = state.route.tab || '1';
    const tabs = [
      { k: '1', label: t('appointments.tab1'), hash: '#/Appointment/CurrentQueue?fromFirst=true' },
      { k: '2', label: t('appointments.tab2'), hash: '#/Appointment/TodayAppointment?fromFirst=true' },
      { k: '3', label: t('appointments.tab3'), hash: '#/Appointment/AppointmentLog?fromFirst=true' },
      { k: '4', label: t('appointments.tab4'), hash: '#/Appointment/WeeklyView?fromFirst=true' },
      { k: '5', label: t('appointments.tab5'), hash: '#/appointment/newpatient/newpatient' },
      { k: '6', label: t('appointments.tab6'), hash: '#/Appointment/Preapproval' },
      { k: '7', label: t('appointments.tab7'), hash: '#/Appointment/VoiceMessage' },
      { k: '8', label: t('appointments.tab8'), hash: '#/Appointment/PublicHoliday' },
      { k: '9', label: t('appointments.tab9'), hash: '#/Appointment/Recall' },
      { k: '0', label: t('appointments.tab10'), hash: '#/Appointment/Laboratory' },
      { k: '-', label: t('appointments.tab11'), hash: '#/Appointment/AppointReminder' }
    ];

    let bodyHtml = '';
    if (tab === '1') bodyHtml = renderQueueSubTab();
    else if (tab === '2') bodyHtml = renderTodayAppointmentsSubTab();
    else if (tab === '3') bodyHtml = renderDailyLogSubTab();
    else if (tab === '4') bodyHtml = renderWeeklyViewSubTab();
    else if (tab === '5') bodyHtml = renderPatientFormBody(true);
    else bodyHtml = renderSecondaryFrontDeskSubTab(tab);

    return `
      <div class="cns-page">
        <nav class="cns-tabs">
          ${tabs.map((tb) => `
            <button type="button" class="cns-tab ${tab === tb.k ? 'active' : ''}" data-nav="${esc(tb.hash)}">
              <span class="cns-keycap">${esc(tb.k)}</span> ${esc(tb.label)}
            </button>`).join('')}
        </nav>
        ${bodyHtml}
      </div>`;
  }

  function renderPatientLookupAndBookingHeader({ includeVoucher = true } = {}) {
    const p = state.clinicCtx.selectedPatient;
    const doctors = state.clinicCtx.availableDoctors || [];
    const presets = state.frontDesk.appointmentNotes || [];
    const slots = [];
    for (let m = 9 * 60; m <= 20 * 60 + 45; m += 15) {
      slots.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
    }

    return `
      <div class="cns-grid-2">
        <div class="cns-card" style="margin-bottom:0;">
          <h3 class="cns-card-title"><span>${esc(t('appointments.findPatient'))}</span></h3>
          <form id="cns-quick-patient-search" style="display:flex;gap:8px;margin-bottom:10px;">
            <input name="keyword" style="flex:1;padding:7px 10px;border:1px solid #cbd5e1;border-radius:6px;" placeholder="${esc(t('appointments.searchPlaceholder'))}" />
            <button type="submit" class="cns-btn cns-btn-primary">${esc(t('common.search'))}</button>
          </form>
          ${state.patientLookupResults.length ? `
            <div style="margin-bottom:10px;display:flex;flex-wrap:wrap;gap:6px;">
              ${state.patientLookupResults.slice(0, 5).map((pt) => `
                <button type="button" class="cns-btn" data-select-patient="${esc(pt.id)}">${esc(pt.patientCode)} · ${esc(pt.chineseName || pt.englishName)}</button>
              `).join('')}
            </div>` : ''}
          <div class="cns-grid-3" style="gap:8px;font-size:12.5px;background:#f8fafc;padding:10px;border-radius:8px;">
            <div><strong>${esc(t('appointments.patientCode'))}:</strong> ${esc(p?.patientCode || '-')}</div>
            <div><strong>${esc(t('appointments.name'))}:</strong> ${esc(p ? `${p.chineseName || ''} ${p.englishName || ''}` : '-')}</div>
            <div><strong>${esc(t('appointments.docNumber'))}:</strong> ${esc(p?.documentNumber || p?.documentNumberMasked || '-')}</div>
            <div><strong>${esc(t('appointments.otherDocNumber'))}:</strong> ${esc(p?.otherDocumentNumber || '-')}</div>
            <div><strong>${esc(t('appointments.ehrssId'))}:</strong> ${esc(p?.ehrssId || '-')}</div>
            <div><strong>${esc(t('appointments.insuranceNo'))}:</strong> ${esc(p?.insurances?.[0]?.policyNumber || '-')}</div>
            <div><strong>${esc(t('appointments.mobile'))}:</strong> ${esc(p?.mobile || '-')}</div>
            <div><strong>${esc(t('appointments.tel'))}:</strong> ${esc(p?.telephone || '-')}</div>
            <div><strong>${esc(t('appointments.remark'))}:</strong> ${esc(p?.remarks || '-')}</div>
          </div>
        </div>

        <form id="cns-frontdesk-booking-form" class="cns-card" style="margin-bottom:0;">
          <h3 class="cns-card-title"><span>${esc(t('modules.appointments'))} / ${esc(t('appointments.tab1'))}</span></h3>
          <div class="cns-grid-3" style="gap:8px;">
            <div class="cns-field">
              <label>${esc(t('appointments.date'))}</label>
              <input type="date" name="date" value="${esc(state.selectedDate)}" />
            </div>
            <div class="cns-field">
              <label>${esc(t('appointments.time'))}</label>
              <select name="time">
                ${slots.map((s) => `<option value="${s}">${s}</option>`).join('')}
              </select>
            </div>
            <div class="cns-field">
              <label>${esc(t('nav.doctor'))}</label>
              <select name="doctorId">
                ${doctors.map((d) => `<option value="${esc(d.id)}">${esc(d.nameEn)}</option>`).join('')}
              </select>
            </div>
            <div class="cns-field">
              <label>${esc(t('appointments.remark'))}</label>
              <select name="note">
                ${presets.map((pr) => `<option value="${esc(pr.note)}">${esc(pr.note)}</option>`).join('')}
              </select>
            </div>
            <div class="cns-field">
              <label>${esc(t('appointments.duration'))}</label>
              <select name="durationMinutes">
                <option value="0">0 MIN (Default)</option>
                <option value="15" selected>15 MIN</option>
                <option value="30">30 MIN</option>
                <option value="45">45 MIN</option>
                <option value="60">1 HRS</option>
                <option value="120">2 HRS</option>
                <option value="180">3 HRS</option>
                <option value="240">4 HRS</option>
              </select>
            </div>
            ${includeVoucher ? `
              <div class="cns-field">
                <label>${esc(t('appointments.voucherNo'))}</label>
                <input name="voucherNumber" placeholder="VCH-..." />
              </div>` : ''}
          </div>
          <div class="cns-field" style="margin-top:8px;">
            <label>${esc(t('appointments.memo'))}</label>
            <textarea name="memo" rows="2" placeholder="Memo / front-desk instructions"></textarea>
          </div>
        </form>
      </div>`;
  }

  function renderQueueSubTab() {
    const selQ = state.clinicCtx.selectedQueueEntry;
    return `
      ${renderPatientLookupAndBookingHeader({ includeVoucher: true })}
      <div class="cns-card" style="margin-top:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:10px;">
          <div style="display:flex;align-items:center;gap:10px;">
            <label style="font-weight:700;">${esc(t('appointments.completionFilter'))}:</label>
            <select data-action="toggle-queue-completed" style="padding:5px 10px;border-radius:6px;border:1px solid #cbd5e1;">
              <option value="false" ${!state.queueIncludeCompleted ? 'selected' : ''}>${esc(t('appointments.incompletePatients'))}</option>
              <option value="true" ${state.queueIncludeCompleted ? 'selected' : ''}>${esc(t('appointments.completedPatients'))} + All</option>
            </select>
            <span class="cns-pill cns-pill-info">${state.queue.length} ${esc(t('appointments.patientCount'))}</span>
          </div>
        </div>

        <div class="cns-table-wrap">
          <table class="cns-table">
            <thead>
              <tr>
                <th>${esc(t('appointments.queueNo'))}</th>
                <th>${esc(t('appointments.patientCode'))}</th>
                <th>${esc(t('appointments.source'))}</th>
                <th>${esc(t('appointments.name'))}</th>
                <th>${esc(t('nav.doctor'))}</th>
                <th>${esc(t('appointments.remark'))}</th>
                <th>${esc(t('appointments.apptTime'))}</th>
                <th>${esc(t('appointments.arrivalTime'))}</th>
                <th>${esc(t('appointments.voucherNo'))}</th>
                <th>${esc(t('appointments.status'))}</th>
                <th>${esc(t('appointments.estimatedWait'))}</th>
                <th>${esc(t('appointments.tasks'))}</th>
              </tr>
            </thead>
            <tbody>
              ${state.queue.length ? state.queue.map((q) => `
                <tr class="${selQ?.id === q.id ? 'selected' : ''}" data-select-queue="${esc(q.id)}" style="cursor:pointer;">
                  <td><strong>${esc(q.queueDisplay)}</strong></td>
                  <td>${esc(q.patientCode)}</td>
                  <td>${esc(q.source)}</td>
                  <td>${esc(q.patientName)}</td>
                  <td>${esc(q.doctorName || '-')}</td>
                  <td>${esc(q.note || '-')}</td>
                  <td>${q.appointmentTime ? esc(q.appointmentTime.slice(11, 16)) : '-'}</td>
                  <td>${esc((q.arrivedAt || '').slice(11, 16))}</td>
                  <td>${esc(q.voucherNumber || '-')}</td>
                  <td><span class="cns-pill cns-pill-info">${esc(q.status)}</span></td>
                  <td style="font-size:11.5px;">${esc(q.estimatedWaitRange || '—')}</td>
                  <td style="font-size:11.5px;">
                    Bill:${esc(q.billingStatus)} · Rx:${esc(q.dispensingStatus)} · Lab:${esc(q.laboratoryStatus)}
                  </td>
                </tr>`).join('') : `<tr><td colspan="12" style="text-align:center;color:var(--cns-muted);">${esc(t('common.noRecords'))}</td></tr>`}
            </tbody>
          </table>
        </div>

        <!-- 17 Two-Row Front-Desk Action Buttons (CSX Section 3.1 Tab 1) -->
        <div class="cns-action-rows">
          <div class="cns-action-row">
            <button type="button" class="cns-btn" data-action="queue-open-patient" ${!selQ && !state.clinicCtx.selectedPatient ? 'disabled' : ''}>病人資料 <span class="cns-keycap">W</span></button>
            <button type="button" class="cns-btn cns-btn-primary" data-action="queue-checkin">排隊登記 <span class="cns-keycap">Q</span></button>
            <button type="button" class="cns-btn" data-action="queue-call" ${!selQ ? 'disabled' : ''}>叫號 Call</button>
            <button type="button" class="cns-btn" data-action="book-appointment">預約 <span class="cns-keycap">A</span></button>
            <button type="button" class="cns-btn" data-action="recommend-slots">智能時段建議</button>
            <button type="button" class="cns-btn" data-action="queue-edit-memo" ${!selQ ? 'disabled' : ''}>備註 <span class="cns-keycap">R</span></button>
            <button type="button" class="cns-btn cns-btn-primary" data-action="queue-complete" ${!selQ ? 'disabled' : ''}>完成 <span class="cns-keycap">I</span></button>
            <button type="button" class="cns-btn" data-action="queue-duration" ${!selQ ? 'disabled' : ''}>設定需時 <span class="cns-keycap">O</span></button>
            <button type="button" class="cns-btn cns-btn-danger" data-action="queue-cancel" ${!selQ ? 'disabled' : ''}>取消輪候 <span class="cns-keycap">T</span></button>
            <button type="button" class="cns-btn" data-action="queue-save-memo" ${!selQ ? 'disabled' : ''}>儲存備忘 <span class="cns-keycap">S</span></button>
            <button type="button" class="cns-btn" data-action="queue-show-all">顯示所有 <span class="cns-keycap">K</span></button>
          </div>
          <div class="cns-action-row">
            <button type="button" class="cns-btn" data-action="queue-bill" ${!selQ ? 'disabled' : ''}>帳單 <span class="cns-keycap">B</span></button>
            <button type="button" class="cns-btn" data-action="queue-rx" ${!selQ ? 'disabled' : ''}>藥方 <span class="cns-keycap">N</span></button>
            <button type="button" class="cns-btn" data-action="queue-letter" ${!selQ ? 'disabled' : ''}>信件 <span class="cns-keycap">X</span></button>
            <button type="button" class="cns-btn" data-action="queue-lab" ${!selQ ? 'disabled' : ''}>化驗 <span class="cns-keycap">L</span></button>
            <button type="button" class="cns-btn" data-action="queue-health" ${!selQ ? 'disabled' : ''}>健康數據 <span class="cns-keycap">H</span></button>
            <button type="button" class="cns-btn cns-btn-primary" data-action="queue-consult" ${!selQ ? 'disabled' : ''}>診症 <span class="cns-keycap">C</span></button>
            <button type="button" class="cns-btn" data-action="print-page">列印 <span class="cns-keycap">P</span></button>
            <button type="button" class="cns-btn" data-nav="#/">首頁 <span class="cns-keycap">M</span></button>
          </div>
        </div>
      </div>`;
  }

  function renderTodayAppointmentsSubTab() {
    return `
      ${renderPatientLookupAndBookingHeader({ includeVoucher: false })}
      <div class="cns-card" style="margin-top:14px;">
        <h3 class="cns-card-title">
          <span>${esc(t('appointments.tab2'))} (${esc(state.selectedDate)})</span>
          <span class="cns-pill cns-pill-info">${state.appointments.length} ${esc(t('appointments.patientCount'))}</span>
        </h3>
        <div class="cns-table-wrap">
          <table class="cns-table">
            <thead>
              <tr>
                <th>${esc(t('appointments.apptTime'))}</th>
                <th>${esc(t('appointments.patientCode'))}</th>
                <th>${esc(t('appointments.source'))}</th>
                <th>${esc(t('appointments.name'))}</th>
                <th>${esc(t('nav.doctor'))}</th>
                <th>${esc(t('appointments.remark'))}</th>
                <th>${esc(t('appointments.duration'))}</th>
                <th>${esc(t('appointments.status'))}</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${state.appointments.length ? state.appointments.map((a) => `
                <tr>
                  <td><strong>${esc(a.startAt.slice(11, 16))}</strong></td>
                  <td>${esc(a.patientCode)}</td>
                  <td>${esc(a.source)}</td>
                  <td>${esc(a.patientName)}</td>
                  <td>${esc(a.doctorName)}</td>
                  <td>${esc(a.note || '-')}</td>
                  <td>${a.durationMinutes} MIN</td>
                  <td><span class="cns-pill cns-pill-info">${esc(a.status)}</span></td>
                  <td>
                    ${['SCHEDULED', 'CONFIRMED'].includes(a.status) ? `
                      <button type="button" class="cns-btn cns-btn-primary" style="padding:3px 8px;" data-checkin-appt="${esc(a.id)}" data-patient-id="${esc(a.patientId)}">到診排隊 Check-In</button>
                      <button type="button" class="cns-btn cns-btn-danger" style="padding:3px 8px;" data-cancel-appt="${esc(a.id)}">取消</button>
                    ` : '-'}
                  </td>
                </tr>`).join('') : `<tr><td colspan="9" style="text-align:center;">${esc(t('common.noRecords'))}</td></tr>`}
            </tbody>
          </table>
        </div>
        <div class="cns-action-row" style="margin-top:10px;">
          <button type="button" class="cns-btn cns-btn-primary" data-action="book-appointment">新增預約 <span class="cns-keycap">A</span></button>
          <button type="button" class="cns-btn" data-nav="#/">${esc(t('common.home'))} <span class="cns-keycap">M</span></button>
        </div>
      </div>`;
  }

  function renderDailyLogSubTab() {
    // 5-minute interval daily schedule view (09:00 .. 21:00)
    const rows = [];
    const byTime = new Map();
    for (const a of state.appointments) {
      const hhmm = a.startAt.slice(11, 16);
      const list = byTime.get(hhmm) || [];
      list.push(a);
      byTime.set(hhmm, list);
    }
    for (let m = 9 * 60; m <= 21 * 60; m += 5) {
      const hhmm = `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
      const items = byTime.get(hhmm) || [];
      if (!state.modernLogView || items.length > 0 || m % 15 === 0) {
        rows.push({ hhmm, items });
      }
    }

    return `
      <div class="cns-card">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
          <input type="date" value="${esc(state.selectedDate)}" data-action="change-date" style="padding:6px 10px;border:1px solid #cbd5e1;border-radius:6px;" />
          <button type="button" class="cns-btn" data-shift-date="0">${esc(t('appointments.today'))}</button>
          <button type="button" class="cns-btn" data-shift-date="-1">${esc(t('appointments.prevDay'))}</button>
          <button type="button" class="cns-btn" data-shift-date="1">${esc(t('appointments.nextDay'))}</button>
          <label style="display:inline-flex;align-items:center;gap:5px;margin-left:10px;">
            <input type="checkbox" ${state.modernLogView ? 'checked' : ''} data-action="toggle-modern-log" />
            ${esc(t('appointments.useModernView'))}
          </label>
          <span class="cns-pill cns-pill-info">${state.appointments.length} ${esc(t('appointments.patientCount'))}</span>
        </div>
        <div class="cns-table-wrap" style="max-height:540px;overflow-y:auto;">
          <table class="cns-table">
            <thead><tr><th style="width:110px;">${esc(t('appointments.time'))}</th><th>Information</th></tr></thead>
            <tbody>
              ${rows.map((r) => `
                <tr>
                  <td><strong>${r.hhmm}</strong></td>
                  <td>
                    ${r.items.length ? r.items.map((a) => `
                      <span class="cns-pill cns-pill-info" style="margin-right:6px;">
                        ${esc(a.patientCode)} ${esc(a.patientName)} (${esc(a.doctorName)} · ${a.durationMinutes}m · ${esc(a.status)})
                      </span>`).join('') : '<span style="color:#94a3b8;">—</span>'}
                  </td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderWeeklyViewSubTab() {
    const base = new Date(`${state.selectedDate}T00:00:00+08:00`);
    const day = base.getDay() || 7; // 1=Mon..7=Sun
    const monday = new Date(base.getTime() - (day - 1) * 86400000);
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday.getTime() + i * 86400000);
      weekDates.push(d.toISOString().slice(0, 10));
    }
    const weekdays = t('appointments.weekdays');
    const slots = [];
    for (let m = 9 * 60; m <= 20 * 60; m += 30) {
      slots.push(`${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`);
    }

    return `
      ${renderPatientLookupAndBookingHeader({ includeVoucher: false })}
      <div class="cns-card" style="margin-top:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <strong>${esc(t('appointments.tab4'))}: ${weekDates[0]} — ${weekDates[6]}</strong>
          <div style="display:flex;gap:6px;">
            <button type="button" class="cns-btn" data-shift-date="-7">← Prev Week</button>
            <button type="button" class="cns-btn" data-shift-date="0">${esc(t('appointments.today'))}</button>
            <button type="button" class="cns-btn" data-shift-date="7">Next Week →</button>
            <button type="button" class="cns-btn cns-btn-primary" data-action="book-appointment">預約 <span class="cns-keycap">A</span></button>
          </div>
        </div>
        <div class="cns-table-wrap">
          <table class="cns-table">
            <thead>
              <tr>
                <th>${esc(t('appointments.time'))}</th>
                ${weekDates.map((wd, idx) => `<th>${esc(weekdays[idx] || '')} <div style="font-size:11px;font-weight:400;">${wd.slice(5)}</div></th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${slots.map((hhmm) => `
                <tr>
                  <td><strong>${hhmm}</strong></td>
                  ${weekDates.map((wd) => {
                    const hits = state.appointments.filter((a) => a.startAt.startsWith(wd) && a.startAt.slice(11, 16) >= hhmm && a.startAt.slice(11, 16) < hhmm.slice(0, 3) + (hhmm.endsWith('00') ? '30' : '59'));
                    return `<td>${hits.map((h) => `<div class="cns-pill cns-pill-info" style="margin:1px 0;">${esc(h.patientName)} (${esc(h.doctorName)})</div>`).join('')}</td>`;
                  }).join('')}
                </tr>`).join('')}
            </tbody>
          </table>
        </div>
      </div>`;
  }

  function renderSecondaryFrontDeskSubTab(tab) {
    if (tab === '6') {
      return `
        <div class="cns-card">
          <h3 class="cns-card-title"><span>${esc(t('appointments.tab6'))}</span></h3>
          <table class="cns-table">
            <thead><tr><th>姓名</th><th>保險公司</th><th>醫生</th><th>狀況</th><th>有效日期</th><th>Action</th></tr></thead>
            <tbody>
              ${state.frontDesk.preapprovals.map((r) => `
                <tr>
                  <td>${esc(r.patientName)}</td><td>${esc(r.insurerName)}</td><td>${esc(r.doctorName)}</td>
                  <td><span class="cns-pill cns-pill-ok">${esc(r.status)}</span></td><td>${esc(r.validUntil)}</td>
                  <td><button type="button" class="cns-btn cns-btn-danger" data-del-fd="preapproval" data-id="${esc(r.id)}">刪除 (T)</button></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
    if (tab === '7') {
      return `
        <div class="cns-card">
          <h3 class="cns-card-title"><span>${esc(t('appointments.tab7'))}</span></h3>
          <table class="cns-table">
            <thead><tr><th>醫生</th><th>日期</th><th>內容摘要</th><th>Action</th></tr></thead>
            <tbody>
              ${state.frontDesk.voiceMessages.map((r) => `
                <tr>
                  <td>${esc(r.doctorName)}</td><td>${esc((r.recordedAt || '').slice(0, 16).replace('T', ' '))}</td>
                  <td>${esc(r.transcript || '')}</td>
                  <td><button type="button" class="cns-btn cns-btn-danger" data-del-fd="voice" data-id="${esc(r.id)}">刪除 (T)</button></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
    if (tab === '8') {
      return `
        <div class="cns-card">
          <h3 class="cns-card-title"><span>${esc(t('appointments.tab8'))}</span></h3>
          <form id="cns-holiday-form" style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
            <input type="date" name="holidayDate" required value="2026-12-31" style="padding:6px;border:1px solid #cbd5e1;border-radius:6px;" />
            <input name="note" required placeholder="假期備註 Holiday name" style="flex:1;padding:6px;border:1px solid #cbd5e1;border-radius:6px;" />
            <button type="submit" class="cns-btn cns-btn-primary">新增 / 存檔 (S)</button>
            <button type="button" class="cns-btn" data-action="print-page">列印 (P)</button>
          </form>
          <table class="cns-table">
            <thead><tr><th>日期</th><th>備註</th><th>Action</th></tr></thead>
            <tbody>
              ${state.frontDesk.publicHolidays.map((h) => `
                <tr>
                  <td>${esc(h.holidayDate)}</td><td>${esc(h.note)}</td>
                  <td><button type="button" class="cns-btn cns-btn-danger" data-del-fd="holiday" data-id="${esc(h.id)}">刪除 (T)</button></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
    if (tab === '9') {
      return `
        <div class="cns-card">
          <h3 class="cns-card-title"><span>${esc(t('appointments.tab9'))}</span></h3>
          <table class="cns-table">
            <thead><tr><th>日期</th><th>病人資料</th><th>電話</th><th>備註</th><th>狀況</th><th>已聯絡</th></tr></thead>
            <tbody>
              ${state.frontDesk.recalls.map((r) => `
                <tr>
                  <td>${esc(r.recallDate)}</td><td>${esc(r.patientCode)} ${esc(r.patientName)}</td>
                  <td>${esc(r.patientPhone)}</td><td>${esc(r.note || '')}</td>
                  <td>${esc(r.status)}</td><td>${r.contacted ? 'Yes' : 'No'}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
    if (tab === '0') {
      return `
        <div class="cns-card">
          <h3 class="cns-card-title"><span>${esc(t('appointments.tab10'))}</span></h3>
          <table class="cns-table">
            <thead><tr><th>日期</th><th>病人編號</th><th>姓名</th><th>電話</th><th>化驗所</th><th>狀況 / 結果</th></tr></thead>
            <tbody>
              ${state.frontDesk.labOrders.map((l) => `
                <tr>
                  <td>${esc((l.orderedAt || '').slice(0, 10))}</td><td>${esc(l.patientCode)}</td>
                  <td>${esc(l.patientName)}</td><td>${esc(l.patientPhone)}</td>
                  <td>${esc(l.laboratoryName)}</td><td>${esc(l.status)} — ${esc(l.resultSummary || '')}</td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
    return `
      <div class="cns-card">
        <h3 class="cns-card-title"><span>${esc(t('appointments.tab11'))} (${esc(state.selectedDate)})</span></h3>
        <table class="cns-table">
          <thead><tr><th>預約時間</th><th>病人編號</th><th>姓名</th><th>電話</th><th>醫生</th><th>狀況</th></tr></thead>
          <tbody>
            ${state.appointments.map((a) => `
              <tr>
                <td>${esc(a.startAt.slice(11, 16))}</td><td>${esc(a.patientCode)}</td>
                <td>${esc(a.patientName)}</td><td>${esc(a.patientMobile)}</td>
                <td>${esc(a.doctorName)}</td><td>${esc(a.status)}</td>
              </tr>`).join('')}
          </tbody>
        </table>
      </div>`;
  }

  // ==========================================================================
  // MODULE 2: CLINICAL CONSULTATION & VERSIONED EMR (Section 15)
  // ==========================================================================
  function renderConsultationView() {
    const c = state.activeConsultation || state.consultations[0] || null;
    const drugs = state.inventory.items || [];
    const hkcttTerms = (state.adminBundle?.medicalDictionary || []).filter((m) => m.category === 'Diagnosis');

    return `
      <div class="cns-page">
        <div class="cns-card" style="background:var(--cns-navy);color:#fff;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
            <div>
              <strong>${esc(t('modules.consultations'))}:</strong>
              ${c ? `${esc(c.patientCode || '')} ${esc(c.patientName || '')} · Status: ${esc(c.status)} (v${c.version || 0})` : 'Select a queued patient or past consultation below'}
              ${c?.patientAllergies?.length ? `<span class="cns-pill cns-pill-danger" style="margin-left:8px;">Allergy: ${esc(c.patientAllergies.map((a) => a.allergen).join(', '))}</span>` : ''}
            </div>
            <div style="display:flex;gap:8px;">
              ${state.queue.slice(0, 4).map((q) => `
                <button type="button" class="cns-btn" data-start-queue-consult="${esc(q.id)}">Queue #${esc(q.queueDisplay)} ${esc(q.patientName)}</button>
              `).join('')}
            </div>
          </div>
        </div>

        <div class="cns-consult-grid">
          <!-- Left: Worklist & Versioned History -->
          <div class="cns-card">
            <h3 class="cns-card-title"><span>${esc(t('consultation.medicalHistory'))}</span></h3>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${state.consultations.map((item) => `
                <div style="padding:8px;border:1px solid ${c?.id === item.id ? 'var(--cns-primary)' : 'var(--cns-border)'};border-radius:8px;cursor:pointer;" data-select-consult="${esc(item.id)}">
                  <div style="display:flex;justify-content:space-between;">
                    <strong>${esc(item.patientName || item.patientCode)}</strong>
                    <span class="cns-pill cns-pill-info">${esc(item.status)} v${item.version}</span>
                  </div>
                  <div style="font-size:12px;color:var(--cns-muted);">${esc((item.createdAt || '').slice(0, 16).replace('T', ' '))} · ${esc(item.doctorName)}</div>
                </div>
              `).join('')}
            </div>
            ${c?.versions?.length ? `
              <h4 style="margin:14px 0 6px;color:var(--cns-navy);">${esc(t('consultation.versionHistory'))}</h4>
              ${c.versions.map((v) => `
                <div style="font-size:12px;padding:6px;background:#f8fafc;border-radius:6px;margin-bottom:6px;">
                  <strong>Version ${v.versionNumber}</strong> (${esc((v.recordedAt || '').slice(0, 16).replace('T', ' '))})
                  <div style="color:var(--cns-muted);">${esc(v.amendmentReason || '')}</div>
                </div>
              `).join('')}` : ''}
          </div>

          <!-- Center: Clinical Documentation -->
          <form id="cns-consultation-form" class="cns-card">
            <h3 class="cns-card-title">
              <span>Clinical Encounter Documentation</span>
              <span id="cns-autosave-pill" class="cns-pill ${state.autosaveState === 'SAVED' ? 'cns-pill-ok' : (state.autosaveState === 'CONFLICT' || state.autosaveState === 'INTERRUPTED' ? 'cns-pill-danger' : 'cns-pill-warn')}">
                ● ${state.autosaveState === 'SAVED' ? 'Saved' : state.autosaveState === 'SAVING' ? 'Saving…' : state.autosaveState === 'DIRTY' ? 'Not saved' : state.autosaveState === 'CONFLICT' ? 'Version conflict' : 'Connection interrupted'}
              </span>
            </h3>
            ${c ? `
              <div style="display:flex;flex-direction:column;gap:10px;">
                <div class="cns-field">
                  <label>${esc(t('consultation.presentingComplaint'))}</label>
                  <textarea name="presentingComplaint" rows="2">${esc(c.presentingComplaint || '')}</textarea>
                </div>
                <div class="cns-field">
                  <label>History / Progress Notes</label>
                  <textarea name="medicalHistory" rows="2">${esc(c.medicalHistory || '')}</textarea>
                </div>
                <div class="cns-field">
                  <label>${esc(t('consultation.examination'))}</label>
                  <textarea name="examination" rows="2">${esc(c.examination || '')}</textarea>
                </div>
                <div class="cns-field">
                  <label>${esc(t('consultation.assessment'))}</label>
                  <select name="hkcttCode" style="margin-bottom:4px;">
                    <option value="">-- Optional HKCTT Diagnosis Term --</option>
                    ${hkcttTerms.map((term) => `<option value="${esc(term.code)}|${esc(term.term)}">${esc(term.code)} — ${esc(term.term)}</option>`).join('')}
                  </select>
                  <textarea name="assessment" rows="2">${esc(c.assessment || '')}</textarea>
                </div>
                <div class="cns-field">
                  <label>${esc(t('consultation.plan'))}</label>
                  <textarea name="treatmentPlan" rows="2">${esc(c.treatmentPlan || '')}</textarea>
                </div>
                ${c.status !== 'DRAFT' ? `
                  <div class="cns-field">
                    <label>${esc(t('consultation.amendReason'))}</label>
                    <input name="amendReason" placeholder="Enter mandatory clinical amendment reason to append Version ${(c.version || 1) + 1}" />
                  </div>` : ''}
                <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;">
                  ${c.status === 'DRAFT' ? `
                    <button type="button" class="cns-btn" data-action="consult-save-draft">${esc(t('consultation.saveDraft'))}</button>
                    <button type="button" class="cns-btn cns-btn-primary" data-action="consult-finalize">${esc(t('consultation.finalize'))}</button>
                  ` : `
                    <button type="button" class="cns-btn cns-btn-primary" data-action="consult-amend">${esc(t('consultation.amend'))}</button>
                  `}
                  <button type="button" class="cns-btn" data-action="consult-certificate">${esc(t('consultation.documents'))}</button>
                  <button type="button" class="cns-btn" data-nav="#/">${esc(t('common.back'))}</button>
                </div>
              </div>` : '<div style="color:var(--cns-muted);">Choose a queued patient above or an encounter from the left list.</div>'}
          </form>

          <!-- Right: Prescription & Draft Billing -->
          <div class="cns-card">
            <h3 class="cns-card-title"><span>${esc(t('consultation.prescription'))} & ${esc(t('consultation.billing'))}</span></h3>
            <div class="cns-field" style="margin-bottom:8px;">
              <label>Add Medication to Prescription</label>
              <select id="cns-rx-drug-select">
                ${drugs.map((d) => `<option value="${esc(d.id)}|${esc(d.name)}|${d.unitSellingCents}">${esc(d.name)} (Stock: ${d.stockOnHand})</option>`).join('')}
              </select>
              <div style="display:flex;gap:6px;margin-top:4px;">
                <input id="cns-rx-qty" type="number" min="1" value="14" style="width:80px;" />
                <input id="cns-rx-sig" placeholder="1 tab BD x 7d" value="1 tab BD" style="flex:1;" />
                <button type="button" class="cns-btn" data-action="consult-add-rx">+ Rx</button>
              </div>
            </div>
            <div style="font-size:12px;margin-bottom:12px;">
              ${state.rxDraftItems.map((it, idx) => `
                <div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px dashed var(--cns-border);">
                  <span>${esc(it.drugName)} × ${it.quantity} (${esc(it.instructions)})</span>
                  <button type="button" class="cns-btn" style="padding:1px 6px;" data-rm-rx="${idx}">×</button>
                </div>`).join('')}
            </div>

            <div class="cns-field">
              <label>Draft Consultation Charge</label>
              <select id="cns-bill-charge-select">
                ${(state.adminBundle?.chargeItems || [{ name: 'Specialist Consultation 專科診金', feeCents: 120000 }]).map((ci) => `
                  <option value="${esc(ci.name)}|${ci.feeCents}">${esc(ci.name)} (${hkd(ci.feeCents)})</option>
                `).join('')}
              </select>
              <button type="button" class="cns-btn" style="margin-top:4px;" data-action="consult-add-charge">+ Add Charge</button>
            </div>
            <div style="font-size:12px;margin-top:8px;">
              ${state.billDraftItems.map((bi) => `<div>• ${esc(bi.description)} — ${hkd(bi.unitPriceCents * bi.quantity)}</div>`).join('')}
            </div>
          </div>
        </div>
      </div>`;
  }

  // ==========================================================================
  // MODULE 3 (PHARMACY) & MODULE 7 (WAREHOUSE) — SHARED INVENTORY UI
  // ==========================================================================
  function renderInventoryView(domain) {
    const isPharmacy = domain === 'PHARMACY';
    const items = state.inventory.items || [];
    const f = state.inventoryFlags;

    return `
      <div class="cns-page">
        <div class="cns-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <h2 style="margin:0;font-size:18px;color:var(--cns-navy);">${esc(isPharmacy ? t('modules.pharmacy') : t('modules.warehouse'))}</h2>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <input id="cns-inv-keyword" value="${esc(f.keyword)}" placeholder="${esc(t('inventory.itemName'))}" style="padding:6px 10px;border:1px solid #cbd5e1;border-radius:6px;" />
              <label style="display:inline-flex;align-items:center;gap:4px;">
                <input type="checkbox" ${f.includeInactive ? 'checked' : ''} data-action="inv-toggle-inactive" /> ${esc(t('inventory.includeInactive'))}
              </label>
              <button type="button" class="cns-btn cns-btn-primary" data-action="inv-search">${esc(t('common.search'))}</button>
            </div>
          </div>

          <div class="cns-table-wrap">
            <table class="cns-table">
              <thead>
                ${isPharmacy ? `
                  <tr>
                    <th>${esc(t('inventory.drugName'))}</th>
                    <th>${esc(t('inventory.strength'))}</th>
                    <th class="cns-num">${esc(t('inventory.stockOnHand'))}</th>
                    <th class="cns-num">${esc(t('inventory.reorderLevel'))}</th>
                    <th class="cns-num">${esc(t('inventory.unitCost'))}</th>
                    <th class="cns-num">${esc(t('inventory.unitPrice'))}</th>
                    <th class="cns-num">${esc(t('inventory.totalCost'))}</th>
                    <th>DD</th>
                  </tr>` : `
                  <tr>
                    <th>${esc(t('inventory.itemName'))}</th>
                    <th>${esc(t('inventory.unit'))}</th>
                    <th class="cns-num">${esc(t('inventory.stockOnHand'))}</th>
                    <th class="cns-num">${esc(t('inventory.reorderLevel'))}</th>
                    <th class="cns-num">${esc(t('inventory.unitCost'))}</th>
                    <th class="cns-num">${esc(t('inventory.totalPrice'))}</th>
                    <th class="cns-num">${esc(t('inventory.totalCost'))}</th>
                  </tr>`}
              </thead>
              <tbody>
                ${items.map((it) => `
                  <tr>
                    <td>
                      <strong>${esc(it.name)}</strong>
                      <div style="font-size:11px;color:var(--cns-muted);">${esc(it.code)} · ${it.batches?.length || 0} batch(es)</div>
                    </td>
                    <td>${esc(isPharmacy ? (it.drugDetails?.strength || it.unit) : it.unit)}</td>
                    <td class="cns-num">
                      <span class="cns-pill ${it.status === 'NORMAL' ? 'cns-pill-ok' : (it.stockOnHand <= 0 ? 'cns-pill-danger' : 'cns-pill-warn')}">
                        ${it.stockOnHand}
                      </span>
                    </td>
                    <td class="cns-num">${it.reorderLevel}</td>
                    <td class="cns-num">${hkd(it.unitCostCents)}</td>
                    <td class="cns-num">${hkd(isPharmacy ? it.unitSellingCents : it.totalSellingCents)}</td>
                    <td class="cns-num"><strong>${hkd(it.totalCostCents)}</strong></td>
                    ${isPharmacy ? `<td>${it.drugDetails?.dangerousDrug ? '<span class="cns-pill cns-pill-danger">DD</span>' : '—'}</td>` : ''}
                  </tr>`).join('')}
                <tr style="background:#eef4f8;font-weight:700;">
                  <td colspan="6">Total</td>
                  <td class="cns-num">${hkd(state.inventory.grandTotalCostCents)}</td>
                  ${isPharmacy ? '<td></td>' : ''}
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 14 Two-Row Inventory Action Buttons (CSX Sections 3.3 & 3.7) -->
          <div class="cns-action-rows">
            <div class="cns-action-row">
              <button type="button" class="cns-btn cns-btn-primary" data-action="inv-new" data-domain="${domain}">新增 <span class="cns-keycap">N</span></button>
              <button type="button" class="cns-btn" data-action="inv-show-all">顯示所有 <span class="cns-keycap">A</span></button>
              <button type="button" class="cns-btn" data-action="inv-history-in" data-domain="${domain}">${esc(t('inventory.stockInHistory'))} <span class="cns-keycap">H</span></button>
              <button type="button" class="cns-btn" data-action="inv-label">貨品標籤 <span class="cns-keycap">B</span></button>
              <button type="button" class="cns-btn" data-action="inv-export">匯出 <span class="cns-keycap">X</span></button>
            </div>
            <div class="cns-action-row">
              <button type="button" class="cns-btn cns-btn-primary" data-action="inv-stock-in" data-domain="${domain}">${esc(t('inventory.stockIn'))} <span class="cns-keycap">I</span></button>
              <button type="button" class="cns-btn" data-action="inv-stock-out" data-domain="${domain}">${esc(t('inventory.stockOut'))} <span class="cns-keycap">O</span></button>
              ${isPharmacy
                ? `<button type="button" class="cns-btn" data-action="inv-dd-register">${esc(t('inventory.ddRegister'))} <span class="cns-keycap">W</span></button>
              <button type="button" class="cns-btn" data-action="inv-forecast">預測補貨及對帳 Forecast</button>`
                : `<button type="button" class="cns-btn" data-action="inv-reorder-toggle">${esc(t('inventory.reorderFilter'))} <span class="cns-keycap">W</span></button>`}
              <button type="button" class="cns-btn" data-action="inv-history-out" data-domain="${domain}">${esc(t('inventory.stockOutHistory'))} <span class="cns-keycap">S</span></button>
              <button type="button" class="cns-btn" data-action="print-page">列印 <span class="cns-keycap">P</span></button>
              <button type="button" class="cns-btn" data-nav="#/">首頁 <span class="cns-keycap">M</span></button>
            </div>
          </div>
        </div>
      </div>`;
  }

  // ==========================================================================
  // MODULE 4: REPORTS (All 9 Tabs & 25-Report Engine)
  // ==========================================================================
  function renderReportsView() {
    const tab = state.route.tab || '1';
    const tabs = [
      { k: '1', label: t('reports.tab1'), hash: '#/Report/ClinicDayReport' },
      { k: '2', label: t('reports.tab2'), hash: '#/Report/ClinicMonthReport' },
      { k: '3', label: t('reports.tab3'), hash: '#/Report/ClinicTimeReport' },
      { k: '4', label: t('reports.tab4'), hash: '#/Report/DoctorDayReport' },
      { k: '5', label: t('reports.tab5'), hash: '#/Report/DoctorMonthReport' },
      { k: '6', label: t('reports.tab6'), hash: '#/Report/DoctorTimeReport' },
      { k: '7', label: t('reports.tab7'), hash: '#/Report/ManagementReport' },
      { k: '8', label: t('reports.tab8'), hash: '#/Report/AuditTrailReport' },
      { k: '9', label: t('reports.tab9'), hash: '#/Report/PosReport' }
    ];

    let body = '';
    if (tab === '8') {
      body = `
        <div class="cns-card">
          <h3 class="cns-card-title"><span>${esc(t('reports.tab8'))}</span></h3>
          <div class="cns-table-wrap">
            <table class="cns-table">
              <thead><tr><th>日期 / 時間</th><th>診所</th><th>使用者</th><th>審查項目</th><th>結果</th><th>詳情</th></tr></thead>
              <tbody>
                ${state.auditLogs.map((log) => `
                  <tr>
                    <td>${esc(log.occurredAt.slice(0, 19).replace('T', ' '))}</td>
                    <td>${esc(log.clinicId ? (state.clinicCtx.availableClinics.find((c) => c.id === log.clinicId)?.code || log.clinicId) : 'ORG')}</td>
                    <td><strong>${esc(log.actorUsername || log.actorId)}</strong></td>
                    <td><code>${esc(log.action)}</code></td>
                    <td><span class="cns-pill ${log.result === 'SUCCESS' ? 'cns-pill-ok' : 'cns-pill-danger'}">${esc(log.result)}</span></td>
                    <td>${esc(log.reason || (log.changedFields?.length ? 'Fields: ' + log.changedFields.join(', ') : '-'))}</td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>
          <div class="cns-action-row" style="margin-top:10px;">
            <button type="button" class="cns-btn" data-action="print-page">${esc(t('reports.print'))} <span class="cns-keycap">P</span></button>
            <button type="button" class="cns-btn" data-nav="#/">${esc(t('common.home'))} <span class="cns-keycap">M</span></button>
          </div>
        </div>`;
    } else {
      const repButtons = tab === '7'
        ? [
            { key: 'clinic-income', label: '診所收入', hk: 'C' },
            { key: 'doctor-income', label: '醫生收入', hk: 'D' },
            { key: 'income-summary', label: '收入摘要', hk: 'S' }
          ]
        : (tab === '9' ? [] : state.reportCatalog.map((r) => ({
            key: r.key,
            label: state.locale === 'en' ? r.nameEn : (state.locale === 'zh-Hans' ? r.nameZhHans : r.nameZh),
            hk: r.displayHotkey || r.hotkey
          })));

      const res = state.reportResult;
      body = `
        <div class="cns-card">
          ${repButtons.length ? `
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">
              ${repButtons.map((b) => `
                <button type="button" class="cns-btn ${state.selectedReportKey === b.key ? 'cns-btn-primary' : ''}" data-select-report="${esc(b.key)}">
                  ${esc(b.label)} <span class="cns-keycap">${esc(b.hk)}</span>
                </button>`).join('')}
            </div>` : ''}
          ${res ? `
            <h3 class="cns-card-title">
              <span>${esc(res.report?.code || '')} — ${esc(state.locale === 'en' ? res.report?.nameEn : res.report?.nameZh)} (${esc(res.fromDate)} → ${esc(res.toDate)})</span>
              <span class="cns-pill cns-pill-info">${esc(res.freshnessLabel || '')}</span>
            </h3>
            <div class="cns-table-wrap">
              <table class="cns-table">
                <thead><tr>${(res.columns || []).map((col) => `<th>${esc(col)}</th>`).join('')}</tr></thead>
                <tbody>
                  ${(res.rows || []).length
                    ? res.rows.map((r) => `<tr>${r.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`).join('')
                    : `<tr><td colspan="${Math.max(1, res.columns?.length || 1)}" style="text-align:center;">${esc(t('common.noRecords'))}</td></tr>`}
                </tbody>
              </table>
            </div>` : ''}
          <div class="cns-action-row" style="margin-top:12px;">
            ${tab !== '9' ? `
              <button type="button" class="cns-btn cns-btn-primary" data-action="report-export">${esc(t('reports.exportCsv'))} <span class="cns-keycap">K</span></button>
              <button type="button" class="cns-btn" data-action="print-page">${esc(t('reports.print'))} <span class="cns-keycap">P</span></button>
            ` : ''}
            <button type="button" class="cns-btn" data-nav="#/">${esc(t('common.home'))} <span class="cns-keycap">M</span></button>
          </div>
        </div>`;
    }

    return `
      <div class="cns-page">
        <nav class="cns-tabs">
          ${tabs.map((tb) => `
            <button type="button" class="cns-tab ${tab === tb.k ? 'active' : ''}" data-nav="${esc(tb.hash)}">
              <span class="cns-keycap">${esc(tb.k)}</span> ${esc(tb.label)}
            </button>`).join('')}
        </nav>
        ${body}
      </div>`;
  }

  // ==========================================================================
  // MODULE 5: PATIENTS DIRECTORY & 5-SECTION REGISTRATION FORM
  // ==========================================================================
  function renderPatientDirectoryView() {
    const dir = state.patientDirectory;
    const doctors = state.clinicCtx.availableDoctors || [];
    return `
      <div class="cns-page">
        <div class="cns-card">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <h2 style="margin:0;font-size:18px;color:var(--cns-navy);">${esc(t('modules.patients'))}</h2>
              <div style="font-size:12.5px;color:var(--cns-muted);">
                ${esc(t('patients.totalPatients'))}: <strong>${dir.totalDirectoryPatients}</strong> ·
                ${esc(t('patients.lastPatientCode'))}: <strong>${esc(dir.lastPatientCode)}</strong>
              </div>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="cns-btn" data-action="toggle-adv-search">${esc(t('patients.advancedSearch'))}</button>
              <button type="button" class="cns-btn cns-btn-primary" data-nav="#/patient/index/addpatient">${esc(t('patients.newPatient'))} <span class="cns-keycap">N</span></button>
            </div>
          </div>

          <form id="cns-dir-search-form" style="margin-bottom:12px;">
            <div style="display:flex;gap:8px;">
              <input name="keyword" style="flex:1;padding:7px 10px;border:1px solid #cbd5e1;border-radius:6px;" placeholder="${esc(t('appointments.searchPlaceholder'))}" />
              <button type="submit" class="cns-btn cns-btn-primary">${esc(t('patients.search'))}</button>
            </div>
            ${state.showAdvancedPatientSearch ? `
              <div class="cns-grid-4" style="margin-top:10px;padding:10px;background:#f8fafc;border-radius:8px;">
                <div class="cns-field"><label>${esc(t('patients.docType'))}</label><select name="documentType"><option value="">ALL</option><option value="HKID">HKID</option><option value="PASSPORT">PASSPORT</option></select></div>
                <div class="cns-field"><label>${esc(t('appointments.docNumber'))}</label><input name="documentNumber" /></div>
                <div class="cns-field"><label>${esc(t('appointments.otherDocNumber'))}</label><input name="otherDocumentNumber" /></div>
                <div class="cns-field"><label>${esc(t('patients.primaryDoctor'))}</label><select name="primaryDoctorId"><option value="">ALL</option>${doctors.map((d) => `<option value="${esc(d.id)}">${esc(d.nameEn)}</option>`).join('')}</select></div>
                <div class="cns-field"><label>${esc(t('patients.insurer'))}</label><input name="insurerName" /></div>
                <div class="cns-field"><label>${esc(t('patients.policyNo'))}</label><input name="policyNumber" /></div>
                <div class="cns-field"><label>${esc(t('appointments.dob'))}</label><input type="date" name="dateOfBirth" /></div>
                <div class="cns-field"><label>${esc(t('patients.referrerCategory'))}</label><input name="referrerCategory" /></div>
                <div class="cns-field"><label>${esc(t('patients.referrer'))}</label><input name="referrerName" /></div>
                <div class="cns-field"><label>${esc(t('appointments.mobile'))}</label><input name="mobile" /></div>
                <div class="cns-field"><label>${esc(t('appointments.tel'))}</label><input name="telephone" /></div>
              </div>` : ''}
          </form>

          <div class="cns-table-wrap">
            <table class="cns-table">
              <thead>
                <tr>
                  <th>${esc(t('appointments.patientCode'))}</th>
                  <th>${esc(t('patients.englishName'))}</th>
                  <th>${esc(t('patients.chineseName'))}</th>
                  <th>${esc(t('appointments.mobile'))}</th>
                  <th>${esc(t('patients.gender'))}</th>
                  <th>${esc(t('patients.age'))}</th>
                  <th>${esc(t('patients.registeredAt'))}</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${dir.items.map((p) => `
                  <tr>
                    <td><strong>${esc(p.patientCode)}</strong></td>
                    <td>${esc(p.englishName)}</td>
                    <td>${esc(p.chineseName)}</td>
                    <td>${esc(p.mobile)}</td>
                    <td>${esc(p.gender)}</td>
                    <td>${calcAge(p.dateOfBirth)}</td>
                    <td>${esc((p.createdAt || '').slice(0, 10))}</td>
                    <td><button type="button" class="cns-btn" data-nav="#/patient/index/addpatient?patientId=${esc(p.id)}">${esc(t('common.edit'))}</button></td>
                  </tr>`).join('')}
              </tbody>
            </table>
          </div>

          <div class="cns-action-row" style="margin-top:12px;">
            <button type="button" class="cns-btn cns-btn-primary" data-nav="#/patient/index/addpatient">${esc(t('patients.newPatient'))} <span class="cns-keycap">N</span></button>
            <button type="button" class="cns-btn" data-action="patients-export">${esc(t('common.export'))} <span class="cns-keycap">X</span></button>
            <button type="button" class="cns-btn" data-nav="#/">${esc(t('common.home'))} <span class="cns-keycap">M</span></button>
          </div>
        </div>
      </div>`;
  }

  function renderPatientFormView() {
    return `<div class="cns-page">${renderPatientFormBody(false)}</div>`;
  }

  function renderPatientFormBody(embeddedInAppointments) {
    const p = state.editingPatient || createBlankPatientForm(state.clinicCtx.activeClinicId);
    const doctors = state.clinicCtx.availableDoctors || [];
    const resAddr = (p.addresses || []).find((a) => a.addressType === 'RESIDENTIAL') || {};
    const offAddr = (p.addresses || []).find((a) => a.addressType === 'OFFICE') || {};
    const em = (p.emergencyContacts || [])[0] || {};
    const ins = (p.insurances || [])[0] || {};

    return `
      <form id="cns-patient-master-form" class="cns-card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-bottom:10px;">
          <h2 style="margin:0;font-size:17px;color:var(--cns-navy);">
            ${p.id ? `${esc(t('common.edit'))}: ${esc(p.patientCode)}` : esc(t('patients.newPatient'))}
          </h2>
          <div style="font-size:12px;color:var(--cns-muted);">
            ${esc(t('patients.totalPatients'))}: <strong>${state.patientDirectory.totalDirectoryPatients}</strong> ·
            ${esc(t('patients.lastPatientCode'))}: <strong>${esc(state.patientDirectory.lastPatientCode)}</strong> ·
            Version: <strong>${p.version || 1}</strong>
          </div>
        </div>

        <h3 class="cns-card-title">${esc(t('patients.sectionBasic'))}</h3>
        <div class="cns-grid-4" style="margin-bottom:14px;">
          <div class="cns-field"><label>${esc(t('appointments.patientCode'))}*</label><input name="patientCode" value="${esc(p.patientCode || '')}" placeholder="Auto: CNS-0000000X" readonly /></div>
          <div class="cns-field"><label>${esc(t('patients.englishName'))}*</label><input name="englishName" value="${esc(p.englishName || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.chineseName'))}</label><input name="chineseName" value="${esc(p.chineseName || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.salutation'))}</label><select name="salutation"><option value="Mr" ${p.salutation === 'Mr' ? 'selected' : ''}>Mr</option><option value="Ms" ${p.salutation === 'Ms' ? 'selected' : ''}>Ms</option><option value="Mrs" ${p.salutation === 'Mrs' ? 'selected' : ''}>Mrs</option></select></div>
          <div class="cns-field"><label>${esc(t('patients.gender'))}</label><select name="gender"><option value="FEMALE" ${p.gender === 'FEMALE' ? 'selected' : ''}>${esc(t('patients.genderFemale'))}</option><option value="MALE" ${p.gender === 'MALE' ? 'selected' : ''}>${esc(t('patients.genderMale'))}</option><option value="UNKNOWN" ${p.gender === 'UNKNOWN' ? 'selected' : ''}>${esc(t('patients.genderUnknown'))}</option></select></div>
          <div class="cns-field"><label>${esc(t('appointments.dob'))}</label><input type="date" name="dateOfBirth" value="${esc(p.dateOfBirth || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.docType'))}</label><select name="documentType"><option value="HKID" ${p.documentType === 'HKID' ? 'selected' : ''}>HKID</option><option value="PASSPORT" ${p.documentType === 'PASSPORT' ? 'selected' : ''}>PASSPORT</option><option value="OTHER">OTHER</option></select></div>
          <div class="cns-field"><label>${esc(t('appointments.docNumber'))}</label><input name="documentNumber" value="${esc(p.documentNumber || '')}" /></div>
          <div class="cns-field"><label>${esc(t('appointments.otherDocNumber'))}</label><input name="otherDocumentNumber" value="${esc(p.otherDocumentNumber || '')}" /></div>
          <div class="cns-field"><label>${esc(t('appointments.mobile'))}</label><input name="mobile" value="${esc(p.mobile || '')}" /></div>
          <div class="cns-field"><label>${esc(t('appointments.tel'))}</label><input name="telephone" value="${esc(p.telephone || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.email'))}</label><input name="email" value="${esc(p.email || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.occupation'))}</label><input name="occupation" value="${esc(p.occupation || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.category'))}</label><input name="category" value="${esc(p.category || 'Private')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.bloodType'))}</label><input name="bloodType" value="${esc(p.bloodType || '')}" /></div>
          <div class="cns-field"><label>${esc(t('appointments.ehrssId'))}</label><input name="ehrssId" value="${esc(p.ehrssId || '')}" /></div>
        </div>

        <h3 class="cns-card-title">${esc(t('patients.sectionOther'))}</h3>
        <div class="cns-grid-3" style="margin-bottom:14px;">
          <div class="cns-field"><label>${esc(t('patients.residentialAddress'))}</label><input name="resAddress" value="${esc(resAddr.fullAddress || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.officeAddress'))}</label><input name="offAddress" value="${esc(offAddr.fullAddress || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.primaryDoctor'))}</label><select name="primaryDoctorId">${doctors.map((d) => `<option value="${esc(d.id)}" ${p.primaryDoctorId === d.id ? 'selected' : ''}>${esc(d.nameEn)}</option>`).join('')}</select></div>
          <div class="cns-field"><label>${esc(t('patients.referrerCategory'))}</label><input name="referrerCategory" value="${esc(p.referrerCategory || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.referrer'))}</label><input name="referrerName" value="${esc(p.referrerName || '')}" /></div>
          <div class="cns-field"><label>${esc(t('appointments.remark'))}</label><input name="remarks" value="${esc(p.remarks || '')}" /></div>
        </div>

        <h3 class="cns-card-title">${esc(t('patients.sectionEmergency'))}</h3>
        <div class="cns-grid-3" style="margin-bottom:14px;">
          <div class="cns-field"><label>${esc(t('appointments.name'))}</label><input name="emName" value="${esc(em.name || '')}" /></div>
          <div class="cns-field"><label>${esc(t('appointments.mobile'))}</label><input name="emMobile" value="${esc(em.mobile || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.relationship'))}</label><input name="emRelation" value="${esc(em.relationship || '')}" /></div>
        </div>

        <h3 class="cns-card-title">${esc(t('patients.sectionConsent'))}</h3>
        <label style="display:inline-flex;align-items:center;gap:6px;margin-bottom:14px;">
          <input type="checkbox" name="marketingConsent" ${p.marketingConsent ? 'checked' : ''} /> ${esc(t('patients.acceptMarketing'))}
        </label>

        <h3 class="cns-card-title">${esc(t('patients.sectionInsurance'))}</h3>
        <div class="cns-grid-4" style="margin-bottom:14px;">
          <div class="cns-field"><label>${esc(t('patients.insurer'))}</label><input name="insurerName" value="${esc(ins.insurerName || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.policyNo'))}</label><input name="policyNumber" value="${esc(ins.policyNumber || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.memberNo'))}</label><input name="memberNumber" value="${esc(ins.memberNumber || '')}" /></div>
          <div class="cns-field"><label>${esc(t('patients.insuranceRemark'))}</label><input name="insRemarks" value="${esc(ins.remarks || '')}" /></div>
        </div>

        <!-- 13 Patient Form Action Buttons (CSX Section 3.5) -->
        <div class="cns-action-row">
          <button type="button" class="cns-btn" data-action="patient-reset-new">新增 <span class="cns-keycap">N</span></button>
          <button type="submit" class="cns-btn cns-btn-primary">存檔 <span class="cns-keycap">S</span></button>
          <button type="button" class="cns-btn" data-nav="#/PatientInformation?fromFirst=true">尋找 <span class="cns-keycap">H</span></button>
          <button type="button" class="cns-btn" data-action="patient-mailing-label" ${!p.id ? 'disabled' : ''}>郵遞標籤 <span class="cns-keycap">M</span></button>
          <button type="button" class="cns-btn" data-action="print-page">英文列印 <span class="cns-keycap">G</span></button>
          <button type="button" class="cns-btn" data-action="print-page">中文列印 <span class="cns-keycap">P</span></button>
          <button type="button" class="cns-btn" data-action="patient-call-log" ${!p.id ? 'disabled' : ''}>通話記錄 <span class="cns-keycap">K</span></button>
          <button type="button" class="cns-btn" data-action="patient-add-recall" ${!p.id ? 'disabled' : ''}>召回 <span class="cns-keycap">R</span></button>
          <button type="button" class="cns-btn" data-action="patient-record-label" ${!p.id ? 'disabled' : ''}>病歷咭標籤 <span class="cns-keycap">X</span></button>
          <button type="button" class="cns-btn" data-nav="${embeddedInAppointments ? '#/' : '#/PatientInformation?fromFirst=true'}">${esc(t('common.back'))} <span class="cns-keycap">C</span></button>
        </div>
      </form>`;
  }

  // ==========================================================================
  // MODULE 6: EXPENSES (X) & ACCOUNTS PAYABLE (U)
  // ==========================================================================
  function renderExpensesView() {
    const isPayable = state.route.tab === 'U';
    const payees = state.expensesData.payees || [];
    const cats = state.expensesData.categories || [];
    const methods = state.expensesData.paymentMethods || ['Bank Transfer 銀行轉帳', 'Cheque 支票'];

    return `
      <div class="cns-page">
        <nav class="cns-tabs">
          <button type="button" class="cns-tab ${!isPayable ? 'active' : ''}" data-nav="#/Expenses/ExpensesPanel"><span class="cns-keycap">X</span> ${esc(t('expenses.expensesTab'))}</button>
          <button type="button" class="cns-tab ${isPayable ? 'active' : ''}" data-nav="#/Expenses/AccountPayable"><span class="cns-keycap">U</span> ${esc(t('expenses.payableTab'))}</button>
        </nav>

        <div class="cns-card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <strong>${isPayable ? esc(t('expenses.payableTab')) : esc(t('expenses.expensesTab'))}</strong>
            <span>Total: <strong>${hkd(isPayable ? state.payablesData.totalOutstandingCents : state.expensesData.totalCents)}</strong></span>
          </div>
          <div class="cns-table-wrap">
            ${!isPayable ? `
              <table class="cns-table">
                <thead><tr><th>日期</th><th>收款人</th><th>種類</th><th class="cns-num">數值</th><th>備註</th><th>Action</th></tr></thead>
                <tbody>
                  ${(state.expensesData.items || []).map((e) => `
                    <tr>
                      <td>${esc(e.expenseDate)}</td><td>${esc(e.payeeName)}</td><td>${esc(e.categoryName)}</td>
                      <td class="cns-num"><strong>${hkd(e.amountCents)}</strong></td><td>${esc(e.remarks || '')}</td>
                      <td><button type="button" class="cns-btn cns-btn-danger" data-del-expense="${esc(e.id)}">刪除 (T)</button></td>
                    </tr>`).join('')}
                </tbody>
              </table>` : `
              <table class="cns-table">
                <thead><tr><th>輸入日期</th><th>收款人</th><th class="cns-num">金額</th><th>狀況</th><th>成交日期</th><th>Action</th></tr></thead>
                <tbody>
                  ${(state.payablesData.items || []).map((ap) => `
                    <tr>
                      <td>${esc(ap.entryDate)}</td><td>${esc(ap.payeeName)}</td>
                      <td class="cns-num"><strong>${hkd(ap.amountCents)}</strong></td>
                      <td><span class="cns-pill ${ap.settled ? 'cns-pill-ok' : 'cns-pill-warn'}">${ap.settled ? '已成交' : '未成交'}</span></td>
                      <td>${esc(ap.settledDate || '-')}</td>
                      <td>${!ap.settled ? `<button type="button" class="cns-btn cns-btn-primary" data-settle-ap="${esc(ap.id)}">結算 Settle</button>` : '✓'}</td>
                    </tr>`).join('')}
                </tbody>
              </table>`}
          </div>
        </div>

        <form id="cns-expense-entry-form" data-payable="${isPayable}" class="cns-card">
          <h3 class="cns-card-title"><span>New ${isPayable ? 'Accounts Payable' : 'Expense'} Entry</span></h3>
          <div class="cns-grid-4">
            <div class="cns-field"><label>${esc(t('appointments.date'))}</label><input type="date" name="date" value="${todayStr()}" required /></div>
            <div class="cns-field"><label>${esc(t('expenses.payee'))}</label><input name="payeeName" list="cns-payees" required placeholder="Supplier / Payee" /><datalist id="cns-payees">${payees.map((p) => `<option value="${esc(p.name)}"></option>`).join('')}</datalist></div>
            <div class="cns-field"><label>${esc(t('expenses.category'))}</label><input name="categoryName" list="cns-expcats" required value="${esc(cats[0]?.name || 'Utilities 水電雜費')}" /><datalist id="cns-expcats">${cats.map((c) => `<option value="${esc(c.name)}"></option>`).join('')}</datalist></div>
            <div class="cns-field"><label>${esc(t('expenses.paymentMethod'))}</label><select name="paymentMethod">${methods.map((m) => `<option value="${esc(m)}">${esc(m)}</option>`).join('')}</select></div>
            <div class="cns-field"><label>${esc(t('expenses.amount'))} (HKD)</label><input name="amountHkd" type="number" step="0.01" min="0.01" required placeholder="100.00" /></div>
            <div class="cns-field" style="grid-column: span 3;"><label>${esc(t('appointments.remark'))}</label><input name="remarks" placeholder="Invoice / voucher reference" /></div>
          </div>
          <div class="cns-action-row" style="margin-top:10px;">
            <button type="submit" class="cns-btn cns-btn-primary">存檔 <span class="cns-keycap">S</span></button>
            <button type="button" class="cns-btn" data-action="print-page">列印 <span class="cns-keycap">P</span></button>
            <button type="button" class="cns-btn" data-nav="#/">首頁 <span class="cns-keycap">M</span></button>
          </div>
        </form>
      </div>`;
  }

  // ==========================================================================
  // MODULE 8: ADMINISTRATION (All 14 Leaf Pages)
  // ==========================================================================
  function renderSettingsView() {
    const page = state.route.page || 'clinic';
    const b = state.adminBundle || {};
    const navItems = [
      { key: 'clinic', label: t('settings.clinicInfo'), hash: '#/ManagementSettings/ClinicInformation' },
      { key: 'doctor', label: t('settings.doctorInfo'), hash: '#/ManagementSettings/DoctorInformation' },
      { key: 'userManagement', label: t('settings.userManagement'), hash: '#/ManagementSettings/UserInformation/UserManagement' },
      { key: 'roleManagement', label: t('settings.roleManagement'), hash: '#/ManagementSettings/UserInformation/RoleManagement' },
      { key: 'printers', label: t('settings.printers'), hash: '#/ManagementSettings/PrinterTemplate' },
      { key: 'chargeAccounts', label: t('settings.chargeAccounts'), hash: '#/ManagementSettings/ChargeAccount' },
      { key: 'chargeItems', label: t('settings.chargeItems'), hash: '#/ManagementSettings/ChargeProject' },
      { key: 'appointmentNotes', label: t('settings.appointmentNotes'), hash: '#/ManagementSettings/AppointmentNotes' },
      { key: 'laboratoryCatalog', label: t('settings.laboratoryCatalog'), hash: '#/ManagementSettings/analysis' },
      { key: 'doctorThesaurus', label: t('settings.doctorThesaurus'), hash: '#/ManagementSettings/DoctorMedicalThesaurus' },
      { key: 'addressBook', label: t('settings.addressBook'), hash: '#/ManagementSettings/AddressBook' },
      { key: 'medicalThesaurus', label: t('settings.medicalThesaurus'), hash: '#/ManagementSettings/MedicalThesaurus' },
      { key: 'fileTemplates', label: t('settings.fileTemplates'), hash: '#/ManagementSettings/FileTemplate' },
      { key: 'programSettings', label: t('settings.programSettings'), hash: '#/ManagementSettings/ProgramSettings' },
      { key: 'operationalIntegrity', label: t('settings.operationalIntegrity'), hash: '#/ManagementSettings/OperationalIntegrity' }
    ];

    let content = '';
    if (page === 'clinic') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.clinicInfo'))}</span></h3>
        <table class="cns-table">
          <thead><tr><th>診所代號</th><th>類型</th><th>名稱</th><th>電話</th><th>開始/結束</th><th>時段</th><th>Heals / Blockchain</th><th>狀態</th></tr></thead>
          <tbody>
            ${(b.clinics || []).map((c) => `
              <tr>
                <td><strong>${esc(c.code)}</strong></td><td>${c.clinicType === 'CHINESE' ? '中醫' : '西醫'}</td>
                <td>${esc(c.nameZh || c.nameEn)}</td><td>${esc(c.phone || '')}</td>
                <td>${esc(c.openTime)}–${esc(c.closeTime)}</td><td>${c.slotMinutes} MIN</td>
                <td>${esc(c.healsClinicId || '-')} / ${esc(c.blockchainId || '-')}</td>
                <td><span class="cns-pill cns-pill-ok">${c.active ? '活躍' : '停用'}</span></td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    } else if (page === 'doctor') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.doctorInfo'))}</span></h3>
        <table class="cns-table">
          <thead><tr><th>醫生代號</th><th>英文名稱</th><th>中文名稱</th><th>專科</th><th>電話</th><th>列印職稱</th><th>狀態</th></tr></thead>
          <tbody>
            ${(b.doctors || []).map((d) => `
              <tr>
                <td><code>${esc(d.code)}</code></td><td><strong>${esc(d.nameEn)}</strong></td><td>${esc(d.nameZh || '')}</td>
                <td>${esc(d.specialtyZh || d.specialtyEn || '')}</td><td>${esc(d.phone || '')}</td>
                <td>${esc(d.printTitle)}</td><td><span class="cns-pill cns-pill-ok">${d.active ? esc(t('common.active')) : esc(t('common.inactive'))}</span></td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    } else if (page === 'userManagement') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.userManagement'))} (RBAC, MFA/TOTP & Data Privacy Locks)</span></h3>
        <table class="cns-table">
          <thead><tr><th>使用者</th><th>角色模板</th><th>MFA / TOTP</th><th>限制醫療記錄</th><th>限制病人資料</th></tr></thead>
          <tbody>
            ${(b.users || []).map((u) => `
              <tr>
                <td><strong>${esc(u.username)}</strong> (${esc(u.displayName)})</td>
                <td>${esc((u.roles || []).join(', '))}</td>
                <td>${u.mfaEnabled ? '<span class="cns-pill cns-pill-ok">MFA + TOTP</span>' : 'Password'}</td>
                <td>${u.restrictMedicalRecords ? '<span class="cns-pill cns-pill-warn">Locked</span>' : 'Permitted'}</td>
                <td>${u.restrictPatientData ? '<span class="cns-pill cns-pill-warn">Locked</span>' : 'Permitted'}</td>
              </tr>`).join('')}
          </tbody>
        </table>
        ${hasPerm('settings.users.manage') ? `
          <form id="cns-admin-user-form" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--cns-border);">
            <strong>Create Staff User Account</strong>
            <div class="cns-grid-4" style="margin-top:8px;">
              <div class="cns-field"><label>Username*</label><input name="username" required /></div>
              <div class="cns-field"><label>Password*</label><input name="password" type="password" required minlength="8" /></div>
              <div class="cns-field"><label>Role*</label><select name="role">${(b.roles || []).map((r) => `<option value="${esc(r.name)}">${esc(r.name)}</option>`).join('')}</select></div>
              <div class="cns-field"><label>Options</label>
                <label><input type="checkbox" name="mfaEnabled" /> 啟用多重驗證 (MFA/TOTP)</label>
                <label><input type="checkbox" name="restrictMedicalRecords" checked /> 限制讀取醫療記錄</label>
              </div>
            </div>
            <button type="submit" class="cns-btn cns-btn-primary" style="margin-top:8px;">新增並存檔 (S)</button>
          </form>` : '<p style="color:var(--cns-muted);margin-top:10px;">User management requires settings.users.manage permission.</p>'}`;
    } else if (page === 'roleManagement') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.roleManagement'))}</span></h3>
        ${(b.roles || []).map((r) => `
          <div style="padding:10px;border:1px solid var(--cns-border);border-radius:8px;margin-bottom:8px;">
            <strong>${esc(r.name)}</strong> (${r.permissions.length} permissions)
            <div style="font-size:11.5px;color:var(--cns-muted);margin-top:4px;">${esc(r.permissions.join(', '))}</div>
          </div>`).join('')}`;
    } else if (page === 'printers') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.printers'))} (9 Document & Label Presets)</span></h3>
        <table class="cns-table">
          <thead><tr><th>預設類型</th><th>印表機</th><th>裝置</th><th>紙張大小</th><th>邊界 (L/R/T/B mm)</th></tr></thead>
          <tbody>
            ${(b.printerTemplates || []).map((p) => `
              <tr><td><strong>${esc(p.presetType)}</strong></td><td>${esc(p.printerName)}</td><td>${esc(p.deviceName)}</td><td>${esc(p.paperSize)}</td><td>${p.marginLeftMm}/${p.marginRightMm}/${p.marginTopMm}/${p.marginBottomMm}</td></tr>
            `).join('')}
          </tbody>
        </table>`;
    } else if (page === 'chargeAccounts') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.chargeAccounts'))}</span></h3>
        <table class="cns-table">
          <thead><tr><th>帳戶</th><th>來源</th><th>手續費%</th><th>類別</th><th>POS支付</th></tr></thead>
          <tbody>
            ${(b.chargeAccounts || []).map((a) => `
              <tr><td><strong>${esc(a.accountName)}</strong></td><td>${esc(a.source)}</td><td>${a.feePercent}%</td><td>${esc(a.accountType)}</td><td>${a.posEnabled ? 'Yes' : 'No'}</td></tr>
            `).join('')}
          </tbody>
        </table>`;
    } else if (page === 'chargeItems') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.chargeItems'))}</span></h3>
        <table class="cns-table">
          <thead><tr><th>項目</th><th>分類</th><th class="cns-num">費用</th></tr></thead>
          <tbody>
            ${(b.chargeItems || []).map((c) => `<tr><td><strong>${esc(c.name)}</strong></td><td>${esc(c.categoryName || '')}</td><td class="cns-num">${hkd(c.feeCents)}</td></tr>`).join('')}
          </tbody>
        </table>`;
    } else if (page === 'appointmentNotes') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.appointmentNotes'))}</span></h3>
        <table class="cns-table">
          <thead><tr><th>備註</th><th>所需時間</th><th>顏色</th></tr></thead>
          <tbody>
            ${(b.appointmentNotes || []).map((n) => `<tr><td><strong>${esc(n.note)}</strong></td><td>${n.durationMinutes} MIN</td><td><span class="cns-pill" style="background:${esc(n.colorHex)};color:#fff;">${esc(n.colorHex)}</span></td></tr>`).join('')}
          </tbody>
        </table>`;
    } else if (page === 'laboratoryCatalog') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.laboratoryCatalog'))}</span></h3>
        <table class="cns-table">
          <thead><tr><th>化驗所</th><th>項目</th><th class="cns-num">成本</th><th class="cns-num">售價</th></tr></thead>
          <tbody>
            ${(b.laboratoryTests || []).map((l) => `<tr><td>${esc(l.laboratoryName)}</td><td><strong>${esc(l.testName)}</strong></td><td class="cns-num">${hkd(l.costCents)}</td><td class="cns-num">${hkd(l.priceCents)}</td></tr>`).join('')}
          </tbody>
        </table>`;
    } else if (page === 'doctorThesaurus') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.doctorThesaurus'))}</span></h3>
        <table class="cns-table">
          <thead><tr><th>種類</th><th>名詞</th><th>編碼</th><th>類別</th></tr></thead>
          <tbody>
            ${(b.doctorDictionary || []).map((d) => `<tr><td>${esc(d.kind)}</td><td>${esc(d.term)}</td><td><code>${esc(d.code || '')}</code></td><td>${esc(d.subCategory || '')}</td></tr>`).join('')}
          </tbody>
        </table>`;
    } else if (page === 'addressBook') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.addressBook'))}</span></h3>
        <table class="cns-table">
          <thead><tr><th>名稱</th><th>電話</th><th>電郵</th><th>介紹人名單</th></tr></thead>
          <tbody>
            ${(b.addressBook || []).map((a) => `<tr><td><strong>${esc(a.name)}</strong></td><td>${esc(a.phone || '')}</td><td>${esc(a.email || '')}</td><td>${a.isReferrer ? 'Yes' : 'No'}</td></tr>`).join('')}
          </tbody>
        </table>`;
    } else if (page === 'medicalThesaurus') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.medicalThesaurus'))} (HKCTT & Clinical Terms)</span></h3>
        <table class="cns-table">
          <thead><tr><th>種類</th><th>名詞</th><th>編碼</th></tr></thead>
          <tbody>
            ${(b.medicalDictionary || []).map((m) => `<tr><td>${esc(m.category)}</td><td><strong>${esc(m.term)}</strong></td><td><code>${esc(m.code || '')}</code></td></tr>`).join('')}
          </tbody>
        </table>`;
    } else if (page === 'fileTemplates') {
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.fileTemplates'))}</span></h3>
        <table class="cns-table">
          <thead><tr><th>範本</th><th>分類</th><th>標題</th><th>印表機</th><th>類別</th></tr></thead>
          <tbody>
            ${(b.documentTemplates || []).map((dt) => `<tr><td><strong>${esc(dt.name)}</strong></td><td>${esc(dt.category)}</td><td>${esc(dt.title)}</td><td>${esc(dt.printerName)}</td><td>${esc(dt.docType)}</td></tr>`).join('')}
          </tbody>
        </table>`;
    } else if (page === 'operationalIntegrity') {
      const si = state.systemIntegrity;
      content = `
        <h3 class="cns-card-title">
          <span>${esc(t('settings.operationalIntegrity'))} (v2.0.0)</span>
          <button type="button" class="cns-btn cns-btn-primary" data-action="seal-audit-batch">封存審計批次 Seal Signed Audit Batch</button>
        </h3>
        ${si ? `
          <div class="cns-grid-3" style="margin-bottom:14px;">
            <div style="padding:12px;border:1px solid var(--cns-border);border-radius:8px;">
              <strong>15 Integrity Invariants</strong>
              <div style="margin-top:6px;"><span class="cns-pill ${si.integrity.healthy ? 'cns-pill-ok' : 'cns-pill-danger'}">${si.integrity.passedInvariants} / ${si.integrity.totalInvariants} PASS</span></div>
            </div>
            <div style="padding:12px;border:1px solid var(--cns-border);border-radius:8px;">
              <strong>Tamper-Evident Audit Chain</strong>
              <div style="margin-top:6px;"><span class="cns-pill ${si.auditVerification.valid ? 'cns-pill-ok' : 'cns-pill-danger'}">${si.auditVerification.valid ? 'VERIFIED' : 'DISCREPANCY'} (${si.auditVerification.checkedEvents} events, ${si.auditVerification.checkedManifests} manifests)</span></div>
            </div>
            <div style="padding:12px;border:1px solid var(--cns-border);border-radius:8px;">
              <strong>Median / MAD Anomaly Monitor</strong>
              <div style="margin-top:6px;"><span class="cns-pill cns-pill-info">${esc(si.anomalies.mode)} · ${si.anomalies.alerts.length} advisory alert(s)</span></div>
            </div>
          </div>
          <table class="cns-table">
            <thead><tr><th>Invariant / Metric</th><th>Status / Classification</th><th>Details</th></tr></thead>
            <tbody>
              ${Object.entries(si.integrity.invariantStatus || {}).map(([id, st]) => `
                <tr><td><code>${esc(id)}</code></td><td><span class="cns-pill ${st === 'PASS' ? 'cns-pill-ok' : 'cns-pill-danger'}">${esc(st)}</span></td><td>Automated domain & ledger invariant check</td></tr>
              `).join('')}
              ${(si.anomalies.findings || []).map((f) => `
                <tr><td><code>${esc(f.metric)}</code></td><td><span class="cns-pill cns-pill-info">${esc(f.classification)}</span></td><td>Current=${f.currentValue} · Median=${f.median} · MAD=${f.mad} · Score=${f.score}</td></tr>
              `).join('')}
            </tbody>
          </table>` : '<div>Loading integrity diagnostics…</div>'}`;
    } else {
      const ps = b.programSettings || {};
      const utilities = [
        ['sms', '設定 SMS'], ['email', '設定電郵'], ['pos', 'POS機'],
        ['imgDict', '圖像檔案詞庫'], ['imgStore', '圖像儲存位置'], ['drawTpl', '圖畫模板'],
        ['copyPharmacy', '複製藥庫資料'], ['copyWarehouse', '複製倉庫資料'],
        ['renameClinicCode', '更變診所代號'], ['renameDoctorCode', '更變醫生代號'],
        ['renameDrugName', '更變藥物名稱'], ['renameChargeItem', '更變帳單項目名稱'],
        ['renameInventoryName', '更變存貨項目名稱']
      ];
      content = `
        <h3 class="cns-card-title"><span>${esc(t('settings.programSettings'))}</span></h3>
        <form id="cns-program-settings-form">
          <div class="cns-grid-3" style="margin-bottom:14px;">
            <label><input type="checkbox" name="autoGeneratePatientCode" ${ps.autoGeneratePatientCode ? 'checked' : ''} /> 自動產生病人編號</label>
            <label><input type="checkbox" name="allowPatientDictionaryCreation" ${ps.allowPatientDictionaryCreation ? 'checked' : ''} /> 新增病人詞庫</label>
            <label><input type="checkbox" name="allowMedicalDictionaryCreation" ${ps.allowMedicalDictionaryCreation ? 'checked' : ''} /> 新增醫學詞庫</label>
            <label><input type="checkbox" name="enableAdultHealthData" ${ps.enableAdultHealthData ? 'checked' : ''} /> 成人健康數據</label>
            <label><input type="checkbox" checked disabled /> 審查記錄 (Mandatory Security Audit)</label>
            <label><input type="checkbox" name="zeroArMode" ${ps.zeroArMode ? 'checked' : ''} /> 零 AR (Zero AR Full Settlement)</label>
            <label><input type="checkbox" name="enableHKCTTDiagnosis" ${ps.enableHKCTTDiagnosis ? 'checked' : ''} /> 啟用HKCTT診斷編碼</label>
            <label><input type="checkbox" name="enableHKCTTProcedure" ${ps.enableHKCTTProcedure ? 'checked' : ''} /> 啟用HKCTT醫療程序編碼</label>
            <label><input type="checkbox" name="enableHKCTTVaccine" ${ps.enableHKCTTVaccine ? 'checked' : ''} /> 啟用HKCTT疫苗術語</label>
            <label><input type="checkbox" name="enableSingleKeyShortcuts" ${ps.enableSingleKeyShortcuts !== false ? 'checked' : ''} /> 啟用單鍵快捷鍵</label>
          </div>
          <div class="cns-grid-4" style="margin-bottom:14px;">
            <div class="cns-field">
              <label>修改醫療記錄</label>
              <select name="medicalRecordEditPolicy">
                <option value="LOCKED" ${ps.medicalRecordEditPolicy === 'LOCKED' ? 'selected' : ''}>0 (鎖定不可改)</option>
                <option value="WITHIN_24_HOURS" ${ps.medicalRecordEditPolicy === 'WITHIN_24_HOURS' ? 'selected' : ''}>24小時內授權修訂</option>
                <option value="AUTHORIZED_AMENDMENT" ${ps.medicalRecordEditPolicy === 'AUTHORIZED_AMENDMENT' ? 'selected' : ''}>授權版本修訂 (保留原紀錄)</option>
              </select>
            </div>
            <div class="cns-field">
              <label>選擇默認性別</label>
              <select name="defaultGender">
                <option value="FEMALE" ${ps.defaultGender === 'FEMALE' ? 'selected' : ''}>女性</option>
                <option value="MALE" ${ps.defaultGender === 'MALE' ? 'selected' : ''}>男性</option>
                <option value="UNKNOWN" ${ps.defaultGender === 'UNKNOWN' ? 'selected' : ''}>不明性別</option>
              </select>
            </div>
            <div class="cns-field">
              <label>更新等候時段</label>
              <select name="queueRefreshSeconds">
                <option value="0" ${Number(ps.queueRefreshSeconds) === 0 ? 'selected' : ''}>DISABLE</option>
                <option value="30" ${Number(ps.queueRefreshSeconds) === 30 ? 'selected' : ''}>30 sec.</option>
                <option value="60" ${Number(ps.queueRefreshSeconds) === 60 ? 'selected' : ''}>60 sec.</option>
                <option value="90" ${Number(ps.queueRefreshSeconds) === 90 ? 'selected' : ''}>90 sec.</option>
              </select>
            </div>
            <div class="cns-field">
              <label>預約備註顏色</label>
              <input type="color" name="appointmentNoteColor" value="${esc(ps.appointmentNoteColor || '#087e91')}" style="height:34px;width:100%;" />
            </div>
          </div>
          <button type="submit" class="cns-btn cns-btn-primary">存檔設定 (S)</button>
        </form>
        <h4 style="margin:18px 0 8px;color:var(--cns-navy);">系統工具 (13 Program Utilities)</h4>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${utilities.map(([ukey, label]) => `
            <button type="button" class="cns-btn" data-run-utility="${ukey}">${esc(label)}</button>
          `).join('')}
        </div>`;
    }

    return `
      <div class="cns-page">
        <div class="cns-settings-grid">
          <aside class="cns-card" style="padding:10px;">
            <div style="display:flex;flex-direction:column;gap:4px;">
              ${navItems.map((it) => `
                <button type="button" class="cns-btn ${page === it.key ? 'cns-btn-primary' : ''}" style="justify-content:flex-start;" data-nav="${esc(it.hash)}">${esc(it.label)}</button>
              `).join('')}
            </div>
          </aside>
          <section class="cns-card">${content}</section>
        </div>
      </div>`;
  }

  function renderModal() {
    if (!state.modal) return '';
    return `
      <div class="cns-modal-backdrop">
        <div class="cns-modal">
          <div class="cns-card-title">
            <span>${esc(state.modal.title)}</span>
            <button type="button" class="cns-btn" data-action="close-modal">✕</button>
          </div>
          <div>${state.modal.html}</div>
        </div>
      </div>`;
  }

  function render() {
    if (!state.user || state.route.view === 'auth.login') {
      rootEl.innerHTML = renderLoginView() + (state.toast ? `<div class="cns-toast ${state.toast.isError ? 'error' : ''}">${esc(state.toast.msg)}</div>` : '');
      bindEvents();
      return;
    }

    let mainHtml = '';
    const v = state.route.view;
    if (v === 'dashboard.home') mainHtml = renderDashboardView();
    else if (v === 'appointments') mainHtml = renderAppointmentsView();
    else if (v === 'consultation') mainHtml = renderConsultationView();
    else if (v === 'pharmacy') mainHtml = renderInventoryView('PHARMACY');
    else if (v === 'warehouse') mainHtml = renderInventoryView('WAREHOUSE');
    else if (v === 'reports') mainHtml = renderReportsView();
    else if (v === 'patients.directory') mainHtml = renderPatientDirectoryView();
    else if (v === 'patients.form') mainHtml = renderPatientFormView();
    else if (v === 'expenses') mainHtml = renderExpensesView();
    else if (v === 'settings') mainHtml = renderSettingsView();
    else mainHtml = `<div class="cns-page"><div class="cns-card">${esc(t('common.noPermission'))}</div></div>`;

    rootEl.innerHTML = `
      ${renderTopBar()}
      ${mainHtml}
      ${renderModal()}
      ${state.toast ? `<div class="cns-toast ${state.toast.isError ? 'error' : ''}">${esc(state.toast.msg)}</div>` : ''}
      <footer class="cns-footer">
        <span><strong>CN Solutions</strong> — ${esc(t('app.subtitle'))}</span>
        <span>${esc(t('app.statusHealthy'))} · ${esc(t('app.version'))}</span>
      </footer>
    `;
    bindEvents();
  }

  // ==========================================================================
  // EVENT DELEGATION & WORKFLOW HANDLERS
  // ==========================================================================
  function bindEvents() {
    // Locale switcher
    rootEl.querySelectorAll('[data-action="switch-locale"]').forEach((el) => {
      el.onchange = (e) => {
        state.locale = e.target.value;
        render();
      };
    });

    // Clinic & Doctor selectors
    const clinicSel = rootEl.querySelector('[data-action="select-clinic"]');
    if (clinicSel) {
      clinicSel.onchange = (e) => {
        const nextId = e.target.value;
        if (state.clinicCtx.hasUnsavedWork && !window.confirm(t('common.unsavedConfirm'))) {
          e.target.value = state.clinicCtx.activeClinicId;
          return;
        }
        switchActiveClinic(state.clinicCtx, nextId, state.user.availableDoctors || []);
        refreshCurrentViewData();
      };
    }

    const docSel = rootEl.querySelector('[data-action="select-doctor"]');
    if (docSel) {
      docSel.onchange = (e) => {
        state.clinicCtx.activeDoctorId = e.target.value;
        refreshCurrentViewData();
      };
    }

    // Login & MFA forms
    const loginForm = rootEl.querySelector('#cns-login-form');
    if (loginForm) {
      loginForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(loginForm);
        try {
          const out = await api.request('/api/v1/auth/login', {
            method: 'POST',
            body: { username: fd.get('username'), password: fd.get('password') }
          });
          if (out.mfaRequired) {
            state.mfaChallenge = out;
            render();
          } else {
            onAuthenticated(out.user);
          }
        } catch (err) {
          showToast(err.message, true);
        }
      };
    }

    const mfaForm = rootEl.querySelector('#cns-mfa-form');
    if (mfaForm) {
      mfaForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(mfaForm);
        try {
          const out = await api.request('/api/v1/auth/mfa/verify', {
            method: 'POST',
            body: { challengeToken: state.mfaChallenge.challengeToken, code: fd.get('code') }
          });
          onAuthenticated(out.user);
        } catch (err) {
          showToast(err.message, true);
        }
      };
    }

    rootEl.querySelectorAll('[data-fill-user]').forEach((btn) => {
      btn.onclick = () => {
        const u = rootEl.querySelector('#cns-login-user');
        const p = rootEl.querySelector('#cns-login-pass');
        if (u && p) {
          u.value = btn.dataset.fillUser;
          p.value = 'CnsDemo!2026';
        }
      };
    });

    // Generic nav buttons
    rootEl.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.onclick = () => navigate(btn.dataset.nav);
    });

    rootEl.querySelectorAll('[data-open-module]').forEach((btn) => {
      btn.onclick = () => {
        const mod = APP_MODULES.find((m) => m.key === btn.dataset.openModule);
        if (mod) openModuleTile(mod);
      };
    });

    rootEl.querySelectorAll('[data-notif-cat]').forEach((btn) => {
      btn.onclick = () => {
        state.notificationCategory = btn.dataset.notifCat;
        render();
      };
    });

    // Quick Patient Search (Appointments header)
    const quickSearch = rootEl.querySelector('#cns-quick-patient-search');
    if (quickSearch) {
      quickSearch.onsubmit = async (e) => {
        e.preventDefault();
        const kw = new FormData(quickSearch).get('keyword');
        const res = await api.request('/api/v1/patients/search', {
          method: 'POST',
          body: { clinicId: state.clinicCtx.activeClinicId, keyword: kw }
        });
        state.patientLookupResults = res.items || [];
        if (state.patientLookupResults[0]) {
          state.clinicCtx.selectedPatient = await api.request(`/api/v1/patients/${state.patientLookupResults[0].id}?clinicId=${state.clinicCtx.activeClinicId}`);
        }
        render();
      };
    }

    rootEl.querySelectorAll('[data-select-patient]').forEach((btn) => {
      btn.onclick = async () => {
        const ticket = patientGuard.switchPatient(btn.dataset.selectPatient);
        const res = await api.request(`/api/v1/patients/${ticket.patientId}?clinicId=${state.clinicCtx.activeClinicId}`, { signal: ticket.signal });
        if (!patientGuard.isCurrent(ticket)) return; // Discard stale patient context response!
        state.clinicCtx.selectedPatient = res;
        render();
      };
    });

    rootEl.querySelectorAll('[data-select-queue]').forEach((tr) => {
      tr.onclick = async () => {
        const q = state.queue.find((item) => item.id === tr.dataset.selectQueue);
        state.clinicCtx.selectedQueueEntry = q || null;
        if (q?.patientId) {
          state.clinicCtx.selectedPatient = await api.request(`/api/v1/patients/${q.patientId}?clinicId=${state.clinicCtx.activeClinicId}`);
        }
        render();
      };
    });

    // Directory search
    const dirForm = rootEl.querySelector('#cns-dir-search-form');
    if (dirForm) {
      dirForm.onsubmit = async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(dirForm).entries());
        body.clinicId = state.clinicCtx.activeClinicId;
        state.patientDirectory = await api.request('/api/v1/patients/search', { method: 'POST', body });
        render();
      };
    }

    // Patient Master Form save
    const patForm = rootEl.querySelector('#cns-patient-master-form');
    if (patForm) {
      patForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(patForm);
        const cur = state.editingPatient || {};
        const payload = {
          clinicId: state.clinicCtx.activeClinicId,
          englishName: fd.get('englishName'),
          chineseName: fd.get('chineseName'),
          salutation: fd.get('salutation'),
          gender: fd.get('gender'),
          dateOfBirth: fd.get('dateOfBirth') || null,
          documentType: fd.get('documentType'),
          documentNumber: fd.get('documentNumber'),
          otherDocumentNumber: fd.get('otherDocumentNumber'),
          mobile: fd.get('mobile'),
          telephone: fd.get('telephone'),
          email: fd.get('email'),
          occupation: fd.get('occupation'),
          category: fd.get('category'),
          bloodType: fd.get('bloodType'),
          ehrssId: fd.get('ehrssId'),
          primaryDoctorId: fd.get('primaryDoctorId') || null,
          referrerCategory: fd.get('referrerCategory'),
          referrerName: fd.get('referrerName'),
          remarks: fd.get('remarks'),
          marketingConsent: fd.get('marketingConsent') === 'on',
          addresses: [
            { addressType: 'RESIDENTIAL', fullAddress: fd.get('resAddress') || '' },
            { addressType: 'OFFICE', fullAddress: fd.get('offAddress') || '' }
          ],
          emergencyContacts: fd.get('emName')
            ? [{ name: fd.get('emName'), mobile: fd.get('emMobile') || '', relationship: fd.get('emRelation') || '' }]
            : [],
          insurances: fd.get('insurerName')
            ? [{ id: 'ins-primary', insurerName: fd.get('insurerName'), policyNumber: fd.get('policyNumber') || '', memberNumber: fd.get('memberNumber') || '', remarks: fd.get('insRemarks') || '', isDefault: true, active: true }]
            : [],
          version: cur.version
        };

        try {
          if (cur.id) {
            state.editingPatient = await api.request(`/api/v1/patients/${cur.id}`, { method: 'PATCH', body: payload });
            showToast('Patient profile updated.');
          } else {
            state.editingPatient = await api.request('/api/v1/patients', { method: 'POST', body: payload });
            showToast(`Registered ${state.editingPatient.patientCode}`);
          }
          refreshCurrentViewData();
        } catch (err) {
          if (err.code === 'DUPLICATE_PATIENT_DETECTED') {
            if (window.confirm('Potential duplicate patient found. Create new record anyway?')) {
              state.editingPatient = await api.request('/api/v1/patients', { method: 'POST', body: { ...payload, confirmDuplicateOverride: true } });
              showToast(`Registered ${state.editingPatient.patientCode}`);
              refreshCurrentViewData();
            }
          } else {
            showToast(err.message, true);
          }
        }
      };
    }

    // Appointment check-in & cancel buttons
    rootEl.querySelectorAll('[data-checkin-appt]').forEach((btn) => {
      btn.onclick = async () => {
        try {
          await api.request(`/api/v1/appointments/${btn.dataset.checkinAppt}/check-in`, {
            method: 'POST',
            idempotencyKey: newIdemKey('checkin'),
            body: { clinicId: state.clinicCtx.activeClinicId, patientId: btn.dataset.patientId }
          });
          showToast('Checked in to queue.');
          navigate('#/Appointment/CurrentQueue?fromFirst=true');
        } catch (err) {
          showToast(err.message, true);
        }
      };
    });

    rootEl.querySelectorAll('[data-cancel-appt]').forEach((btn) => {
      btn.onclick = async () => {
        if (!window.confirm('Cancel this appointment?')) return;
        await api.request(`/api/v1/appointments/${btn.dataset.cancelAppt}/cancel`, { method: 'POST' });
        refreshCurrentViewData();
      };
    });

    // Holiday & front-desk item actions
    const holForm = rootEl.querySelector('#cns-holiday-form');
    if (holForm) {
      holForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(holForm);
        await api.request('/api/v1/front-desk', {
          method: 'POST',
          body: { kind: 'holiday', op: 'save', data: { clinicId: state.clinicCtx.activeClinicId, holidayDate: fd.get('holidayDate'), note: fd.get('note') } }
        });
        refreshCurrentViewData();
      };
    }

    rootEl.querySelectorAll('[data-del-fd]').forEach((btn) => {
      btn.onclick = async () => {
        if (!window.confirm('Delete selected record?')) return;
        await api.request('/api/v1/front-desk', {
          method: 'POST',
          body: { kind: btn.dataset.delFd, op: 'delete', data: { clinicId: state.clinicCtx.activeClinicId, id: btn.dataset.id } }
        });
        refreshCurrentViewData();
      };
    });

    // Consultation debounced autosave (1.5s, never stored in browser localStorage)
    const consultFormEl = rootEl.querySelector('#cns-consultation-form');
    if (consultFormEl && state.activeConsultation?.status === 'DRAFT') {
      const autosaver = createDebouncer(async () => {
        if (!state.activeConsultation || state.activeConsultation.status !== 'DRAFT') return;
        const fd = new FormData(consultFormEl);
        try {
          state.autosaveState = 'SAVING';
          const pill = rootEl.querySelector('#cns-autosave-pill');
          if (pill) pill.textContent = '● Saving…';
          const res = await api.request(`/api/v1/consultations/${state.activeConsultation.id}/drafts`, {
            method: 'POST',
            body: {
              ...Object.fromEntries(fd.entries()),
              expectedDraftRevision: state.activeConsultation.latestDraftRevision || 0
            }
          });
          state.activeConsultation.latestDraftRevision = res.draftRevision;
          state.autosaveState = 'SAVED';
          if (pill) { pill.textContent = '● Saved'; pill.className = 'cns-pill cns-pill-ok'; }
        } catch (err) {
          state.autosaveState = err.code === 'OPTIMISTIC_LOCK_CONFLICT' ? 'CONFLICT' : 'INTERRUPTED';
          const pill = rootEl.querySelector('#cns-autosave-pill');
          if (pill) {
            pill.textContent = state.autosaveState === 'CONFLICT' ? '● Version conflict' : '● Connection interrupted';
            pill.className = 'cns-pill cns-pill-danger';
          }
        }
      }, 1500);

      consultFormEl.querySelectorAll('textarea').forEach((ta) => {
        ta.oninput = () => {
          state.autosaveState = 'DIRTY';
          state.clinicCtx.hasUnsavedWork = true;
          const pill = rootEl.querySelector('#cns-autosave-pill');
          if (pill) { pill.textContent = '● Not saved'; pill.className = 'cns-pill cns-pill-warn'; }
          autosaver.schedule();
        };
      });
    }

    // Consultation selection & start
    rootEl.querySelectorAll('[data-select-consult]').forEach((el) => {
      el.onclick = () => {
        state.activeConsultation = state.consultations.find((c) => c.id === el.dataset.selectConsult) || null;
        render();
      };
    });

    rootEl.querySelectorAll('[data-start-queue-consult]').forEach((btn) => {
      btn.onclick = async () => {
        const q = state.queue.find((x) => x.id === btn.dataset.startQueueConsult);
        if (!q) return;
        const created = await api.request('/api/v1/consultations', {
          method: 'POST',
          body: { clinicId: q.clinicId, doctorId: q.doctorId || state.user.linkedDoctorId, patientId: q.patientId, queueEntryId: q.id }
        });
        state.activeConsultation = created;
        state.rxDraftItems = [];
        state.billDraftItems = [];
        await refreshCurrentViewData();
        state.activeConsultation = state.consultations.find((c) => c.id === created.id) || created;
        render();
      };
    });

    rootEl.querySelectorAll('[data-rm-rx]').forEach((btn) => {
      btn.onclick = () => {
        state.rxDraftItems.splice(Number(btn.dataset.rmRx), 1);
        render();
      };
    });

    // Expenses & AP
    const expForm = rootEl.querySelector('#cns-expense-entry-form');
    if (expForm) {
      expForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(expForm);
        const amountCents = Math.round(Number(fd.get('amountHkd')) * 100);
        const isPayable = expForm.dataset.payable === 'true';
        if (isPayable) {
          await api.request('/api/v1/accounts-payable', {
            method: 'POST',
            body: { clinicId: state.clinicCtx.activeClinicId, entryDate: fd.get('date'), payeeName: fd.get('payeeName'), categoryName: fd.get('categoryName'), paymentMethod: fd.get('paymentMethod'), amountCents, remarks: fd.get('remarks') }
          });
        } else {
          await api.request('/api/v1/expenses', {
            method: 'POST',
            body: { clinicId: state.clinicCtx.activeClinicId, expenseDate: fd.get('date'), payeeName: fd.get('payeeName'), categoryName: fd.get('categoryName'), paymentMethod: fd.get('paymentMethod'), amountCents, remarks: fd.get('remarks') }
          });
        }
        showToast('Saved record.');
        refreshCurrentViewData();
      };
    }

    rootEl.querySelectorAll('[data-del-expense]').forEach((btn) => {
      btn.onclick = async () => {
        if (!window.confirm('Delete expense entry?')) return;
        await api.request(`/api/v1/expenses/${btn.dataset.delExpense}?clinicId=${state.clinicCtx.activeClinicId}`, { method: 'DELETE' });
        refreshCurrentViewData();
      };
    });

    rootEl.querySelectorAll('[data-settle-ap]').forEach((btn) => {
      btn.onclick = async () => {
        await api.request('/api/v1/accounts-payable', {
          method: 'POST',
          body: { id: btn.dataset.settleAp, clinicId: state.clinicCtx.activeClinicId, settled: true }
        });
        showToast('Payable settled and recorded in expenses ledger.');
        refreshCurrentViewData();
      };
    });

    // Reports selector
    rootEl.querySelectorAll('[data-select-report]').forEach((btn) => {
      btn.onclick = () => {
        state.selectedReportKey = btn.dataset.selectReport;
        refreshCurrentViewData();
      };
    });

    // Admin forms
    const adminUserForm = rootEl.querySelector('#cns-admin-user-form');
    if (adminUserForm) {
      adminUserForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(adminUserForm);
        await api.request('/api/v1/settings', {
          method: 'POST',
          body: {
            section: 'user',
            data: {
              clinicId: state.clinicCtx.activeClinicId,
              username: fd.get('username'),
              password: fd.get('password'),
              roles: [fd.get('role')],
              clinicIds: state.clinicCtx.availableClinics.map((c) => c.id),
              mfaEnabled: fd.get('mfaEnabled') === 'on',
              totpEnabled: fd.get('mfaEnabled') === 'on',
              restrictMedicalRecords: fd.get('restrictMedicalRecords') === 'on'
            }
          }
        });
        showToast('Staff account created.');
        refreshCurrentViewData();
      };
    }

    const progForm = rootEl.querySelector('#cns-program-settings-form');
    if (progForm) {
      progForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(progForm);
        const updated = await api.request('/api/v1/settings', {
          method: 'POST',
          body: {
            section: 'programSettings',
            data: {
              clinicId: state.clinicCtx.activeClinicId,
              autoGeneratePatientCode: fd.get('autoGeneratePatientCode') === 'on',
              allowPatientDictionaryCreation: fd.get('allowPatientDictionaryCreation') === 'on',
              allowMedicalDictionaryCreation: fd.get('allowMedicalDictionaryCreation') === 'on',
              enableAdultHealthData: fd.get('enableAdultHealthData') === 'on',
              zeroArMode: fd.get('zeroArMode') === 'on',
              enableHKCTTDiagnosis: fd.get('enableHKCTTDiagnosis') === 'on',
              enableHKCTTProcedure: fd.get('enableHKCTTProcedure') === 'on',
              enableHKCTTVaccine: fd.get('enableHKCTTVaccine') === 'on',
              enableSingleKeyShortcuts: fd.get('enableSingleKeyShortcuts') === 'on',
              medicalRecordEditPolicy: fd.get('medicalRecordEditPolicy'),
              defaultGender: fd.get('defaultGender'),
              queueRefreshSeconds: Number(fd.get('queueRefreshSeconds')),
              appointmentNoteColor: fd.get('appointmentNoteColor')
            }
          }
        });
        state.user.settings = updated;
        showToast('Program settings updated.');
        refreshCurrentViewData();
      };
    }

    rootEl.querySelectorAll('[data-run-utility]').forEach((btn) => {
      btn.onclick = async () => {
        const ukey = btn.dataset.runUtility;
        const res = await api.request('/api/v1/settings/utilities', {
          method: 'POST',
          body: { utilityKey: ukey, sourceClinicId: state.clinicCtx.activeClinicId }
        });
        showToast(res.summary);
      };
    });

    // Shift date buttons
    rootEl.querySelectorAll('[data-shift-date]').forEach((btn) => {
      btn.onclick = () => {
        const delta = Number(btn.dataset.shiftDate);
        if (delta === 0) state.selectedDate = todayStr();
        else {
          const d = new Date(`${state.selectedDate}T00:00:00Z`);
          d.setUTCDate(d.getUTCDate() + delta);
          state.selectedDate = d.toISOString().slice(0, 10);
        }
        refreshCurrentViewData();
      };
    });

    const dateInput = rootEl.querySelector('[data-action="change-date"]');
    if (dateInput) {
      dateInput.onchange = (e) => {
        state.selectedDate = e.target.value;
        refreshCurrentViewData();
      };
    }

    // Named data-action buttons
    rootEl.querySelectorAll('[data-action]').forEach((el) => {
      const act = el.dataset.action;
      if (['switch-locale', 'select-clinic', 'select-doctor', 'change-date'].includes(act)) return;
      el.onclick = () => handleNamedAction(act, el);
    });
  }

  async function handleNamedAction(act, el) {
    const cid = state.clinicCtx.activeClinicId;
    const selQ = state.clinicCtx.selectedQueueEntry;
    const selP = state.clinicCtx.selectedPatient;

    try {
      if (act === 'dismiss-compat') {
        state.compatDismissed = true;
        render();
      } else if (act === 'cancel-mfa') {
        state.mfaChallenge = null;
        render();
      } else if (act === 'forgot-password') {
        await api.request('/api/v1/auth/forgot-password', { method: 'POST', body: {} });
        showToast('Password reset notification dispatched to system administrator.');
      } else if (act === 'toggle-notifications') {
        state.showNotificationsPopover = !state.showNotificationsPopover;
        state.showUserPopover = false;
        render();
      } else if (act === 'toggle-user-menu') {
        state.showUserPopover = !state.showUserPopover;
        state.showNotificationsPopover = false;
        render();
      } else if (act === 'open-help') {
        state.modal = {
          title: t('nav.help'),
          html: `
            <div style="font-size:13px;line-height:1.6;">
              <p><strong>Global Module Shortcuts:</strong> <code>A</code> Appointments · <code>C</code> Consultation · <code>D</code> Pharmacy · <code>R</code> Reports · <code>P</code> Patients · <code>E</code> Expenses · <code>I</code> Warehouse · <code>G</code> Administration</p>
              <p><strong>Appointments Sub-Tabs:</strong> <code>1</code>–<code>9</code>, <code>0</code> (Lab), <code>-</code> (Reminders)</p>
              <p><strong>Queue Dispatch:</strong> <code>Q</code> Check-In · <code>B</code> Bill · <code>C</code> Consultation · <code>P</code> Print · <code>M</code> Home</p>
              <p><strong>IME Safety:</strong> Single-key shortcuts automatically pause while typing inside inputs or during Chinese IME composition.</p>
            </div>`
        };
        render();
      } else if (act === 'close-modal') {
        state.modal = null;
        render();
      } else if (act === 'open-change-password') {
        state.showUserPopover = false;
        state.modal = {
          title: t('auth.changePassword'),
          html: `
            <form id="cns-pw-modal-form" style="display:flex;flex-direction:column;gap:10px;">
              <div class="cns-field"><label>${esc(t('auth.oldPassword'))}</label><input type="password" name="oldPassword" required /></div>
              <div class="cns-field"><label>${esc(t('auth.newPassword'))}</label><input type="password" name="newPassword" required minlength="8" /></div>
              <button type="submit" class="cns-btn cns-btn-primary">${esc(t('common.save'))}</button>
            </form>`
        };
        render();
        rootEl.querySelector('#cns-pw-modal-form').onsubmit = async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          await api.request('/api/v1/auth/change-password', {
            method: 'POST',
            body: { oldPassword: fd.get('oldPassword'), newPassword: fd.get('newPassword') }
          });
          state.modal = null;
          showToast('Password updated.');
        };
      } else if (act === 'logout') {
        await api.request('/api/v1/auth/logout', { method: 'POST' });
        api.disconnectRealtime();
        state.user = null;
        navigate('#/login');
      } else if (act === 'toggle-queue-completed') {
        state.queueIncludeCompleted = el.value === 'true';
        refreshCurrentViewData();
      } else if (act === 'queue-show-all') {
        state.queueIncludeCompleted = true;
        refreshCurrentViewData();
      } else if (act === 'queue-checkin') {
        if (!selP) {
          showToast('Find and select a patient on the left panel first.', true);
          return;
        }
        const bf = rootEl.querySelector('#cns-frontdesk-booking-form');
        const fd = bf ? new FormData(bf) : new FormData();
        await api.request('/api/v1/queue/check-in', {
          method: 'POST',
          idempotencyKey: newIdemKey('walkin'),
          body: {
            clinicId: cid,
            patientId: selP.id,
            doctorId: fd.get('doctorId') || null,
            note: fd.get('note') || '',
            durationMinutes: Number(fd.get('durationMinutes') || 15),
            voucherNumber: fd.get('voucherNumber') || '',
            memo: fd.get('memo') || ''
          }
        });
        showToast('Patient checked into live queue.');
        refreshCurrentViewData();
      } else if (act === 'book-appointment') {
        if (!selP) {
          showToast('Find and select a patient first.', true);
          return;
        }
        const bf = rootEl.querySelector('#cns-frontdesk-booking-form');
        const fd = new FormData(bf);
        const startAt = `${fd.get('date')}T${fd.get('time')}:00+08:00`;
        await api.request('/api/v1/appointments', {
          method: 'POST',
          idempotencyKey: newIdemKey('appt'),
          body: {
            clinicId: cid,
            doctorId: fd.get('doctorId'),
            patientId: selP.id,
            startAt,
            durationMinutes: Number(fd.get('durationMinutes') || 15),
            note: fd.get('note') || '',
            voucherNumber: fd.get('voucherNumber') || '',
            memo: fd.get('memo') || ''
          }
        });
        showToast('Appointment scheduled.');
        refreshCurrentViewData();
      } else if (act === 'queue-call' && selQ) {
        await api.request(`/api/v1/queue/${selQ.id}/call`, { method: 'POST', body: {} });
        refreshCurrentViewData();
      } else if (act === 'queue-complete' && selQ) {
        await api.request(`/api/v1/queue/${selQ.id}/complete`, { method: 'POST', body: {} });
        showToast(`Queue #${selQ.queueDisplay} completed.`);
        state.clinicCtx.selectedQueueEntry = null;
        refreshCurrentViewData();
      } else if (act === 'queue-cancel' && selQ) {
        if (!window.confirm('Cancel selected queue entry?')) return;
        await api.request(`/api/v1/queue/${selQ.id}/cancel`, { method: 'POST', body: {} });
        state.clinicCtx.selectedQueueEntry = null;
        refreshCurrentViewData();
      } else if ((act === 'queue-save-memo' || act === 'queue-edit-memo' || act === 'queue-duration') && selQ) {
        const bf = rootEl.querySelector('#cns-frontdesk-booking-form');
        const fd = bf ? new FormData(bf) : new FormData();
        await api.request(`/api/v1/queue/${selQ.id}/memo`, {
          method: 'PATCH',
          body: { memo: fd.get('memo') || selQ.memo, note: fd.get('note') || selQ.note, durationMinutes: Number(fd.get('durationMinutes') || selQ.durationMinutes) }
        });
        showToast('Queue entry updated.');
        refreshCurrentViewData();
      } else if (act === 'queue-open-patient') {
        const pid = selQ?.patientId || selP?.id;
        if (pid) navigate(`#/patient/index/addpatient?patientId=${pid}`);
      } else if (act === 'queue-consult' && selQ) {
        if (state.user.restrictMedicalRecords || !hasPerm('consultations.read')) {
          showToast(t('dashboard.consultationGatedNotice'), true);
          return;
        }
        const created = await api.request('/api/v1/consultations', {
          method: 'POST',
          body: { clinicId: cid, doctorId: selQ.doctorId || state.user.linkedDoctorId, patientId: selQ.patientId, queueEntryId: selQ.id }
        });
        state.activeConsultation = created;
        navigate('#/Consultation');
      } else if (act === 'queue-bill' && selQ) {
        await openBillingModalForQueue(selQ);
      } else if (act === 'queue-rx' && selQ) {
        await api.request(`/api/v1/queue/${selQ.id}/complete-task`, { method: 'POST', body: { task: 'dispensing' } });
        showToast('Dispensing task marked completed for selected queue entry.');
        refreshCurrentViewData();
      } else if (act === 'queue-lab' && selQ) {
        await api.request(`/api/v1/queue/${selQ.id}/complete-task`, { method: 'POST', body: { task: 'laboratory' } });
        showToast('Laboratory specimen handoff recorded.');
        refreshCurrentViewData();
      } else if (act === 'queue-health' && selQ) {
        state.modal = {
          title: `${t('consultation.healthData')} — ${selQ.patientName}`,
          html: `
            <form id="cns-vitals-form" class="cns-grid-3">
              <div class="cns-field"><label>Systolic BP</label><input name="systolicBp" type="number" value="120" /></div>
              <div class="cns-field"><label>Diastolic BP</label><input name="diastolicBp" type="number" value="78" /></div>
              <div class="cns-field"><label>Heart Rate</label><input name="heartRate" type="number" value="72" /></div>
              <div class="cns-field"><label>Temp (°C)</label><input name="temperatureC" type="number" step="0.1" value="36.6" /></div>
              <div class="cns-field"><label>Weight (kg)</label><input name="weightKg" type="number" step="0.1" value="65.0" /></div>
              <div class="cns-field"><label>SpO2 (%)</label><input name="spo2Percent" type="number" value="99" /></div>
              <button type="submit" class="cns-btn cns-btn-primary">Save Vitals</button>
            </form>`
        };
        render();
        rootEl.querySelector('#cns-vitals-form').onsubmit = async (e) => {
          e.preventDefault();
          const d = Object.fromEntries(new FormData(e.target).entries());
          await api.request('/api/v1/front-desk', { method: 'POST', body: { kind: 'health', op: 'save', data: { ...d, clinicId: cid, patientId: selQ.patientId } } });
          state.modal = null;
          showToast('Health measurements saved.');
          render();
        };
      } else if ((act === 'queue-letter' && selQ) || act === 'consult-certificate') {
        const pid = act === 'consult-certificate' ? state.activeConsultation?.patientId : selQ?.patientId;
        if (!pid) return;
        const doc = await api.request('/api/v1/documents/render', {
          method: 'POST',
          body: { clinicId: cid, patientId: pid, diagnosis: state.activeConsultation?.assessment || 'Outpatient attendance', restDays: '1', content: 'Attended clinic for medical consultation.' }
        });
        state.modal = {
          title: doc.title,
          html: `<div style="border:1px solid var(--cns-border);padding:16px;border-radius:8px;">${doc.renderedHtml}</div><div style="margin-top:10px;"><button type="button" class="cns-btn cns-btn-primary" onclick="window.print()">列印 Print</button></div>`
        };
        render();
      } else if (act === 'toggle-modern-log') {
        state.modernLogView = !state.modernLogView;
        render();
      } else if (act === 'consult-add-rx') {
        const sel = rootEl.querySelector('#cns-rx-drug-select')?.value || '';
        const [inventoryItemId, drugName, price] = sel.split('|');
        const quantity = Number(rootEl.querySelector('#cns-rx-qty')?.value || 1);
        const instructions = rootEl.querySelector('#cns-rx-sig')?.value || '';
        if (inventoryItemId) {
          state.rxDraftItems.push({ inventoryItemId, drugName, quantity, instructions });
          state.billDraftItems.push({ category: 'Medication', description: drugName, quantity, unitPriceCents: Number(price || 0) });
          render();
        }
      } else if (act === 'consult-add-charge') {
        const sel = rootEl.querySelector('#cns-bill-charge-select')?.value || '';
        const [description, feeCents] = sel.split('|');
        if (description) {
          state.billDraftItems.push({ category: 'Consultation', description, quantity: 1, unitPriceCents: Number(feeCents || 0) });
          render();
        }
      } else if (act === 'consult-save-draft' && state.activeConsultation) {
        const fd = new FormData(rootEl.querySelector('#cns-consultation-form'));
        await api.request(`/api/v1/consultations/${state.activeConsultation.id}`, {
          method: 'PATCH',
          body: Object.fromEntries(fd.entries())
        });
        showToast('Draft consultation saved.');
        refreshCurrentViewData();
      } else if (act === 'consult-finalize' && state.activeConsultation) {
        const fd = new FormData(rootEl.querySelector('#cns-consultation-form'));
        const raw = Object.fromEntries(fd.entries());
        const diagnoses = [];
        if (raw.hkcttCode) {
          const [code, term] = raw.hkcttCode.split('|');
          diagnoses.push({ codeSystem: 'HKCTT', code, term, isPrimary: true });
        }
        const out = await api.request(`/api/v1/consultations/${state.activeConsultation.id}/finalize`, {
          method: 'POST',
          body: {
            ...raw,
            diagnoses,
            prescriptionItems: state.rxDraftItems,
            billItems: state.billDraftItems
          }
        });
        state.activeConsultation = out.consultation;
        state.rxDraftItems = [];
        state.billDraftItems = [];
        showToast('Consultation finalized and locked (Version 1).');
        refreshCurrentViewData();
      } else if (act === 'consult-amend' && state.activeConsultation) {
        const fd = new FormData(rootEl.querySelector('#cns-consultation-form'));
        const raw = Object.fromEntries(fd.entries());
        state.activeConsultation = await api.request(`/api/v1/consultations/${state.activeConsultation.id}/amendments`, {
          method: 'POST',
          body: { ...raw, reason: raw.amendReason }
        });
        showToast(`Appended authorized amendment (Version ${state.activeConsultation.version}).`);
        refreshCurrentViewData();
      } else if (act === 'inv-search') {
        state.inventoryFlags.keyword = rootEl.querySelector('#cns-inv-keyword')?.value || '';
        refreshCurrentViewData();
      } else if (act === 'inv-toggle-inactive') {
        state.inventoryFlags.includeInactive = !state.inventoryFlags.includeInactive;
        refreshCurrentViewData();
      } else if (act === 'inv-show-all') {
        state.inventoryFlags = { ...state.inventoryFlags, keyword: '', dangerousOnly: false, reorderOnly: false };
        refreshCurrentViewData();
      } else if (act === 'inv-reorder-toggle') {
        state.inventoryFlags.reorderOnly = !state.inventoryFlags.reorderOnly;
        refreshCurrentViewData();
      } else if (act === 'inv-dd-register') {
        const rows = await api.request(`/api/v1/pharmacy/controlled-drugs?clinicId=${cid}`);
        state.modal = {
          title: t('inventory.ddRegister'),
          html: `
            <table class="cns-table">
              <thead><tr><th>Date</th><th>Drug</th><th>Batch</th><th>Type</th><th>Qty</th><th>Balance</th><th>Patient</th></tr></thead>
              <tbody>${rows.map((r) => `<tr><td>${esc((r.recordedAt || '').slice(0, 16).replace('T', ' '))}</td><td>${esc(r.drugName)}</td><td>${esc(r.batchNumber)}</td><td>${esc(r.movementType)}</td><td>${r.signedQuantity}</td><td><strong>${r.runningBalance}</strong></td><td>${esc(r.patientName)}</td></tr>`).join('')}</tbody>
            </table>`
        };
        render();
      } else if (act === 'inv-history-in' || act === 'inv-history-out') {
        const dir = act === 'inv-history-in' ? 'IN' : 'OUT';
        const mvs = await api.request(`/api/v1/inventory/movements?clinicId=${cid}&domain=${el.dataset.domain}&direction=${dir}`);
        state.modal = {
          title: dir === 'IN' ? t('inventory.stockInHistory') : t('inventory.stockOutHistory'),
          html: `
            <table class="cns-table">
              <thead><tr><th>Date</th><th>Item</th><th>Batch</th><th>Type</th><th>Signed Qty</th><th>Unit Cost</th></tr></thead>
              <tbody>${mvs.map((m) => `<tr><td>${esc(m.occurredAt.slice(0, 16).replace('T', ' '))}</td><td>${esc(m.itemName)}</td><td>${esc(m.batchNumber)}</td><td>${esc(m.movementType)}</td><td>${m.signedQuantity}</td><td>${hkd(m.unitCostCents)}</td></tr>`).join('')}</tbody>
            </table>`
        };
        render();
      } else if (act === 'inv-stock-in' || act === 'inv-stock-out') {
        const isIn = act === 'inv-stock-in';
        const opts = (state.inventory.items || []).map((i) => `<option value="${esc(i.id)}">${esc(i.name)} (Avail: ${i.stockOnHand})</option>`).join('');
        state.modal = {
          title: isIn ? t('inventory.stockIn') : t('inventory.stockOut'),
          html: `
            <form id="cns-stock-mv-form" style="display:flex;flex-direction:column;gap:10px;">
              <div class="cns-field"><label>Item</label><select name="inventoryItemId">${opts}</select></div>
              <div class="cns-field"><label>Quantity</label><input type="number" name="quantity" min="1" value="10" required /></div>
              ${isIn ? `
                <div class="cns-field"><label>Batch Number</label><input name="batchNumber" value="B-${Date.now().toString().slice(-5)}" required /></div>
                <div class="cns-field"><label>Expiry Date</label><input type="date" name="expiryDate" value="2028-06-30" required /></div>
              ` : ''}
              <div class="cns-field"><label>Reason / Reference</label><input name="reason" value="${isIn ? 'Supplier delivery' : 'Clinic consumption'}" /></div>
              <button type="submit" class="cns-btn cns-btn-primary">${esc(t('common.confirm'))}</button>
            </form>`
        };
        render();
        rootEl.querySelector('#cns-stock-mv-form').onsubmit = async (e) => {
          e.preventDefault();
          const d = Object.fromEntries(new FormData(e.target).entries());
          await api.request(isIn ? '/api/v1/inventory/stock-in' : '/api/v1/inventory/stock-out', {
            method: 'POST',
            idempotencyKey: newIdemKey('stock'),
            body: { ...d, clinicId: cid, quantity: Number(d.quantity) }
          });
          state.modal = null;
          showToast(isIn ? 'Stock-in recorded.' : 'FEFO stock-out recorded.');
          refreshCurrentViewData();
        };
      } else if (act === 'inv-new') {
        const isDrug = el.dataset.domain === 'PHARMACY';
        state.modal = {
          title: `${t('common.new')} ${isDrug ? 'Drug' : 'Warehouse Item'}`,
          html: `
            <form id="cns-new-item-form" class="cns-grid-2">
              <div class="cns-field"><label>Name*</label><input name="name" required /></div>
              <div class="cns-field"><label>Unit</label><input name="unit" value="${isDrug ? 'TAB' : 'BOX'}" /></div>
              <div class="cns-field"><label>Reorder Level</label><input name="reorderLevel" type="number" value="20" /></div>
              <div class="cns-field"><label>Unit Cost (HKD)</label><input name="costHkd" type="number" step="0.01" value="2.50" /></div>
              <div class="cns-field"><label>Unit Selling Price (HKD)</label><input name="priceHkd" type="number" step="0.01" value="6.00" /></div>
              ${isDrug ? `
                <div class="cns-field"><label>Strength</label><input name="strength" placeholder="10MG" /></div>
                <label style="display:flex;align-items:center;gap:6px;"><input type="checkbox" name="dd" /> Dangerous Drug (DD)</label>
              ` : ''}
              <button type="submit" class="cns-btn cns-btn-primary">${esc(t('common.save'))}</button>
            </form>`
        };
        render();
        rootEl.querySelector('#cns-new-item-form').onsubmit = async (e) => {
          e.preventDefault();
          const fd = new FormData(e.target);
          await api.request('/api/v1/inventory/items', {
            method: 'POST',
            body: {
              clinicId: cid,
              type: isDrug ? 'DRUG' : 'CONSUMABLE',
              name: fd.get('name'),
              unit: fd.get('unit'),
              reorderLevel: Number(fd.get('reorderLevel')),
              unitCostCents: Math.round(Number(fd.get('costHkd')) * 100),
              unitSellingCents: Math.round(Number(fd.get('priceHkd')) * 100),
              drugDetails: isDrug ? { strength: fd.get('strength') || '', dangerousDrug: fd.get('dd') === 'on' } : null
            }
          });
          state.modal = null;
          refreshCurrentViewData();
        };
      } else if (act === 'inv-label') {
        const first = state.inventory.items?.[0];
        state.modal = {
          title: t('inventory.itemLabel'),
          html: `<div style="border:2px dashed #163b55;padding:14px;width:280px;font-size:12.5px;"><strong>CN Solutions Label</strong><div>${esc(first?.name || 'Item')}</div><div>Code: ${esc(first?.code || '')}</div></div>`
        };
        render();
      } else if (act === 'inv-export' || act === 'patients-export' || act === 'report-export') {
        if (act === 'report-export') {
          const out = await api.request('/api/v1/reports/export', {
            method: 'POST',
            body: { reportKey: state.selectedReportKey, clinicId: cid, scope: 'CLINIC', period: 'CUSTOM', startDate: '2026-01-01', endDate: '2027-12-31' }
          });
          downloadCsv(`${state.selectedReportKey}.csv`, out.csv);
        } else if (act === 'inv-export') {
          const lines = ['Code,Name,Stock,Reorder,UnitCostHKD', ...(state.inventory.items || []).map((i) => `"${i.code}","${i.name}",${i.stockOnHand},${i.reorderLevel},${(i.unitCostCents / 100).toFixed(2)}`)];
          downloadCsv('cns-inventory.csv', '\uFEFF' + lines.join('\n'));
        } else {
          const lines = ['PatientCode,EnglishName,ChineseName,Mobile', ...(state.patientDirectory.items || []).map((p) => `"${p.patientCode}","${p.englishName}","${p.chineseName}","${p.mobile}"`)];
          downloadCsv('cns-patients.csv', '\uFEFF' + lines.join('\n'));
        }
      } else if (act === 'toggle-adv-search') {
        state.showAdvancedPatientSearch = !state.showAdvancedPatientSearch;
        render();
      } else if (act === 'patient-reset-new') {
        state.editingPatient = createBlankPatientForm(cid);
        render();
      } else if ((act === 'patient-mailing-label' || act === 'patient-record-label') && state.editingPatient?.id) {
        const pt = state.editingPatient;
        state.modal = {
          title: act === 'patient-mailing-label' ? '郵遞標籤 Mailing Label' : '病歷咭標籤 Medical Record Label',
          html: `<div style="border:1px solid #0f172a;padding:14px;width:320px;"><strong>${esc(pt.patientCode)}</strong> — ${esc(pt.chineseName)} ${esc(pt.englishName)}<div>DOB: ${esc(pt.dateOfBirth || '-')} · Tel: ${esc(pt.mobile || '-')}</div><div>${esc(pt.addresses?.[0]?.fullAddress || '')}</div></div><button type="button" class="cns-btn cns-btn-primary" style="margin-top:10px;" onclick="window.print()">Print</button>`
        };
        render();
      } else if (act === 'patient-call-log' && state.editingPatient?.id) {
        const summary = window.prompt('Enter call summary:');
        if (summary) {
          await api.request(`/api/v1/patients/${state.editingPatient.id}/call-logs`, { method: 'POST', body: { clinicId: cid, summary } });
          showToast('Call log recorded.');
        }
      } else if (act === 'patient-add-recall' && state.editingPatient?.id) {
        const note = window.prompt('Recall follow-up note:', 'Follow-up review');
        if (note) {
          await api.request(`/api/v1/patients/${state.editingPatient.id}/recalls`, { method: 'POST', body: { clinicId: cid, recallDate: todayStr(), note } });
          showToast('Recall scheduled.');
        }
      } else if (act === 'recommend-slots') {
        const bf = rootEl.querySelector('#cns-frontdesk-booking-form');
        const fd = bf ? new FormData(bf) : new FormData();
        const docId = fd.get('doctorId') || state.clinicCtx.availableDoctors[0]?.id;
        const dt = fd.get('date') || state.selectedDate;
        const dur = fd.get('durationMinutes') || 15;
        const pref = fd.get('time') || '10:00';
        const rec = await api.request(`/api/v1/appointments/recommend-slots?clinicId=${cid}&doctorId=${docId}&date=${dt}&durationMinutes=${dur}&preferredTime=${pref}`);
        state.modal = {
          title: `Bitmap Recommended Slots (${rec.bitmapBytes}-byte cache · Est. Wait: ${rec.estimatedWaitRange})`,
          html: `
            <table class="cns-table">
              <thead><tr><th>Slot</th><th>Score</th><th>Fragmentation</th><th>Time Pref</th></tr></thead>
              <tbody>
                ${(rec.recommendations || []).map((r) => `
                  <tr><td><strong>${esc(r.time)}</strong> (${r.durationMinutes}m)</td><td><strong>${r.score}</strong></td><td>${r.breakdown.reducedCalendarFragmentation}</td><td>${r.breakdown.patientTimePreference}</td></tr>
                `).join('')}
              </tbody>
            </table>`
        };
        render();
      } else if (act === 'inv-forecast') {
        const fc = await api.request(`/api/v1/inventory/forecast?clinicId=${cid}`);
        state.modal = {
          title: `Predictive Stock Replenishment & Ledger Reconciliation (Reconciled: ${fc.allReconciled ? 'YES' : 'NO'})`,
          html: `
            <table class="cns-table">
              <thead><tr><th>Item</th><th>Avail</th><th>30d Avg/d</th><th>Reorder Pt</th><th>Days Rem.</th><th>Rec. Order</th><th>Status</th></tr></thead>
              <tbody>
                ${(fc.forecasts || []).map((f) => `
                  <tr>
                    <td><strong>${esc(f.name)}</strong></td><td>${f.available}</td><td>${f.avgDaily30d}</td>
                    <td>${f.reorderPoint}</td><td>${f.daysRemaining}d</td><td>${f.recommendedOrderQty}</td>
                    <td><span class="cns-pill ${f.status === 'NORMAL' ? 'cns-pill-ok' : (f.status === 'CRITICAL' ? 'cns-pill-danger' : 'cns-pill-warn')}">${esc(f.status)}</span></td>
                  </tr>`).join('')}
              </tbody>
            </table>`
        };
        render();
      } else if (act === 'seal-audit-batch') {
        const out = await api.request('/api/v1/audit-logs/seal-batch', { method: 'POST', body: {} });
        showToast(out.sealed ? `Sealed signed audit manifest #${out.manifest.batchSequence}` : 'All audit events are already sealed.');
        refreshCurrentViewData();
      } else if (act === 'print-page') {
        window.print();
      }
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function openBillingModalForQueue(q) {
    const cid = state.clinicCtx.activeClinicId;
    const invs = await api.request(`/api/v1/invoices?clinicId=${cid}&patientId=${q.patientId}`);
    const openInv = invs.find((i) => i.outstandingCents > 0 && i.status !== 'VOIDED');

    state.modal = {
      title: `Billing & Payment — ${q.patientCode} ${q.patientName}`,
      html: openInv
        ? `
          <div style="margin-bottom:12px;">
            <div><strong>Invoice:</strong> ${esc(openInv.invoiceNumber)} (${esc(openInv.status)})</div>
            <div>Total: ${hkd(openInv.totalCents)} · Paid: ${hkd(openInv.paidCents)} · <strong>Outstanding: ${hkd(openInv.outstandingCents)}</strong></div>
          </div>
          <form id="cns-pay-invoice-form" style="display:flex;flex-direction:column;gap:10px;">
            <div class="cns-field"><label>Payment Method</label><select name="method"><option value="CASH">Cash 現金</option><option value="CARD_POS">Visa/Master POS</option><option value="ALIPAY">AlipayHK</option></select></div>
            <div class="cns-field"><label>Amount (HKD)</label><input name="amountHkd" type="number" step="0.01" value="${(openInv.outstandingCents / 100).toFixed(2)}" required /></div>
            <button type="submit" class="cns-btn cns-btn-primary">Record Payment & Issue Receipt</button>
          </form>`
        : `
          <form id="cns-create-invoice-form" style="display:flex;flex-direction:column;gap:10px;">
            <div class="cns-field"><label>Charge Description</label><input name="description" value="Specialist Consultation 專科診金" required /></div>
            <div class="cns-field"><label>Fee (HKD)</label><input name="feeHkd" type="number" step="0.01" value="1200.00" required /></div>
            <div class="cns-field"><label>Discount (HKD)</label><input name="discountHkd" type="number" step="0.01" value="0.00" /></div>
            <button type="submit" class="cns-btn cns-btn-primary">Issue Invoice</button>
          </form>`
    };
    render();

    const payForm = rootEl.querySelector('#cns-pay-invoice-form');
    if (payForm) {
      payForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(payForm);
        await api.request(`/api/v1/invoices/${openInv.id}/payments`, {
          method: 'POST',
          idempotencyKey: newIdemKey('pay'),
          body: {
            method: fd.get('method'),
            amountCents: Math.round(Number(fd.get('amountHkd')) * 100),
            posTerminalCode: fd.get('method') !== 'CASH' ? 'POS-PH303A-01' : null
          }
        });
        await api.request(`/api/v1/queue/${q.id}/complete-task`, { method: 'POST', body: { task: 'billing' } });
        state.modal = null;
        showToast('Payment recorded and receipt issued.');
        refreshCurrentViewData();
      };
    }

    const createForm = rootEl.querySelector('#cns-create-invoice-form');
    if (createForm) {
      createForm.onsubmit = async (e) => {
        e.preventDefault();
        const fd = new FormData(createForm);
        await api.request('/api/v1/invoices', {
          method: 'POST',
          idempotencyKey: newIdemKey('inv'),
          body: {
            clinicId: cid,
            doctorId: q.doctorId,
            patientId: q.patientId,
            queueEntryId: q.id,
            discountCents: Math.round(Number(fd.get('discountHkd') || 0) * 100),
            items: [{ category: 'Consultation', description: fd.get('description'), quantity: 1, unitPriceCents: Math.round(Number(fd.get('feeHkd')) * 100) }]
          }
        });
        await openBillingModalForQueue(q);
      };
    }
  }

  function downloadCsv(filename, content) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  bootstrapSession();
}

  // --- Module: main.mjs ---

const rootEl = document.getElementById('app');
if (rootEl && window.__CNS_LOCALES__) {
  mountCnsApp(rootEl, window.__CNS_LOCALES__);
}

})();
