const FULL_WIDTH_MAP: Record<string, string> = {
  '０':'0','１':'1','２':'2','３':'3','４':'4',
  '５':'5','６':'6','７':'7','８':'8','９':'9',
  'Ａ':'A','Ｂ':'B','Ｃ':'C','Ｄ':'D','Ｅ':'E',
  'Ｆ':'F','Ｇ':'G','Ｈ':'H','Ｊ':'J','Ｋ':'K',
  'Ｌ':'L','Ｍ':'M','Ｎ':'N','Ｐ':'P','Ｑ':'Q',
  'Ｒ':'R','Ｓ':'S','Ｔ':'T','Ｕ':'U','Ｖ':'V',
  'Ｗ':'W','Ｘ':'X','Ｙ':'Y','Ｚ':'Z',
  '京':'京','津':'津','沪':'沪','渝':'渝',
  '冀':'冀','豫':'豫','云':'云','辽':'辽',
  '黑':'黑','湘':'湘','皖':'皖','鲁':'鲁',
  '新':'新','苏':'苏','浙':'浙','赣':'赣',
  '鄂':'鄂','桂':'桂','甘':'甘','晋':'晋',
  '蒙':'蒙','陕':'陕','吉':'吉','闽':'闽',
  '贵':'贵','粤':'粤','川':'川','青':'青',
  '藏':'藏','琼':'琼','宁':'宁',
  '港':'港','澳':'澳','学':'学','警':'警',
  '挂':'挂','领':'领','使':'使','临':'临',
};

const PLATE_REGEX = /^[\u4e00-\u9fa5][A-Z][A-Z0-9\u4e00-\u9fa5]{4,6}$/;

export function normalizePlate(raw: string): string {
  if (typeof raw !== 'string') return '';

  let plate = raw
    .trim()
    .replace(/[\s·\-\._]+/g, '')
    .toUpperCase();

  let normalized = '';
  for (const ch of plate) {
    normalized += FULL_WIDTH_MAP[ch] ?? ch;
  }
  plate = normalized;

  return plate;
}

export function isValidPlate(plate: string): boolean {
  if (!plate || plate.length < 7 || plate.length > 9) return false;
  return PLATE_REGEX.test(plate);
}

export function validateAndNormalizePlate(raw: string): {
  plate: string;
  valid: boolean;
  error?: string;
} {
  if (!raw || typeof raw !== 'string') {
    return { plate: '', valid: false, error: '车牌号不能为空' };
  }

  const plate = normalizePlate(raw);

  if (plate.length < 7) {
    return { plate, valid: false, error: '车牌号长度不足，至少7位' };
  }
  if (plate.length > 9) {
    return { plate, valid: false, error: '车牌号长度超出限制，最多9位' };
  }
  if (!PLATE_REGEX.test(plate)) {
    return { plate, valid: false, error: `车牌格式不正确: ${plate}，应为"汉字+字母+5-7位字母数字"` };
  }

  return { plate, valid: true };
}
