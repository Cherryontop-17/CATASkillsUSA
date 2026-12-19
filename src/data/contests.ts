/**
 * SkillsUSA Championships — national contest catalog (2026-27).
 * Compiled from public state rosters (FL 2026-27 Roadmap, CA 2026). Team sizes can vary by state;
 * always confirm against the official Technical Standard on SkillsUSA Pathful (members-only —
 * the app links to it and never reproduces it).
 */
import type { AttireClass } from './skillsusa';

export type ClusterId = 'leadership' | 'occupational' | 'media' | 'construction' | 'manufacturing' | 'transportation' | 'human';

export const Clusters: { id: ClusterId; name: string; short: string; icon: string }[] = [
  { id: 'leadership', name: 'Leadership Development', short: 'Leadership', icon: 'ribbon' },
  { id: 'media', name: 'Arts, Media, Communications & IT', short: 'Media & IT', icon: 'hardware-chip' },
  { id: 'manufacturing', name: 'Manufacturing & Engineering', short: 'Mfg & Eng', icon: 'cog' },
  { id: 'construction', name: 'Construction', short: 'Construction', icon: 'home' },
  { id: 'transportation', name: 'Transportation', short: 'Transport', icon: 'car-sport' },
  { id: 'human', name: 'Human Services, Health & Public Safety', short: 'Health & Svc', icon: 'medkit' },
  { id: 'occupational', name: 'Occupationally Related', short: 'Occ. Related', icon: 'calculator' },
];

export type Contest = {
  id: string;
  name: string;
  cluster: ClusterId;
  /** 1 = individual; otherwise team size label */
  team: string;
  desc: string;
  attire?: AttireClass;
  tags?: string[];
  /** Has a presentation / judged interview component */
  presents?: boolean;
};

type Row = [name: string, team: string, desc: string, attire?: AttireClass, tags?: string[], presents?: boolean];

const rows: Record<ClusterId, Row[]> = {
  leadership: [
    ['American Spirit', '1', 'Plan and document a community project celebrating American heritage.', 'A', [], true],
    ['Chapter Business Procedure', '6', 'Run a chapter meeting live using parliamentary procedure.', 'A', [], true],
    ['Chapter Display', '3', 'Build a display that tells the chapter’s story through the annual theme.', 'A', ['design'], true],
    ['Community Service', '3', 'Present a service project the chapter planned and carried out.', 'A', [], true],
    ['Customer Service', '1', 'Handle realistic customer scenarios with professionalism.', 'A', [], true],
    ['Entrepreneurship', '4', 'Pitch a business plan to a panel of judges.', 'A', [], true],
    ['Extemporaneous Speaking', '1', 'Deliver a speech on a topic revealed minutes before.', 'A', [], true],
    ['Job Interview', '1', 'Complete an application and a full mock job interview.', 'A', [], true],
    ['Job Skill Demonstration A', '1', 'Demonstrate and explain a skill from your career area.', 'A', [], true],
    ['Job Skill Demonstration Open', '1', 'Demonstrate a skill from a different program than yours.', 'A', [], true],
    ['Opening & Closing Ceremonies', '7', 'Perform the official ceremonies — one member per chapter office.', 'A', [], true],
    ['Outstanding Chapter', '3', 'Document and present the chapter’s year of work.', 'A', [], true],
    ['Pin Design', '1', 'Design the official state/national conference pin.', 'A', ['design']],
    ['Prepared Speech', '1', 'Deliver an original speech on the annual theme.', 'A', [], true],
    ['Promotional Bulletin Board', '3', 'Design a bulletin board that promotes SkillsUSA.', 'A', ['design'], true],
    ['Quiz Bowl', '5-7', 'Head-to-head buzzer rounds on SkillsUSA & general knowledge.', 'A'],
    ['T-Shirt Design', '1', 'Design the official conference T-shirt.', 'A', ['design']],
    ['Career Pathways Showcase', '3', 'Present a project that solves a problem in your career cluster.', 'A', [], true],
    ['Health Occupations Professional Portfolio', '1', 'Build and present a professional health-careers portfolio.', 'A', ['health'], true],
    ['Community Action Project', '2', 'Special-needs contest: present a community project.', 'A', [], true],
    ['Employment Application Process', '1', 'Special-needs contest: complete the job application process.', 'A'],
    ['Action Skills', '1', 'Special-needs contest: demonstrate and explain a skill.', 'A', [], true],
  ],
  occupational: [
    ['Occupational Health & Safety', '1', 'Show workplace safety knowledge and hazard analysis.', 'A', [], true],
    ['Related Technical Math', '1', 'Solve applied math problems used across the trades.'],
    ['Medical Math', '1', 'Dosage, conversion and measurement math for healthcare.', 'B', ['health']],
    ['Medical Terminology', '1', 'Test of medical vocabulary, roots and abbreviations.', 'B', ['health']],
    ['Health Knowledge Bowl', '4', 'Team quiz on health-care knowledge.', 'B', ['health']],
  ],
  media: [
    ['3-D Visualization & Animation', '2', 'Model, texture and animate a 3-D production to a brief.', undefined, ['design', 'it']],
    ['Advertising Design', '1', 'Create ad concepts and layouts under deadline.', undefined, ['design']],
    ['Audio Production', '2', 'Record, mix and edit audio for a production.', undefined, ['design']],
    ['Digital Cinema Production', '2', 'Write, shoot and edit a short film.', undefined, ['design']],
    ['Video News Production', '2', 'Produce a news package on deadline.', undefined, ['design']],
    ['Television (Video) Production', '2', 'Plan and produce a video to a client brief.', undefined, ['design']],
    ['Graphic Communications', '1', 'Prepress, printing and finishing skills.', undefined, ['design']],
    ['Graphic Imaging – Sublimation', '1', 'Design and sublimation-print products.', undefined, ['design']],
    ['Photography', '1', 'Shoot, edit and present a photo portfolio.', undefined, ['design']],
    ['Screen Printing Technology', '1', 'Prepare screens and print multi-color designs.', undefined, ['design']],
    ['Computer Programming', '1', 'Solve programming problems and write working code.', undefined, ['it']],
    ['Cyber Security', '2', 'Defend, harden and investigate computer systems.', undefined, ['it']],
    ['Information Technology Services', '1', 'Troubleshoot hardware, OS and customer issues.', undefined, ['it']],
    ['Interactive Application & Video Game Development', '3', 'Design, build and pitch an interactive app or game.', undefined, ['it', 'design'], true],
    ['Internet of Things & Smart Home', '2', 'Install and configure connected smart-home systems.', undefined, ['it']],
    ['Internetworking', '1', 'Build and troubleshoot networks.', undefined, ['it']],
    ['Technical Computer Applications', '1', 'Office suite, database and productivity tasks.', undefined, ['it']],
    ['Web Design & Development', '2', 'Design and build a website to a client brief.', undefined, ['it', 'design'], true],
    ['Telecommunications Cabling', '1', 'Install and terminate copper & fiber cabling.', 'C', ['it']],
  ],
  construction: [
    ['Architectural Drafting', '1', 'Produce architectural drawings with CAD.', undefined, ['design']],
    ['Building Maintenance', '1', 'Repair and maintain building systems.', 'C'],
    ['Cabinetmaking', '1', 'Build a cabinet project from drawings.', 'C'],
    ['Carpentry', '1', 'Frame and build a structure to spec.', 'C'],
    ['Commercial Roofing', '1', 'Install commercial roofing systems.', 'C'],
    ['Electrical Construction Wiring', '1', 'Wire residential/commercial circuits to code.', 'C'],
    ['HVAC-R', '1', 'Install and service heating, cooling & refrigeration.', 'C'],
    ['Masonry', '1', 'Lay brick and block to a drawing.', 'C'],
    ['Plumbing', '1', 'Install water and drainage systems to code.', 'C'],
    ['Sheet Metal', '1', 'Lay out, fabricate and assemble sheet metal.', 'C'],
    ['Technical Drafting', '1', 'Mechanical drafting and CAD.', undefined, ['design']],
    ['TeamWorks', '4', 'Carpentry, electrical, masonry & plumbing team build.', 'C'],
    ['Residential & Commercial Appliance Technology', '1', 'Diagnose and repair appliances.', 'D'],
  ],
  manufacturing: [
    ['Additive Manufacturing', '2', 'Design and 3-D print a part that solves a problem.', undefined, ['design']],
    ['Automated Manufacturing Technology', '3', 'Design, program and machine a part with CAD/CAM.'],
    ['CNC 2-Axis Turning Programmer', '1', 'Program CNC lathe operations.'],
    ['CNC 3-Axis Milling Programmer', '1', 'Program CNC mill operations.'],
    ['CNC 5-Axis Milling Programmer', '1', 'Program multi-axis milling.'],
    ['Precision Machining Technology', '1', 'Machine precision parts on manual & CNC equipment.'],
    ['Electronics Technology', '1', 'Build and troubleshoot electronic circuits.'],
    ['Engineering Technology & Design', '3', 'Present an engineering design project.', 'A', [], true],
    ['Principles of Engineering Technology', '1', 'Test of engineering fundamentals.'],
    ['Industrial Motor Control', '1', 'Wire and troubleshoot motor control circuits.', 'C'],
    ['Mechatronics', '2', 'Integrate mechanical, electrical & control systems.'],
    ['Mobile Robotics Technology', '2', 'Design and program a mobile robot for challenges.', undefined, ['it']],
    ['Robotics & Automation Technology', '2', 'Build and program an automated system.', undefined, ['it']],
    ['Robotics: Urban Search & Rescue', '2', 'Pilot a robot through a rescue scenario.', undefined, ['it']],
    ['Commercial sUAS Drone Technology', '2', 'Plan and fly commercial drone missions.'],
    ['Welding', '1', 'Weld joints in multiple processes and positions.', 'I'],
    ['Welding Fabrication', '3', 'Design and fabricate a welded project as a team.', 'I'],
    ['Welding Sculpture', '1', 'Create an original welded sculpture.', 'I', ['design']],
  ],
  transportation: [
    ['Automotive Maintenance & Light Repair', '1', 'Inspect and perform light automotive repair.'],
    ['Automotive Refinishing Technology', '1', 'Prep, prime and paint automotive panels.'],
    ['Automotive Service Technology', '1', 'Diagnose engine, electrical, brake & drivetrain systems.'],
    ['Collision Damage Appraisal', '1', 'Write collision repair estimates.'],
    ['Collision Repair Technology', '1', 'Repair structural and cosmetic collision damage.'],
    ['Diesel Equipment Technology', '1', 'Service heavy-duty diesel equipment.'],
    ['Marine Service Technology', '1', 'Service marine engines and systems.'],
    ['Motorcycle Service Technology', '1', 'Diagnose and repair motorcycles.'],
    ['Power Equipment Technology', '1', 'Service small engines and power equipment.'],
    ['Aviation Maintenance Technology', '1', 'Airframe and powerplant maintenance tasks.'],
    ['Mobile Electronics Installation', '1', 'Install vehicle audio, video & security electronics.'],
  ],
  human: [
    ['Baking & Pastry Arts', '1', 'Produce breads, pastries and desserts.', 'G'],
    ['Culinary Arts', '1', 'Prepare a multi-course menu with professional technique.', 'G'],
    ['Restaurant Service', '1', 'Provide fine-dining table service.', 'H'],
    ['Barbering', '1', 'Perform cuts, fades and shaves.', 'F'],
    ['Cosmetology', '1', 'Cut, color and style hair.', 'F'],
    ['Esthetics', '1', 'Facials and skin care on a model.', 'F'],
    ['Nail Care', '1', 'Manicure and nail art on a model.', 'F'],
    ['Early Childhood Education', '1', 'Plan and teach a lesson for young children.', 'A', [], true],
    ['Basic Health Care Skills', '1', 'Show foundational patient-care skills.', 'B', ['health']],
    ['Dental Assisting', '1', 'Chairside dental assisting procedures.', 'B', ['health']],
    ['Medical Assisting', '1', 'Clinical and administrative medical assisting.', 'B', ['health']],
    ['Nurse Assisting', '1', 'Nurse aide skills and patient care.', 'B', ['health']],
    ['Practical Nursing', '1', 'LPN-level nursing skills (postsecondary).', 'B', ['health']],
    ['Emergency Medical Technician', '2', 'Respond to simulated medical emergencies.', 'B', ['health']],
    ['First Aid/CPR', '1', 'Perform first aid and CPR in scenarios.', 'B', ['health']],
    ['Criminal Justice', '1', 'Law-enforcement knowledge and practical skills.'],
    ['Crime Scene Investigation', '3', 'Process a mock crime scene.'],
    ['Firefighting', '1', 'Firefighter skills and evolutions.'],
  ],
};

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const Contests: Contest[] = (Object.keys(rows) as ClusterId[]).flatMap((cluster) =>
  rows[cluster].map(([name, team, desc, attire, tags, presents]) => ({
    id: slug(name),
    name,
    cluster,
    team,
    desc,
    attire,
    tags,
    presents,
  })),
);

export const contestById = (id: string) => Contests.find((c) => c.id === id);
export const clusterById = (id: ClusterId) => Clusters.find((c) => c.id === id)!;

/** Requirements that apply to (nearly) every SkillsUSA contest. */
export const universalChecklist = (c: Contest) => {
  const items = [
    { id: 'membership', label: 'Paid SkillsUSA membership (national deadline Mar 1)' },
    { id: 'standard', label: 'Read the official Technical Standard on Pathful' },
    { id: 'updates', label: 'Check updates.skillsusa.org for contest changes' },
    { id: 'resume', label: 'One-page resume ready (required in nearly every contest)' },
    { id: 'pdt', label: 'Professional Development Test studied (Train tab)' },
    { id: 'attire', label: c.attire ? `Official Class ${c.attire} attire complete` : 'Attire class confirmed from Technical Standard' },
    { id: 'safety', label: 'Safety gear & tools list checked' },
  ];
  if (c.presents) items.push({ id: 'present', label: 'Presentation rehearsed in front of officers' });
  if (c.team !== '1') items.push({ id: 'team', label: `Full team of ${c.team} registered` });
  return items;
};
