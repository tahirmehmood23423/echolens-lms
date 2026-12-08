'use strict';

/**
 * Domain Core courses (NSCT Part A, Section II) from the HEC NSCT 2027
 * specification, Appendices B to K. Each programme has 3 courses; a course
 * is seeded only once its study guide exists in docs/nsct/domain/.
 */
const PROGRAMMES = [
  { code: 'AI', name: 'BS Artificial Intelligence', courses: [
    { code: 'ML',   name: 'Machine Learning',                           file: 'NSCT_Domain_AI_Machine_Learning.md' },
    { code: 'ANN',  name: 'Artificial Neural Networks & Deep Learning', file: 'NSCT_Domain_AI_Neural_Networks_Deep_Learning.md' },
    { code: 'NLP',  name: 'Natural Language Processing',                file: 'NSCT_Domain_AI_Natural_Language_Processing.md' },
  ] },
  { code: 'CS', name: 'BS Computer Science', courses: [
    { code: 'TAFL', name: 'Theory of Automata & Formal Languages',      file: 'NSCT_Domain_CS_Theory_of_Automata.md' },
    { code: 'CARCH', name: 'Computer Architecture',                     file: 'NSCT_Domain_CS_Computer_Architecture.md' },
    { code: 'PDC',  name: 'Parallel & Distributed Computing',           file: 'NSCT_Domain_CS_Parallel_Distributed_Computing.md' },
  ] },
  { code: 'SE', name: 'BS Software Engineering', courses: [
    { code: 'SCD',  name: 'Software Construction & Development',        file: 'NSCT_Domain_SE_Software_Construction.md' },
    { code: 'SQE',  name: 'Software Quality Engineering',               file: 'NSCT_Domain_SE_Software_Quality_Engineering.md' },
    { code: 'SRE',  name: 'Software Requirement Engineering',           file: 'NSCT_Domain_SE_Software_Requirement_Engineering.md' },
  ] },
];

module.exports = { PROGRAMMES };
