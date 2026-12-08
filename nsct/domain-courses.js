'use strict';

/**
 * Domain Core courses (NSCT Part A, Section II) from the HEC NSCT 2027
 * specification, Appendices B to K. Each programme has 3 courses; a course
 * is seeded only once its study guide exists in docs/nsct/domain/.
 * A course shared by several programmes (Computer Architecture: CS and CE)
 * is listed under each; it is stored once with programme = 'CS,CE'.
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
  { code: 'DS', name: 'BS Data Science', courses: [
    { code: 'DM',   name: 'Data Mining',                                file: 'NSCT_Domain_DS_Data_Mining.md' },
    { code: 'DVIZ', name: 'Data Visualization',                         file: 'NSCT_Domain_DS_Data_Visualization.md' },
    { code: 'BDA',  name: 'Big Data Analytics',                         file: 'NSCT_Domain_DS_Big_Data_Analytics.md' },
  ] },
  { code: 'CY', name: 'BS Cyber Security', courses: [
    { code: 'NSEC', name: 'Network Security',                           file: 'NSCT_Domain_CY_Network_Security.md' },
    { code: 'SSDD', name: 'Secure Software Design and Development',     file: 'NSCT_Domain_CY_Secure_Software_Design.md' },
    { code: 'DFOR', name: 'Digital Forensics',                          file: 'NSCT_Domain_CY_Digital_Forensics.md' },
  ] },
  { code: 'BI', name: 'BS Bioinformatics', courses: [
    { code: 'EVOB', name: 'Evolutionary Biology',                       file: 'NSCT_Domain_BI_Evolutionary_Biology.md' },
    { code: 'BIOI', name: 'Intro to Bioinformatics & Computational Biology', file: 'NSCT_Domain_BI_Intro_Bioinformatics.md' },
    { code: 'GEN',  name: 'Fundamentals of Genetics',                   file: 'NSCT_Domain_BI_Fundamentals_of_Genetics.md' },
  ] },
  { code: 'ISY', name: 'BS Information Systems', courses: [
    { code: 'SYSA', name: 'System Analysis',                            file: 'NSCT_Domain_ISY_System_Analysis.md' },
    { code: 'ERP',  name: 'Enterprise Resource Planning Systems',       file: 'NSCT_Domain_ISY_ERP_Systems.md' },
    { code: 'MIS',  name: 'Management of Information Systems',          file: 'NSCT_Domain_ISY_Management_Information_Systems.md' },
  ] },
  { code: 'MG', name: 'BS Multimedia & Gaming', courses: [
    { code: 'MMM',  name: 'Mobile Multimedia',                          file: 'NSCT_Domain_MG_Mobile_Multimedia.md' },
    { code: 'GDD',  name: 'Game Design and Development',                file: 'NSCT_Domain_MG_Game_Design_Development.md' },
    { code: 'VPT',  name: 'Video Production Techniques',                file: 'NSCT_Domain_MG_Video_Production.md' },
  ] },
  { code: 'IT', name: 'BS Information Technology', courses: [
    { code: 'WEBT', name: 'Web Technologies',                           file: 'NSCT_Domain_IT_Web_Technologies.md' },
    { code: 'DBA',  name: 'DB Administration & Management',             file: 'NSCT_Domain_IT_DB_Administration.md' },
    { code: 'SNA',  name: 'System & Network Administration',            file: 'NSCT_Domain_IT_System_Network_Administration.md' },
  ] },
  { code: 'CE', name: 'BS Computer Engineering', courses: [
    { code: 'DLD',  name: 'Digital Logic Design',                       file: 'NSCT_Domain_CE_Digital_Logic_Design.md' },
    // Shared with BS CS: one course, listed under both programmes.
    { code: 'CARCH', name: 'Computer Architecture',                     file: 'NSCT_Domain_CS_Computer_Architecture.md' },
    { code: 'SNS',  name: 'Signals & Systems',                          file: 'NSCT_Domain_CE_Signals_and_Systems.md' },
  ] },
];

module.exports = { PROGRAMMES };
