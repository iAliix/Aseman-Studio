import type { Language } from './localization'

export const productCategories = ['audio', 'computing', 'mobile', 'workspace', 'imaging'] as const
export const productStatuses = ['active', 'draft', 'archived'] as const
export type ProductCategory = (typeof productCategories)[number]
export type ProductStatus = (typeof productStatuses)[number]

type LocalText = string | { en: string; fa: string }
type Specification = [label: string, value: LocalText]

export interface Product {
  id: string
  name: LocalText
  category: ProductCategory
  descriptor?: LocalText
  sku: string
  price: number
  stock: number
  status: ProductStatus
  description: LocalText
  images: string[]
  specs: Specification[]
  addedAt: number
}

export function productText(text: LocalText, language: Language): string {
  return typeof text === 'string' ? text : text[language]
}

export function productSearchText(text: LocalText): string {
  return typeof text === 'string' ? text : `${text.en} ${text.fa}`
}

export function availability(stock: number): 'inStock' | 'lowStock' | 'outOfStock' {
  return stock === 0 ? 'outOfStock' : stock < 6 ? 'lowStock' : 'inStock'
}

export function formatPrice(price: number, language: Language): string {
  return new Intl.NumberFormat(language === 'fa' ? 'fa-IR' : 'en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
    maximumFractionDigits: 2
  }).format(price)
}

const local = (en: string, fa: string): LocalText => ({ en, fa })

const seeds: (Omit<Product, 'status' | 'images' | 'addedAt'> & {
  status?: ProductStatus
  angles?: string[]
})[] = [
  {
    id: 'orbit-studio',
    name: local('Orbit Studio', 'اوربیت استودیو'),
    category: 'audio',
    descriptor: local('Wireless studio headphones', 'هدفون بی‌سیم دورگوشی'),
    sku: 'AU-ORB-01',
    price: 279,
    stock: 24,
    description: local(
      'A graphite over-ear set with soft woven cushioning, a balanced sound profile, and adaptive noise cancellation for long sessions.',
      'هدفون دورگوشی گرافیتی با بالشتک پارچه‌ای نرم، صدایی متعادل و حذف نویز تطبیقی برای استفادهٔ طولانی.'
    ),
    specs: [
      ['connectivity', 'Bluetooth 5.4'],
      ['battery', local('42 hours', '۴۲ ساعت')],
      ['finish', local('Graphite', 'گرافیتی')]
    ],
    angles: ['orbit-studio-detail']
  },
  {
    id: 'tactile-75',
    name: local('Tactile 75', 'تکتایل ۷۵'),
    category: 'computing',
    descriptor: local('Low-profile mechanical keyboard', 'صفحه‌کلید مکانیکی باریک'),
    sku: 'CO-TAC-75',
    price: 159,
    stock: 18,
    description: local(
      'A compact aluminum keyboard with quiet tactile switches, double-shot keycaps, and a dedicated wireless profile for three devices.',
      'صفحه‌کلیدی جمع‌وجور با بدنهٔ آلومینیومی، سوئیچ‌های لمسی کم‌صدا، کلیدهای دوجزئی و امکان اتصال بی‌سیم به سه دستگاه.'
    ),
    specs: [
      ['layout', '75% ANSI'],
      ['connectivity', local('USB-C and Bluetooth', 'USB-C و بلوتوث')],
      ['finish', local('Warm ivory', 'عاجی گرم')]
    ],
    angles: ['tactile-75-detail']
  },
  {
    id: 'slate-one',
    name: local('Slate One', 'اسلیت وان'),
    category: 'mobile',
    descriptor: local('Titanium smartphone', 'گوشی هوشمند تیتانیومی'),
    sku: 'MO-SLT-01',
    price: 949,
    stock: 4,
    description: local(
      'A slate-blue titanium handset with a bright OLED display, a dual camera system, and a lightly textured, fingerprint-resistant back.',
      'گوشی تیتانیومی آبی‌سنگی با نمایشگر روشن OLED، دوربین دوگانه و پشت بافت‌دار مقاوم در برابر اثر انگشت.'
    ),
    specs: [
      ['display', local('6.3″ OLED', 'OLED، ۶٫۳ اینچ')],
      ['capacity', '256 GB'],
      ['finish', local('Slate blue', 'آبی سنگی')]
    ]
  },
  {
    id: 'arc-32',
    name: local('Arc 32', 'آرک ۳۲'),
    category: 'computing',
    descriptor: local('4K studio monitor', 'مانیتور استودیویی ۴K'),
    sku: 'CO-ARC-32',
    price: 699,
    stock: 12,
    description: local(
      'A color-calibrated 4K monitor with a matte panel, a height-adjustable stand, and single-cable USB-C power delivery.',
      'مانیتور ۴K با رنگ‌های کالیبره‌شده، پنل مات، پایهٔ قابل تنظیم و تأمین برق از طریق همان کابل USB-C.'
    ),
    specs: [
      ['display', local('32″ IPS', 'IPS، ۳۲ اینچ')],
      ['resolution', '3840 × 2160'],
      ['power', '90 W USB-C']
    ]
  },
  {
    id: 'meridian-book',
    name: local('Meridian Book 14', 'مریدین بوک ۱۴'),
    category: 'computing',
    descriptor: local('14-inch aluminum laptop', 'لپ‌تاپ آلومینیومی ۱۴ اینچی'),
    sku: 'CO-MER-14',
    price: 1299,
    stock: 9,
    description: local(
      'A slim aluminum notebook with a quiet cooling system and a high-contrast display for focused work away from the desk.',
      'لپ‌تاپی باریک با بدنهٔ آلومینیومی، خنک‌کنندهٔ کم‌صدا و نمایشگر با کنتراست بالا برای کار بیرون از دفتر.'
    ),
    specs: [
      ['memory', '16 GB'],
      ['capacity', '512 GB SSD'],
      ['display', local('14″ IPS', 'IPS، ۱۴ اینچ')]
    ]
  },
  {
    id: 'sable-mouse',
    name: local('Sable Mouse', 'ماوس سِیبل'),
    category: 'computing',
    descriptor: local('Ergonomic wireless mouse', 'ماوس بی‌سیم ارگونومیک'),
    sku: 'CO-SBL-02',
    price: 79,
    stock: 39,
    description: local(
      'A sculpted wireless mouse with a machined scroll wheel, soft-touch grip, and silent primary switches.',
      'ماوس بی‌سیم با بدنهٔ خوش‌دست، چرخ اسکرول فلزی، روکش نرم و کلیدهای اصلی بی‌صدا.'
    ),
    specs: [
      ['connectivity', local('Bluetooth and 2.4 GHz', 'بلوتوث و ۲٫۴ گیگاهرتز')],
      ['battery', local('55 days', '۵۵ روز')]
    ]
  },
  {
    id: 'tempo-watch',
    name: local('Tempo Watch', 'ساعت تمپو'),
    category: 'mobile',
    descriptor: local('Stainless steel smartwatch', 'ساعت هوشمند فولادی'),
    sku: 'MO-TMP-04',
    price: 249,
    stock: 0,
    description: local(
      'A round stainless steel watch with an always-on display, an understated analog face, and a woven olive strap.',
      'ساعت گرد با بدنهٔ فولادی، نمایشگر همیشه‌روشن، صفحهٔ آنالوگ ساده و بند پارچه‌ای زیتونی.'
    ),
    specs: [
      ['display', local('1.4″ AMOLED', 'AMOLED، ۱٫۴ اینچ')],
      ['battery', local('8 days', '۸ روز')],
      ['finish', local('Steel and olive', 'فولادی و زیتونی')]
    ]
  },
  {
    id: 'echo-mic',
    name: local('Echo Mic', 'میکروفون اکو'),
    category: 'audio',
    descriptor: local('USB condenser microphone', 'میکروفون خازنی USB'),
    sku: 'AU-ECH-03',
    price: 139,
    stock: 14,
    description: local(
      'A desktop condenser microphone tuned for clear speech, with a weighted stand and direct headphone monitoring.',
      'میکروفون خازنی رومیزی برای ضبط شفاف گفتار، با پایهٔ سنگین و امکان شنیدن مستقیم صدا با هدفون.'
    ),
    specs: [
      ['connectivity', 'USB-C'],
      ['pattern', local('Cardioid', 'کاردیوئید')],
      ['resolution', '24-bit / 96 kHz']
    ]
  },
  {
    id: 'field-camera',
    name: local('Field Camera', 'دوربین فیلد'),
    category: 'imaging',
    descriptor: local('Compact mirrorless camera', 'دوربین بدون‌آینهٔ کامپکت'),
    sku: 'IM-FLD-06',
    price: 849,
    stock: 3,
    description: local(
      'A compact mirrorless camera with tactile controls and a small prime lens made for everyday documentary work.',
      'دوربین بدون‌آینهٔ جمع‌وجور با کنترل‌های مکانیکی و لنز ثابت کوچک برای ثبت لحظه‌های روزمره.'
    ),
    specs: [
      ['resolution', '26 MP APS-C'],
      ['lens', '28 mm f/2.8']
    ]
  },
  {
    id: 'mono-speaker',
    name: local('Mono Speaker', 'بلندگوی مونو'),
    category: 'audio',
    descriptor: local('Portable wireless speaker', 'بلندگوی بی‌سیم قابل‌حمل'),
    sku: 'AU-MNO-08',
    price: 119,
    stock: 22,
    description: local(
      'A compact woven speaker with a tactile top dial and room-filling sound from a single enclosure.',
      'بلندگویی جمع‌وجور با روکش پارچه‌ای، پیچ تنظیم روی بدنه و صدایی که فضا را پر می‌کند.'
    ),
    specs: [
      ['connectivity', 'Bluetooth 5.3'],
      ['battery', local('16 hours', '۱۶ ساعت')],
      ['finish', local('Olive weave', 'پارچهٔ زیتونی')]
    ]
  },
  {
    id: 'halo-lamp',
    name: local('Halo Desk Lamp', 'چراغ رومیزی هالو'),
    category: 'workspace',
    descriptor: local('Articulated task lamp', 'چراغ مطالعهٔ بازویی'),
    sku: 'WS-HLO-01',
    price: 129,
    stock: 17,
    description: local(
      'An articulated bronze desk lamp with a narrow head, balanced joints, and an adjustable warm reading light.',
      'چراغ رومیزی برنزی با بازوی مفصلی، سری باریک و نور گرم قابل تنظیم برای مطالعه.'
    ),
    specs: [
      ['power', '12 W'],
      ['finish', local('Brushed bronze', 'برنز برس‌خورده')],
      ['temperature', '2700–4000 K']
    ]
  },
  {
    id: 'relay-dock',
    name: local('Relay Dock', 'داک رِلی'),
    category: 'computing',
    descriptor: local('Thunderbolt desktop dock', 'داک رومیزی تاندربولت'),
    sku: 'CO-RLY-10',
    price: 229,
    stock: 6,
    description: local(
      'A solid aluminum desktop dock with power delivery, dual display support, Ethernet, and accessible front USB-C ports.',
      'داک رومیزی آلومینیومی با شارژ لپ‌تاپ، پشتیبانی از دو نمایشگر، اترنت و درگاه‌های USB-C در جلو.'
    ),
    specs: [
      ['connectivity', 'Thunderbolt 4'],
      ['ports', local('10 ports', '۱۰ درگاه')],
      ['power', '96 W']
    ]
  },
  {
    id: 'vault-ssd',
    name: local('Vault SSD', 'اس‌اس‌دی والت'),
    category: 'computing',
    descriptor: local('Portable solid-state drive', 'درایو اس‌اس‌دی قابل‌حمل'),
    sku: 'CO-VLT-02',
    price: 149,
    stock: 27,
    description: local(
      'A pocket-sized drive with a ribbed alloy enclosure, a protective edge, and fast transfers over USB-C.',
      'حافظهٔ جیبی با بدنهٔ آلیاژی شیاردار، لبهٔ محافظ و انتقال سریع فایل از طریق USB-C.'
    ),
    specs: [
      ['capacity', '2 TB'],
      ['connectivity', 'USB 3.2 Gen 2'],
      ['speed', '1050 MB/s']
    ]
  },
  {
    id: 'flux-charger',
    name: local('Flux Stand', 'پایهٔ شارژ فلاکس'),
    category: 'mobile',
    descriptor: local('Magnetic wireless charger', 'شارژر بی‌سیم مغناطیسی'),
    sku: 'MO-FLX-15',
    price: 59,
    stock: 31,
    description: local(
      'A weighted magnetic charging stand that holds a compatible phone at a comfortable viewing angle.',
      'پایهٔ شارژ مغناطیسی با کف سنگین که گوشی سازگار را در زاویهٔ مناسب دید نگه می‌دارد.'
    ),
    specs: [
      ['power', '15 W Qi2'],
      ['connectivity', 'USB-C'],
      ['finish', local('Graphite', 'گرافیتی')]
    ]
  },
  {
    id: 'quiet-buds',
    name: local('Quiet Buds', 'کوایت بادز'),
    category: 'audio',
    descriptor: local('Noise-cancelling earbuds', 'هندزفری بی‌سیم با حذف نویز'),
    sku: 'AU-QUT-05',
    price: 129,
    stock: 0,
    status: 'draft',
    description: local(
      'Small noise-cancelling earbuds in a matte charging case, tuned for conversation and everyday listening.',
      'هندزفری کوچک با حذف نویز و محفظهٔ شارژ مات، تنظیم‌شده برای مکالمه و شنیدن موسیقی در طول روز.'
    ),
    specs: [
      ['connectivity', 'Bluetooth 5.4'],
      ['battery', local('28 hours with case', '۲۸ ساعت با محفظه')],
      ['finish', local('Sand', 'شنی')]
    ]
  },
  {
    id: 'grain-webcam',
    name: local('Grain Webcam', 'وب‌کم گرین'),
    category: 'imaging',
    descriptor: local('4K desktop webcam', 'وب‌کم رومیزی ۴K'),
    sku: 'IM-GRN-04',
    price: 169,
    stock: 11,
    description: local(
      'A compact webcam with a large glass lens, a folding monitor clip, and a physical privacy shutter.',
      'وب‌کم جمع‌وجور با لنز شیشه‌ای بزرگ، گیرهٔ تاشوی مانیتور و پوشش فیزیکی برای حفظ حریم خصوصی.'
    ),
    specs: [
      ['resolution', '4K / 30 fps'],
      ['connectivity', 'USB-C']
    ]
  },
  {
    id: 'loom-mat',
    name: local('Loom Desk Mat', 'زیرانداز رومیزی لوم'),
    category: 'workspace',
    descriptor: local('Wool felt desk mat', 'زیرانداز رومیزی نمدی'),
    sku: 'WS-LUM-03',
    price: 49,
    stock: 8,
    description: local(
      'A dense felt desk mat with a clean-cut edge, rounded corners, and a grippy backing for daily use.',
      'زیرانداز رومیزی از نمد متراکم با لبهٔ تمیز، گوشه‌های گرد و پشت ضدلغزش برای استفادهٔ روزانه.'
    ),
    specs: [
      ['dimensions', '720 × 320 mm'],
      ['finish', local('Cocoa felt', 'نمد قهوه‌ای')]
    ]
  },
  {
    id: 'line-hub',
    name: local('Line Travel Hub', 'هاب سفری لاین'),
    category: 'workspace',
    descriptor: local('Compact USB-C travel hub', 'هاب سفری کوچک USB-C'),
    sku: 'WS-LNE-07',
    price: 69,
    stock: 0,
    status: 'archived',
    description: local(
      'A slim travel hub with a short attached cable and frequently used ports in a satin bronze enclosure.',
      'هاب سفری باریک با کابل کوتاه متصل و درگاه‌های پرکاربرد در بدنه‌ای برنزی با پرداخت ساتن.'
    ),
    specs: [
      ['ports', local('5 ports', '۵ درگاه')],
      ['power', '60 W USB-C']
    ]
  }
]

export const demoProducts: Product[] = seeds.map(({ angles = [], ...product }, index) => ({
  ...product,
  status: product.status ?? 'active',
  images: [product.id, ...angles].map(
    (asset) => `${import.meta.env.BASE_URL}products/${asset}.webp`
  ),
  addedAt: Date.UTC(2026, 10, 28 - index)
}))
