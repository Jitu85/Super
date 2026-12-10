const { PART_I_UNITS, PART_I_CHAPTERS } = require('./grammarPart1');
const {
  PART_II_CHAPTERS,
  PART_IV_APPENDICES,
  generateAppendixRandomQuiz,
  getDailyChallenges
} = require('./grammarPart2And4');

module.exports = {
  bookTitle: "Student's English Grammar and Composition",
  author: 'Abhijit Kumar Misra',
  part1: {
    title: 'Part I — English Grammar',
    subtitle: '16 Interactive Chapters across 4 Visual Learning Units',
    units: PART_I_UNITS,
    chapters: PART_I_CHAPTERS
  },
  part2: {
    title: 'Part II — English Writing and Composition',
    subtitle: 'Paragraphs, Applications & Letters, Short Stories, Dialogues & Structural Patterns',
    chapters: PART_II_CHAPTERS
  },
  part4: {
    title: 'Part III — Appendices & Quick Reference',
    subtitle: 'Punctuation, Idioms, One-Word Substitutes, Misspelt Words & Glossary',
    appendices: PART_IV_APPENDICES
  },
  generateAppendixRandomQuiz,
  getDailyChallenges
};
