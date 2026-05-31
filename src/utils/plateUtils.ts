const FULL_WIDTH_CHARS: Record<string, string> = {
  '０':'0','１':'1','２':'2','３':'3','４':'4',
  '５':'5','６':'6','７':'7','８':'8','９':'9',
  'Ａ':'A','Ｂ':'B','Ｃ':'C','Ｄ':'D','Ｅ':'E',
  'Ｆ':'F','Ｇ':'G','Ｈ':'H','Ｊ':'J','Ｋ':'K',
  'Ｌ':'L','Ｍ':'M','Ｎ':'N','Ｐ':'P','Ｑ':'Q',
  'Ｒ':'R','Ｓ':'S','Ｔ':'T','Ｕ':'U','Ｖ':'V',
  'Ｗ':'W','Ｘ':'X','Ｙ':'Y','Ｚ':'Z',
};

const PLATE_REGEX = /^[\u4e00-\u9fa5][A-Z][A-Z0-9\u4e00-\u9fa5]{4,6}$/;

export function normalizePlate(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';

  let plate = raw.trim().replace(/[\s·\-\._]+/g, '').toUpperCase();

  let result = '';
  for (const ch of plate) {
    result += FULL_WIDTH_CHARS[ch] ?? ch;
  }
  return result;
}

export function isValidPlate(plate: string): boolean {
  if (!plate || plate.length < 7 || plate.length > 9) return false;
  return PLATE_REGEX.test(plate);
}

export function validatePlate(raw: string): {
  plate: string;
  valid: boolean;
  error?: string;
} {
  const plate = normalizePlate(raw);

  if (!plate) {
    return { plate: '', valid: false, error: '请输入车牌号' };
  }
  if (plate.length < 7) {
    return { plate, valid: false, error: '车牌号长度不足（至少7位）' };
  }
  if (plate.length > 9) {
    return { plate, valid: false, error: '车牌号过长（最多9位）' };
  }
  if (!PLATE_REGEX.test(plate)) {
    return { plate, valid: false, error: '格式应为：汉字+字母+5~7位字母数字（如京A12345、粤AD12345）' };
  }

  return { plate, valid: true };
}
