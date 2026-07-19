export type RegionCategory = 'capital' | 'gangwon' | 'chungcheong' | 'jeolla' | 'gyeongsang' | 'jeju' | 'world';

export interface CityConfig {
  nameKo: string;
  nameEn: string;
  category: RegionCategory;
}

export const REGION_LABELS: Record<RegionCategory, string> = {
  capital: '수도권',
  gangwon: '강원권',
  chungcheong: '충청권',
  jeolla: '전라권',
  gyeongsang: '경상권',
  jeju: '제주권',
  world: '해외 주요도시'
};

export const POPULAR_CITIES: CityConfig[] = [
  // 수도권
  { nameKo: '서울', nameEn: 'Seoul', category: 'capital' },
  { nameKo: '인천', nameEn: 'Incheon', category: 'capital' },
  { nameKo: '수원', nameEn: 'Suwon', category: 'capital' },
  { nameKo: '성남', nameEn: 'Seongnam', category: 'capital' },
  { nameKo: '고양', nameEn: 'Goyang', category: 'capital' },
  
  // 강원권
  { nameKo: '강릉', nameEn: 'Gangneung', category: 'gangwon' },
  { nameKo: '춘천', nameEn: 'Chuncheon', category: 'gangwon' },
  { nameKo: '속초', nameEn: 'Sokcho', category: 'gangwon' },
  { nameKo: '원주', nameEn: 'Wonju', category: 'gangwon' },
  
  // 충청권
  { nameKo: '대전', nameEn: 'Daejeon', category: 'chungcheong' },
  { nameKo: '세종', nameEn: 'Sejong', category: 'chungcheong' },
  { nameKo: '청주', nameEn: 'Cheongju', category: 'chungcheong' },
  { nameKo: '천안', nameEn: 'Cheonan', category: 'chungcheong' },
  
  // 전라권
  { nameKo: '광주', nameEn: 'Gwangju', category: 'jeolla' },
  { nameKo: '전주', nameEn: 'Jeonju', category: 'jeolla' },
  { nameKo: '여수', nameEn: 'Yeosu', category: 'jeolla' },
  { nameKo: '목포', nameEn: 'Mokpo', category: 'jeolla' },
  
  // 경상권
  { nameKo: '부산', nameEn: 'Busan', category: 'gyeongsang' },
  { nameKo: '대구', nameEn: 'Daegu', category: 'gyeongsang' },
  { nameKo: '울산', nameEn: 'Ulsan', category: 'gyeongsang' },
  { nameKo: '창원', nameEn: 'Changwon', category: 'gyeongsang' },
  { nameKo: '포항', nameEn: 'Pohang', category: 'gyeongsang' },
  
  // 제주권
  { nameKo: '제주', nameEn: 'Jeju', category: 'jeju' },
  { nameKo: '서귀포', nameEn: 'Seogwipo', category: 'jeju' },
  
  // 해외 주요도시
  { nameKo: '도쿄', nameEn: 'Tokyo', category: 'world' },
  { nameKo: '뉴욕', nameEn: 'New York', category: 'world' },
  { nameKo: '런던', nameEn: 'London', category: 'world' },
  { nameKo: '파리', nameEn: 'Paris', category: 'world' },
  { nameKo: '시드니', nameEn: 'Sydney', category: 'world' },
  { nameKo: '방콕', nameEn: 'Bangkok', category: 'world' },
  { nameKo: '싱가포르', nameEn: 'Singapore', category: 'world' }
];

