/**
 * TalentHunt Tiered Platform Fee & Course/Subject/Topic Pricing Service
 *
 * Platform Fee (Mandatory one-time registration fee):
 * - Classes III–V (or Non-School Learners for English Grammar / Vedic Maths): ₹10
 * - Classes VI–VIII: ₹15
 * - Classes IX–X: ₹20
 */

function parseGradeNumber(gradeOrClassDiv) {
  if (typeof gradeOrClassDiv === 'number' && !Number.isNaN(gradeOrClassDiv)) {
    return gradeOrClassDiv;
  }
  const str = String(gradeOrClassDiv || '').trim();
  const numMatch = str.match(/\d+/);
  if (numMatch) return parseInt(numMatch[0], 10);
  const romanMap = { iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10 };
  const lower = str.toLowerCase();
  for (const [rom, val] of Object.entries(romanMap)) {
    if (lower.includes(rom)) return val;
  }
  return null;
}

function calculatePlatformFee({ userType = 'student', grade = null, classDivision = null } = {}) {
  const cleanType = String(userType || 'student').toLowerCase();
  if (cleanType === 'other' || cleanType === 'non-school' || cleanType === 'grammar-vedic') {
    return { amountInr: 10, tierLabel: 'English Grammar / Vedic Maths & Foundation Tier' };
  }
  const parsedGrade = parseGradeNumber(grade !== null && grade !== undefined ? grade : classDivision) || 3;
  if (parsedGrade >= 9) {
    return { amountInr: 20, tierLabel: 'Senior Secondary Tier (Classes IX–X)' };
  }
  if (parsedGrade >= 6) {
    return { amountInr: 15, tierLabel: 'Middle School Tier (Classes VI–VIII)' };
  }
  return { amountInr: 10, tierLabel: 'Primary Foundation Tier (Classes III–V)' };
}

function getItemPricing(itemType, itemId, gradeHint = null) {
  const cleanType = String(itemType || '').toLowerCase();
  const cleanId = String(itemId || '').trim().toLowerCase();
  const inferredGrade = parseGradeNumber(cleanId) || parseGradeNumber(gradeHint) || 3;

  if (cleanType === 'course') {
    if (cleanId === 'vedic-maths') return { amountInr: 199, label: 'Vedic Mathematics Academy' };
    if (cleanId === 'english-grammar') return { amountInr: 199, label: 'English Grammar Masterclass' };
    if (cleanId === 'famous-tales') return { amountInr: 149, label: "Grandma's Famous Tales (3-Year Pass)" };
    if (inferredGrade >= 9) return { amountInr: 349, label: `Class ${inferredGrade} Complete Academic Suite` };
    if (inferredGrade >= 6) return { amountInr: 299, label: `Class ${inferredGrade} Complete Academic Suite` };
    return { amountInr: 249, label: `Class ${inferredGrade} Complete Academic Suite` };
  }

  if (cleanType === 'subject') {
    if (cleanId === 'vedic-maths') return { amountInr: 199, label: 'Vedic Mathematics Academy' };
    if (cleanId === 'english-grammar') return { amountInr: 199, label: 'English Grammar Masterclass' };
    if (inferredGrade >= 9) return { amountInr: 149, label: `Subject Bundle (Class ${inferredGrade})` };
    if (inferredGrade >= 6) return { amountInr: 129, label: `Subject Bundle (Class ${inferredGrade})` };
    return { amountInr: 99, label: `Subject Bundle (Class ${inferredGrade})` };
  }

  if (cleanType === 'topic') {
    if (inferredGrade >= 9) return { amountInr: 49, label: 'Single Topic Practice & Notes Unlock' };
    if (inferredGrade >= 6) return { amountInr: 39, label: 'Single Topic Practice & Notes Unlock' };
    return { amountInr: 29, label: 'Single Topic Practice & Notes Unlock' };
  }

  return null;
}

module.exports = {
  parseGradeNumber,
  calculatePlatformFee,
  getItemPricing
};
