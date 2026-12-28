import type {
  AmenityCatalogItem,
  AmenityKey,
  DistrictItem,
  GymAmenityDTO,
  GymOpeningHoursDTO,
  GymPlanDTO,
  GymStatus,
  LocalizedString,
  PriceUnit,
} from '@/types/domain';

export const AMENITY_CATALOG: AmenityCatalogItem[] = [
  {
    key: 'free_weights',
    icon: 'dumbbell',
    label: { th: 'ฟรีเวท', en: 'Free Weights', cn: '自由重量' },
  },
  {
    key: 'cardio',
    icon: 'heart-pulse',
    label: { th: 'โซนคาร์ดิโอ', en: 'Cardio Zone', cn: '有氧区' },
  },
  {
    key: 'ac',
    icon: 'snowflake',
    label: { th: 'เครื่องปรับอากาศ', en: 'Air Conditioning', cn: '空调' },
  },
  {
    key: 'showers',
    icon: 'shower-head',
    label: { th: 'ห้องอาบน้ำ', en: 'Showers', cn: '淋浴间' },
  },
  {
    key: 'parking',
    icon: 'car',
    label: { th: 'ที่จอดรถ', en: 'Parking', cn: '停车场' },
  },
  {
    key: 'wifi',
    icon: 'wifi',
    label: { th: 'Wi-Fi', en: 'Wi-Fi', cn: '免费 Wi-Fi' },
  },
  {
    key: 'locker',
    icon: 'lock',
    label: { th: 'ห้องล็อกเกอร์', en: 'Lockers', cn: '储物柜' },
  },
  {
    key: 'trainer',
    icon: 'user-check',
    label: { th: 'เทรนเนอร์ส่วนตัว', en: 'Personal Trainer', cn: '私人教练' },
  },
  {
    key: 'classes',
    icon: 'users',
    label: { th: 'คลาสกลุ่ม', en: 'Group Classes', cn: '团体课程' },
  },
  {
    key: 'sauna',
    icon: 'flame',
    label: { th: 'ซาวน่า', en: 'Sauna', cn: '桑拿' },
  },
  {
    key: 'pool',
    icon: 'waves',
    label: { th: 'สระว่ายน้ำ', en: 'Swimming Pool', cn: '游泳池' },
  },
  {
    key: '24hr',
    icon: 'clock',
    label: { th: 'เปิด 24 ชั่วโมง', en: '24/7 Access', cn: '24小时营业' },
  },
];

export const DISTRICT_LIST: DistrictItem[] = [
  {
    value: 'Mueang Nakhon Pathom',
    label: { th: 'เมืองนครปฐม', en: 'Mueang Nakhon Pathom', cn: '佛统府治县' },
  },
  {
    value: 'Salaya',
    label: { th: 'ศาลายา / พุทธมณฑล', en: 'Salaya / Phutthamonthon', cn: '萨拉亚 / 佛统门' },
  },
  {
    value: 'Sam Phran',
    label: { th: 'สามพราน', en: 'Sam Phran', cn: '三攀县' },
  },
  {
    value: 'Nakhon Chai Si',
    label: { th: 'นครชัยศรี', en: 'Nakhon Chai Si', cn: '那空猜西' },
  },
  {
    value: 'Kamphaeng Saen',
    label: { th: 'กำแพงแสน', en: 'Kamphaeng Saen', cn: '甘烹盛' },
  },
  {
    value: 'Don Tum',
    label: { th: 'ดอนตูม', en: 'Don Tum', cn: '敦图姆' },
  },
];

export const AMENITY_MAP: Record<AmenityKey, AmenityCatalogItem> = AMENITY_CATALOG.reduce(
  (acc, item) => {
    acc[item.key] = item;
    return acc;
  },
  {} as Record<AmenityKey, AmenityCatalogItem>
);

export function buildAmenity(
  key: AmenityKey,
  customName?: LocalizedString
): GymAmenityDTO {
  const catalog = AMENITY_MAP[key];
  return {
    key,
    icon: catalog.icon,
    name: customName ?? catalog.label,
  };
}

export interface SeedGymInput {
  legacyId?: number;
  slug: string;
  name: LocalizedString;
  description: LocalizedString;
  address: LocalizedString;
  district: string;
  lat: number;
  lng: number;
  startingPrice: number;
  priceUnit: PriceUnit;
  priceLabel: LocalizedString;
  plans: GymPlanDTO[];
  amenities: GymAmenityDTO[];
  openingHours: GymOpeningHoursDTO;
  is24Hours: boolean;
  tags: string[];
  website: string;
  contact: string;
  thumbnailUrl: string;
  coverImageUrl: string;
  gallery: string[];
  verified: boolean;
  status: GymStatus;
  assignToDemoOwner?: boolean;
  seedRatingAvg: number;
  seedReviewsCount: number;
}

export const SEED_GYMS: SeedGymInput[] = [
  {
    legacyId: 1,
    slug: 'jetts-central-nakhon-pathom',
    name: {
      th: 'เจ็ทส์ ฟิตเนส (เซ็นทรัล นครปฐม)',
      en: 'Jetts 24 Hour Fitness - Central Nakhon Pathom',
      cn: 'Jetts 24小时健身 (尚泰佛统店)',
    },
    description: {
      th: 'เจ็ทส์ ฟิตเนส 24 ชั่วโมง สาขาเซ็นทรัล นครปฐม พร้อมด้วยอุปกรณ์ออกกำลังกายครบครัน เดินทางสะดวกใจกลางเมือง',
      en: 'Jetts 24 Hour Fitness at Central Nakhon Pathom, fully equipped and conveniently located in the city center.',
      cn: '位于尚泰佛统购物中心的Jetts 24小时健身房，设备齐全，交通便利。',
    },
    address: {
      th: 'ชั้น 2 เซ็นทรัล นครปฐม, 833 ถ. เพชรเกษม, ต.สนามจันทร์, อ.เมืองนครปฐม, นครปฐม 73000',
      en: '2nd Floor, Central Nakhon Pathom, 833 Phetkasem Rd, Sanam Chan, Mueang Nakhon Pathom, 73000',
      cn: '佛统中央百货商场2楼，833 Phetkasem路，Sanam Chan，佛统府治县，73000',
    },
    district: 'Mueang Nakhon Pathom',
    lat: 13.80607210362295,
    lng: 100.04886413872049,
    startingPrice: 1600,
    priceUnit: 'month',
    priceLabel: {
      th: '1,600 บาท/เดือน',
      en: '1,600 THB/Month',
      cn: '1,600 泰铢/月',
    },
    plans: [
      {
        name: { th: 'รายเดือน', en: 'Monthly', cn: '月度会员' },
        price: { th: '1,600 บาท', en: '฿1,600', cn: '1,600泰铢' },
        priceNumeric: 1600,
        duration: 'month',
        perks: [
          { th: 'เข้าใช้ได้ทุกสาขา', en: 'All clubs access', cn: '所有俱乐部通用' },
          { th: 'ไม่มีสัญญาผูกมัด', en: 'No lock-in contract', cn: '无锁定合同' },
        ],
      },
    ],
    amenities: [
      buildAmenity('24hr'),
      buildAmenity('free_weights'),
      buildAmenity('cardio'),
      buildAmenity('ac'),
      buildAmenity('showers'),
      buildAmenity('parking'),
      buildAmenity('wifi'),
    ],
    openingHours: {
      status: { th: 'เปิด 24 ชั่วโมง', en: 'OPEN 24/7', cn: '24小时营业' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '24 ชั่วโมง', en: '24 Hours', cn: '24小时' },
        },
      ],
    },
    is24Hours: true,
    tags: ['24hr', 'cardio', 'weight', 'aircon'],
    website: 'https://www.jetts.co.th/memberships/',
    contact: '02 123 4567',
    thumbnailUrl: '/images/gyms/gym-1-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-1-cover.jpg',
    gallery: ['/images/gyms/gym-1-cover.jpg', '/images/gyms/gym-1-thumb.jpg'],
    verified: true,
    status: 'APPROVED',
    assignToDemoOwner: true,
    seedRatingAvg: 4.4,
    seedReviewsCount: 185,
  },
  {
    legacyId: 2,
    slug: 'baam-fitness-nakhon-pathom',
    name: {
      th: 'แบม ฟิตเนส นครปฐม',
      en: 'BAAM Fitness Nakhon Pathom',
      cn: 'BAAM 健身 (佛统店)',
    },
    description: {
      th: 'ฟิตเนสยอดนิยมในนครปฐม มีชื่อเสียงด้านอุปกรณ์ที่หลากหลายและบรรยากาศที่เป็นกันเอง',
      en: 'A popular fitness center in Nakhon Pathom known for its wide range of equipment and friendly atmosphere.',
      cn: '佛统府一家备受欢迎的健身中心，以其齐全的设备和友好的氛围而闻名。',
    },
    address: {
      th: 'แบมฟิตเนส, นครปฐม',
      en: 'BAAM Fitness, Nakhon Pathom',
      cn: 'BAAM Fitness, 佛统府',
    },
    district: 'Mueang Nakhon Pathom',
    lat: 13.813865868398533,
    lng: 100.03799849356542,
    startingPrice: 999,
    priceUnit: 'month',
    priceLabel: {
      th: '999 บาท/เดือน (ราคาเริ่มต้น)',
      en: '999 THB/Month (Starting)',
      cn: '999 泰铢/月 (起)',
    },
    plans: [
      {
        name: { th: 'เริ่มต้นรายเดือน', en: 'Starting Monthly', cn: '月度会员起' },
        price: { th: '฿999', en: '฿999', cn: '999泰铢' },
        priceNumeric: 999,
        duration: 'month',
        perks: [
          { th: 'ใช้อุปกรณ์ได้เต็มรูปแบบ', en: 'Full access to gym equipment', cn: '完全使用健身器材' },
          { th: 'ห้องล็อกเกอร์', en: 'Locker rooms', cn: '更衣室' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights', { th: 'เวทเทรนนิ่ง', en: 'Weight Training', cn: '重量训练' }),
      buildAmenity('cardio', { th: 'เครื่องคาร์ดิโอ', en: 'Cardio Machines', cn: '有氧器械' }),
      buildAmenity('ac'),
      buildAmenity('locker'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '08:00 - 22:00', en: '08:00 - 22:00', cn: '08:00 - 22:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon'],
    website: 'https://www.facebook.com/BAAMnakphonpathom/',
    contact: '02 123 4567',
    thumbnailUrl: '/images/gyms/gym-2-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-2-cover.jpg',
    gallery: ['/images/gyms/gym-2-cover.jpg', '/images/gyms/gym-2-thumb.jpg'],
    verified: false,
    status: 'APPROVED',
    assignToDemoOwner: true,
    seedRatingAvg: 4.7,
    seedReviewsCount: 92,
  },
  {
    legacyId: 3,
    slug: 'goods-gym-nakhon-pathom',
    name: {
      th: 'กู๊ดส์ ยิม นครปฐม',
      en: "GOOD's GYM Nakhon Pathom",
      cn: "GOOD's GYM 佛统",
    },
    description: {
      th: "GOOD's GYM มีสภาพแวดล้อมที่สะอาดและสร้างแรงบันดาลใจสำหรับทุกระดับความฟิต",
      en: "GOOD's GYM offers a clean and motivating environment for all fitness levels.",
      cn: "GOOD's GYM 为所有健身水平的人提供一个干净且激励人心的环境。",
    },
    address: {
      th: 'กู๊ดส์ยิม, นครปฐม',
      en: "GOOD's GYM, Nakhon Pathom",
      cn: "GOOD's GYM, 佛统府",
    },
    district: 'Mueang Nakhon Pathom',
    lat: 13.820194487220911,
    lng: 100.07923934796686,
    startingPrice: 1200,
    priceUnit: 'month',
    priceLabel: {
      th: '1,200 บาท/เดือน',
      en: '1,200 THB/Month',
      cn: '1,200 泰铢/月',
    },
    plans: [
      {
        name: { th: 'รายเดือน', en: 'Monthly', cn: '月度会员' },
        price: { th: '฿1,200', en: '฿1,200', cn: '1,200泰铢' },
        priceNumeric: 1200,
        duration: 'month',
        perks: [
          { th: 'ใช้อุปกรณ์ได้ทุกชนิด', en: 'Access to all equipment', cn: '使用所有设备' },
          { th: 'คลาสกลุ่ม', en: 'Group classes', cn: '团体课程' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights', { th: 'อุปกรณ์ที่ทันสมัย', en: 'Modern Equipment', cn: '现代化设备' }),
      buildAmenity('cardio'),
      buildAmenity('ac'),
      buildAmenity('showers'),
      buildAmenity('classes'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '07:00 - 23:00', en: '07:00 - 23:00', cn: '07:00 - 23:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon'],
    website: 'https://www.facebook.com/Goodsgymnakhonpathom/?locale=th_TH',
    contact: '086 366 6464',
    thumbnailUrl: '/images/gyms/gym-3-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-3-cover.jpg',
    gallery: ['/images/gyms/gym-3-cover.jpg', '/images/gyms/gym-3-thumb.jpg'],
    verified: true,
    status: 'APPROVED',
    assignToDemoOwner: true,
    seedRatingAvg: 4.6,
    seedReviewsCount: 75,
  },
  {
    legacyId: 4,
    slug: 'kaofangz-fit-camp-garage-gym',
    name: {
      th: 'ข้าวฟ่าง ฟิตแคมป์ การาจยิม',
      en: "Kaofang'z FIT Camp GarageGYM",
      cn: "Kaofang'z FIT Camp 健身车库",
    },
    description: {
      th: 'ยิมสไตล์โรงรถที่ไม่เหมือนใคร เน้นการออกกำลังกายแบบฟังก์ชันนอลและการฝึกซ้อมความเข้มข้นสูง',
      en: 'A unique garage-style gym with a focus on functional fitness and high-intensity training.',
      cn: '一家独特的车库风格健身房，专注于功能性健身和高强度训练。',
    },
    address: {
      th: 'ข้าวฟ่างฟิตแคมป์การาจยิม, นครปฐม',
      en: "Kaofang'z FIT Camp GarageGYM, Nakhon Pathom",
      cn: "Kaofang'z FIT Camp GarageGYM, 佛统府",
    },
    district: 'Mueang Nakhon Pathom',
    lat: 13.812687922435952,
    lng: 100.00378799254233,
    startingPrice: 150,
    priceUnit: 'day',
    priceLabel: {
      th: '150 บาท/ครั้ง',
      en: '150 THB/Visit',
      cn: '150 泰铢/次',
    },
    plans: [
      {
        name: { th: 'ต่อครั้ง', en: 'Per Visit', cn: '单次入场' },
        price: { th: '฿150', en: '฿150', cn: '150泰铢' },
        priceNumeric: 150,
        duration: 'day',
        perks: [
          { th: 'เข้าใช้บริการได้เลย', en: 'Drop-in access', cn: '随时入场' },
          { th: 'อุปกรณ์ครบครัน', en: 'All equipment', cn: '所有设备' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights'),
      buildAmenity('cardio'),
      buildAmenity('trainer', { th: 'ฟังก์ชันนอลเทรนนิ่ง', en: 'Functional Training', cn: '功能性训练' }),
      buildAmenity('parking'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '09:00 - 21:00', en: '09:00 - 21:00', cn: '09:00 - 21:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'functional'],
    website: 'https://www.instagram.com/kaofang_fitcamp.garagegym/',
    contact: '080 0759 515',
    thumbnailUrl: '/images/gyms/gym-4-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-4-cover.jpg',
    gallery: ['/images/gyms/gym-4-cover.jpg', '/images/gyms/gym-4-thumb.jpg'],
    verified: true,
    status: 'APPROVED',
    seedRatingAvg: 4.9,
    seedReviewsCount: 55,
  },
  {
    legacyId: 5,
    slug: 'fitness-21-tawarawadee',
    name: {
      th: 'ฟิตเนส 21 (ถนนทวารวดี)',
      en: 'FITNESS 21 Tawarawadee',
      cn: 'FITNESS 21 (Tawarawadee Rd.)',
    },
    description: {
      th: 'ฟิตเนส 21 บนถนนทวารวดีเป็นสถานที่ที่ทันสมัย มีตัวเลือกการออกกำลังกายที่หลากหลาย',
      en: 'FITNESS 21 on Tawarawadee Road is a modern facility offering a variety of workout options.',
      cn: '位于Tawarawadee路的FITNESS 21是一家提供多种锻炼选择的现代化健身中心。',
    },
    address: {
      th: 'ฟิตเนส 21, ถ.ทวารวดี, นครปฐม',
      en: 'FITNESS 21, Tawarawadee Rd, Nakhon Pathom',
      cn: 'FITNESS 21, Tawarawadee路, 佛统府',
    },
    district: 'Mueang Nakhon Pathom',
    lat: 13.812907108735937,
    lng: 100.06943451123196,
    startingPrice: 990,
    priceUnit: 'month',
    priceLabel: {
      th: '990 บาท/เดือน',
      en: '990 THB/Month',
      cn: '990 泰铢/月',
    },
    plans: [
      {
        name: { th: 'รายเดือน', en: 'Monthly', cn: '月度会员' },
        price: { th: '฿990', en: '฿990', cn: '990泰铢' },
        priceNumeric: 990,
        duration: 'month',
        perks: [
          { th: 'เข้าใช้ยิมได้เต็มรูปแบบ', en: 'Full gym access', cn: '完全健身房通行证' },
          { th: 'ล็อกเกอร์และห้องอาบน้ำ', en: 'Locker and shower', cn: '储物柜和淋浴' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights', { th: 'เครื่องเล่นเวท', en: 'Weight Machines', cn: '重量器械' }),
      buildAmenity('cardio'),
      buildAmenity('ac'),
      buildAmenity('locker'),
      buildAmenity('showers'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '08:00 - 23:00', en: '08:00 - 23:00', cn: '08:00 - 23:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon'],
    website: 'https://www.facebook.com/profile.php?id=100063608259595',
    contact: '034 106 321',
    thumbnailUrl: '/images/gyms/gym-5-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-5-cover.jpg',
    gallery: ['/images/gyms/gym-5-cover.jpg', '/images/gyms/gym-5-thumb.jpg'],
    verified: false,
    status: 'APPROVED',
    seedRatingAvg: 4.5,
    seedReviewsCount: 110,
  },
  {
    legacyId: 6,
    slug: 'fitness-su-ed-center-silpakorn',
    name: {
      th: 'ศูนย์ออกกำลังกาย ม.ศิลปากร',
      en: 'FITNESS SU.ED.CENTER',
      cn: '艺术大学健身中心',
    },
    description: {
      th: 'ศูนย์ฟิตเนสที่มหาวิทยาลัยศิลปากร เปิดให้บริการสำหรับนักศึกษาและบุคคลทั่วไป มีโซลูชันการออกกำลังกายราคาไม่แพง',
      en: 'The fitness center at Silpakorn University, open to students and the public, offering affordable fitness solutions.',
      cn: '位于Silpakorn大学的健身中心，对学生和公众开放，提供价格实惠的健身解决方案。',
    },
    address: {
      th: 'มหาวิทยาลัยศิลปากร วิทยาเขตพระราชวังสนามจันทร์ นครปฐม',
      en: 'Silpakorn University, Sanam Chan Palace Campus, Nakhon Pathom',
      cn: 'Silpakorn大学，Sanam Chan宫校区，佛统府',
    },
    district: 'Mueang Nakhon Pathom',
    lat: 13.817913909751494,
    lng: 100.04411973801298,
    startingPrice: 50,
    priceUnit: 'day',
    priceLabel: {
      th: '50 บาท/ครั้ง (นศ.)',
      en: '50 THB/Visit (Student)',
      cn: '50 泰铢/次 (学生)',
    },
    plans: [
      {
        name: { th: 'สำหรับนักศึกษา (ต่อครั้ง)', en: 'Student Visit', cn: '学生单次' },
        price: { th: '฿50', en: '฿50', cn: '50泰铢' },
        priceNumeric: 50,
        duration: 'day',
        perks: [
          { th: 'เข้าใช้ยิม', en: 'Gym access', cn: '健身房通行证' },
          { th: 'สิ่งอำนวยความสะดวกพื้นฐาน', en: 'Basic facilities', cn: '基本设施' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights', { th: 'เวท', en: 'Weights', cn: '重量训练' }),
      buildAmenity('cardio'),
      buildAmenity('ac'),
      buildAmenity('locker', { th: 'สิ่งอำนวยความสะดวกมหาวิทยาลัย', en: 'University Facility', cn: '大学设施' }),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - ศุกร์', en: 'Mon - Fri', cn: '周一至周五' },
          time: { th: '07:00 - 20:30', en: '07:00 - 20:30', cn: '07:00 - 20:30' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon', 'student'],
    website: 'https://www.facebook.com/profile.php?id=100057117413749',
    contact: '034 241 240',
    thumbnailUrl: '/images/gyms/gym-6-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-6-cover.jpg',
    gallery: ['/images/gyms/gym-6-cover.jpg', '/images/gyms/gym-6-thumb.jpg'],
    verified: true,
    status: 'APPROVED',
    seedRatingAvg: 4.3,
    seedReviewsCount: 200,
  },
  {
    legacyId: 7,
    slug: 'me-fitness-salaya',
    name: {
      th: 'มี ฟิตเนส (ศาลายา)',
      en: 'Me Fitness Salaya',
      cn: 'Me Fitness (萨拉亚)',
    },
    description: {
      th: 'หนึ่งในศูนย์ฟิตเนสที่ใหญ่ที่สุดในศาลายา มีที่จอดรถกว้างขวางและอุปกรณ์ออกกำลังกายหลากหลาย',
      en: 'One of the largest fitness centers in Salaya, with ample parking and a wide array of equipment.',
      cn: 'Salaya最大的健身中心之一，拥有充足的停车位和各种各样的设备。',
    },
    address: {
      th: 'มีฟิตเนส, ศาลายา, นครปฐม',
      en: 'Me Fitness, Salaya, Nakhon Pathom',
      cn: 'Me Fitness, Salaya, 佛统府',
    },
    district: 'Salaya',
    lat: 13.803854294601376,
    lng: 100.3203620049765,
    startingPrice: 1390,
    priceUnit: 'month',
    priceLabel: {
      th: '1,390 บาท/เดือน',
      en: '1,390 THB/Month',
      cn: '1,390 泰铢/月',
    },
    plans: [
      {
        name: { th: 'รายเดือน', en: 'Monthly', cn: '月度会员' },
        price: { th: '฿1,390', en: '฿1,390', cn: '1,390泰铢' },
        priceNumeric: 1390,
        duration: 'month',
        perks: [
          { th: 'พื้นที่ยิมกว้างขวาง', en: 'Spacious gym floor', cn: '宽敞的健身楼层' },
          { th: 'ที่จอดรถ 400 คัน', en: '400 parking spots', cn: '400个停车位' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights', { th: 'อุปกรณ์ครบครัน', en: 'Extensive Equipment', cn: '设备齐全' }),
      buildAmenity('cardio'),
      buildAmenity('parking', { th: 'ที่จอดรถขนาดใหญ่', en: 'Large Parking', cn: '大型停车场' }),
      buildAmenity('ac'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '06:00 - 24:00', en: '06:00 - 24:00', cn: '06:00 - 24:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon', 'parking'],
    website: 'https://www.facebook.com/memaithesalaya/',
    contact: '092 252 0490',
    thumbnailUrl: '/images/gyms/gym-7-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-7-cover.jpg',
    gallery: ['/images/gyms/gym-7-cover.jpg', '/images/gyms/gym-7-thumb.jpg'],
    verified: false,
    status: 'APPROVED',
    seedRatingAvg: 4.6,
    seedReviewsCount: 150,
  },
  {
    legacyId: 8,
    slug: 'boostfitz-gym-rai-khing',
    name: {
      th: 'บูสท์ฟิต ยิม (ไร่ขิง)',
      en: 'Boostfitz GYM Rai Khing',
      cn: 'Boostfitz 健身房',
    },
    description: {
      th: 'ยิมที่เข้าถึงง่ายในไร่ขิง มีบัตรผ่านรายวันสำหรับตารางการออกกำลังกายที่ยืดหยุ่น',
      en: 'An accessible gym in Rai Khing offering daily passes for flexible workout schedules.',
      cn: '位于Rai Khing的一家交通便利的健身房，提供日票，方便灵活的锻炼安排。',
    },
    address: {
      th: 'บูสฟิตซ์ยิม, ไร่ขิง, สามพราน',
      en: 'Boostfitz GYM, Rai Khing, Sam Phran',
      cn: 'Boostfitz GYM, Rai Khing, Sam Phran',
    },
    district: 'Sam Phran',
    lat: 13.751177665764272,
    lng: 100.29856385012425,
    startingPrice: 80,
    priceUnit: 'day',
    priceLabel: {
      th: '80 บาท/วัน',
      en: '80 THB/Day',
      cn: '80 泰铢/天',
    },
    plans: [
      {
        name: { th: 'รายวัน', en: 'Daily', cn: '每日' },
        price: { th: '฿80', en: '฿80', cn: '80泰铢' },
        priceNumeric: 80,
        duration: 'day',
        perks: [
          { th: 'เข้าใช้ได้ทั้งวัน', en: 'Full day access', cn: '全天通行证' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights'),
      buildAmenity('cardio'),
      buildAmenity('ac'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '09:00 - 22:00', en: '09:00 - 22:00', cn: '09:00 - 22:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon'],
    website: 'https://www.facebook.com/profile.php?id=61557511665777',
    contact: '082 974 1710',
    thumbnailUrl: '/images/gyms/gym-8-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-8-cover.jpg',
    gallery: ['/images/gyms/gym-8-cover.jpg', '/images/gyms/gym-8-thumb.jpg'],
    verified: false,
    status: 'APPROVED',
    seedRatingAvg: 4.2,
    seedReviewsCount: 45,
  },
  {
    legacyId: 9,
    slug: 'health-club-fitness-nakhon-chai-si',
    name: {
      th: 'เฮลท์ คลับ ฟิตเนส (สาขานครชัยศรี)',
      en: 'Health Club Fitness Nakhon Chai Si',
      cn: 'Health Club 健身 (那空猜西分店)',
    },
    description: {
      th: 'ฟิตเนสคลับชื่อดังในนครชัยศรี มอบประสบการณ์การออกกำลังกายที่ครอบคลุม',
      en: 'A well-regarded fitness club in Nakhon Chai Si, providing a comprehensive workout experience.',
      cn: 'Nakhon Chai Si一家备受推崇的健身俱乐部，提供全面的健身体验。',
    },
    address: {
      th: 'เฮลท์คลับฟิตเนส, นครชัยศรี, นครปฐม',
      en: 'Health Club Fitness, Nakhon Chai Si, Nakhon Pathom',
      cn: 'Health Club Fitness, Nakhon Chai Si, 佛统府',
    },
    district: 'Nakhon Chai Si',
    lat: 13.79673493730269,
    lng: 100.17514149980002,
    startingPrice: 1200,
    priceUnit: 'month',
    priceLabel: {
      th: '1,200 บาท/เดือน',
      en: '1,200 THB/Month',
      cn: '1,200 泰铢/月',
    },
    plans: [
      {
        name: { th: 'รายเดือน', en: 'Monthly', cn: '月度会员' },
        price: { th: '฿1,200', en: '฿1,200', cn: '1,200泰铢' },
        priceNumeric: 1200,
        duration: 'month',
        perks: [
          { th: 'เข้าใช้ได้ทุกส่วน', en: 'Full facility access', cn: '完全设施通行证' },
          { th: 'เทรนเนอร์ผู้เชี่ยวชาญ', en: 'Expert trainers', cn: '专业教练' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights', { th: 'อุปกรณ์ครบครัน', en: 'Complete Equipment', cn: '设备齐全' }),
      buildAmenity('cardio'),
      buildAmenity('ac'),
      buildAmenity('showers'),
      buildAmenity('trainer'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '08:00 - 22:00', en: '08:00 - 22:00', cn: '08:00 - 22:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon'],
    website: 'https://www.facebook.com/healthclubnakronchaisri/?locale=th_TH',
    contact: '061 579 4191',
    thumbnailUrl: '/images/gyms/gym-9-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-9-cover.jpg',
    gallery: ['/images/gyms/gym-9-cover.jpg', '/images/gyms/gym-9-thumb.jpg'],
    verified: true,
    status: 'APPROVED',
    seedRatingAvg: 4.5,
    seedReviewsCount: 88,
  },
  {
    legacyId: 10,
    slug: 'fit-and-co-fitness-center',
    name: {
      th: 'ฟิต แอนด์ โค ฟิตเนส เซ็นเตอร์ (ท่าตำหนัก)',
      en: 'FIT & Co. Fitness Center',
      cn: 'FIT & Co. 健身中心',
    },
    description: {
      th: 'FIT & Co. มอบสภาพแวดล้อมการออกกำลังกายที่ทันสมัยและสร้างแรงบันดาลใจในย่านท่าตำหนัก',
      en: 'FIT & Co. offers a modern and motivating fitness environment in the Tha Tamnak area.',
      cn: 'FIT & Co. 在Tha Tamnak地区提供一个现代化且激励人心的健身环境。',
    },
    address: {
      th: 'ฟิตแอนด์โคฟิตเนสเซ็นเตอร์, ท่าตำหนัก, นครชัยศรี',
      en: 'FIT & Co. Fitness Center, Tha Tamnak, Nakhon Chai Si',
      cn: 'FIT & Co. 健身中心, Tha Tamnak, Nakhon Chai Si',
    },
    district: 'Nakhon Chai Si',
    lat: 13.773649899962766,
    lng: 100.1785513803899,
    startingPrice: 1000,
    priceUnit: 'month',
    priceLabel: {
      th: '1,000 บาท/เดือน',
      en: '1,000 THB/Month',
      cn: '1,000 泰铢/月',
    },
    plans: [
      {
        name: { th: 'รายเดือน', en: 'Monthly', cn: '月度会员' },
        price: { th: '฿1,000', en: '฿1,000', cn: '1,000泰铢' },
        priceNumeric: 1000,
        duration: 'month',
        perks: [
          { th: 'เครื่องเล่นทันสมัย', en: 'Modern machines', cn: '现代化器械' },
          { th: 'พนักงานเป็นกันเอง', en: 'Friendly staff', cn: '友好的员工' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights', { th: 'อุปกรณ์ใหม่', en: 'New Equipment', cn: '新设备' }),
      buildAmenity('cardio'),
      buildAmenity('ac'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '07:00 - 23:00', en: '07:00 - 23:00', cn: '07:00 - 23:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon'],
    website: 'https://www.facebook.com/fitandcofitness/',
    contact: '095 918 6318',
    thumbnailUrl: '/images/gyms/gym-10-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-10-cover.jpg',
    gallery: ['/images/gyms/gym-10-cover.jpg', '/images/gyms/gym-10-thumb.jpg'],
    verified: true,
    status: 'APPROVED',
    seedRatingAvg: 4.7,
    seedReviewsCount: 120,
  },
  {
    legacyId: 11,
    slug: 'pes-fitness-kamphaeng-saen',
    name: {
      th: 'พีอีเอส ฟิตเนส (กำแพงแสน)',
      en: 'PES Fitness Kamphaeng Saen',
      cn: 'PES 健身房',
    },
    description: {
      th: 'PES Fitness ตั้งอยู่ในกำแพงแสน เป็นส่วนหนึ่งของมหาวิทยาลัยเกษตรศาสตร์ มีสิ่งอำนวยความสะดวกที่ยอดเยี่ยมสำหรับนักศึกษาและคนในท้องถิ่น',
      en: 'Located in Kamphaeng Saen, PES Fitness is part of Kasetsart University, offering great facilities for students and locals.',
      cn: 'PES Fitness位于Kamphaeng Saen，是Kasetsart大学的一部分，为学生和当地人提供一流的设施。',
    },
    address: {
      th: 'มหาวิทยาลัยเกษตรศาสตร์ วิทยาเขตกำแพงแสน นครปฐม',
      en: 'Kasetsart University, Kamphaeng Saen Campus, Nakhon Pathom',
      cn: 'Kasetsart大学，Kamphaeng Saen校区，佛统府',
    },
    district: 'Kamphaeng Saen',
    lat: 14.020310980183659,
    lng: 99.9759227196651,
    startingPrice: 900,
    priceUnit: 'month',
    priceLabel: {
      th: '900 บาท/เดือน',
      en: '900 THB/Month',
      cn: '900 泰铢/月',
    },
    plans: [
      {
        name: { th: 'รายเดือน', en: 'Monthly', cn: '月度会员' },
        price: { th: '฿900', en: '฿900', cn: '900泰铢' },
        priceNumeric: 900,
        duration: 'month',
        perks: [
          { th: 'อุปกรณ์มาตรฐานมหาวิทยาลัย', en: 'University-grade equipment', cn: '大学级设备' },
          { th: 'สภาพแวดล้อมที่กว้างขวาง', en: 'Spacious environment', cn: '宽敞的环境' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights', { th: 'ชุดอุปกรณ์ครบครัน', en: 'Full Equipment Set', cn: '全套设备' }),
      buildAmenity('cardio'),
      buildAmenity('ac'),
      buildAmenity('parking'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - เสาร์', en: 'Mon - Sat', cn: '周一至周六' },
          time: { th: '08:00 - 20:00', en: '08:00 - 20:00', cn: '08:00 - 20:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon', 'university'],
    website: 'https://www.edu.kps.ku.ac.th/fitness/',
    contact: '034 351 898',
    thumbnailUrl: '/images/gyms/gym-11-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-11-cover.jpg',
    gallery: ['/images/gyms/gym-11-cover.jpg', '/images/gyms/gym-11-thumb.jpg'],
    verified: true,
    status: 'APPROVED',
    seedRatingAvg: 4.4,
    seedReviewsCount: 95,
  },
  {
    legacyId: 12,
    slug: 'jetts-the-fourth-sai-4',
    name: {
      th: 'เจ็ทส์ ฟิตเนส 24 ชม. (เดอะ โฟร์ท สาย 4)',
      en: 'Jetts 24 Hour Fitness - The Fourth',
      cn: 'Jetts 24小时健身 (The Fourth)',
    },
    description: {
      th: 'อีกหนึ่งสาขาของเครือฟิตเนสยอดนิยม Jetts 24 Hour Fitness ตั้งอยู่ที่ The Fourth สาย 4',
      en: 'Another branch of the popular Jetts 24 Hour Fitness chain, located at The Fourth Sai 4.',
      cn: '受欢迎的Jetts 24小时健身连锁店的另一家分店，位于The Fourth Sai 4。',
    },
    address: {
      th: 'เดอะโฟร์ท, พุทธมณฑลสาย 4, กระทุ่มล้ม, สามพราน',
      en: 'The Fourth, Phutthamonthon Sai 4, Krathum Lom, Sam Phran',
      cn: 'The Fourth, Phutthamonthon Sai 4, Krathum Lom, Sam Phran',
    },
    district: 'Sam Phran',
    lat: 13.75931528053623,
    lng: 100.32912741676277,
    startingPrice: 1600,
    priceUnit: 'month',
    priceLabel: {
      th: '1,600 บาท/เดือน',
      en: '1,600 THB/Month',
      cn: '1,600 泰铢/月',
    },
    plans: [
      {
        name: { th: 'รายเดือน', en: 'Monthly', cn: '月度会员' },
        price: { th: '฿1,600', en: '฿1,600', cn: '1,600泰铢' },
        priceNumeric: 1600,
        duration: 'month',
        perks: [
          { th: 'เข้าใช้ได้ 24/7', en: '24/7 access', cn: '24/7 全天候开放' },
          { th: 'เข้าใช้ได้ทุกสาขาของ Jetts', en: 'Access to all Jetts clubs', cn: '可进入所有Jetts俱乐部' },
        ],
      },
    ],
    amenities: [
      buildAmenity('24hr'),
      buildAmenity('free_weights', { th: 'อุปกรณ์ที่ทันสมัย', en: 'State-of-the-art Gear', cn: '顶级设备' }),
      buildAmenity('cardio'),
      buildAmenity('ac'),
      buildAmenity('showers'),
      buildAmenity('locker'),
      buildAmenity('parking'),
    ],
    openingHours: {
      status: { th: 'เปิด 24/7', en: 'OPEN 24/7', cn: '24/7 开放' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '24 ชั่วโมง', en: '24 Hours', cn: '24小时' },
        },
      ],
    },
    is24Hours: true,
    tags: ['24hr', 'cardio', 'weight', 'aircon'],
    website: 'https://www.jetts.co.th/the-fourth/',
    contact: '095 536 9869',
    thumbnailUrl: '/images/gyms/gym-12-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-12-cover.jpg',
    gallery: ['/images/gyms/gym-12-cover.jpg', '/images/gyms/gym-12-thumb.jpg'],
    verified: true,
    status: 'APPROVED',
    seedRatingAvg: 4.5,
    seedReviewsCount: 130,
  },
  {
    legacyId: 13,
    slug: 'kotr-fit-gym-salaya',
    name: {
      th: 'โคตรฟิต ยิม (ศาลายา)',
      en: 'KOTR FIT GYM Salaya',
      cn: 'KOTR FIT 健身房',
    },
    description: {
      th: 'ยิมฮาร์ดคอร์ในศาลายาสำหรับผู้ที่ชื่นชอบการออกกำลังกายอย่างจริงจังที่กำลังมองหาอุปกรณ์สำหรับงานหนัก',
      en: 'A hardcore gym in Salaya for serious fitness enthusiasts looking for heavy-duty equipment.',
      cn: '位于Salaya的一家硬核健身房，适合寻求重型设备的严肃健身爱好者。',
    },
    address: {
      th: 'KOTR ฟิตยิม, ศาลายา, พุทธมณฑล',
      en: 'KOTR FIT GYM, Salaya, Phutthamonthon',
      cn: 'KOTR FIT GYM, Salaya, Phutthamonthon',
    },
    district: 'Salaya',
    lat: 13.795524723158882,
    lng: 100.33719630317033,
    startingPrice: 1290,
    priceUnit: 'month',
    priceLabel: {
      th: '1,290 บาท/เดือน',
      en: '1,290 THB/Month',
      cn: '1,290 泰铢/月',
    },
    plans: [
      {
        name: { th: 'รายเดือน', en: 'Monthly', cn: '月度会员' },
        price: { th: '฿1,290', en: '฿1,290', cn: '1,290泰铢' },
        priceNumeric: 1290,
        duration: 'month',
        perks: [
          { th: 'เวทหนัก', en: 'Heavy weights', cn: '重型重量' },
          { th: 'เน้นการเพาะกาย', en: 'Bodybuilding focused', cn: '专注于健美' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights', { th: 'เวทสำหรับงานหนัก', en: 'Heavy-Duty Weights', cn: '重型重量' }),
      buildAmenity('cardio'),
      buildAmenity('ac'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '08:00 - 23:00', en: '08:00 - 23:00', cn: '08:00 - 23:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon', 'powerlifting'],
    website: '',
    contact: '-',
    thumbnailUrl: '/images/gyms/gym-13-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-13-cover.jpg',
    gallery: ['/images/gyms/gym-13-cover.jpg', '/images/gyms/gym-13-thumb.jpg'],
    verified: false,
    status: 'APPROVED',
    seedRatingAvg: 4.8,
    seedReviewsCount: 80,
  },
  {
    legacyId: 14,
    slug: 'fitclub-health-and-fitness-don-tum',
    name: {
      th: 'ฟิตคลับ เฮลท์ แอนด์ ฟิตเนส (ดอนตูม)',
      en: 'FitClub Health and Fitness',
      cn: 'FitClub 健康健身 (Don Tum)',
    },
    description: {
      th: 'ชมรมสุขภาพและฟิตเนสที่เน้นชุมชนในดอนตูม เสนอการเป็นสมาชิกราคาไม่แพง',
      en: 'A community-focused health and fitness club in Don Tum, offering affordable membership.',
      cn: '位于Don Tum的一家以社区为中心的健康和健身俱乐部，提供价格实惠的会员资格。',
    },
    address: {
      th: 'ฟิตคลับเฮลท์แอนด์ฟิตเนส, ดอนตูม, นครปฐม',
      en: 'FitClub Health and Fitness, Don Tum, Nakhon Pathom',
      cn: 'FitClub Health and Fitness, Don Tum, 佛统府',
    },
    district: 'Don Tum',
    lat: 13.960132196429234,
    lng: 100.08074132152545,
    startingPrice: 800,
    priceUnit: 'month',
    priceLabel: {
      th: '800 บาท/เดือน',
      en: '800 THB/Month',
      cn: '800 泰铢/月',
    },
    plans: [
      {
        name: { th: 'รายเดือน', en: 'Monthly', cn: '月度会员' },
        price: { th: '฿800', en: '฿800', cn: '800泰铢' },
        priceNumeric: 800,
        duration: 'month',
        perks: [
          { th: 'บรรยากาศเป็นกันเอง', en: 'Friendly atmosphere', cn: '友好的氛围' },
          { th: 'คุ้มค่า', en: 'Good value', cn: '物超所值' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights', { th: 'อุปกรณ์มาตรฐาน', en: 'Standard Equipment', cn: '标准设备' }),
      buildAmenity('cardio'),
      buildAmenity('ac'),
      buildAmenity('classes'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '09:00 - 21:00', en: '09:00 - 21:00', cn: '09:00 - 21:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon'],
    website: 'https://www.facebook.com/fitclubdontum/?locale=th_TH',
    contact: '099 261 4256',
    thumbnailUrl: '/images/gyms/gym-14-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-14-cover.jpg',
    gallery: ['/images/gyms/gym-14-cover.jpg', '/images/gyms/gym-14-thumb.jpg'],
    verified: false,
    status: 'APPROVED',
    seedRatingAvg: 4.3,
    seedReviewsCount: 60,
  },
  {
    legacyId: 15,
    slug: 'fits-gym-ying-pao-rd',
    name: {
      th: 'ฟิตส์ ยิม (ถนนยิงเป้า)',
      en: 'Fits Gym Ying Pao Rd.',
      cn: 'Fits Gym (Ying Pao)',
    },
    description: {
      th: 'ฟิตส์ยิมบนถนนยิงเป้ามีพื้นที่ที่สะอาดและมีอุปกรณ์ครบครันสำหรับการออกกำลังกายประจำวันของคุณ',
      en: 'Fits Gym on Ying Pao Road provides a clean and well-equipped space for your daily workout.',
      cn: '位于Ying Pao路的Fits Gym为您提供一个干净且设备齐全的日常锻炼空间。',
    },
    address: {
      th: 'ฟิตส์ยิม, ถ.ยิงเป้า, เมืองนครปฐม',
      en: 'Fits Gym, Ying Pao Rd, Mueang Nakhon Pathom',
      cn: 'Fits Gym, Ying Pao路, 佛统府治县',
    },
    district: 'Mueang Nakhon Pathom',
    lat: 13.807559610783974,
    lng: 100.04681769336145,
    startingPrice: 1100,
    priceUnit: 'month',
    priceLabel: {
      th: '1,100 บาท/เดือน',
      en: '1,100 THB/Month',
      cn: '1,100 泰铢/月',
    },
    plans: [
      {
        name: { th: 'รายเดือน', en: 'Monthly', cn: '月度会员' },
        price: { th: '฿1,100', en: '฿1,100', cn: '1,100泰铢' },
        priceNumeric: 1100,
        duration: 'month',
        perks: [
          { th: 'สถานที่สะอาด', en: 'Clean facility', cn: '清洁的设施' },
          { th: 'มีเครื่องเล่นให้เลือกมากมาย', en: 'Good selection of machines', cn: '精选的器械' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights', { th: 'อุปกรณ์ที่ได้รับการดูแลอย่างดี', en: 'Well-Maintained Gear', cn: '维护良好的设备' }),
      buildAmenity('cardio'),
      buildAmenity('ac'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '07:00 - 22:00', en: '07:00 - 22:00', cn: '07:00 - 22:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon'],
    website: 'https://www.facebook.com/fitsgym2/?locale=th_TH',
    contact: '097 147 9995',
    thumbnailUrl: '/images/gyms/gym-15-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-15-cover.jpg',
    gallery: ['/images/gyms/gym-15-cover.jpg', '/images/gyms/gym-15-thumb.jpg'],
    verified: true,
    status: 'APPROVED',
    seedRatingAvg: 4.5,
    seedReviewsCount: 95,
  },
  {
    legacyId: 16,
    slug: 'strong-fitness-nakhon-pathom',
    name: {
      th: 'สตรอง ฟิตเนส นครปฐม',
      en: 'Strong Fitness Nakhon Pathom',
      cn: 'Strong 健身房',
    },
    description: {
      th: 'สตรองฟิตเนสมอบประสบการณ์การออกกำลังกายที่แข็งแกร่งด้วยอุปกรณ์ที่หลากหลายสำหรับการฝึกความแข็งแรงและคาร์ดิโอ',
      en: 'Strong Fitness offers a solid workout experience with a variety of equipment for strength training and cardio.',
      cn: 'Strong Fitness提供扎实的健身体验，配备各种力量训练和有氧运动设备。',
    },
    address: {
      th: 'สตรองฟิตเนส, เมืองนครปฐม',
      en: 'Strong Fitness, Mueang Nakhon Pathom',
      cn: 'Strong Fitness, 佛统府治县',
    },
    district: 'Mueang Nakhon Pathom',
    lat: 13.808221246604225,
    lng: 100.04378577085868,
    startingPrice: 900,
    priceUnit: 'month',
    priceLabel: {
      th: '900 บาท/เดือน',
      en: '900 THB/Month',
      cn: '900 泰铢/月',
    },
    plans: [
      {
        name: { th: 'รายเดือน', en: 'Monthly', cn: '月度会员' },
        price: { th: '฿900', en: '฿900', cn: '900泰铢' },
        priceNumeric: 900,
        duration: 'month',
        perks: [
          { th: 'เหมาะสำหรับการฝึกความแข็งแรง', en: 'Good for strength training', cn: '适合力量训练' },
          { th: 'ราคาย่อมเยา', en: 'Affordable price', cn: '价格实惠' },
        ],
      },
    ],
    amenities: [
      buildAmenity('free_weights', { th: 'การฝึกความแข็งแรง', en: 'Strength Training', cn: '力量训练' }),
      buildAmenity('cardio'),
      buildAmenity('ac'),
    ],
    openingHours: {
      status: { th: 'เปิด', en: 'Open', cn: '营业中' },
      days: [
        {
          day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
          time: { th: '08:00 - 22:00', en: '08:00 - 22:00', cn: '08:00 - 22:00' },
        },
      ],
    },
    is24Hours: false,
    tags: ['cardio', 'weight', 'aircon'],
    website: 'https://www.facebook.com/strongfitnessnakornpathom/?locale=th_TH',
    contact: '098 827 4191',
    thumbnailUrl: '/images/gyms/gym-16-thumb.jpg',
    coverImageUrl: '/images/gyms/gym-16-cover.jpg',
    gallery: ['/images/gyms/gym-16-cover.jpg', '/images/gyms/gym-16-thumb.jpg'],
    verified: false,
    status: 'APPROVED',
    seedRatingAvg: 4.4,
    seedReviewsCount: 78,
  },
];

export const PENDING_DEMO_GYM: SeedGymInput = {
  slug: 'iron-pulse-club-phra-pathom',
  name: {
    th: 'ไอรอน พัลส์ คลับ (พระปฐมเจดีย์)',
    en: 'Iron Pulse Club - Phra Pathom',
    cn: 'Iron Pulse 铁脉健身俱乐部 (佛统大塔)',
  },
  description: {
    th: 'ฟิตเนสบูติกเปิดใหม่ใกล้พระปฐมเจดีย์ เน้นเวทเทรนนิ่ง คลาสกลุ่ม และโซนฟื้นฟูร่างกาย พร้อมซาวน่าส่วนตัว',
    en: 'Newly submitted boutique strength club near Phra Pathom Chedi featuring small-group classes, lifting platforms, and recovery sauna.',
    cn: '佛统大塔附近全新提交的精品力量俱乐部，配备举重台、小班团课及桑拿恢复区。',
  },
  address: {
    th: 'ถ.ราชดำเนิน, ต.พระปฐมเจดีย์, อ.เมืองนครปฐม, นครปฐม 73000',
    en: 'Ratchadamnoen Rd, Phra Pathom Chedi, Mueang Nakhon Pathom, 73000',
    cn: 'Ratchadamnoen路，佛统大塔区，佛统府治县，73000',
  },
  district: 'Mueang Nakhon Pathom',
  lat: 13.8196,
  lng: 100.0601,
  startingPrice: 1450,
  priceUnit: 'month',
  priceLabel: {
    th: '1,450 บาท/เดือน',
    en: '1,450 THB/Month',
    cn: '1,450 泰铢/月',
  },
  plans: [
    {
      name: { th: 'ทดลองเล่น 1 วัน', en: '1-Day Trial Pass', cn: '单日体验卡' },
      price: { th: '฿180', en: '฿180', cn: '180泰铢' },
      priceNumeric: 180,
      duration: 'day',
      perks: [
        { th: 'เข้าใช้โซนเวทและคลาสได้ 1 ครั้ง', en: 'Full weight floor & 1 class', cn: '全场器械及一节团课' },
      ],
    },
    {
      name: { th: 'สมาชิกโปรรายเดือน', en: 'Pro Monthly', cn: '专业月卡' },
      price: { th: '฿1,450', en: '฿1,450', cn: '1,450泰铢' },
      priceNumeric: 1450,
      duration: 'month',
      perks: [
        { th: 'ใช้ซาวน่าได้ไม่จำกัด', en: 'Unlimited sauna access', cn: '无限次使用桑拿' },
        { th: 'ปรึกษาเทรนเนอร์ 1 ครั้ง/เดือน', en: '1 PT assessment/month', cn: '每月一次私教评估' },
      ],
    },
  ],
  amenities: [
    buildAmenity('free_weights'),
    buildAmenity('cardio'),
    buildAmenity('ac'),
    buildAmenity('showers'),
    buildAmenity('sauna'),
    buildAmenity('classes'),
    buildAmenity('trainer'),
    buildAmenity('wifi'),
  ],
  openingHours: {
    status: { th: 'รออนุมัติเปิดให้บริการ', en: 'Pending Verification', cn: '等待审核' },
    days: [
      {
        day: { th: 'จันทร์ - อาทิตย์', en: 'Mon - Sun', cn: '周一至周日' },
        time: { th: '06:00 - 22:00', en: '06:00 - 22:00', cn: '06:00 - 22:00' },
      },
    ],
  },
  is24Hours: false,
  tags: ['weight', 'sauna', 'classes', 'aircon'],
  website: 'https://nakhonfit.demo/iron-pulse',
  contact: '089 555 0199',
  thumbnailUrl: '/images/gyms/gym-3-thumb.jpg',
  coverImageUrl: '/images/gyms/gym-3-cover.jpg',
  gallery: ['/images/gyms/gym-3-cover.jpg'],
  verified: false,
  status: 'PENDING',
  assignToDemoOwner: true,
  seedRatingAvg: 0,
  seedReviewsCount: 0,
};
