import type { Locale, LocalizedString } from '@/types/domain';

export interface Dictionary {
  brand: {
    tagline: string;
    subtitle: string;
  };
  nav: {
    home: string;
    explore: string;
    map: string;
    compare: string;
    trackBooking: string;
    apiDocs: string;
    login: string;
    register: string;
    logout: string;
    account: string;
    partnerPortal: string;
    adminDashboard: string;
    menu: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    searchPlaceholder: string;
    searchButton: string;
    ctaExplore: string;
    ctaMap: string;
    statsGyms: string;
    statsDistricts: string;
    statsVerified: string;
    statsOpen24: string;
    chipUnder1000: string;
    chipSalaya: string;
    statsFreeTrial: string;
    exploreByDistrict: string;
    gymCountLabel: string;
    guestFriendlyBooking: string;
    howItWorks: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
    step3Title: string;
    step3Body: string;
    gymPartners: string;
    partnerHeadline: string;
    partnerSub: string;
    partnerCta: string;
  };
  footer: {
    platform: string;
  };
  discovery: {
    featuredTitle: string;
    featuredSubtitle: string;
    allGymsTitle: string;
    showingCount: string;
    noResultsTitle: string;
    noResultsBody: string;
    resetFilters: string;
    sortLabel: string;
    sortFeatured: string;
    sortRating: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortNearest: string;
    sortNewest: string;
    filters: string;
    district: string;
    allDistricts: string;
    priceRange: string;
    maxPrice: string;
    priceUnit: string;
    allUnits: string;
    perDay: string;
    perMonth: string;
    amenities: string;
    open24Only: string;
    verifiedOnly: string;
    minRating: string;
    apply: string;
    clearAll: string;
    viewDetails: string;
    bookTrial: string;
    addToCompare: string;
    removeFromCompare: string;
    saveFavorite: string;
    savedFavorite: string;
    startingFrom: string;
    verified: string;
    open24h: string;
    reviews: string;
    kmAway: string;
  };
  map: {
    title: string;
    subtitle: string;
    useMyLocation: string;
    locating: string;
    locationError: string;
    radiusLabel: string;
    anyDistance: string;
    listToggle: string;
    mapToggle: string;
    directions: string;
  };
  gymDetail: {
    overview: string;
    plans: string;
    amenities: string;
    openingHours: string;
    location: string;
    contact: string;
    website: string;
    visitWebsite: string;
    getDirections: string;
    bookFreeTrial: string;
    verifiedBadge: string;
    reviewsTitle: string;
    writeReview: string;
    yourRating: string;
    yourComment: string;
    commentPlaceholder: string;
    submitReview: string;
    loginToReview: string;
    noReviewsYet: string;
    ratingBreakdown: string;
    perks: string;
    similarGyms: string;
    backToExplore: string;
    pendingBanner: string;
    rejectedBanner: string;
  };
  booking: {
    modalTitle: string;
    modalSubtitle: string;
    fullName: string;
    email: string;
    phone: string;
    selectPlan: string;
    preferredDate: string;
    timeSlot: string;
    notes: string;
    notesPlaceholder: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    bookingCode: string;
    printTicket: string;
    trackPass: string;
    downloadQr: string;
    trackTitle: string;
    trackSubtitle: string;
    enterCodePlaceholder: string;
    lookupButton: string;
    notFound: string;
    guestLabel: string;
    checkedInAt: string;
  };
  compare: {
    title: string;
    subtitle: string;
    barSelected: string;
    compareNow: string;
    clear: string;
    maxReached: string;
    emptyTitle: string;
    emptyBody: string;
    browseGyms: string;
    attribute: string;
    price: string;
    rating: string;
    district: string;
    hours: string;
    amenities: string;
    contact: string;
    verified: string;
    bestValue: string;
    topRated: string;
  };
  auth: {
    loginTitle: string;
    loginSubtitle: string;
    registerTitle: string;
    registerSubtitle: string;
    name: string;
    email: string;
    password: string;
    phone: string;
    accountType: string;
    roleMember: string;
    roleOwner: string;
    signIn: string;
    signingIn: string;
    createAccount: string;
    creatingAccount: string;
    continueWithGoogle: string;
    orDivider: string;
    noAccount: string;
    haveAccount: string;
    quickDemoTitle: string;
    quickDemoSubtitle: string;
    invalidCredentials: string;
    registerSuccess: string;
  };
  account: {
    title: string;
    subtitle: string;
    profileTab: string;
    favoritesTab: string;
    bookingsTab: string;
    reviewsTab: string;
    saveProfile: string;
    profileSaved: string;
    noFavorites: string;
    noBookings: string;
    noReviews: string;
    cancelBooking: string;
  };
  partner: {
    title: string;
    subtitle: string;
    overviewTab: string;
    myGymsTab: string;
    bookingsTab: string;
    checkInTab: string;
    addGym: string;
    editGym: string;
    submitForReview: string;
    confirmBooking: string;
    checkInNow: string;
    cancel: string;
    scannerTitle: string;
    scannerSubtitle: string;
    verifyAndCheckIn: string;
    totalGyms: string;
    totalBookings: string;
    checkedIn: string;
    avgRating: string;
  };
  admin: {
    title: string;
    subtitle: string;
    analyticsTab: string;
    gymsTab: string;
    usersTab: string;
    bookingsTab: string;
    approve: string;
    reject: string;
    verifyToggle: string;
    rejectionReason: string;
    changeRole: string;
    totalUsers: string;
    pendingApproval: string;
    totalReviews: string;
    bookingsTrend: string;
    gymsByDistrict: string;
    topGyms: string;
  };
  apiDocs: {
    title: string;
    subtitle: string;
    endpoints: string;
    authLabel: string;
    publicLabel: string;
  };
  status: {
    PENDING: string;
    APPROVED: string;
    REJECTED: string;
    CONFIRMED: string;
    CHECKED_IN: string;
    CANCELLED: string;
  };
  common: {
    loading: string;
    save: string;
    cancel: string;
    delete: string;
    edit: string;
    close: string;
    back: string;
    next: string;
    previous: string;
    yes: string;
    no: string;
    all: string;
    error: string;
    retry: string;
    copyright: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    brand: {
      tagline: 'Nakhon Pathom Fitness Discovery',
      subtitle: 'Find, compare, and book trial passes at verified gyms across Nakhon Pathom.',
    },
    nav: {
      home: 'Home',
      explore: 'Explore Gyms',
      map: 'Map',
      compare: 'Compare',
      trackBooking: 'Track Pass',
      apiDocs: 'API Docs',
      login: 'Sign In',
      register: 'Join',
      logout: 'Sign Out',
      account: 'My Account',
      partnerPortal: 'Partner Portal',
      adminDashboard: 'Admin Console',
      menu: 'Menu',
    },
    hero: {
      eyebrow: 'NAKHON PATHOM · THAILAND',
      title: 'Train where the city',
      titleAccent: 'moves.',
      subtitle:
        'Editorial guide to 16+ gyms, strength clubs, and 24/7 fitness spaces across Nakhon Pathom, Salaya, and Kamphaeng Saen.',
      searchPlaceholder: 'Search gym name, district, or road...',
      searchButton: 'Search',
      ctaExplore: 'Explore All Gyms',
      ctaMap: 'Open Live Map',
      statsGyms: 'Active Gyms',
      statsDistricts: 'Districts',
      statsVerified: 'Verified Clubs',
      statsOpen24: '24/7 Open',
      chipUnder1000: 'Under ฿1,000',
      chipSalaya: 'Salaya',
      statsFreeTrial: 'Free Trial Pass',
      exploreByDistrict: 'Explore by District',
      gymCountLabel: '{count}+ Gyms',
      guestFriendlyBooking: 'Guest-Friendly Booking',
      howItWorks: 'How It Works',
      step1Title: 'Discover & Compare',
      step1Body: 'Filter gyms on our live Nakhon Pathom map by price, 24/7 access, amenities, and distance.',
      step2Title: 'Reserve Without an Account',
      step2Body: 'Pick your preferred plan, date, and time slot in seconds. Guests and members welcome.',
      step3Title: 'Flash Your QR Pass',
      step3Body: 'Show your instant NF-XXXXXX ticket at the front desk to check in and start training.',
      gymPartners: 'Gym Partners',
      partnerHeadline: 'Own a gym in Nakhon Pathom?',
      partnerSub: 'List your facility, receive verified trial bookings, and scan visitor QR passes directly from the Partner Portal.',
      partnerCta: 'Partner With Us',
    },
    footer: {
      platform: 'Platform',
    },
    discovery: {
      featuredTitle: 'Featured Clubs',
      featuredSubtitle: 'Top-rated and verified gyms curated across Nakhon Pathom.',
      allGymsTitle: 'All Gyms',
      showingCount: 'Showing {count} gyms',
      noResultsTitle: 'No gyms match your filters',
      noResultsBody: 'Try widening your price range, switching district, or clearing amenity filters.',
      resetFilters: 'Reset Filters',
      sortLabel: 'Sort by',
      sortFeatured: 'Featured',
      sortRating: 'Highest Rated',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      sortNearest: 'Nearest to Me',
      sortNewest: 'Newest',
      filters: 'Filters',
      district: 'District',
      allDistricts: 'All Districts',
      priceRange: 'Price Range',
      maxPrice: 'Max Price (THB)',
      priceUnit: 'Billing Cycle',
      allUnits: 'Any',
      perDay: 'Per Day / Visit',
      perMonth: 'Per Month',
      amenities: 'Amenities',
      open24Only: 'Open 24 Hours',
      verifiedOnly: 'Verified Only',
      minRating: 'Minimum Rating',
      apply: 'Apply Filters',
      clearAll: 'Clear All',
      viewDetails: 'View Details',
      bookTrial: 'Book Trial',
      addToCompare: 'Compare',
      removeFromCompare: 'Compared',
      saveFavorite: 'Save',
      savedFavorite: 'Saved',
      startingFrom: 'From',
      verified: 'Verified',
      open24h: '24/7',
      reviews: 'reviews',
      kmAway: 'km away',
    },
    map: {
      title: 'Interactive Gym Map',
      subtitle: 'Explore gyms across Nakhon Pathom with live radius search and instant filters.',
      useMyLocation: 'Near Me',
      locating: 'Locating...',
      locationError: 'Location permission denied. Showing central Nakhon Pathom.',
      radiusLabel: 'Radius',
      anyDistance: 'Any distance',
      listToggle: 'List',
      mapToggle: 'Map',
      directions: 'Directions',
    },
    gymDetail: {
      overview: 'Overview',
      plans: 'Membership Plans',
      amenities: 'Amenities & Equipment',
      openingHours: 'Opening Hours',
      location: 'Location',
      contact: 'Contact',
      website: 'Website',
      visitWebsite: 'Visit Website',
      getDirections: 'Get Directions',
      bookFreeTrial: 'Book Trial Pass',
      verifiedBadge: 'Verified Gym',
      reviewsTitle: 'Member Reviews',
      writeReview: 'Write a Review',
      yourRating: 'Your Rating',
      yourComment: 'Your Experience',
      commentPlaceholder: 'Share what stood out — equipment, cleanliness, crowd, trainers...',
      submitReview: 'Post Review',
      loginToReview: 'Sign in to leave a review',
      noReviewsYet: 'No member reviews yet. Be the first to review!',
      ratingBreakdown: 'Rating Breakdown',
      perks: 'Included Perks',
      similarGyms: 'Nearby & Similar Gyms',
      backToExplore: 'Back to Explore',
      pendingBanner: 'This listing is currently pending admin approval and is not yet publicly indexed.',
      rejectedBanner: 'This listing was rejected during review.',
    },
    booking: {
      modalTitle: 'Book a Trial Pass',
      modalSubtitle: 'Reserve your visit and get an instant QR pass — no account required.',
      fullName: 'Full Name',
      email: 'Email Address',
      phone: 'Phone Number',
      selectPlan: 'Plan of Interest',
      preferredDate: 'Preferred Date',
      timeSlot: 'Time Slot',
      notes: 'Notes (Optional)',
      notesPlaceholder: 'Goals, class preference, or questions for the gym...',
      submit: 'Confirm Trial Booking',
      submitting: 'Reserving...',
      successTitle: 'Trial Pass Reserved!',
      successBody: 'Show this QR code or booking code at the gym front desk.',
      bookingCode: 'Booking Code',
      printTicket: 'Print Ticket',
      trackPass: 'Open Pass Page',
      downloadQr: 'Download QR',
      trackTitle: 'Track Trial Booking',
      trackSubtitle: 'Enter your NF-XXXXXX code to view your QR pass and live status.',
      enterCodePlaceholder: 'e.g. NF-100101',
      lookupButton: 'Find Pass',
      notFound: 'No booking found with that code.',
      guestLabel: 'Visitor',
      checkedInAt: 'Checked in at',
    },
    compare: {
      title: 'Compare Gyms',
      subtitle: 'Side-by-side comparison of up to 3 Nakhon Pathom gyms.',
      barSelected: 'selected for compare',
      compareNow: 'Compare Now',
      clear: 'Clear',
      maxReached: 'You can compare up to 3 gyms at once.',
      emptyTitle: 'Your comparison list is empty',
      emptyBody: 'Select up to 3 gyms from the directory or map to compare prices, hours, and amenities.',
      browseGyms: 'Browse Gyms',
      attribute: 'Feature',
      price: 'Starting Price',
      rating: 'Rating',
      district: 'District',
      hours: 'Opening Hours',
      amenities: 'Amenities',
      contact: 'Contact',
      verified: 'Verified Status',
      bestValue: 'Best Value',
      topRated: 'Top Rated',
    },
    auth: {
      loginTitle: 'Welcome back',
      loginSubtitle: 'Sign in to manage favorites, reviews, bookings, or your gym listings.',
      registerTitle: 'Create your account',
      registerSubtitle: 'Join NakhonFit as a fitness member or register your gym as a partner.',
      name: 'Full Name',
      email: 'Email Address',
      password: 'Password',
      phone: 'Phone Number',
      accountType: 'Account Type',
      roleMember: 'Member — Discover & book gyms',
      roleOwner: 'Gym Owner — List & manage gyms',
      signIn: 'Sign In',
      signingIn: 'Signing in...',
      createAccount: 'Create Account',
      creatingAccount: 'Creating account...',
      continueWithGoogle: 'Continue with Google',
      orDivider: 'OR',
      noAccount: "Don't have an account?",
      haveAccount: 'Already have an account?',
      quickDemoTitle: 'Quick Demo Access',
      quickDemoSubtitle: 'One-click login for testing every role (password: Demo@1234)',
      invalidCredentials: 'Invalid email or password.',
      registerSuccess: 'Account created! Signing you in...',
    },
    account: {
      title: 'My Account',
      subtitle: 'Manage your profile, saved gyms, trial passes, and reviews.',
      profileTab: 'Profile',
      favoritesTab: 'Favorites',
      bookingsTab: 'My Bookings',
      reviewsTab: 'My Reviews',
      saveProfile: 'Save Changes',
      profileSaved: 'Profile updated successfully.',
      noFavorites: 'You have not saved any gyms yet.',
      noBookings: 'You have no trial bookings yet.',
      noReviews: 'You have not written any reviews yet.',
      cancelBooking: 'Cancel Booking',
    },
    partner: {
      title: 'Partner Portal',
      subtitle: 'Manage your gym listings, confirm trial requests, and scan visitor QR passes.',
      overviewTab: 'Overview',
      myGymsTab: 'My Gyms',
      bookingsTab: 'Bookings',
      checkInTab: 'QR Check-In',
      addGym: 'Submit New Gym',
      editGym: 'Edit Gym',
      submitForReview: 'Submit for Review',
      confirmBooking: 'Confirm',
      checkInNow: 'Check In',
      cancel: 'Cancel',
      scannerTitle: 'Front Desk Check-In',
      scannerSubtitle: 'Enter or scan a visitor booking code (NF-XXXXXX) to check them in.',
      verifyAndCheckIn: 'Verify & Check In',
      totalGyms: 'My Gyms',
      totalBookings: 'Total Bookings',
      checkedIn: 'Checked In',
      avgRating: 'Average Rating',
    },
    admin: {
      title: 'Admin Console',
      subtitle: 'Platform analytics, gym submission moderation, and user role management.',
      analyticsTab: 'Analytics',
      gymsTab: 'Gyms & Moderation',
      usersTab: 'Users',
      bookingsTab: 'All Bookings',
      approve: 'Approve',
      reject: 'Reject',
      verifyToggle: 'Verified',
      rejectionReason: 'Rejection Reason',
      changeRole: 'Role',
      totalUsers: 'Total Users',
      pendingApproval: 'Pending Approval',
      totalReviews: 'Total Reviews',
      bookingsTrend: 'Trial Bookings (Last 14 Days)',
      gymsByDistrict: 'Gyms by District',
      topGyms: 'Top Performing Gyms',
    },
    apiDocs: {
      title: 'API Reference',
      subtitle: 'Complete REST API specification for NakhonFit v2.',
      endpoints: 'Endpoints',
      authLabel: 'Auth Required',
      publicLabel: 'Public',
    },
    status: {
      PENDING: 'Pending',
      APPROVED: 'Approved',
      REJECTED: 'Rejected',
      CONFIRMED: 'Confirmed',
      CHECKED_IN: 'Checked In',
      CANCELLED: 'Cancelled',
    },
    common: {
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      back: 'Back',
      next: 'Next',
      previous: 'Previous',
      yes: 'Yes',
      no: 'No',
      all: 'All',
      error: 'Something went wrong',
      retry: 'Try Again',
      copyright: 'NakhonFit. Built for the Nakhon Pathom fitness community.',
    },
  },
  th: {
    brand: {
      tagline: 'ค้นหาฟิตเนสและยิมในนครปฐม',
      subtitle: 'ค้นหา เปรียบเทียบ และจองทดลองเล่นฟรีที่ยิมชั้นนำทั่วจังหวัดนครปฐม',
    },
    nav: {
      home: 'หน้าแรก',
      explore: 'ค้นหายิม',
      map: 'แผนที่',
      compare: 'เปรียบเทียบ',
      trackBooking: 'ตรวจสอบบัตร',
      apiDocs: 'เอกสาร API',
      login: 'เข้าสู่ระบบ',
      register: 'สมัครสมาชิก',
      logout: 'ออกจากระบบ',
      account: 'บัญชีของฉัน',
      partnerPortal: 'พาร์ทเนอร์ยิม',
      adminDashboard: 'ผู้ดูแลระบบ',
      menu: 'เมนู',
    },
    hero: {
      eyebrow: 'นครปฐม · ประเทศไทย',
      title: 'เลือกยิมที่ใช่',
      titleAccent: 'ในนครปฐม',
      subtitle:
        'รวบรวมข้อมูลฟิตเนส ยิมสายเวท และคลับเปิด 24 ชม. กว่า 16 แห่งทั่วเมืองนครปฐม ศาลายา นครชัยศรี และกำแพงแสน',
      searchPlaceholder: 'ค้นหาชื่อยิม อำเภอ หรือถนน...',
      searchButton: 'ค้นหา',
      ctaExplore: 'ดูยิมทั้งหมด',
      ctaMap: 'เปิดแผนที่',
      statsGyms: 'ยิมทั้งหมด',
      statsDistricts: 'อำเภอ/โซน',
      statsVerified: 'ยืนยันตัวตนแล้ว',
      statsOpen24: 'เปิด 24 ชม.',
      chipUnder1000: 'ไม่เกิน ฿1,000',
      chipSalaya: 'ศาลายา',
      statsFreeTrial: 'ทดลองเล่นฟรี',
      exploreByDistrict: 'สำรวจตามพื้นที่',
      gymCountLabel: '{count}+ แห่ง',
      guestFriendlyBooking: 'จองง่ายไม่ต้องสมัครสมาชิก',
      howItWorks: 'ขั้นตอนการใช้งาน',
      step1Title: 'ค้นหาและเปรียบเทียบ',
      step1Body: 'กรองฟิตเนสบนแผนที่นครปฐมตามราคา เปิด 24 ชม. สิ่งอำนวยความสะดวก และระยะทางใกล้ฉัน',
      step2Title: 'จองได้ทันทีไม่ต้องล็อกอิน',
      step2Body: 'เลือกแพ็กเกจ วันที่ และช่วงเวลาที่สะดวกได้ในไม่กี่วินาที ทั้งผู้ใช้ทั่วไปและสมาชิก',
      step3Title: 'โชว์ QR Pass หน้ายิม',
      step3Body: 'แสดงรหัส NF-XXXXXX หรือ QR Code ที่เคาน์เตอร์เพื่อเช็กอินและเริ่มออกกำลังกายได้เลย',
      gymPartners: 'สำหรับเจ้าของฟิตเนส',
      partnerHeadline: 'เป็นเจ้าของฟิตเนสในนครปฐม?',
      partnerSub: 'ลงข้อมูลสาขา รับรายชื่อลูกค้าที่จองทดลองเล่น และสแกน QR Pass เช็กอินได้ทันทีผ่าน Partner Portal',
      partnerCta: 'เข้าร่วมเป็นพาร์ทเนอร์',
    },
    footer: {
      platform: 'แพลตฟอร์ม',
    },
    discovery: {
      featuredTitle: 'ยิมแนะนำ',
      featuredSubtitle: 'ฟิตเนสคะแนนสูงและผ่านการยืนยันตัวตนทั่วจังหวัดนครปฐม',
      allGymsTitle: 'ยิมทั้งหมด',
      showingCount: 'แสดง {count} แห่ง',
      noResultsTitle: 'ไม่พบยิมที่ตรงกับเงื่อนไข',
      noResultsBody: 'ลองขยายช่วงราคา เปลี่ยนอำเภอ หรือล้างตัวกรองสิ่งอำนวยความสะดวก',
      resetFilters: 'ล้างตัวกรอง',
      sortLabel: 'เรียงตาม',
      sortFeatured: 'แนะนำ',
      sortRating: 'คะแนนสูงสุด',
      sortPriceAsc: 'ราคา: ต่ำไปสูง',
      sortPriceDesc: 'ราคา: สูงไปต่ำ',
      sortNearest: 'ใกล้ฉันที่สุด',
      sortNewest: 'ใหม่ล่าสุด',
      filters: 'ตัวกรอง',
      district: 'พื้นที่ / อำเภอ',
      allDistricts: 'ทุกพื้นที่',
      priceRange: 'ช่วงราคา',
      maxPrice: 'ราคาสูงสุด (บาท)',
      priceUnit: 'รูปแบบราคา',
      allUnits: 'ทั้งหมด',
      perDay: 'รายวัน / ต่อครั้ง',
      perMonth: 'รายเดือน',
      amenities: 'สิ่งอำนวยความสะดวก',
      open24Only: 'เปิด 24 ชั่วโมง',
      verifiedOnly: 'เฉพาะที่ยืนยันแล้ว',
      minRating: 'คะแนนขั้นต่ำ',
      apply: 'ใช้ตัวกรอง',
      clearAll: 'ล้างทั้งหมด',
      viewDetails: 'ดูรายละเอียด',
      bookTrial: 'จองทดลอง',
      addToCompare: 'เปรียบเทียบ',
      removeFromCompare: 'เลือกแล้ว',
      saveFavorite: 'บันทึก',
      savedFavorite: 'บันทึกแล้ว',
      startingFrom: 'เริ่มต้น',
      verified: 'ยืนยันแล้ว',
      open24h: '24 ชม.',
      reviews: 'รีวิว',
      kmAway: 'กม.',
    },
    map: {
      title: 'แผนที่ยิมแบบโต้ตอบ',
      subtitle: 'สำรวจยิมทั่วจังหวัดนครปฐม พร้อมค้นหาตามระยะทางใกล้ฉัน',
      useMyLocation: 'ใกล้ฉัน',
      locating: 'กำลังระบุตำแหน่ง...',
      locationError: 'ไม่สามารถเข้าถึงตำแหน่งได้ แสดงผลใจกลางนครปฐม',
      radiusLabel: 'รัศมี',
      anyDistance: 'ไม่จำกัดระยะ',
      listToggle: 'รายการ',
      mapToggle: 'แผนที่',
      directions: 'นำทาง',
    },
    gymDetail: {
      overview: 'ภาพรวม',
      plans: 'แพ็กเกจสมาชิก',
      amenities: 'สิ่งอำนวยความสะดวก',
      openingHours: 'เวลาเปิด-ปิด',
      location: 'ที่ตั้ง',
      contact: 'ติดต่อ',
      website: 'เว็บไซต์',
      visitWebsite: 'ไปที่เว็บไซต์',
      getDirections: 'นำทางด้วยแผนที่',
      bookFreeTrial: 'จองบัตรทดลองเล่น',
      verifiedBadge: 'ยิมที่ยืนยันแล้ว',
      reviewsTitle: 'รีวิวจากสมาชิก',
      writeReview: 'เขียนรีวิว',
      yourRating: 'คะแนนของคุณ',
      yourComment: 'ความคิดเห็น',
      commentPlaceholder: 'แบ่งปันประสบการณ์ อุปกรณ์ ความสะอาด เทรนเนอร์...',
      submitReview: 'ส่งรีวิว',
      loginToReview: 'เข้าสู่ระบบเพื่อเขียนรีวิว',
      noReviewsYet: 'ยังไม่มีรีวิว เป็นคนแรกที่รีวิวเลย!',
      ratingBreakdown: 'สัดส่วนคะแนน',
      perks: 'สิทธิประโยชน์',
      similarGyms: 'ยิมใกล้เคียงและแนะนำ',
      backToExplore: 'กลับไปหน้าค้นหา',
      pendingBanner: 'รายการนี้กำลังรอผู้ดูแลระบบอนุมัติ และยังไม่แสดงต่อสาธารณะ',
      rejectedBanner: 'รายการนี้ไม่ผ่านการตรวจสอบ',
    },
    booking: {
      modalTitle: 'จองบัตรทดลองเล่น',
      modalSubtitle: 'จองคิวเข้าชมและรับ QR Pass ทันที ไม่จำเป็นต้องสมัครสมาชิก',
      fullName: 'ชื่อ-นามสกุล',
      email: 'อีเมล',
      phone: 'เบอร์โทรศัพท์',
      selectPlan: 'แพ็กเกจที่สนใจ',
      preferredDate: 'วันที่ต้องการเข้าชม',
      timeSlot: 'ช่วงเวลา',
      notes: 'หมายเหตุ (ไม่บังคับ)',
      notesPlaceholder: 'เป้าหมายการออกกำลังกาย หรือคำถามเพิ่มเติม...',
      submit: 'ยืนยันการจอง',
      submitting: 'กำลังบันทึก...',
      successTitle: 'จองบัตรทดลองสำเร็จ!',
      successBody: 'แสดง QR Code หรือรหัสการจองที่เคาน์เตอร์หน้ายิม',
      bookingCode: 'รหัสการจอง',
      printTicket: 'พิมพ์บัตร',
      trackPass: 'เปิดหน้าบัตรของฉัน',
      downloadQr: 'ดาวน์โหลด QR',
      trackTitle: 'ตรวจสอบบัตรทดลองเล่น',
      trackSubtitle: 'กรอกรหัส NF-XXXXXX เพื่อดู QR Pass และสถานะล่าสุด',
      enterCodePlaceholder: 'เช่น NF-100101',
      lookupButton: 'ค้นหาบัตร',
      notFound: 'ไม่พบข้อมูลการจองจากรหัสนี้',
      guestLabel: 'ผู้เข้าชม',
      checkedInAt: 'เช็กอินเมื่อ',
    },
    compare: {
      title: 'เปรียบเทียบยิม',
      subtitle: 'เปรียบเทียบรายละเอียดสูงสุด 3 ยิมแบบข้างเคียง',
      barSelected: 'รายการที่เลือก',
      compareNow: 'เปรียบเทียบเลย',
      clear: 'ล้าง',
      maxReached: 'สามารถเปรียบเทียบได้สูงสุด 3 ยิมพร้อมกัน',
      emptyTitle: 'ยังไม่ได้เลือกยิมสำหรับเปรียบเทียบ',
      emptyBody: 'เลือกยิมสูงสุด 3 แห่งจากหน้าค้นหาหรือแผนที่เพื่อเทียบราคาและอุปกรณ์',
      browseGyms: 'เลือกดูยิม',
      attribute: 'หัวข้อ',
      price: 'ราคาเริ่มต้น',
      rating: 'คะแนน',
      district: 'อำเภอ',
      hours: 'เวลาทำการ',
      amenities: 'สิ่งอำนวยความสะดวก',
      contact: 'ติดต่อ',
      verified: 'สถานะการยืนยัน',
      bestValue: 'คุ้มค่าที่สุด',
      topRated: 'คะแนนสูงสุด',
    },
    auth: {
      loginTitle: 'ยินดีต้อนรับกลับ',
      loginSubtitle: 'เข้าสู่ระบบเพื่อจัดการรายการโปรด รีวิว การจอง หรือยิมของคุณ',
      registerTitle: 'สร้างบัญชีผู้ใช้',
      registerSubtitle: 'เริ่มต้นใช้งานในฐานะสมาชิกหรือลงทะเบียนเป็นเจ้าของยิม',
      name: 'ชื่อ-นามสกุล',
      email: 'อีเมล',
      password: 'รหัสผ่าน',
      phone: 'เบอร์โทรศัพท์',
      accountType: 'ประเภทบัญชี',
      roleMember: 'สมาชิก — ค้นหาและจองยิม',
      roleOwner: 'เจ้าของยิม — ลงประกาศและจัดการยิม',
      signIn: 'เข้าสู่ระบบ',
      signingIn: 'กำลังเข้าสู่ระบบ...',
      createAccount: 'สมัครสมาชิก',
      creatingAccount: 'กำลังสร้างบัญชี...',
      continueWithGoogle: 'ดำเนินการต่อด้วย Google',
      orDivider: 'หรือ',
      noAccount: 'ยังไม่มีบัญชี?',
      haveAccount: 'มีบัญชีอยู่แล้ว?',
      quickDemoTitle: 'บัญชีทดลองใช้งานด่วน',
      quickDemoSubtitle: 'คลิกเพื่อเข้าสู่ระบบทันทีทุกบทบาท (รหัสผ่าน: Demo@1234)',
      invalidCredentials: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
      registerSuccess: 'สมัครสมาชิกสำเร็จ กำลังเข้าสู่ระบบ...',
    },
    account: {
      title: 'บัญชีของฉัน',
      subtitle: 'จัดการโปรไฟล์ ยิมที่บันทึก บัตรทดลอง และรีวิวของคุณ',
      profileTab: 'โปรไฟล์',
      favoritesTab: 'รายการโปรด',
      bookingsTab: 'การจองของฉัน',
      reviewsTab: 'รีวิวของฉัน',
      saveProfile: 'บันทึกข้อมูล',
      profileSaved: 'อัปเดตโปรไฟล์เรียบร้อยแล้ว',
      noFavorites: 'ยังไม่มีรายการยิมที่บันทึกไว้',
      noBookings: 'ยังไม่มีประวัติการจองทดลองเล่น',
      noReviews: 'คุณยังไม่ได้เขียนรีวิว',
      cancelBooking: 'ยกเลิกการจอง',
    },
    partner: {
      title: 'ระบบพาร์ทเนอร์เจ้าของยิม',
      subtitle: 'จัดการข้อมูลยิม ยืนยันคำขอทดลองเล่น และสแกนเช็กอินด้วย QR Code',
      overviewTab: 'ภาพรวม',
      myGymsTab: 'ยิมของฉัน',
      bookingsTab: 'รายการจอง',
      checkInTab: 'เช็กอิน QR',
      addGym: 'เพิ่มยิมใหม่',
      editGym: 'แก้ไขข้อมูลยิม',
      submitForReview: 'ส่งขออนุมัติ',
      confirmBooking: 'ยืนยัน',
      checkInNow: 'เช็กอิน',
      cancel: 'ยกเลิก',
      scannerTitle: 'เช็กอินหน้าเคาน์เตอร์',
      scannerSubtitle: 'กรอกรหัสการจอง NF-XXXXXX เพื่อยืนยันการเข้าใช้บริการ',
      verifyAndCheckIn: 'ตรวจสอบและเช็กอิน',
      totalGyms: 'ยิมของฉัน',
      totalBookings: 'การจองทั้งหมด',
      checkedIn: 'เช็กอินแล้ว',
      avgRating: 'คะแนนเฉลี่ย',
    },
    admin: {
      title: 'แดชบอร์ดผู้ดูแลระบบ',
      subtitle: 'วิเคราะห์สถิติแพลตฟอร์ม อนุมัติยิมใหม่ และจัดการสิทธิ์ผู้ใช้',
      analyticsTab: 'สถิติและรายงาน',
      gymsTab: 'จัดการยิม & อนุมัติ',
      usersTab: 'ผู้ใช้งาน',
      bookingsTab: 'การจองทั้งหมด',
      approve: 'อนุมัติ',
      reject: 'ปฏิเสธ',
      verifyToggle: 'ยืนยันแล้ว',
      rejectionReason: 'เหตุผลในการปฏิเสธ',
      changeRole: 'สิทธิ์',
      totalUsers: 'ผู้ใช้ทั้งหมด',
      pendingApproval: 'รออนุมัติ',
      totalReviews: 'รีวิวทั้งหมด',
      bookingsTrend: 'แนวโน้มการจองทดลอง (14 วันล่าสุด)',
      gymsByDistrict: 'จำนวนยิมแยกตามพื้นที่',
      topGyms: 'ยิมยอดนิยม',
    },
    apiDocs: {
      title: 'เอกสาร API',
      subtitle: 'ข้อกำหนด REST API ของแพลตฟอร์ม NakhonFit v2',
      endpoints: 'รายการ Endpoints',
      authLabel: 'ต้องเข้าสู่ระบบ',
      publicLabel: 'สาธารณะ',
    },
    status: {
      PENDING: 'รอดำเนินการ',
      APPROVED: 'อนุมัติแล้ว',
      REJECTED: 'ปฏิเสธ',
      CONFIRMED: 'ยืนยันแล้ว',
      CHECKED_IN: 'เช็กอินแล้ว',
      CANCELLED: 'ยกเลิกแล้ว',
    },
    common: {
      loading: 'กำลังโหลด...',
      save: 'บันทึก',
      cancel: 'ยกเลิก',
      delete: 'ลบ',
      edit: 'แก้ไข',
      close: 'ปิด',
      back: 'ย้อนกลับ',
      next: 'ถัดไป',
      previous: 'ก่อนหน้า',
      yes: 'ใช่',
      no: 'ไม่',
      all: 'ทั้งหมด',
      error: 'เกิดข้อผิดพลาด',
      retry: 'ลองใหม่',
      copyright: 'NakhonFit เพื่อชุมชนคนรักการออกกำลังกายในนครปฐม',
    },
  },
  cn: {
    brand: {
      tagline: '佛统府健身房探索平台',
      subtitle: '发现、比较并预约佛统府认证健身房的免费体验卡。',
    },
    nav: {
      home: '首页',
      explore: '探索健身房',
      map: '地图',
      compare: '对比',
      trackBooking: '查询体验卡',
      apiDocs: 'API 文档',
      login: '登录',
      register: '注册',
      logout: '退出登录',
      account: '我的账户',
      partnerPortal: '商家中心',
      adminDashboard: '管理后台',
      menu: '菜单',
    },
    hero: {
      eyebrow: '泰国 · 佛统府',
      title: '找到属于你的',
      titleAccent: '训练空间',
      subtitle: '精选佛统府治县、萨拉亚及甘烹盛 16+ 家健身房、力量俱乐部及 24 小时健身中心。',
      searchPlaceholder: '搜索健身房名称、区域或街道...',
      searchButton: '搜索',
      ctaExplore: '浏览全部健身房',
      ctaMap: '打开地图',
      statsGyms: '合作健身房',
      statsDistricts: '覆盖区域',
      statsVerified: '认证场馆',
      statsOpen24: '24小时营业',
      chipUnder1000: '1,000泰铢以下',
      chipSalaya: '萨拉亚',
      statsFreeTrial: '免费体验券',
      exploreByDistrict: '按区域探索',
      gymCountLabel: '{count}+ 家',
      guestFriendlyBooking: '免注册快捷预约',
      howItWorks: '使用流程',
      step1Title: '发现与对比',
      step1Body: '在佛统府实时地图上按价格、24小时营业、设施与距离筛选健身房。',
      step2Title: '免账号快速预约',
      step2Body: '几秒内选择套餐、日期和时段，访客与会员均可预约。',
      step3Title: '出示 QR 通行证',
      step3Body: '到前台出示 NF-XXXXXX 预约码或二维码即可签到开练。',
      gymPartners: '场馆合作',
      partnerHeadline: '在佛统府经营健身房？',
      partnerSub: '上线场馆信息、接收真实体验预约，并通过商家中心扫码签到核销。',
      partnerCta: '成为合作商家',
    },
    footer: {
      platform: '平台',
    },
    discovery: {
      featuredTitle: '精选场馆',
      featuredSubtitle: '佛统府高评分及官方认证健身俱乐部。',
      allGymsTitle: '全部健身房',
      showingCount: '共显示 {count} 家',
      noResultsTitle: '未找到符合条件的健身房',
      noResultsBody: '请尝试放宽价格范围、切换区域或清除设施筛选条件。',
      resetFilters: '重置筛选',
      sortLabel: '排序方式',
      sortFeatured: '精选推荐',
      sortRating: '评分最高',
      sortPriceAsc: '价格：从低到高',
      sortPriceDesc: '价格：从高到低',
      sortNearest: '距离最近',
      sortNewest: '最新发布',
      filters: '筛选',
      district: '区域',
      allDistricts: '全部区域',
      priceRange: '价格区间',
      maxPrice: '最高价格 (泰铢)',
      priceUnit: '计费方式',
      allUnits: '不限',
      perDay: '按次 / 按天',
      perMonth: '按月',
      amenities: '设施服务',
      open24Only: '24小时营业',
      verifiedOnly: '仅看认证',
      minRating: '最低评分',
      apply: '应用筛选',
      clearAll: '清空',
      viewDetails: '查看详情',
      bookTrial: '预约体验',
      addToCompare: '加入对比',
      removeFromCompare: '已选对比',
      saveFavorite: '收藏',
      savedFavorite: '已收藏',
      startingFrom: '起价',
      verified: '已认证',
      open24h: '24H',
      reviews: '条评价',
      kmAway: '公里',
    },
    map: {
      title: '互动健身房地图',
      subtitle: '通过实时定位与半径筛选探索佛统府健身房。',
      useMyLocation: '我的附近',
      locating: '定位中...',
      locationError: '无法获取位置权限，已定位至佛统府中心。',
      radiusLabel: '搜索半径',
      anyDistance: '不限距离',
      listToggle: '列表',
      mapToggle: '地图',
      directions: '导航',
    },
    gymDetail: {
      overview: '场馆概览',
      plans: '会员方案',
      amenities: '设施与器材',
      openingHours: '营业时间',
      location: '地址位置',
      contact: '联系方式',
      website: '官方网站',
      visitWebsite: '访问官网',
      getDirections: '路线导航',
      bookFreeTrial: '预约体验卡',
      verifiedBadge: '认证健身房',
      reviewsTitle: '会员评价',
      writeReview: '撰写评价',
      yourRating: '您的评分',
      yourComment: '体验感受',
      commentPlaceholder: '分享器材、环境、人流或教练体验...',
      submitReview: '提交评价',
      loginToReview: '登录后即可发表评价',
      noReviewsYet: '暂无评价，快来抢先评价吧！',
      ratingBreakdown: '评分分布',
      perks: '包含权益',
      similarGyms: '附近及相似健身房',
      backToExplore: '返回列表',
      pendingBanner: '该场馆正在等待管理员审核，暂不对公众展示。',
      rejectedBanner: '该场馆未通过审核。',
    },
    booking: {
      modalTitle: '预约体验卡',
      modalSubtitle: '无需注册账号，提交后立即获取 QR 电子体验凭证。',
      fullName: '姓名',
      email: '电子邮箱',
      phone: '联系电话',
      selectPlan: '意向方案',
      preferredDate: '预约日期',
      timeSlot: '时间段',
      notes: '备注（选填）',
      notesPlaceholder: '训练目标、课程偏好或问题...',
      submit: '确认预约',
      submitting: '提交中...',
      successTitle: '预约成功！',
      successBody: '到店后请向前台出示下方二维码或预约码。',
      bookingCode: '预约码',
      printTicket: '打印凭证',
      trackPass: '查看凭证页面',
      downloadQr: '下载二维码',
      trackTitle: '查询体验预约',
      trackSubtitle: '输入 NF-XXXXXX 预约码查看二维码与实时状态。',
      enterCodePlaceholder: '例如 NF-100101',
      lookupButton: '查询',
      notFound: '未找到该预约码对应的记录。',
      guestLabel: '访客',
      checkedInAt: '签到时间',
    },
    compare: {
      title: '健身房对比',
      subtitle: '最多同时并排对比 3 家佛统府健身房。',
      barSelected: '已选对比',
      compareNow: '立即对比',
      clear: '清空',
      maxReached: '最多同时对比 3 家健身房。',
      emptyTitle: '对比列表为空',
      emptyBody: '请在列表或地图中选择最多 3 家健身房进行对比。',
      browseGyms: '浏览健身房',
      attribute: '对比项目',
      price: '起步价格',
      rating: '评分',
      district: '所在区域',
      hours: '营业时间',
      amenities: '设施',
      contact: '联系方式',
      verified: '认证状态',
      bestValue: '性价比最高',
      topRated: '评分最高',
    },
    auth: {
      loginTitle: '欢迎回来',
      loginSubtitle: '登录后可管理收藏、评价、预约记录或您的健身房。',
      registerTitle: '创建账户',
      registerSubtitle: '作为会员加入，或以商家身份入驻管理场馆。',
      name: '姓名',
      email: '电子邮箱',
      password: '密码',
      phone: '联系电话',
      accountType: '账户类型',
      roleMember: '会员 — 浏览并预约健身房',
      roleOwner: '商家 — 发布与管理场馆',
      signIn: '登录',
      signingIn: '登录中...',
      createAccount: '创建账户',
      creatingAccount: '创建中...',
      continueWithGoogle: '使用 Google 登录',
      orDivider: '或',
      noAccount: '还没有账户？',
      haveAccount: '已有账户？',
      quickDemoTitle: '快速体验账号',
      quickDemoSubtitle: '一键登录体验各角色权限（密码：Demo@1234）',
      invalidCredentials: '邮箱或密码错误。',
      registerSuccess: '注册成功，正在登录...',
    },
    account: {
      title: '个人中心',
      subtitle: '管理您的资料、收藏场馆、体验卡及评价记录。',
      profileTab: '个人资料',
      favoritesTab: '我的收藏',
      bookingsTab: '我的预约',
      reviewsTab: '我的评价',
      saveProfile: '保存更改',
      profileSaved: '资料已更新。',
      noFavorites: '暂无收藏的健身房。',
      noBookings: '暂无体验预约记录。',
      noReviews: '您尚未发表过评价。',
      cancelBooking: '取消预约',
    },
    partner: {
      title: '商家管理中心',
      subtitle: '管理场馆信息、确认体验预约并通过预约码完成签到。',
      overviewTab: '数据概览',
      myGymsTab: '我的场馆',
      bookingsTab: '预约管理',
      checkInTab: '核销签到',
      addGym: '提交新场馆',
      editGym: '编辑场馆',
      submitForReview: '提交审核',
      confirmBooking: '确认',
      checkInNow: '签到',
      cancel: '取消',
      scannerTitle: '前台签到核销',
      scannerSubtitle: '输入或扫描访客预约码（NF-XXXXXX）进行签到。',
      verifyAndCheckIn: '验证并签到',
      totalGyms: '我的场馆',
      totalBookings: '总预约数',
      checkedIn: '已签到',
      avgRating: '平均评分',
    },
    admin: {
      title: '管理员控制台',
      subtitle: '平台数据分析、场馆审核及用户角色权限管理。',
      analyticsTab: '数据分析',
      gymsTab: '场馆与审核',
      usersTab: '用户管理',
      bookingsTab: '全部预约',
      approve: '通过',
      reject: '拒绝',
      verifyToggle: '已认证',
      rejectionReason: '拒绝原因',
      changeRole: '角色',
      totalUsers: '总用户数',
      pendingApproval: '待审核',
      totalReviews: '总评价数',
      bookingsTrend: '近 14 天预约趋势',
      gymsByDistrict: '各区域场馆分布',
      topGyms: '热门场馆排行',
    },
    apiDocs: {
      title: 'API 接口文档',
      subtitle: 'NakhonFit v2 REST API 完整说明。',
      endpoints: '接口列表',
      authLabel: '需登录',
      publicLabel: '公开',
    },
    status: {
      PENDING: '待处理',
      APPROVED: '已通过',
      REJECTED: '已拒绝',
      CONFIRMED: '已确认',
      CHECKED_IN: '已签到',
      CANCELLED: '已取消',
    },
    common: {
      loading: '加载中...',
      save: '保存',
      cancel: '取消',
      delete: '删除',
      edit: '编辑',
      close: '关闭',
      back: '返回',
      next: '下一页',
      previous: '上一页',
      yes: '是',
      no: '否',
      all: '全部',
      error: '发生错误',
      retry: '重试',
      copyright: 'NakhonFit — 服务佛统府健身社区。',
    },
  },
};

export function pickLocalizedText(
  value: LocalizedString | string | undefined | null,
  locale: Locale
): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[locale] || value.en || value.th || value.cn || '';
}
