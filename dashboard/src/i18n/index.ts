import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      // Common
      language: 'Language',
      english: 'English',
      french: 'Français',
      guardian: 'GUARDIAN',
      tagline: 'Protecting children. Empowering parents.',
      taglineFr: 'Protéger les enfants. Responsabiliser les parents.',

      // Navigation
      dashboard: 'Dashboard',
      children: 'Children',
      devices: 'Devices',
      alerts: 'Alerts',
      reports: 'Reports',
      settings: 'Settings',

      // Security Status
      guardianActive: 'GUARDIAN ACTIVE',
      allSystemsSecure: 'All systems secure',
      alertWarning: 'ALERT',
      blockedContent: 'Blocked content',
      vpnActive: 'VPN',
      sslActive: 'SSL',
      aiActive: 'AI',
      behavioralActive: 'Behavioral',
      protectionDisabled: 'Protection disabled',
      reactivateVpn: 'reactivate GUARDIAN VPN immediately',
      certificateExpiring: 'SSL Certificate expires in {{days}} days',
      renewNow: 'Renew Now',

      // Auth
      login: 'Login',
      register: 'Register',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      forgotPassword: 'Forgot password?',
      noAccount: "Don't have an account?",
      hasAccount: 'Already have an account?',
      startFreeTrial: 'Start Free 14-Day Trial',
      noCreditCard: 'No credit card required',

      // Roles
      parent: 'Parent',
      schoolAdmin: 'School Admin',

      // Password Requirements
      passwordRequirements: 'Password requirements',
      min8Chars: 'Minimum 8 characters',
      oneUppercase: 'One uppercase letter',
      oneNumber: 'One number',
      oneSpecial: 'One special character',

      // Setup Wizard
      setupWizard: 'Security Setup',
      vpnPermission: 'Allow GUARDIAN to protect your network',
      vpnPermissionFr: 'Autoriser GUARDIAN à protéger votre réseau',
      activateVpnProtection: 'Activate VPN Protection',
      onDeviceProcessing: '100% On-Device Processing',

      sslCertificate: 'Install Security Certificate',
      sslCertificateFr: 'Installer le certificat de sécurité',
      installCertificate: 'Install Certificate',
      certificateInfo: 'Certificate Info',
      issuer: 'Issuer',
      validFor: 'Valid for',
      encryption: 'Encryption',
      status: 'Status',
      pending: 'PENDING',
      installing: 'INSTALLING',
      installed: 'INSTALLED',

      handScan: 'Register Your Hand',
      handScanFr: 'Enregistrer votre main',
      placeHandInFrame: 'Place the back of your hand inside the green frame',
      scanRegistered: 'Parent hand registered securely',
      scanNotRegistered: 'Scan not registered',
      usePinInstead: 'Use PIN instead',
      onlyGeometricStored: 'Only geometric measurements stored. Your image is never saved.',
      handDetected: 'Hand detected',
      lightingSufficient: 'Lighting sufficient',
      distanceOptimal: 'Distance optimal',
      livenessConfirmed: 'Liveness confirmed',

      behavioralCalibration: 'Calibrate Your Profile',
      behavioralCalibrationFr: 'Calibrer votre profil',
      tapTargets: 'Tap the 5 targets as they appear to calibrate your unique touch signature',
      touchPressure: 'Touch pressure',
      typingSpeed: 'Typing speed',
      motionSignature: 'Motion signature',
      calibrating: 'calibrating...',
      behavioralProfileSecured: 'Behavioral profile secured',

      setupComplete: 'Setup Complete',
      vpnTunnel: 'VPN Tunnel',
      handScanStatus: 'Hand Scan',
      behavioralProfile: 'Behavioral Profile',
      privacy: 'Privacy',
      startProtecting: 'Start Protecting',
      startProtectingFr: 'Commencer la protection',

      // Landing Page
      heroTitle: 'Protect Your Children Without Confiscating Their Phone',
      heroTitleFr: 'Protégez vos enfants sans confisquer leur téléphone',
      heroSubtitle: 'GUARDIAN uses a local VPN and behavioral AI to filter inappropriate content inside TikTok, Facebook, and X — and automatically knows who is holding the phone.',
      heroSubtitleFr: "GUARDIAN utilise un VPN local et une IA comportementale pour filtrer les contenus inappropriés à l'intérieur de TikTok, Facebook et X.",

      // Security Trust Badges
      onDeviceBadge: '100% On-Device Processing',
      noBiometricServer: 'No Biometric Data Stored on Servers',
      mandelaFellowship: 'Mandela Washington Fellowship 2025',
      rsa2048Encryption: 'RSA 2048-bit Encryption',

      // How It Works
      howItWorks: 'How It Works',
      step1: 'Install GUARDIAN on the family device',
      step2: 'Set up VPN and register your hand',
      step3: 'AI monitors all traffic in the background',
      step4: 'Receive instant alerts and decide in real time',

      // Value Blocks
      localVpn: 'Local VPN — Filters Inside Apps',
      localVpnDesc: "Unlike other solutions, GUARDIAN filters content INSIDE TikTok and Facebook by intercepting network traffic before it reaches the screen — without accessing app source code.",
      knowsHolder: 'Knows Who Holds the Phone',
      knowsHolderDesc: 'Behavioral AI analyzes touch pressure, typing speed, and hand geometry to automatically switch between parent and child profiles — zero effort.',
      alertUnder3Seconds: 'Alert in Under 3 Seconds',
      alertUnder3SecondsDesc: 'When content is blocked, you receive an instant push notification to approve or maintain the block from anywhere.',

      // Pricing
      pricing: 'Pricing',
      familyPlan: 'FAMILY',
      familyPrice: '$3/month or $30/year',
      upTo3Devices: 'Up to 3 devices',
      unlimitedVpn: 'Unlimited VPN filtering',
      realtimeAlerts: 'Real-time alerts',
      parentDashboard: 'Parent dashboard',
      behavioralDetection: 'Behavioral detection',

      schoolPlan: 'SCHOOL',
      schoolPrice: '$100/year per institution',
      unlimitedDevices: 'Unlimited devices',
      adminDashboard: 'Admin dashboard',
      weeklyReports: 'Weekly automated reports',
      prioritySupport: 'Priority support',
      bulkPolicy: 'Bulk policy management',

      // Security Section
      builtWithSecurity: 'Built with Security at Its Core',
      endToEndEncryption: 'End-to-end encryption on all data',
      zeroBiometricLeaves: 'Zero biometric data leaves the device',
      sslInspectionLocal: 'SSL inspection with local certificate only',
      behavioralEncryptedHash: 'Behavioral data stored as encrypted hash',
      gdprCompliant: 'GDPR-compliant data handling',
      openAuditLog: 'Open audit log for full transparency',

      // Testimonials
      testimonials: 'What Parents Say',
      testimonial1: 'My 13-year-old can no longer access violent videos on TikTok. GUARDIAN blocks content even inside the app, not just the app itself.',
      testimonial1Name: 'Mary K., mother of 2, Douala',
      testimonial2: 'We installed GUARDIAN on 40 computers in 30 minutes. The school admin dashboard gives us full control.',
      testimonial2Name: 'Benedict E., Private School Principal, Bafoussam',

      // Footer
      privacyPolicy: 'Privacy Policy',
      termsOfService: 'Terms of Service',
      securityReport: 'Security Report',
      contact: 'Contact',
      guardianCorp: 'GUARDIAN Corp — Douala, Cameroon',

      // Dashboard
      contentBlockedToday: 'Content Blocked Today',
      sinceYesterday: 'since yesterday',
      protectedDevices: 'Protected Devices',
      allSecure: 'all secure',
      pendingAlerts: 'Pending Alerts',
      decisionRequired: 'Decision required',
      subscriptionDaysLeft: 'Subscription Days Left',
      renew: 'Renew',

      // Security Systems
      securitySystemsStatus: 'Security Systems Status',
      trafficIntercepted: 'Traffic intercepted',
      packets: 'packets/min',
      uptime: 'uptime',
      last30Days: 'last 30 days',
      certificateValid: 'VALID',
      certificateExpired: 'EXPIRED',
      notInstalled: 'NOT INSTALLED',
      expires: 'Expires',
      days: 'days',
      aiClassification: 'AI Classification',
      model: 'Model',
      latency: 'Latency',
      avg: 'Avg',
      wellWithinTarget: 'well within 100ms target',
      behavioralDetectionTitle: 'Behavioral Detection',
      childDetected: 'Child detected',
      parentDetected: 'Parent detected',
      confidence: 'confidence',
      method: 'Method',
      touchPressureTyping: 'Touch pressure + typing speed',
      handScanRecognized: 'Hand scan recognized',
      enhancedProtection: 'Enhanced protection active',
      normalAccess: 'Normal access',
      lastCheck: 'Last check',
      secondsAgo: 'seconds ago',

      // Encryption
      encryptionEnabled: 'ENABLED',
      allLocalDataEncrypted: 'all local data encrypted',
      compliant: 'COMPLIANT',
      bytesSentToServers: 'bytes of biometric data sent to servers',

      // Who is holding
      whoIsHolding: 'Who is holding the device?',

      // Alerts
      activeAlerts: 'Active Alerts',
      highRisk: 'HIGH RISK',
      urlCheck: 'URL check',
      domainNotBlacklisted: 'Domain not blacklisted',
      textAnalysis: 'Text analysis',
      violentTermsDetected: 'Violent terms detected',
      imageAnalysis: 'Image analysis',
      visualViolence: 'Visual violence',
      approveThisOnce: 'Approve This Once',
      blockPermanently: 'Block Permanently',
      blockPermanentlyFor: 'Block Permanently for {{app}}',
      viewFullDetails: 'View Full Details',

      // Activity
      recentActivity: 'Recent Activity',
      blocked: 'BLOCKED',
      allowed: 'ALLOWED',
      violence: 'Violence',
      adult: 'Adult',
      hateSpeech: 'Hate speech',
      scams: 'Scams',
      gambling: 'Gambling',
      drugs: 'Drugs',
      pendingStatus: 'PENDING',
      suspiciousUrl: 'Suspicious URL',
      safe: 'Safe',

      // Security Architecture
      securityArchitecture: 'Security Architecture — GUARDIAN Protection Layers',
      allApplications: 'All Applications',
      layer1Vpn: 'LAYER 1: VPN TUNNEL — Android VpnService API',
      trafficBeforeScreen: 'Traffic intercepted BEFORE reaching screen',
      noExternalServer: 'No external server — 100% on this device',
      layer2Ssl: 'LAYER 2: SSL INSPECTION',
      httpsTrafficDecrypted: 'HTTPS traffic decrypted locally, analyzed, re-encrypted',
      layer3Ai: 'LAYER 3: AI CLASSIFICATION ENGINE',
      todaysAnalyses: "Today's analyses",
      layer4Behavioral: 'LAYER 4: BEHAVIORAL DETECTION',
      decisionEngine: 'DECISION ENGINE',
      blockThreshold: 'Block threshold',
      configurable: 'configurable',

      // Security Metrics
      securityMetrics: 'Security Metrics',
      vpnUptime: 'VPN Uptime',
      vpnLatencyAdded: 'VPN Latency added',
      falsePositiveRate: 'False positive rate',
      dataSentToServers: 'Data sent to servers',
      certificateValidity: 'Certificate validity',
      daysRemaining: 'days remaining',
      lastSecurityAudit: 'Last security audit',

      // Audit Log
      auditLog: 'Audit Log',
      lastEvents: 'last {{count}} events',
      exportPdf: 'Export as PDF',

      // Alert Detail
      securityAlert: 'SECURITY ALERT',
      child: 'Child',
      device: 'Device',
      time: 'Time',
      severity: 'Severity',
      detectionBreakdown: 'Detection Breakdown',
      contentType: 'Content type',
      app: 'App',
      urlHash: 'URL hash',
      securityLayerAnalysis: 'Security Layer Analysis',
      layer1VpnStatus: 'Traffic intercepted successfully',
      layer2SslStatus: 'HTTPS content decrypted for analysis',
      layer3AiStatus: 'AI Analysis',
      urlBlacklist: 'URL blacklist',
      notOnBlacklist: 'Not on blacklist',
      combinedScore: 'Combined score',
      exceedsThreshold: 'EXCEEDS {{threshold}}% THRESHOLD',
      decisionAutoBlocked: 'AUTO-BLOCKED',
      layer4BehavioralStatus: 'Behavioral Detection',
      maximumProtection: 'Maximum protection applied',

      // Hand Scan Verification
      parentHandScanRequired: 'Parent hand scan required to approve',
      scanToApprove: 'Scan to Approve',
      enterPinInstead: 'Enter PIN instead',
      reauthRequired: 'Re-authentication required for approvals',
      contentAccessibleSession: 'Content will be accessible for this session only',
      allFutureBlocked: 'All future {{type}} content on {{app}} will be blocked',
      adjustFilterSettings: 'Adjust Filter Settings for {{name}}',
      contactSupport: 'Contact Support',

      // Pattern Analysis
      patternAnalysis: 'Pattern Analysis',
      alertWeek: '{{count}}{{ordinal}} {{app}} alert this week',
      patternDetected: 'Pattern detected: repeated access attempts',
      riskLevel: 'Risk level',
      mediumHigh: 'MEDIUM-HIGH',
      suggestion: 'Suggestion',
      considerRestricting: 'Consider restricting {{app}} for {{name}}',
      restrict: 'Restrict',
      dismiss: 'Dismiss',
      similarPastAlerts: 'Similar Past Alerts',

      // Child Profile
      profile: 'Profile',
      age: 'Age',
      protection: 'Protection',
      strict: 'STRICT',
      moderate: 'MODERATE',
      light: 'LIGHT',
      securityScore: 'Security Score',

      // VPN Filtering
      vpnFiltering: 'VPN Filtering',
      textAnalysisLabel: 'Text analysis',
      imageAnalysisLabel: 'Image analysis',
      urlBlacklistLabel: 'URL blacklist',
      httpsInspection: 'HTTPS inspection',
      alwaysOn: 'always on',
      realtimeBlocking: 'Real-time blocking',

      // Content Categories
      contentCategories: 'Content Categories',
      violenceCategory: 'Violence',
      adultContentCategory: 'Adult content',
      hateSpeechCategory: 'Hate speech',
      scamsPhishing: 'Scams & phishing',
      gamblingCategory: 'Gambling',
      alcoholTobacco: 'Alcohol/tobacco',
      addCustomCategory: 'Add custom category',

      // AI Threshold
      aiBlockThreshold: 'AI Block Threshold',
      autoBlockThreshold: 'Auto-block when AI confidence exceeds {{level}}%',
      riskInfo: 'Risk info',
      moreBlocksFewerMisses: 'More blocks, fewer misses',
      fewerBlocksSomePass: 'Fewer blocks, some content may pass',

      // Behavioral Security
      behavioralSecurityProfile: 'Behavioral Security',
      baselineEstablished: 'Baseline established',
      touchPressurePattern: 'Touch pressure pattern',
      typingSpeedProfile: 'Typing speed profile',
      motionSignatureProfile: 'Motion signature',
      calibrated: 'calibrated',
      lastDetection: 'Last detection',
      unknownDetectionsToday: 'Unknown detections today',
      lockAfterUnknown: 'Lock to child profile after 3 unknown detections',
      recalibrateProfile: 'Recalibrate Profile',

      // Hand Scan Profile
      handScanSecurity: 'Hand Scan Security',
      parentScan: 'Parent scan',
      detectionMode: 'Detection mode',
      unknownHandDetected: 'Unknown hand detected → instant parent alert',
      lastScanCheck: 'Last scan check',
      rescanParentHand: 'Re-scan Parent Hand',
      geometricHashOnly: 'No image stored. Geometric hash only.',

      // App Permissions
      appPermissions: 'App Permissions',
      restricted: 'RESTRICTED',
      filterActive: 'filter active',
      blockedApp: 'BLOCKED',
      appBlockedEntirely: 'app blocked entirely',
      addCustomApp: 'Add custom app',

      // Time Schedule
      timeSchedule: 'Time Schedule',
      protectedHours: 'Protected hours highlighted',
      schoolHours: 'School hours (7am-5pm)',
      bedtime: 'Bedtime (10pm-6am)',
      weekendEnhanced: 'Weekend enhanced',
      protection247: '24/7 Protection',

      // Add Child
      addChild: 'Add Child',
      name: 'Name',
      protectionLevel: 'Protection level',
      linkDevice: 'Link device',
      pairingCode: 'QR code or pairing code',

      // History & Reports
      thisMonth: 'This month',
      mostBlocked: 'Most blocked',
      falsePositives: 'false positives',
      acceptableRange: 'within acceptable range',

      // Filter Bar
      filterChild: 'Child',
      filterApp: 'App',
      contentTypeFilter: 'Content type',
      decisionFilter: 'Decision',
      securityLayer: 'Security layer',
      dateRange: 'Date range',
      resetFilters: 'Reset filters',
      all: 'All',

      // Data Table
      exportCsv: 'Export CSV',

      // Charts
      weeklySecurityChart: 'Weekly Security Chart',
      monthlySecurityReport: 'Monthly Security Report Card',
      totalRequestsAnalyzed: 'Total requests analyzed',
      improvementVsLastMonth: 'Security improvement vs last month',
      downloadSecurityReport: 'Download Security Report PDF',

      // Settings
      vpnSecurity: 'VPN Security',
      deactivate: 'Deactivate',
      requiresAuth: 'requires auth',
      renewCertificate: 'Renew Certificate',
      vpnReconnect: 'VPN reconnect',
      killSwitch: 'Kill switch',
      blockAllTrafficVpn: 'Block all traffic if VPN disconnects',

      // AI Security
      aiSecurity: 'AI Security',
      lastUpdated: 'Last updated',
      operational: 'OPERATIONAL',
      checkForUpdates: 'Check for Updates',
      integrityCheck: 'Integrity check',
      passed: 'Passed',

      // Biometric Security
      biometricSecurity: 'Biometric Security',
      lastCalibration: 'Last calibration',
      pinFallback: 'PIN fallback',
      configured: 'CONFIGURED',
      changePin: 'Change PIN',
      strength: 'Strength',
      strong: 'STRONG',

      // Authentication
      authentication: 'Authentication',
      sessionTimeout: 'Session timeout',
      minutes: 'minutes',
      reauthForApprovals: 'Re-auth for approvals',
      failedAttemptLockout: 'Failed attempt lockout',
      attemptsMin: 'attempts → {{min}} min',
      twoFactorLogin: 'Two-factor on login',

      // Privacy & Data
      privacyData: 'Privacy & Data',
      allProcessingOnDevice: 'All processing: 100% ON THIS DEVICE',
      biometricDataOnServer: 'Biometric data on server',
      localDataEncryption: 'Local data encryption',
      dataRetention: 'Data retention',
      downloadMyData: 'Download My Data',
      deleteAllData: 'Delete All Data',
      dangerZone: 'danger zone',

      // Account
      accountSection: 'Account',
      phone: 'Phone',
      securityQuestions: 'Security questions',
      deleteAccount: 'Delete account',

      // Subscription
      subscription: 'Subscription',
      nextBilling: 'Next billing',
      devicesUsed: 'devices used',
      switchToAnnual: 'Switch to Annual — Save 17%',
      payment: 'Payment',
      mobileMoney: 'Mobile Money (MTN/Orange)',
      invoiceDownload: 'Invoice download',
      cancel: 'Cancel',
      requiresConfirmation: 'requires confirmation',

      // Device Linking
      deviceLinking: 'Device Linking',
      qrCodeNewDevice: 'QR code for new device',
      linkedDevices: 'Linked devices',
      lastSeen: 'Last seen',
      remove: 'Remove',

      // Notifications
      notifications: 'Notifications',
      smsFallback: 'SMS fallback (if push fails 30s)',
      emailDigest: 'Email digest',
      quietHours: 'Quiet hours',
      sendTestNotification: 'Send Test Notification',
      appliesInstantly: 'Applies instantly site-wide',

      // School Admin Dashboard
      fleetOverview: 'Fleet Overview',
      totalDevices: 'Total devices',
      vpnActiveCount: 'VPN active',
      sslCertificatesValid: 'SSL certificates valid',
      activeAlertsToday: 'Active alerts today',
      activeSessions: 'Active sessions',
      offlineDevices: 'Offline devices',
      fleetSecurityStatus: 'Fleet Security Status',
      vpnGuardianActive: 'VPN Guardian active on {{count}}/{{total}} devices',
      sslInspectionCount: 'SSL inspection',
      certificatesInstalled: 'certificates installed',
      lastFleetScan: 'Last fleet security scan',
      overallFleetScore: 'Overall fleet security score',
      forceSecuritySync: 'Force Security Sync',

      // Device Table
      room: 'Room',
      vpn: 'VPN',
      ssl: 'SSL',
      actions: 'Actions',
      bulkSelectApply: 'Bulk select + apply policy/security settings',
      filterByRoom: 'Filter by room/class/security status',

      // Policy Management
      policyManagement: 'Policy & Security Management',
      perClassroom: 'Per classroom',
      classA: 'Class 6A',
      strictSecurityPolicy: 'STRICT security policy',
      moderateSecurityPolicy: 'MODERATE security policy',
      oneClickApply: 'One-click apply to all devices in class',
      securitySettingsPerClass: 'Security settings per class',
      categoriesBlocked: 'Categories blocked',
      allowedHours: 'Allowed hours',
      customBlockedApps: 'Custom blocked app list per class',

      // Weekly Report
      weeklySecurityReport: 'Weekly Security Report',
      autoGenerated: 'Auto-generated every Monday 7am',
      fleetMetrics: 'Fleet metrics',
      totalRequests: 'Total requests',
      other: 'Other',
      downloadPdfExcel: 'Download PDF / Excel',
      emailReport: 'Email report',

      // License & Billing
      licenseBilling: 'License & Billing',
      licenseKey: 'License key',
      daysRemainingLabel: 'Days remaining',
      renewLicense: 'Renew License',
      supportContact: 'Support contact',

      // Misc
      viewAlert: 'View Alert',
      respondNow: 'Respond Now',
      protect: 'Protect',
      loading: 'Loading...',
      error: 'Error',
      success: 'Success',
      save: 'Save',
      continue: 'Continue',
      skip: 'Skip',
      next: 'Next',
      previous: 'Previous',
      finish: 'Finish',
      close: 'Close',
      yes: 'Yes',
      no: 'No',
      or: 'or',
      and: 'and',
      with: 'with',
      without: 'without'
    }
  },
  fr: {
    translation: {
      // Common
      language: 'Langue',
      english: 'Anglais',
      french: 'Français',
      guardian: 'GUARDIAN',
      tagline: 'Protéger les enfants. Responsabiliser les parents.',
      taglineFr: 'Protecting children. Empowering parents.',

      // Navigation
      dashboard: 'Tableau de bord',
      children: 'Enfants',
      devices: 'Appareils',
      alerts: 'Alertes',
      reports: 'Rapports',
      settings: 'Paramètres',

      // Security Status
      guardianActive: 'GUARDIAN ACTIF',
      allSystemsSecure: 'Tous les systèmes sécurisés',
      alertWarning: 'ALERTE',
      blockedContent: 'Contenu bloqué',
      vpnActive: 'VPN',
      sslActive: 'SSL',
      aiActive: 'IA',
      behavioralActive: 'Comportement',
      protectionDisabled: 'Protection désactivée',
      reactivateVpn: 'réactiver le VPN GUARDIAN immédiatement',
      certificateExpiring: 'Le certificat SSL expire dans {{days}} jours',
      renewNow: 'Renouveler',

      // Auth
      login: 'Connexion',
      register: 'Inscription',
      email: 'E-mail',
      password: 'Mot de passe',
      confirmPassword: 'Confirmer le mot de passe',
      forgotPassword: 'Mot de passe oublié ?',
      noAccount: "Vous n'avez pas de compte ?",
      hasAccount: 'Vous avez déjà un compte ?',
      startFreeTrial: 'Commencer l\'essai gratuit de 14 jours',
      noCreditCard: 'Aucune carte de crédit requise',

      // Roles
      parent: 'Parent',
      schoolAdmin: 'Admin École',

      // Password Requirements
      passwordRequirements: 'Exigences du mot de passe',
      min8Chars: 'Minimum 8 caractères',
      oneUppercase: 'Une lettre majuscule',
      oneNumber: 'Un chiffre',
      oneSpecial: 'Un caractère spécial',

      // Setup Wizard
      setupWizard: 'Configuration de Sécurité',
      vpnPermission: 'Autoriser GUARDIAN à protéger votre réseau',
      vpnPermissionFr: 'Allow GUARDIAN to protect your network',
      activateVpnProtection: 'Activer la Protection VPN',
      onDeviceProcessing: '100% de Traitement sur Appareil',

      sslCertificate: 'Installer le Certificat de Sécurité',
      sslCertificateFr: 'Install Security Certificate',
      installCertificate: 'Installer le Certificat',
      certificateInfo: 'Informations du Certificat',
      issuer: 'Émetteur',
      validFor: 'Valide pendant',
      encryption: 'Chiffrement',
      status: 'Statut',
      pending: 'EN ATTENTE',
      installing: 'INSTALLATION',
      installed: 'INSTALLÉ',

      handScan: 'Enregistrer votre Main',
      handScanFr: 'Register Your Hand',
      placeHandInFrame: "Placez le dos de votre main à l'intérieur du cadre vert",
      scanRegistered: 'Main parentale enregistrée en toute sécurité',
      scanNotRegistered: 'Scan non enregistré',
      usePinInstead: 'Utiliser le PIN à la place',
      onlyGeometricStored: 'Seules les mesures géométriques sont stockées. Votre image n\'est jamais enregistrée.',
      handDetected: 'Main détectée',
      lightingSufficient: 'Éclairage suffisant',
      distanceOptimal: 'Distance optimale',
      livenessConfirmed: 'Vie confirmée',

      behavioralCalibration: 'Calibrer votre Profil',
      behavioralCalibrationFr: 'Calibrate Your Profile',
      tapTargets: 'Touchez les 5 cibles au fur et à mesure pour calibrer votre signature tactile unique',
      touchPressure: 'Pression tactile',
      typingSpeed: 'Vitesse de frappe',
      motionSignature: 'Signature de mouvement',
      calibrating: 'calibrage...',
      behavioralProfileSecured: 'Profil comportemental sécurisé',

      setupComplete: 'Configuration Terminée',
      vpnTunnel: 'Tunnel VPN',
      handScanStatus: 'Scan de Main',
      behavioralProfile: 'Profil Comportemental',
      privacy: 'Confidentialité',
      startProtecting: 'Commencer la Protection',
      startProtectingFr: 'Start Protecting',

      // Landing Page
      heroTitle: "Protégez vos enfants sans confisquer leur téléphone",
      heroTitleFr: 'Protect Your Children Without Confiscating Their Phone',
      heroSubtitle: "GUARDIAN utilise un VPN local et une IA comportementale pour filtrer les contenus inappropriés à l'intérieur de TikTok, Facebook et X.",
      heroSubtitleFr: 'GUARDIAN uses a local VPN and behavioral AI to filter inappropriate content inside TikTok, Facebook, and X — and automatically knows who is holding the phone.',

      // Security Trust Badges
      onDeviceBadge: '100% de Traitement sur Appareil',
      noBiometricServer: 'Aucune Donnée Biométrique Stockée sur Serveurs',
      mandelaFellowship: 'Mandela Washington Fellowship 2025',
      rsa2048Encryption: 'Chiffrement RSA 2048-bit',

      // How It Works
      howItWorks: 'Comment ça marche',
      step1: 'Installez GUARDIAN sur l\'appareil familial',
      step2: 'Configurez le VPN et enregistrez votre main',
      step3: "L'IA surveille tout le trafic en arrière-plan",
      step4: 'Recevez des alertes instantanées et décidez en temps réel',

      // Value Blocks
      localVpn: 'VPN Local — Filtre à l\'Intérieur des Apps',
      localVpnDesc: "Contrairement aux autres solutions, GUARDIAN filtre le contenu À L'INTÉRIEUR de TikTok et Facebook en interceptant le trafic réseau avant qu'il n'atteigne l'écran.",
      knowsHolder: 'Sait Qui Tient le Téléphone',
      knowsHolderDesc: "L'IA comportementale analyse la pression tactile, la vitesse de frappe et la géométrie de la main pour basculer automatiquement entre les profils parent et enfant.",
      alertUnder3Seconds: 'Alerte en Moins de 3 Secondes',
      alertUnder3SecondsDesc: 'Quand le contenu est bloqué, vous recevez une notification push instantanée pour approuver ou maintenir le blocage.',

      // Pricing
      pricing: 'Tarification',
      familyPlan: 'FAMILLE',
      familyPrice: '3$/mois ou 30$/an',
      upTo3Devices: 'Jusqu\'à 3 appareils',
      unlimitedVpn: 'Filtrage VPN illimité',
      realtimeAlerts: 'Alertes en temps réel',
      parentDashboard: 'Tableau de bord parent',
      behavioralDetection: 'Détection comportementale',

      schoolPlan: 'ÉCOLE',
      schoolPrice: '100$/an par institution',
      unlimitedDevices: 'Appareils illimités',
      adminDashboard: 'Tableau de bord admin',
      weeklyReports: 'Rapports automatisés hebdomadaires',
      prioritySupport: 'Support prioritaire',
      bulkPolicy: 'Gestion de politique en masse',

      // Security Section
      builtWithSecurity: 'Construit avec la Sécurité au Cœur',
      endToEndEncryption: 'Chiffrement de bout en bout sur toutes les données',
      zeroBiometricLeaves: 'Zéro donnée biométrique ne quitte l\'appareil',
      sslInspectionLocal: 'Inspection SSL avec certificat local uniquement',
      behavioralEncryptedHash: 'Données comportementales stockées en hash chiffré',
      gdprCompliant: 'Gestion des données conforme RGPD',
      openAuditLog: 'Journal d\'audit ouvert pour transparence totale',

      // Testimonials
      testimonials: 'Ce que Disent les Parents',
      testimonial1: 'Mon fils de 13 ans ne peut plus accéder aux vidéos violentes sur TikTok. GUARDIAN bloque le contenu même à l\'intérieur de l\'app.',
      testimonial1Name: 'Marie K., mère de 2 enfants, Douala',
      testimonial2: 'Nous avons installé GUARDIAN sur 40 ordinateurs en 30 minutes. Le tableau de bord admin nous donne un contrôle total.',
      testimonial2Name: 'Benoît E., Directeur d\'École Privée, Bafoussam',

      // Dashboard
      contentBlockedToday: 'Contenu Bloqué Aujourd\'hui',
      sinceYesterday: 'depuis hier',
      protectedDevices: 'Appareils Protégés',
      allSecure: 'tous sécurisés',
      pendingAlerts: 'Alertes en Attente',
      decisionRequired: 'Décision requise',
      subscriptionDaysLeft: 'Jours d\'Abonnement Restants',
      renew: 'Renouveler',

      // Security Systems
      securitySystemsStatus: 'État des Systèmes de Sécurité',
      trafficIntercepted: 'Trafic intercepté',
      packets: 'paquets/min',
      uptime: 'disponibilité',
      last30Days: '30 derniers jours',
      certificateValid: 'VALIDE',
      certificateExpired: 'EXPIRÉ',
      notInstalled: 'NON INSTALLÉ',
      expires: 'Expire',
      days: 'jours',
      aiClassification: 'Classification IA',
      model: 'Modèle',
      latency: 'Latence',
      avg: 'Moy',
      wellWithinTarget: 'bien dans la cible de 100ms',
      behavioralDetectionTitle: 'Détection Comportementale',
      childDetected: 'Enfant détecté',
      parentDetected: 'Parent détecté',
      confidence: 'confiance',
      method: 'Méthode',
      touchPressureTyping: 'Pression tactile + vitesse de frappe',
      handScanRecognized: 'Scan de main reconnu',
      enhancedProtection: 'Protection renforcée active',
      normalAccess: 'Accès normal',
      lastCheck: 'Dernière vérification',
      secondsAgo: 'secondes',

      // Encryption
      encryptionEnabled: 'ACTIVÉ',
      allLocalDataEncrypted: 'toutes les données locales chiffrées',
      compliant: 'CONFORME',
      bytesSentToServers: 'octets de données biométriques envoyés aux serveurs',

      // Who is holding
      whoIsHolding: 'Qui tient l\'appareil ?',

      // Alerts
      activeAlerts: 'Alertes Actives',
      highRisk: 'HAUT RISQUE',
      urlCheck: 'Vérification URL',
      domainNotBlacklisted: 'Domaine non sur liste noire',
      textAnalysis: 'Analyse de texte',
      violentTermsDetected: 'Termes violents détectés',
      imageAnalysis: 'Analyse d\'image',
      visualViolence: 'Violence visuelle',
      approveThisOnce: 'Approuver Cette Fois',
      blockPermanently: 'Bloquer Définitivement',
      viewFullDetails: 'Voir Détails Complets',

      // Activity
      recentActivity: 'Activité Récente',
      blocked: 'BLOQUÉ',
      allowed: 'AUTORISÉ',
      violence: 'Violence',
      adult: 'Adulte',
      hateSpeech: 'Discours de haine',
      scams: 'Arnaques',
      gambling: 'Jeux d\'argent',
      drugs: 'Drogues',
      pendingStatus: 'EN ATTENTE',
      suspiciousUrl: 'URL suspecte',
      safe: 'Sûr',

      // Settings
      vpnSecurity: 'Sécurité VPN',
      deactivate: 'Désactiver',
      requiresAuth: 'authentification requise',
      renewCertificate: 'Renouveler Certificat',
      vpnReconnect: 'Reconnexion VPN',
      killSwitch: 'Interrupteur',
      blockAllTrafficVpn: 'Bloquer tout le trafic si le VPN se déconnecte',
      aiSecurity: 'Sécurité IA',
      lastUpdated: 'Dernière mise à jour',
      operational: 'OPÉRATIONNEL',
      checkForUpdates: 'Vérifier Mises à jour',
      integrityCheck: 'Vérification d\'intégrité',
      passed: 'Réussi',
      biometricSecurity: 'Sécurité Biométrique',
      parentScan: 'Scan parental',
      detectionMode: 'Mode détection',
      unknownHandDetected: 'Main inconnue détectée → alerte parent instantanée',
      lastScanCheck: 'Dernière vérification scan',
      rescanParentHand: 'Rescanner Main Parentale',
      geometricHashOnly: 'Aucune image stockée. Hash géométrique uniquement.',
      appPermissions: 'Permissions d\'App',
      restricted: 'RESTREINT',
      filterActive: 'filtre actif',
      blockedApp: 'BLOQUÉ',
      appBlockedEntirely: 'app entièrement bloquée',
      addCustomApp: 'Ajouter app personnalisée',
      timeSchedule: 'Planning Horaire',
      protectedHours: 'Heures protégées en surbrillance',
      schoolHours: 'Heures d\'école (7h-17h)',
      bedtime: 'Coucher (22h-6h)',
      weekendEnhanced: 'Weekend renforcé',
      protection247: 'Protection 24/7',
      addChild: 'Ajouter Enfant',
      name: 'Nom',
      protectionLevel: 'Niveau de protection',
      linkDevice: 'Lier appareil',
      pairingCode: 'Code QR ou code d\'appariement',

      // Misc
      viewAlert: 'Voir Alerte',
      respondNow: 'Répondre Maintenant',
      protect: 'Protéger',
      loading: 'Chargement...',
      error: 'Erreur',
      success: 'Succès',
      save: 'Enregistrer',
      cancel: 'Annuler',
      continue: 'Continuer',
      skip: 'Passer',
      next: 'Suivant',
      previous: 'Précédent',
      finish: 'Terminer',
      close: 'Fermer',
      yes: 'Oui',
      no: 'Non',
      or: 'ou',
      and: 'et',
      with: 'avec',
      without: 'sans'
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;