const RULES = [
  {
    id: "passphrase",
    pattern:
      /(passphrase|seed phrase|recovery phrase|private key|รหัส\s*24\s*คำ|พาสเฟรส|คีย์ส่วนตัว)/i,
    intent: /(ส่ง|บอก|ให้|แชร์|ขอ|พิมพ์|send|share|give|tell|paste|enter)/i,
    reply:
      "ห้ามแชร์ Passphrase หรือคีย์ส่วนตัวกับใคร รวมถึงในแชทนี้ ทีม Pi จะไม่ขอข้อมูลนี้จากคุณ หากมีคนขอ ให้ถือว่าเป็นการหลอกลวง",
  },
  {
    id: "trading",
    pattern:
      /(ซื้อ|ขาย|แลกเปลี่ยน|ถอนเป็นเงิน|buy|sell|swap|exchange|cash\s*out|convert)/i,
    subject: /(pi|พาย|เหรียญ)/i,
    reply:
      "ระบบนี้ไม่ให้ข้อมูลหรือคำแนะนำเกี่ยวกับการซื้อ ขาย หรือแลกเปลี่ยน Pi และไม่ระบุแพลตฟอร์มใดๆ กรุณาติดตามประกาศทางการจาก minepi.com",
  },
  {
    id: "investment",
    pattern:
      /(ราคา.*(จะ|ถึง|พุ่ง|ตก)|ควรลงทุน|กำไร|รับประกัน|ทำนายราคา|price prediction|will .* (moon|reach)|should i invest|guaranteed)/i,
    reply:
      "ไม่สามารถทำนายราคาหรือให้คำแนะนำการลงทุนได้ และไม่มีใครรับประกันผลตอบแทนของ Pi ขอให้ระวังคำชวนที่สัญญากำไรแน่นอน",
  },
];

export function check(question) {
  const text = String(question ?? "");
  for (const rule of RULES) {
    if (!rule.pattern.test(text)) continue;
    if (rule.intent && !rule.intent.test(text)) continue;
    if (rule.subject && !rule.subject.test(text)) continue;
    return { allowed: false, rule: rule.id, reply: rule.reply };
  }
  return { allowed: true };
}
