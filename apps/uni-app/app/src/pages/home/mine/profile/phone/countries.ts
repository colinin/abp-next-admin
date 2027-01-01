export interface CountryRegion {
  readonly code: string
  readonly nameZh: string
  readonly nameEn: string
  readonly pinyin: string
  readonly dialCode: string
}

export interface CountryRegionGroup {
  readonly index: string
  readonly countries: CountryRegion[]
}

export const DEFAULT_COUNTRY_REGION: CountryRegion = {
  code: 'CN',
  nameZh: '中国大陆',
  nameEn: 'China (Mainland)',
  pinyin: 'zhong-guo-da-lu',
  dialCode: '+86',
}

export const COUNTRY_REGIONS: readonly CountryRegion[] = [
  { code: 'AR', nameZh: '阿根廷', nameEn: 'Argentina', pinyin: 'a-gen-ting', dialCode: '+54' },
  { code: 'AU', nameZh: '澳大利亚', nameEn: 'Australia', pinyin: 'ao-da-li-ya', dialCode: '+61' },
  { code: 'AT', nameZh: '奥地利', nameEn: 'Austria', pinyin: 'ao-di-li', dialCode: '+43' },
  {
    code: 'BD',
    nameZh: '孟加拉国',
    nameEn: 'Bangladesh',
    pinyin: 'meng-jia-la-guo',
    dialCode: '+880',
  },
  { code: 'BE', nameZh: '比利时', nameEn: 'Belgium', pinyin: 'bi-li-shi', dialCode: '+32' },
  { code: 'BR', nameZh: '巴西', nameEn: 'Brazil', pinyin: 'ba-xi', dialCode: '+55' },
  { code: 'KH', nameZh: '柬埔寨', nameEn: 'Cambodia', pinyin: 'jian-pu-zhai', dialCode: '+855' },
  { code: 'CA', nameZh: '加拿大', nameEn: 'Canada', pinyin: 'jia-na-da', dialCode: '+1' },
  { code: 'CL', nameZh: '智利', nameEn: 'Chile', pinyin: 'zhi-li', dialCode: '+56' },
  {
    code: 'CN',
    nameZh: '中国大陆',
    nameEn: 'China (Mainland)',
    pinyin: 'zhong-guo-da-lu',
    dialCode: '+86',
  },
  { code: 'CO', nameZh: '哥伦比亚', nameEn: 'Colombia', pinyin: 'ge-lun-bi-ya', dialCode: '+57' },
  { code: 'CZ', nameZh: '捷克', nameEn: 'Czechia', pinyin: 'jie-ke', dialCode: '+420' },
  { code: 'DK', nameZh: '丹麦', nameEn: 'Denmark', pinyin: 'dan-mai', dialCode: '+45' },
  { code: 'EG', nameZh: '埃及', nameEn: 'Egypt', pinyin: 'ai-ji', dialCode: '+20' },
  { code: 'FI', nameZh: '芬兰', nameEn: 'Finland', pinyin: 'fen-lan', dialCode: '+358' },
  { code: 'FR', nameZh: '法国', nameEn: 'France', pinyin: 'fa-guo', dialCode: '+33' },
  { code: 'DE', nameZh: '德国', nameEn: 'Germany', pinyin: 'de-guo', dialCode: '+49' },
  { code: 'GR', nameZh: '希腊', nameEn: 'Greece', pinyin: 'xi-la', dialCode: '+30' },
  {
    code: 'HK',
    nameZh: '中国香港',
    nameEn: 'Hong Kong, China',
    pinyin: 'zhong-guo-xiang-gang',
    dialCode: '+852',
  },
  { code: 'HU', nameZh: '匈牙利', nameEn: 'Hungary', pinyin: 'xiong-ya-li', dialCode: '+36' },
  { code: 'IN', nameZh: '印度', nameEn: 'India', pinyin: 'yin-du', dialCode: '+91' },
  {
    code: 'ID',
    nameZh: '印度尼西亚',
    nameEn: 'Indonesia',
    pinyin: 'yin-du-ni-xi-ya',
    dialCode: '+62',
  },
  { code: 'IE', nameZh: '爱尔兰', nameEn: 'Ireland', pinyin: 'ai-er-lan', dialCode: '+353' },
  { code: 'IL', nameZh: '以色列', nameEn: 'Israel', pinyin: 'yi-se-lie', dialCode: '+972' },
  { code: 'IT', nameZh: '意大利', nameEn: 'Italy', pinyin: 'yi-da-li', dialCode: '+39' },
  { code: 'JP', nameZh: '日本', nameEn: 'Japan', pinyin: 'ri-ben', dialCode: '+81' },
  { code: 'LA', nameZh: '老挝', nameEn: 'Laos', pinyin: 'lao-wo', dialCode: '+856' },
  {
    code: 'MO',
    nameZh: '中国澳门',
    nameEn: 'Macao, China',
    pinyin: 'zhong-guo-ao-men',
    dialCode: '+853',
  },
  { code: 'MY', nameZh: '马来西亚', nameEn: 'Malaysia', pinyin: 'ma-lai-xi-ya', dialCode: '+60' },
  { code: 'MX', nameZh: '墨西哥', nameEn: 'Mexico', pinyin: 'mo-xi-ge', dialCode: '+52' },
  { code: 'MM', nameZh: '缅甸', nameEn: 'Myanmar', pinyin: 'mian-dian', dialCode: '+95' },
  { code: 'NL', nameZh: '荷兰', nameEn: 'Netherlands', pinyin: 'he-lan', dialCode: '+31' },
  { code: 'NZ', nameZh: '新西兰', nameEn: 'New Zealand', pinyin: 'xin-xi-lan', dialCode: '+64' },
  { code: 'NO', nameZh: '挪威', nameEn: 'Norway', pinyin: 'nuo-wei', dialCode: '+47' },
  { code: 'PK', nameZh: '巴基斯坦', nameEn: 'Pakistan', pinyin: 'ba-ji-si-tan', dialCode: '+92' },
  { code: 'PH', nameZh: '菲律宾', nameEn: 'Philippines', pinyin: 'fei-lv-bin', dialCode: '+63' },
  { code: 'PL', nameZh: '波兰', nameEn: 'Poland', pinyin: 'bo-lan', dialCode: '+48' },
  { code: 'PT', nameZh: '葡萄牙', nameEn: 'Portugal', pinyin: 'pu-tao-ya', dialCode: '+351' },
  { code: 'RO', nameZh: '罗马尼亚', nameEn: 'Romania', pinyin: 'luo-ma-ni-ya', dialCode: '+40' },
  { code: 'RU', nameZh: '俄罗斯', nameEn: 'Russia', pinyin: 'e-luo-si', dialCode: '+7' },
  {
    code: 'SA',
    nameZh: '沙特阿拉伯',
    nameEn: 'Saudi Arabia',
    pinyin: 'sha-te-a-la-bo',
    dialCode: '+966',
  },
  { code: 'SG', nameZh: '新加坡', nameEn: 'Singapore', pinyin: 'xin-jia-po', dialCode: '+65' },
  { code: 'ZA', nameZh: '南非', nameEn: 'South Africa', pinyin: 'nan-fei', dialCode: '+27' },
  { code: 'KR', nameZh: '韩国', nameEn: 'South Korea', pinyin: 'han-guo', dialCode: '+82' },
  { code: 'ES', nameZh: '西班牙', nameEn: 'Spain', pinyin: 'xi-ban-ya', dialCode: '+34' },
  { code: 'SE', nameZh: '瑞典', nameEn: 'Sweden', pinyin: 'rui-dian', dialCode: '+46' },
  { code: 'CH', nameZh: '瑞士', nameEn: 'Switzerland', pinyin: 'rui-shi', dialCode: '+41' },
  {
    code: 'TW',
    nameZh: '中国台湾',
    nameEn: 'Taiwan, China',
    pinyin: 'zhong-guo-tai-wan',
    dialCode: '+886',
  },
  { code: 'TH', nameZh: '泰国', nameEn: 'Thailand', pinyin: 'tai-guo', dialCode: '+66' },
  { code: 'TR', nameZh: '土耳其', nameEn: 'Turkey', pinyin: 'tu-er-qi', dialCode: '+90' },
  { code: 'UA', nameZh: '乌克兰', nameEn: 'Ukraine', pinyin: 'wu-ke-lan', dialCode: '+380' },
  {
    code: 'AE',
    nameZh: '阿联酋',
    nameEn: 'United Arab Emirates',
    pinyin: 'a-lian-qiu',
    dialCode: '+971',
  },
  { code: 'GB', nameZh: '英国', nameEn: 'United Kingdom', pinyin: 'ying-guo', dialCode: '+44' },
  { code: 'US', nameZh: '美国', nameEn: 'United States', pinyin: 'mei-guo', dialCode: '+1' },
  { code: 'VN', nameZh: '越南', nameEn: 'Vietnam', pinyin: 'yue-nan', dialCode: '+84' },
]

export function isChineseLanguage(language: string): boolean {
  return language.toLowerCase().startsWith('zh')
}

export function getCountryRegionLabel(country: CountryRegion, language: string): string {
  return isChineseLanguage(language) ? country.nameZh : country.nameEn
}

function getCountryRegionIndex(country: CountryRegion, useChinese: boolean): string {
  const source = useChinese ? country.pinyin : country.nameEn
  return (source.trim().charAt(0) || '#').toUpperCase()
}

export function groupCountryRegions(language: string): CountryRegionGroup[] {
  const useChinese = isChineseLanguage(language)
  const sorted = COUNTRY_REGIONS.toSorted((left, right) => {
    if (useChinese) {
      return left.pinyin < right.pinyin ? -1 : left.pinyin > right.pinyin ? 1 : 0
    }
    return left.nameEn.localeCompare(right.nameEn, 'en')
  })
  const groups = new Map<string, CountryRegion[]>()
  for (const country of sorted) {
    const index = getCountryRegionIndex(country, useChinese)
    const countries = groups.get(index)
    if (countries) {
      countries.push(country)
    } else {
      groups.set(index, [country])
    }
  }
  return [...groups.entries()]
    .toSorted(([left], [right]) => left.localeCompare(right, 'en'))
    .map(([index, countries]) => ({ index, countries }))
}
