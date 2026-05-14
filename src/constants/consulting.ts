export const CONSULTING_CATEGORIES = [
  {
    key: 'startup',
    label: '창업·폐업 컨설팅',
    description: '시장 조사, BMC 작성, 폐업 절차·절세 등',
  },
  {
    key: 'strategy',
    label: '전략 컨설팅',
    description: '시장·경쟁사 분석, 가설 검증, 워크숍',
  },
  {
    key: 'operation',
    label: '운영·프로세스 컨설팅',
    description: '생산·공급망·구매·품질·백오피스 효율화',
  },
  {
    key: 'it_digital',
    label: 'IT·디지털(스마트팩토리)',
    description: 'MES, 예측 유지보수, WMS, ESG·에너지',
  },
  {
    key: 'hr',
    label: '인사·조직(HR) 컨설팅',
    description: '조직 구조, 성과 보상, 인재 육성, 노사관리',
  },
  {
    key: 'finance',
    label: '재무·회계·M&A 컨설팅',
    description: '재무 진단, 원가 분석, M&A 실사, 세무 자문',
  },
  {
    key: 'marketing',
    label: '마케팅·영업 컨설팅',
    description: '고객 분석, 브랜드, 디지털 마케팅, CRM',
  },
  {
    key: 'esg',
    label: 'ESG 컨설팅',
    description: '전략 수립, 공시, 인증(EcoVadis·ISO), 교육',
  },
  {
    key: 'realestate',
    label: '부동산 컨설팅',
    description: '개발 타당성, 투자 운용, 임대 전략, 인허가',
  },
  {
    key: 'risk',
    label: '리스크관리 컨설팅',
    description: 'ERM 체계, 금융·운영 리스크, 위기 대응',
  },
  {
    key: 'other',
    label: '기타',
    description: '그 외 전문 분야',
  },
] as const;

export type ConsultingCategoryKey = (typeof CONSULTING_CATEGORIES)[number]['key'];

export const INDUSTRIES = [
  '정보서비스·통신업',
  '제조업',
  '금융·보험업',
  '도·소매업',
  '건설업',
  '부동산업',
  '교육 서비스업',
  '보건·사회복지',
  '전문·과학·기술 서비스업',
  '공공행정',
  '기타',
] as const;
